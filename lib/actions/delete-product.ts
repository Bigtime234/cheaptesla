"use server"
import { createSafeActionClient } from "next-safe-action"
import * as z from "zod"
import { revalidatePath } from "next/cache"
import { db } from "@/server"
import { auth } from "@/server/auth"
import { eq } from "drizzle-orm"
import { products, productVariants } from "@/server/schema"
import algoliasearch from "algoliasearch"

const action = createSafeActionClient()

const deleteProductSchema = z.object({
  id: z.number().int().positive(),
})

// Postgres codes for "this row is still referenced by something else"
const isInUse = (e: any) =>
  ["23001", "23503"].includes(e?.code ?? e?.cause?.code)

// Search is a convenience: a failure here must never fail the delete.
async function removeFromSearch(ids: number[]) {
  const appId = process.env.NEXT_PUBLIC_ALGOLIA_ID
  const key = process.env.ALGOLIA_ADMIN
  if (!appId || !key || !ids.length) return
  try {
    await algoliasearch(appId, key)
      .initIndex("products")
      .deleteObjects(ids.map(String))
  } catch (err) {
    console.error("Algolia delete failed:", err)
  }
}

export const deleteProduct = action
  .schema(deleteProductSchema)
  .action(async ({ parsedInput: { id } }) => {
    const session = await auth()
    if (session?.user?.role !== "admin") {
      return { error: "You are not allowed to do this" }
    }

    try {
      // remember the colors so they can be dropped from search afterwards
      const colors = await db
        .select({ id: productVariants.id })
        .from(productVariants)
        .where(eq(productVariants.productID, id))

      const [deleted] = await db
        .delete(products)
        .where(eq(products.id, id))
        .returning()

      if (!deleted) return { error: "Product not found" }

      await removeFromSearch(colors.map((c) => c.id))
      revalidatePath("/dashboard/products")
      revalidatePath("/")
      return { success: `Product ${deleted.title} has been deleted` }
    } catch (err) {
      if (isInUse(err)) {
        return {
          error:
            "This car has orders, so it can't be deleted. Mark its colors as unavailable instead.",
        }
      }
      console.error("deleteProduct failed:", err)
      return { error: "Failed to delete product" }
    }
  })