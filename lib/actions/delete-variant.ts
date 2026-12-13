"use server"
import { db } from "@/server"
import { auth } from "@/server/auth"
import { productVariants } from "@/server/schema"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import algoliasearch from "algoliasearch"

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

export const deleteVariant = async ({ id }: { id: number }) => {
  const session = await auth()
  if (session?.user?.role !== "admin") {
    return { error: "You are not allowed to do this" }
  }
  if (!Number.isInteger(id) || id < 1) return { error: "Invalid color" }

  try {
    const [deleted] = await db
      .delete(productVariants)
      .where(eq(productVariants.id, id))
      .returning()

    if (!deleted) return { error: "Color not found" }

    await removeFromSearch([deleted.id])
    revalidatePath("/dashboard/products")
    revalidatePath("/")
    return { success: `Deleted ${deleted.productType}` }
  } catch (err) {
    if (isInUse(err)) {
      return {
        error:
          "This color has orders, so it can't be deleted. Mark it as unavailable instead.",
      }
    }
    console.error("deleteVariant failed:", err)
    return { error: "Failed to delete color" }
  }
}