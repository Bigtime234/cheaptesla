'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'
import formatPrice from '@/lib/format-price'
import type { CarCard } from '@/lib/infer-types'
import { carHref } from '@/app/components/products/products'

const EASE = [0.32, 0.72, 0, 1] as const

const categoryLabel: Record<string, string> = {
  sedan: 'Sedan',
  suv: 'SUV',
  truck: 'Truck',
}

/**
 * One full-screen "scene" per car. The scene pins to the screen while you
 * scroll through it: the car rises into place, the name unmasks, and the
 * controls fade in. Pick a color and the photo, glow and price change at once.
 */
function Scene({ car, index, total }: { car: CarCard; index: number; total: number }) {
  const wrap = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [colorIdx, setColorIdx] = useState(0)
  const [photoIdx, setPhotoIdx] = useState(0)

  const color = car.colors[colorIdx]
  const photo = color.images[Math.min(photoIdx, color.images.length - 1)]
  const price = car.price + color.extra
  const subtitle = [car.trim, categoryLabel[car.category]].filter(Boolean).join(' · ')
  const href = carHref(color)

  // 0 when the scene's top enters the screen, 1 when its pinned time is over
  const { scrollYProgress: p } = useScroll({
    target: wrap,
    offset: ['start end', 'end end'],
  })
  const imgY = useTransform(p, [0, 0.42, 1], [110, 0, -30])
  const imgScale = useTransform(p, [0, 0.42, 1], [0.86, 1, 1.03])
  const titleY = useTransform(p, [0.12, 0.42], ['110%', '0%'])
  const infoOpacity = useTransform(p, [0.3, 0.5], [0, 1])
  const infoY = useTransform(p, [0.3, 0.5], [24, 0])
  const railScale = useTransform(p, [0.42, 1], [0, 1])

  const motionOff = !!reduce

  return (
    <div ref={wrap} id={`model-${car.id}`} className="relative h-[140svh]">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden px-5 pb-6 pt-20 md:px-10 md:pt-24">
        {/* glow in the selected color */}
        <AnimatePresence initial={false}>
          <motion.div
            key={color.hex}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(58% 52% at 50% 56%, color-mix(in srgb, ${color.hex} 34%, transparent), transparent 72%)`,
            }}
          />
        </AnimatePresence>

        {/* counter + progress rail */}
        <p className="absolute left-5 top-24 z-10 text-[11px] font-medium uppercase tracking-[0.35em] text-[#5C5E62] md:left-10 md:top-28">
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </p>
        <div
          aria-hidden
          className="absolute right-5 top-1/2 z-10 hidden h-28 w-px -translate-y-1/2 bg-black/10 md:right-10 md:block"
        >
          <motion.div
            style={motionOff ? { scaleY: 1 } : { scaleY: railScale }}
            className="h-full w-px origin-top bg-[#171A20]"
          />
        </div>

        {/* name */}
        <div className="relative z-10 text-center">
          <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
            <motion.h2
              style={motionOff ? undefined : { y: titleY }}
              className="text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-[0.95] tracking-[-0.035em] text-[#171A20]"
            >
              {car.title}
            </motion.h2>
          </span>
          {subtitle && (
            <p className="mt-2 text-[14px] text-[#5C5E62] md:text-base">{subtitle}</p>
          )}
        </div>

        {/* the car */}
        <motion.div
          style={motionOff ? undefined : { y: imgY, scale: imgScale }}
          className="relative z-0 mx-auto my-2 min-h-0 w-full max-w-[1200px] flex-1"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={photo}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="absolute inset-0"
            >
              <Image
                src={photo}
                alt={`${car.title} in ${color.name}`}
                fill
                priority={index === 0}
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="object-contain"
              />
            </motion.div>
          </AnimatePresence>

          {color.images.length > 1 && (
            <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center gap-2">
              {color.images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Photo ${i + 1} of ${color.images.length}`}
                  aria-current={i === photoIdx}
                  onClick={() => setPhotoIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1] ${
                    i === photoIdx ? 'w-6 bg-[#171A20]' : 'w-1.5 bg-black/25 hover:bg-black/50'
                  }`}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* controls */}
        <motion.div
          style={motionOff ? undefined : { opacity: infoOpacity, y: infoY }}
          className="relative z-10 mx-auto grid w-full max-w-screen-xl gap-5 md:grid-cols-3 md:items-end"
        >
          {/* colors */}
          <div className="flex flex-col items-center gap-2 md:items-start">
            <div
              role="radiogroup"
              aria-label={`${car.title} colors`}
              className="flex items-center gap-2.5"
            >
              {car.colors.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={i === colorIdx}
                  aria-label={`${c.name}${c.extra > 0 ? `, plus ${formatPrice(c.extra)}` : ''}`}
                  onClick={() => {
                    setColorIdx(i)
                    setPhotoIdx(0)
                  }}
                  className={`h-7 w-7 rounded-full border border-black/15 transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1] ${
                    i === colorIdx ? 'ring-2 ring-[#171A20] ring-offset-2 ring-offset-[#F4F4F4]' : ''
                  }`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
            <p className="text-[13px] text-[#5C5E62]" aria-live="polite">
              {color.name}
              {color.extra > 0 && ` · +${formatPrice(color.extra)}`}
            </p>
          </div>

          {/* price */}
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#5C5E62]">
              {color.extra > 0 ? `With ${color.name}` : 'Starting at'}
            </p>
            <motion.p
              key={price}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              aria-live="polite"
              className="text-3xl font-medium tabular-nums tracking-tight text-[#171A20] md:text-4xl"
            >
              {formatPrice(price)}
            </motion.p>
          </div>

          {/* actions */}
          <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
            <Link
              href={href}
              className="flex h-10 min-w-[10rem] items-center justify-center rounded-[4px] bg-[#3E6AE1] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#3457b1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171A20]"
            >
              Order now
            </Link>
            <Link
              href={href}
              className="flex h-10 min-w-[10rem] items-center justify-center rounded-[4px] bg-white px-6 text-[14px] font-medium text-[#171A20] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#171A20] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1]"
            >
              Learn more
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default function ModelSections({ cars }: { cars: CarCard[] }) {
  if (!cars.length) {
    return (
      <section
        id="models"
        aria-label="Models"
        className="flex min-h-[60svh] flex-col items-center justify-center bg-[#F4F4F4] px-6 text-center text-[#171A20]"
      >
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.4em] text-[#5C5E62]">
          Showroom
        </p>
        <h2 className="text-4xl font-medium tracking-tight md:text-6xl">Arriving soon</h2>
        <p className="mt-4 max-w-md text-[15px] text-[#5C5E62]">
          The first cars are being added. Check back shortly.
        </p>
      </section>
    )
  }

  return (
    <section
      id="models"
      aria-label="Models"
      className="relative bg-[#F4F4F4] text-[#171A20]"
    >
      {cars.map((car, i) => (
        <Scene key={car.id} car={car} index={i} total={cars.length} />
      ))}
    </section>
  )
}