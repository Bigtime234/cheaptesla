"use client"
import { cn } from "@/lib/utils"
import { Star } from "lucide-react"
import { useState } from "react"

export default function Stars({
  rating,
  totalReviews,
  size = 16,
  interactive = false,
  onRatingChange,
}: {
  rating: number
  totalReviews?: number
  size?: number
  interactive?: boolean
  onRatingChange?: (rating: number) => void
}) {
  const [hoveredRating, setHoveredRating] = useState(0)
  const displayRating = interactive ? (hoveredRating || rating) : rating

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRatingChange?.(star)}
            onMouseEnter={() => interactive && setHoveredRating(star)}
            onMouseLeave={() => interactive && setHoveredRating(0)}
            className={cn("p-0.5", interactive ? "cursor-pointer" : "cursor-default")}
          >
            <Star
              size={size}
              className={cn(
                "text-black transition-all duration-150",
                displayRating >= star ? "fill-black" : "fill-transparent",
                interactive && "hover:scale-110"
              )}
            />
          </button>
        ))}
      </div>
      {totalReviews !== undefined && totalReviews > 0 && (
        <span className="text-black/40 font-semibold" style={{ fontSize: "0.7rem" }}>
          {rating.toFixed(1)} ({totalReviews})
        </span>
      )}
    </div>
  )
}