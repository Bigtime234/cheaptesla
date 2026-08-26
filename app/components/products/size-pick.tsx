"use client"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

export default function SizePick({
  id,
  size,
  currentVariantId,
}: {
  id: number
  size: string
  currentVariantId: number
}) {
  const router = useRouter()
  const isSelected = id === currentVariantId

  return (
    <button
      type="button"
      onClick={() => {
        if (!isSelected) {
          router.push(`/products/${id}`, { scroll: false })
        }
      }}
      className={cn(
        "w-12 h-12 border font-bold text-sm transition-all duration-200",
        isSelected
          ? "bg-black text-white border-black"
          : "bg-white text-black border-black/20 hover:border-black"
      )}
    >
      {size}
    </button>
  )
}