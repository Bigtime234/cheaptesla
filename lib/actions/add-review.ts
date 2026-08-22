"use server"
import { reviewSchema } from "@/types/reviews-schema"
import { createSafeActionClient } from "next-safe-action"
import { auth } from "@/server/auth"
import { db } from "@/server"
import { and, eq } from "drizzle-orm"
import { reviews } from "@/server/schema"
import { revalidatePath } from "next/cache"

const action = createSafeActionClient()

export const addReview = action
  .schema(reviewSchema)
  .action(async ({ parsedInput: { productID, rating } }) => {
    try {
      const session = await auth()
      if (!session) return { error: "Please sign in to rate this product" }

      const existing = await db.query.reviews.findFirst({
        where: and(
          eq(reviews.productID, productID),
          eq(reviews.userID, session.user.id)
        ),
      })

      if (existing) {
        // Already rated — update their rating instead of blocking them
        await db
          .update(reviews)
          .set({ rating })
          .where(eq(reviews.id, existing.id))

        revalidatePath(`/products/${productID}`)
        return { success: true }
      }

      await db.insert(reviews).values({
        productID,
        rating,
        userID: session.user.id,
      })

      revalidatePath(`/products/${productID}`)
      return { success: true }
    } catch (err) {
      console.error("Failed to submit rating:", err)
      return { error: "Failed to submit rating" }
    }
  })