"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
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

/** Very dark paint (black, deep blue) disappears on a dark tile, so it gets extra light. */
function isDarkColor(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return false
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.28
}

function CarTile({
  car,
  index,
  featured,
}: {
  car: CarCard
  index: number
  featured: boolean
}) {
  const reduce = useReducedMotion()
  const [colorIdx, setColorIdx] = useState(0)
  const [picked, setPicked] = useState(false)
  const color = car.colors[colorIdx]
  const href = carHref(color)
  const dark = isDarkColor(color.hex)

  // Until the shopper picks a color, show the lowest price ("From").
  // After they pick one, show that color's exact price.
  const cheapestExtra = Math.min(...car.colors.map((c) => c.extra))
  const hasPaidColors = car.colors.some((c) => c.extra > 0)
  const showFrom = !picked && hasPaidColors
  const shownPrice = showFrom
    ? car.price + cheapestExtra
    : car.price + color.extra

  // The car leans toward the mouse (desktop only, off for reduced motion)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 18, mass: 0.4 })
  const sy = useSpring(my, { stiffness: 120, damping: 18, mass: 0.4 })
  const rotateY = useTransform(sx, [-0.5, 0.5], [-7, 7])
  const rotateX = useTransform(sy, [-0.5, 0.5], [5, -5])
  const shiftX = useTransform(sx, [-0.5, 0.5], [-14, 14])

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === "touch") return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.08, ease: EASE }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`group relative isolate aspect-[4/3] min-h-[19rem] overflow-hidden rounded-2xl bg-[#0B0B0D] text-white lg:aspect-auto lg:h-[26rem] ${
        featured ? "sm:col-span-2 sm:aspect-[2/1]" : ""
      }`}
    >
      {/* stage: dark base, soft top light, key light, colored spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,#1b1b1f_0%,#0b0b0d_62%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.07] to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(50% 44% at 50% 62%, rgba(255,255,255,${dark ? 0.26 : 0.12}), transparent 72%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-80 transition-opacity duration-700 group-hover:opacity-100"
      >
        <motion.div
          key={color.hex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
          style={{
            background: `radial-gradient(62% 54% at 50% 64%, color-mix(in srgb, ${color.hex} ${dark ? 30 : 60}%, transparent), transparent 70%)`,
          }}
        />
      </div>

      {/* floor shadow the car stands on */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[19%] left-1/2 h-8 w-[68%] max-w-[560px] -translate-x-1/2 rounded-[50%] bg-black/80 blur-2xl"
      />

      {/* the car */}
      <div
        className="pointer-events-none absolute inset-x-[6%] bottom-[21%] top-[26%] flex justify-center"
        style={{ perspective: 900 }}
      >
        <motion.div
          key={color.images[0]}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          style={reduce ? undefined : { rotateX, rotateY, x: shiftX }}
          className="relative h-full w-full max-w-[680px] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        >
          <Image
            src={color.images[0]}
            alt={`${car.title} in ${color.name}`}
            fill
            sizes={
              featured
                ? "(min-width: 1024px) 66vw, 100vw"
                : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
            className="object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
          />
        </motion.div>
      </div>

      {/* whole tile is one link; the color swatches sit above it */}
      <Link
        href={href}
        aria-label={`${car.title}${car.trim ? ` ${car.trim}` : ""}, ${color.name}`}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#3E6AE1]"
      />

      {/* name */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-5 md:p-6">
        <div>
          {categoryLabel[car.category] && (
            <span className="mb-2 inline-block rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/80 backdrop-blur">
              {categoryLabel[car.category]}
            </span>
          )}
          <h3 className="text-[1.7rem] font-medium leading-none tracking-[-0.03em] md:text-4xl">
            {car.title}
          </h3>
          {car.trim && (
            <p className="mt-1.5 text-[13px] text-white/60">{car.trim}</p>
          )}
        </div>
        <p className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[11px] text-white/75 backdrop-blur">
          <span
            aria-hidden
            className="h-2 w-2 rounded-full border border-white/40"
            style={{ background: color.hex }}
          />
          {color.name}
        </p>
      </div>

      {/* price, colors, order */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-5 md:p-6">
        <p>
          <span className="block text-[10px] uppercase tracking-[0.22em] text-white/50">
            {showFrom ? "From" : "Price"}
          </span>
          <span className="text-xl font-medium tabular-nums md:text-2xl">
            {formatPrice(shownPrice)}
          </span>
        </p>

        <div
          role="radiogroup"
          aria-label={`${car.title} colors`}
          className="pointer-events-auto flex max-w-[48%] flex-wrap items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-md"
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
              className={`h-5 w-5 rounded-full border border-white/30 transition-transform duration-200 hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1] ${
                i === colorIdx
                  ? "ring-2 ring-white ring-offset-2 ring-offset-black/50"
                  : ""
              }`}
              style={{ background: c.hex }}
            />
          ))}
        </div>

        <span
          aria-hidden
          className="flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-medium text-[#171A20] transition-transform duration-500 group-hover:translate-x-0.5"
        >
          <span className="hidden sm:inline">Order now</span>
          <ArrowUpRight
            size={16}
            className="transition-transform duration-300 group-hover:rotate-45"
          />
        </span>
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
        if (!search) return true
        const haystack = `${car.title} ${car.trim ?? ""}`.toLowerCase()
        return (
          haystack.includes(search) ||
          car.colors.some((c) => c.name.toLowerCase().includes(search))
        )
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
              <CarTile
                key={car.id}
                car={car}
                index={i}
                featured={i === 0 && filtered.length >= 3}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}