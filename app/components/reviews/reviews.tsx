"use client"

import { useState, useTransition } from "react"
import Stars from "./stars"
import { addReview } from "@/lib/actions/add-review"
import { toast } from "sonner"

export default function Reviews({
  productID,
  averageRating,
  totalReviews,
}: {
  productID: number
  averageRating: number
  totalReviews: number
}) {
  const [userRating, setUserRating] = useState(0)
  const [isPending, startTransition] = useTransition()

  const handleRate = (rating: number) => {
    setUserRating(rating)
    startTransition(async () => {
      const result = await addReview({ productID, rating })
      if (result?.data?.error) {
        toast.error(result.data.error)
        setUserRating(0)
      } else if (result?.data?.success) {
        toast.success("Thanks for rating this product!")
      }
    })
  }

  return (
    <section className="py-6 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="text-black/40 font-bold uppercase tracking-[0.2em]" style={{ fontSize: "0.6rem" }}>
          Rating
        </span>
        <Stars rating={averageRating} totalReviews={totalReviews} size={16} />
      </div>

      <div className="flex items-center gap-3">
        <span className="text-black/40 font-bold uppercase tracking-[0.2em]" style={{ fontSize: "0.6rem" }}>
          Rate this product
        </span>
        <Stars rating={userRating} interactive size={20} onRatingChange={handleRate} />
        {isPending && (
          <span className="text-black/30" style={{ fontSize: "0.65rem" }}>
            Saving...
          </span>
        )}
      </div>
    </section>
  )
}