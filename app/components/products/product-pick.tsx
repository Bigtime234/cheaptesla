"use client"

import { cn } from "@/lib/utils"
import formatPrice from "@/lib/format-price"

/**
 * One paint-color swatch. The parent owns which color is selected, so picking
 * a color changes the page instantly instead of loading a new one.
 */
export default function ProductPick({
  name,
  hex,
  extra,
  selected,
  tabIndex,
  onSelect,
}: {
  name: string
  hex: string
  extra: number // 0 = included
  selected: boolean
  tabIndex?: number
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${name}${extra > 0 ? `, plus ${formatPrice(extra)}` : ""}`}
      title={name}
      tabIndex={tabIndex}
      onClick={onSelect}
      style={{ background: hex }}
      className={cn(
        "h-9 w-9 rounded-full border border-white/30 transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1]",
        selected && "ring-2 ring-white ring-offset-2 ring-offset-[#0B0B0D]"
      )}
    />
  )
}