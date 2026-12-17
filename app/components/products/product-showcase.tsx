"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import formatPrice from "@/lib/format-price"
import type { CarCard } from "@/lib/infer-types"
import ProductPick from "@/app/components/products/product-pick"
import AddCart from "@/app/components/cart/add-cart"

const EASE = [0.32, 0.72, 0, 1] as const

const categoryLabel: Record<string, string> = {
  sedan: "Sedan",
  suv: "SUV",
  truck: "Truck",
}

/** Very dark paint (black, deep blue) disappears on a dark stage, so it gets extra light. */
function isDarkColor(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return false
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.28
}

/**
 * The top of a car's page: the showroom stage with the photos on the left,
 * and the name, price, colors and order button on the right.
 * Picking a color swaps everything at once, with no page reload.
 */
export default function ProductShowcase({
  car,
  initialColorId,
}: {
  car: CarCard
  initialColorId: number
}) {
  const startIdx = Math.max(
    0,
    car.colors.findIndex((c) => c.id === initialColorId)
  )
  const [colorIdx, setColorIdx] = useState(startIdx)
  const [photoIdx, setPhotoIdx] = useState(0)
  const groupRef = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)

  const color = car.colors[colorIdx]
  const photos = color.images
  const photo = photos[Math.min(photoIdx, photos.length - 1)]
  const price = car.price + color.extra
  const dark = isDarkColor(color.hex)
  const bodyType = categoryLabel[car.category]
  const fullName = `${car.title}${car.trim ? ` ${car.trim}` : ""}`

  // Keep the address bar on the chosen color (shareable) without reloading the page
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.history.replaceState(null, "", `/products/${color.id}`)
  }, [color.id])

  const selectColor = (i: number) => {
    setColorIdx(i)
    setPhotoIdx(0)
  }

  // Arrow keys move between colors, like a native radio group
  const onGroupKeyDown = (e: React.KeyboardEvent) => {
    const n = car.colors.length
    let next = colorIdx
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (colorIdx + 1) % n
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = (colorIdx - 1 + n) % n
    else return
    e.preventDefault()
    selectColor(next)
    groupRef.current
      ?.querySelectorAll<HTMLElement>('[role="radio"]')
      [next]?.focus()
  }

  const stepPhoto = (dir: 1 | -1) =>
    setPhotoIdx((i) => (i + dir + photos.length) % photos.length)

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={`${fullName}`}
        className="relative bg-[#0B0B0D] text-white"
      >
        <div className="mx-auto grid max-w-screen-2xl gap-8 px-5 pb-12 pt-24 md:px-10 md:pt-28 lg:min-h-[44rem] lg:grid-cols-[1.45fr_1fr] lg:gap-14">
          {/* ---------- stage ---------- */}
          <div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#101013] lg:aspect-auto lg:h-[min(72svh,38rem)]">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,#1b1b1f_0%,#0b0b0d_62%)]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(50% 44% at 50% 62%, rgba(255,255,255,${dark ? 0.26 : 0.12}), transparent 72%)`,
                }}
              />
              <AnimatePresence initial={false}>
                <motion.div
                  key={color.hex}
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(62% 54% at 50% 64%, color-mix(in srgb, ${color.hex} ${dark ? 30 : 60}%, transparent), transparent 70%)`,
                  }}
                />
              </AnimatePresence>

              {/* floor shadow the car stands on */}
              <div
                aria-hidden
                className="pointer-events-none absolute bottom-[19%] left-1/2 h-10 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/80 blur-2xl"
              />

              {/* the car */}
              <div className="absolute inset-x-[5%] bottom-[20%] top-[10%]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={photo}
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={photo}
                      alt={`${fullName} in ${color.name}, photo ${photoIdx + 1} of ${photos.length}`}
                      fill
                      priority
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      className="object-contain object-bottom drop-shadow-[0_22px_32px_rgba(0,0,0,0.55)]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => stepPhoto(-1)}
                    className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white backdrop-blur transition-colors hover:bg-white hover:text-[#171A20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1]"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => stepPhoto(1)}
                    className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white backdrop-blur transition-colors hover:bg-white hover:text-[#171A20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1]"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            {/* thumbnails */}
            {photos.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {photos.map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    aria-label={`Show photo ${i + 1} of ${photos.length}`}
                    aria-current={i === photoIdx}
                    onClick={() => setPhotoIdx(i)}
                    className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border bg-[#101013] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1] ${
                      i === photoIdx
                        ? "border-white opacity-100"
                        : "border-white/10 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={url}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ---------- details ---------- */}
          <div className="flex flex-col lg:justify-center">
            <Link
              href="/#shop"
              className="mb-6 inline-flex w-fit items-center gap-1 text-[13px] text-white/60 transition-colors hover:text-white"
            >
              <ChevronLeft size={14} aria-hidden />
              All models
            </Link>

            {bodyType && (
              <span className="mb-3 inline-block w-fit rounded-full border border-white/20 bg-white/10 px-3 py-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/80">
                {bodyType}
              </span>
            )}

            <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
              <motion.h1
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, ease: EASE }}
                className="text-[clamp(2.5rem,5.2vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.035em]"
              >
                {car.title}
              </motion.h1>
            </span>
            {car.trim && (
              <p className="mt-2 text-[16px] text-white/60">{car.trim}</p>
            )}

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-[11px] uppercase tracking-[0.25em] text-white/50">
                Price
              </p>
              <motion.p
                key={price}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                aria-live="polite"
                className="mt-1 text-4xl font-medium tabular-nums tracking-tight"
              >
                {formatPrice(price)}
              </motion.p>
              <p className="mt-1 text-[12px] text-white/50">
                Delivery to every US state, estimated at checkout.
              </p>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-[13px] text-white/70" aria-live="polite">
                Color:{" "}
                <span className="font-medium text-white">{color.name}</span>
                {color.extra > 0 && (
                  <span className="text-white/60">
                    {" "}
                    · +{formatPrice(color.extra)}
                  </span>
                )}
              </p>
              <div
                ref={groupRef}
                role="radiogroup"
                aria-label={`${car.title} colors`}
                onKeyDown={onGroupKeyDown}
                className="flex flex-wrap items-center gap-3"
              >
                {car.colors.map((c, i) => (
                  <ProductPick
                    key={c.id}
                    name={c.name}
                    hex={c.hex}
                    extra={c.extra}
                    selected={i === colorIdx}
                    tabIndex={i === colorIdx ? 0 : -1}
                    onSelect={() => selectColor(i)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-8">
              <AddCart
                item={{
                  productID: car.id,
                  variantID: color.id,
                  name: `${fullName}, ${color.name}`,
                  image: photos[0],
                  price,
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}