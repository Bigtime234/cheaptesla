"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import formatPrice from "@/lib/format-price"
import type { CarCard, CarColor } from "@/lib/infer-types"

const EASE = [0.32, 0.72, 0, 1] as const

const categoryLabel: Record<string, string> = {
  sedan: "Sedan",
  suv: "SUV",
  truck: "Truck",
}

/** Where a color of a car lives. The product page is addressed by the color's id. */
export const carHref = (color: CarColor) =>
  `/products/${color.id}?type=${encodeURIComponent(color.name)}`

/** Words people use for each body type, so "pickup" finds trucks and "crossover" finds SUVs. */
const bodyTypeTerms: Record<string, string[]> = {
  sedan: ["sedan", "saloon"],
  suv: ["suv", "crossover"],
  truck: ["truck", "pickup"],
}

/**
 * Search by model, trim, color or body type, in any combination:
 * "red suv", "model y white", "trucks". Every word typed has to match something.
 */
export function matchesSearch(car: CarCard, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true

  const haystack = [
    car.title,
    car.trim ?? "",
    ...(bodyTypeTerms[car.category] ?? []),
    ...car.colors.map((c) => c.name),
  ]
    .join(" ")
    .toLowerCase()

  return words.every((word) => {
    // "trucks" -> "truck", "suvs" -> "suv"
    const singular = word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word
    return haystack.includes(word) || haystack.includes(singular)
  })
}

/**
 * A card for real photographs (any background, any lighting, any shape).
 * The photo has its own area, so the details never cover the car. The info
 * section rises out of the photo through a soft fade, so the card stays seamless.
 */
function CarTile({ car, index }: { car: CarCard; index: number }) {
  const [colorIdx, setColorIdx] = useState(0)
  const [picked, setPicked] = useState(false)
  const color = car.colors[colorIdx]
  const photo = color.images[0]
  const href = carHref(color)

  // Until the shopper picks a color, show the lowest price ("From").
  // After they pick one, show that color's exact price.
  const cheapestExtra = Math.min(...car.colors.map((c) => c.extra))
  const hasPaidColors = car.colors.some((c) => c.extra > 0)
  const showFrom = !picked && hasPaidColors
  const shownPrice = showFrom
    ? car.price + cheapestExtra
    : car.price + color.extra

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.08, ease: EASE }}
      className="group relative isolate flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-[#0B0B0D] text-white shadow-[0_24px_48px_-28px_rgba(0,0,0,0.7)] ring-1 ring-black/10 transition-[translate,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_34px_60px_-26px_rgba(0,0,0,0.8)]"
    >
      {/* ---------- photo ---------- */}
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-[linear-gradient(160deg,#1b1b1f_0%,#0b0b0d_62%)] sm:aspect-[5/4]">
        <AnimatePresence initial={false}>
          <motion.div
            key={photo}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0"
          >
            <Image
              src={photo}
              alt={`${car.title}${car.trim ? ` ${car.trim}` : ""} in ${color.name}`}
              fill
              quality={85}
              sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover object-[50%_60%] transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
            />
          </motion.div>
        </AnimatePresence>

        {/* one consistent look for dark studio shots and bright showroom shots */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/10" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/60 to-transparent"
        />
        {/* the photo melts into the info section */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/60 to-transparent"
        />

        {/* body type and the selected color */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4">
          {categoryLabel[car.category] ? (
            <span className="rounded-full border border-white/25 bg-black/50 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-md">
              {categoryLabel[car.category]}
            </span>
          ) : (
            <span />
          )}
          <span className="flex min-w-0 items-center gap-2 rounded-full border border-white/25 bg-black/50 px-3 py-1 text-[11px] text-white backdrop-blur-md">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/50"
              style={{ background: color.hex }}
            />
            <span className="truncate">{color.name}</span>
          </span>
        </div>
      </div>

      {/* whole card is one link; the color dots sit above it */}
      <Link
        href={href}
        aria-label={`${car.title}${car.trim ? ` ${car.trim}` : ""}, ${color.name}`}
        className="absolute inset-0 z-10 rounded-[1.75rem] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#3E6AE1]"
      />

      {/* ---------- info ---------- */}
      <div className="pointer-events-none relative z-20 -mt-7 flex flex-1 flex-col justify-end px-5 pb-5">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-[1.65rem] font-medium leading-none tracking-[-0.03em]">
              {car.title}
            </h3>
            {car.trim && (
              <p className="mt-1.5 truncate text-[13px] text-white/75">
                {car.trim}
              </p>
            )}
          </div>
          <p className="shrink-0 text-right">
            <span className="block text-[10px] uppercase tracking-[0.22em] text-white/70">
              {showFrom ? "From" : "Price"}
            </span>
            <span className="text-xl font-medium tabular-nums">
              {formatPrice(shownPrice)}
            </span>
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
          <div
            role="radiogroup"
            aria-label={`${car.title} colors`}
            className="pointer-events-auto flex min-w-0 flex-wrap items-center gap-1.5"
          >
            {car.colors.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={i === colorIdx}
                aria-label={`${c.name}${c.extra > 0 ? `, plus ${formatPrice(c.extra)}` : ""}`}
                onClick={() => {
                  setColorIdx(i)
                  setPicked(true)
                }}
                className={`h-7 w-7 rounded-full border border-white/40 transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1] ${
                  i === colorIdx
                    ? "ring-2 ring-white ring-offset-2 ring-offset-[#0B0B0D]"
                    : ""
                }`}
                style={{ background: c.hex }}
              />
            ))}
          </div>
          <span
            aria-hidden
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#171A20] transition-colors duration-300 group-hover:bg-[#3E6AE1] group-hover:text-white"
          >
            <ArrowUpRight
              size={18}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
          </span>
        </div>
      </div>
    </motion.article>
  )
}

export default function Products({ cars }: { cars: CarCard[] }) {
  const params = useSearchParams()
  const category = params?.get("category") ?? ""
  const search = (params?.get("search") ?? "").trim().toLowerCase()

  const filtered = useMemo(
    () =>
      cars.filter((car) => {
        if (category && car.category !== category) return false
        return matchesSearch(car, search)
      }),
    [cars, category, search]
  )

  return (
    <section aria-label="All models" className="w-full bg-white pb-24 pt-2">
      <div className="mx-auto max-w-screen-2xl px-6 md:px-10">
        <p
          role="status"
          aria-live="polite"
          className="mb-8 text-[13px] text-[#5C5E62]"
        >
          {filtered.length} {filtered.length === 1 ? "car" : "cars"}
        </p>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <h3 className="text-xl font-medium text-[#171A20]">
              {cars.length === 0 ? "Arriving soon" : "No cars match"}
            </h3>
            <p className="max-w-sm text-sm text-[#5C5E62]">
              {cars.length === 0
                ? "The showroom is being set up. Check back shortly."
                : "Try a different body type or search term."}
            </p>
            {cars.length > 0 && (
              <Link
                href="/#shop"
                className="mt-2 text-[14px] font-medium text-[#3E6AE1] underline-offset-4 hover:underline"
              >
                Clear filters
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((car, i) => (
              <CarTile key={car.id} car={car} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}