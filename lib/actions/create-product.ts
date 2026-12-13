"use server"
import { ProductSchema } from "@/types/product-schema"
import { createSafeActionClient } from "next-safe-action"
import { db } from "@/server"
import { auth } from "@/server/auth"
import { eq } from "drizzle-orm"
import { products } from "@/server/schema"
import { revalidatePath } from "next/cache"

const actionClient = createSafeActionClient()

export const createProduct = actionClient.schema(ProductSchema).action(
  async ({ parsedInput: { description, price, title, trim, id, category } }) => {
    // Server actions are public endpoints, so the admin check must live here.
    const session = await auth()
    if (session?.user?.role !== "admin") {
      return { error: "You are not allowed to do this" }
    }

    try {
      // EDIT MODE
      if (id) {
        const [edited] = await db
          .update(products)
          .set({ description, price, title, trim: trim ?? null, category })
          .where(eq(products.id, id))
          .returning()

        if (!edited) return { error: "Product not found" }

        revalidatePath("/dashboard/products")
        revalidatePath("/")
        return { success: `Product ${edited.title} has been edited` }
      }

      // CREATE MODE
      const [created] = await db
        .insert(products)
        .values({ description, price, title, trim: trim ?? null, category })
        .returning()

      revalidatePath("/dashboard/products")
      revalidatePath("/")
      return { success: `Product ${created.title} has been created` }
    } catch (err) {
      console.error("createProduct failed:", err)
      return { error: "Failed to save product" }
    }
  }
)