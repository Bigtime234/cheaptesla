"use server"
import { VariantSchema } from "@/types/variant-schema"
import { createSafeActionClient } from "next-safe-action"
import { db } from "@/server"
import { auth } from "@/server/auth"
import {
  productVariants,
  products,
  variantImages,
  variantTags,
} from "@/server/schema"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import algoliasearch from "algoliasearch"

const action = createSafeActionClient()

// Postgres code for "unique constraint violated" (same color name twice on a car)
const isDuplicate = (e: any) => (e?.code ?? e?.cause?.code) === "23505"

// Algolia is optional. With no keys set, search syncing is skipped, and a
// search failure never fails the real save.
function searchIndex() {
  const appId = process.env.NEXT_PUBLIC_ALGOLIA_ID
  const key = process.env.ALGOLIA_ADMIN
  return appId && key ? algoliasearch(appId, key).initIndex("products") : null
}

async function saveToSearch(record: Record<string, unknown> & { objectID: string }) {
  try {
    await searchIndex()?.saveObject(record)
  } catch (err) {
    console.error("Algolia save failed:", err)
  }
}

async function removeFromSearch(id: number) {
  try {
    await searchIndex()?.deleteObject(String(id))
  } catch (err) {
    console.error("Algolia delete failed:", err)
  }
}

export const createVariant = action.schema(VariantSchema).action(
  async ({
    parsedInput: {
      color,
      priceAdjustment,
      available,
      editMode,
      id,
      productID,
      productType,
      tags,
      variantImages: newImgs,
    },
  }) => {
    const session = await auth()
    if (session?.user?.role !== "admin") {
      return { error: "You are not allowed to do this" }
    }

    const imageRows = (variantID: number) =>
      newImgs.map((img, idx) => ({
        name: img.name,
        size: img.size,
        url: img.url,
        variantID,
        order: idx,
      }))
    const tagRows = (variantID: number) =>
      tags.map((tag) => ({ tag, variantID }))

    try {
      /* ---------- EDIT ---------- */
      if (editMode && id) {
        const existing = await db.query.productVariants.findFirst({
          where: eq(productVariants.id, id),
          with: { product: true },
        })
        if (!existing) return { error: "Color not found" }

        // all-or-nothing: either every part is saved or none of it is
        await db.batch([
          db
            .update(productVariants)
            .set({
              color,
              priceAdjustment,
              available,
              productType,
              updated: new Date(),
            })
            .where(eq(productVariants.id, id)),
          db.delete(variantTags).where(eq(variantTags.variantID, id)),
          db.insert(variantTags).values(tagRows(id)),
          db.delete(variantImages).where(eq(variantImages.variantID, id)),
          db.insert(variantImages).values(imageRows(id)),
        ])

        // keep search in sync: unavailable colors must not show up
        if (available) {
          await saveToSearch({
            objectID: String(id),
            id: existing.productID,
            title: existing.product.title,
            trim: existing.product.trim,
            price: existing.product.price + priceAdjustment,
            category: existing.product.category,
            productType,
            color,
            variantImages: newImgs[0].url,
          })
        } else {
          await removeFromSearch(id)
        }

        revalidatePath("/dashboard/products")
        revalidatePath("/")
        return { success: `Edited ${productType}` }
      }

      /* ---------- CREATE ---------- */
      const product = await db.query.products.findFirst({
        where: eq(products.id, productID),
      })
      if (!product) return { error: "Product not found" }

      const [created] = await db
        .insert(productVariants)
        .values({ color, priceAdjustment, available, productType, productID })
        .returning()

      try {
        await db.batch([
          db.insert(variantTags).values(tagRows(created.id)),
          db.insert(variantImages).values(imageRows(created.id)),
        ])
      } catch (err) {
        // don't leave a color with no photos behind
        await db.delete(productVariants).where(eq(productVariants.id, created.id))
        throw err
      }

      if (available) {
        await saveToSearch({
          objectID: String(created.id),
          id: product.id,
          title: product.title,
          trim: product.trim,
          price: product.price + priceAdjustment,
          category: product.category,
          productType,
          color,
          variantImages: newImgs[0].url,
        })
      }

      revalidatePath("/dashboard/products")
      revalidatePath("/")
      return { success: `Added ${productType}` }
    } catch (err) {
      if (isDuplicate(err)) {
        return { error: `This car already has a color named "${productType}"` }
      }
      console.error("createVariant failed:", err)
      return { error: "Failed to save color" }
    }
  }
)