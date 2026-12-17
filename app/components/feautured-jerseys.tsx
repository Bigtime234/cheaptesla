'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  AnimatePresence,
  motion,
  useInView,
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
 * One clip per category. Files live in /public (roadster1-3).
 * To swap a clip later, just replace the file (same name) or change the path here.
 */
const MEDIA: Record<string, { mp4: string; poster: string }> = {
  sedan: { mp4: '/roadster2.mp4', poster: '/sedan.jpg' },
  suv: { mp4: '/roadster1.mp4', poster: '/Suv.jpg' },
  truck: { mp4: '/roadster3.mp4', poster: '/truck.jpg' },
}


/**
 * How the car photo from the database is shown over the video.
 *  true  -> framed card: works with any photo, the video stays visible around it.
 *  false -> floating cutout: ONLY for transparent PNG/WebP photos (no background).
 */
const FRAMED = true

const ORDER = ['sedan', 'suv', 'truck'] as const

/**
 * Pick the clip for a car. Uses the category when it matches, then tries the
 * car's name, and finally rotates through the three clips by position so the
 * section never ends up showing a single video.
 */
function pickKey(car: CarCard, index: number): keyof typeof MEDIA {
  const cat = String(car.category ?? '').toLowerCase().trim()
  const alias: Record<string, keyof typeof MEDIA> = {
    pickup: 'truck',
    cybertruck: 'truck',
    crossover: 'suv',
    saloon: 'sedan',
  }
  if (cat in MEDIA) return cat as keyof typeof MEDIA
  if (alias[cat]) return alias[cat]

  const name = `${car.title ?? ''} ${car.trim ?? ''}`.toLowerCase()
  if (/truck|cyber|pickup/.test(name)) return 'truck'
  if (/model x|model y|\bsuv\b/.test(name)) return 'suv'
  if (/model s|model 3|sedan|roadster/.test(name)) return 'sedan'

  return ORDER[index % ORDER.length]
}

/**
 * One full-screen cinematic "scene" per car.
 *
 * Phones: the portrait clip fills the whole screen behind the car.
 * Desktop: the clip plays sharp in a tall centered "film frame" over a blurred
 * ambient copy of itself, and the car photo overlaps the frame and breaks out
 * of it on both sides.
 */
function Scene({ car, index, total }: { car: CarCard; index: number; total: number }) {
  const wrap = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  const [colorIdx, setColorIdx] = useState(0)
  const [photoIdx, setPhotoIdx] = useState(0)
  const [videoReady, setVideoReady] = useState(false)
  const [allowVideo, setAllowVideo] = useState(false)
  const [posterOk, setPosterOk] = useState(true)

  // Only mount the <video> while the scene is within ~1 screen of the viewport
  const nearScreen = useInView(wrap, { margin: '100% 0px 100% 0px' })

  // No video for reduced-motion or data-saver users: they get the still poster
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection
    setAllowVideo(!reduce && !conn?.saveData)
  }, [reduce])

  const mediaKey = pickKey(car, index)
  const media = MEDIA[mediaKey]
  const showVideo = allowVideo && nearScreen

  // iOS/Safari autoplay needs `muted` set as a property, not just an attribute
  useEffect(() => {
    const v = videoRef.current
    if (!showVideo || !v) return
    v.muted = true
    if (v.readyState >= 2) setVideoReady(true)
    v.play().catch(() => {})
  }, [showVideo])

  useEffect(() => {
    if (!showVideo) setVideoReady(false)
  }, [showVideo])

  const color = car.colors[colorIdx]
  const photo = color.images[Math.min(photoIdx, color.images.length - 1)]
  const price = car.price + color.extra
  const subtitle = [car.trim, categoryLabel[String(car.category ?? '').toLowerCase().trim()]].filter(Boolean).join(' · ')
  const href = carHref(color)

  // 0 when the scene's top enters the screen, 1 when its pinned time is over
  const { scrollYProgress: p } = useScroll({
    target: wrap,
    offset: ['start end', 'end end'],
  })
  const wipe = useTransform(p, [0, 0.34], ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'])
  const videoScale = useTransform(p, [0, 1], [1.12, 1])
  const imgY = useTransform(p, [0, 0.42, 1], [110, 0, -30])
  const imgScale = useTransform(p, [0, 0.42, 1], [0.86, 1, 1.03])
  const titleY = useTransform(p, [0.12, 0.42], ['110%', '0%'])
  const infoOpacity = useTransform(p, [0.3, 0.5], [0, 1])
  const infoY = useTransform(p, [0.3, 0.5], [24, 0])
  const railScale = useTransform(p, [0.42, 1], [0, 1])

  const motionOff = !!reduce

  return (
    <div ref={wrap} id={`model-${car.id}`} className="relative h-[140svh]">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden bg-[#15171B] px-5 pb-6 pt-20 md:px-10 md:pt-24">
        {/* cinematic backdrop: wipes up on entry */}
        <motion.div
          aria-hidden
          style={motionOff ? undefined : { clipPath: wipe }}
          className="absolute inset-0 z-0"
        >
          {/* desktop only: blurred ambient fill either side of the film frame */}
          {posterOk && (
            <Image
              src={media.poster}
              alt=""
              fill
              sizes="100vw"
              onError={() => setPosterOk(false)}
              className="hidden scale-125 object-cover opacity-45 blur-3xl md:block"
            />
          )}

          <motion.div
            style={motionOff ? undefined : { scale: videoScale }}
            className="absolute inset-0 flex justify-center"
          >
            {/* full-bleed on phones, tall 9:16 frame on desktop */}
            <div className="relative h-full w-full overflow-hidden md:aspect-[9/16] md:w-auto md:shadow-[0_0_140px_rgba(0,0,0,0.7)]">
              {posterOk && (
                <Image
                  src={media.poster}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  priority={index === 0}
                  onError={() => setPosterOk(false)}
                  className="object-cover"
                />
              )}
              {showVideo && (
                <video
                  ref={videoRef}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  poster={media.poster}
                  onLoadedData={() => setVideoReady(true)}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                    videoReady ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <source src={media.mp4} type="video/mp4" />
                </video>
              )}
            </div>
          </motion.div>

          {/* depth gradients keep type and controls readable */}
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,9,11,0.5)_0%,rgba(8,9,11,0)_34%,rgba(8,9,11,0.35)_68%,rgba(8,9,11,0.8)_100%)]" />
        </motion.div>

        {/* glow in the selected paint color */}
        <AnimatePresence initial={false}>
          <motion.div
            key={color.hex}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="pointer-events-none absolute inset-0 z-[1] mix-blend-screen"
            style={{
              background: `radial-gradient(58% 52% at 50% 60%, color-mix(in srgb, ${color.hex} 38%, transparent), transparent 72%)`,
            }}
          />
        </AnimatePresence>

        {/* studio spotlight + floor light pool so dark cars never vanish */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(42% 34% at 50% 58%, rgba(255,255,255,0.2), transparent 70%), radial-gradient(38% 7% at 50% 80%, rgba(255,255,255,0.16), transparent 75%)',
          }}
        />

        {/* counter + progress rail */}
        <p className="absolute left-5 top-24 z-10 text-[11px] font-medium uppercase tracking-[0.35em] text-white/60 md:left-10 md:top-28">
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </p>
        <div
          aria-hidden
          className="absolute right-5 top-1/2 z-10 hidden h-28 w-px -translate-y-1/2 bg-white/20 md:right-10 md:block"
        >
          <motion.div
            style={motionOff ? { scaleY: 1 } : { scaleY: railScale }}
            className="h-full w-px origin-top bg-white"
          />
        </div>

        {/* name */}
        <div className="relative z-10 text-center">
          <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
            <motion.h2
              style={motionOff ? undefined : { y: titleY }}
              className="text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-[0.95] tracking-[-0.035em] text-white"
            >
              {car.title}
            </motion.h2>
          </span>
          {subtitle && (
            <p className="mt-2 text-[14px] text-white/65 md:text-base">{subtitle}</p>
          )}
        </div>

        {/* the car */}
        <motion.div
          style={motionOff ? undefined : { y: imgY, scale: imgScale }}
          className="relative z-[2] mx-auto my-2 min-h-0 w-full max-w-[1200px] flex-1"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={photo}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className={
                FRAMED
                  ? 'absolute inset-0 flex items-center justify-center px-1 pb-6 md:px-6'
                  : 'absolute inset-0'
              }
            >
              {FRAMED ? (
                /* framed: works with ANY photo (studio backgrounds included) and
                   leaves the video visible around it */
                <div className="relative h-full w-full max-w-[920px] overflow-hidden rounded-[20px] border border-white/20 bg-white/[0.06] shadow-[0_40px_90px_rgba(0,0,0,0.6)] backdrop-blur-md">
                  <Image
                    src={photo}
                    alt={`${car.title} in ${color.name}`}
                    fill
                    priority={index === 0}
                    sizes="(min-width: 1024px) 920px, 100vw"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
                </div>
              ) : (
                /* cutout: transparent PNG/WebP floats directly over the video */
                <Image
                  src={photo}
                  alt={`${car.title} in ${color.name}`}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  className="object-contain drop-shadow-[0_35px_45px_rgba(0,0,0,0.55)]"
                />
              )}
            </motion.div>
          </AnimatePresence>

          {color.images.length > 1 && (
            <div className="absolute inset-x-0 bottom-1 z-10 flex justify-center gap-2">
              {color.images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Photo ${i + 1} of ${color.images.length}`}
                  aria-current={i === photoIdx}
                  onClick={() => setPhotoIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1] ${
                    i === photoIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/35 hover:bg-white/70'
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
                  className={`h-7 w-7 rounded-full border border-white/25 transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1] ${
                    i === colorIdx ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0B0C0E]' : ''
                  }`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
            <p className="text-[13px] text-white/65" aria-live="polite">
              {color.name}
              {color.extra > 0 && ` · +${formatPrice(color.extra)}`}
            </p>
          </div>

          {/* price */}
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.25em] text-white/55">
              {color.extra > 0 ? `With ${color.name}` : 'Starting at'}
            </p>
            <motion.p
              key={price}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              aria-live="polite"
              className="text-3xl font-medium tabular-nums tracking-tight text-white md:text-4xl"
            >
              {formatPrice(price)}
            </motion.p>
          </div>

          {/* actions */}
          <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
            <Link
              href={href}
              className="flex h-10 min-w-[10rem] items-center justify-center rounded-[4px] bg-[#3E6AE1] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#3457b1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Order now
            </Link>
            <Link
              href={href}
              className="flex h-10 min-w-[10rem] items-center justify-center rounded-[4px] bg-white/10 px-6 text-[14px] font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)] backdrop-blur-md transition-colors hover:bg-white hover:text-[#171A20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1]"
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
        className="flex min-h-[60svh] flex-col items-center justify-center bg-[#0B0C0E] px-6 text-center text-white"
      >
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.4em] text-white/50">
          Showroom
        </p>
        <h2 className="text-4xl font-medium tracking-tight md:text-6xl">Arriving soon</h2>
        <p className="mt-4 max-w-md text-[15px] text-white/60">
          The first cars are being added. Check back shortly.
        </p>
      </section>
    )
  }

  return (
    <section id="models" aria-label="Models" className="relative bg-[#0B0C0E] text-white">
      {cars.map((car, i) => (
        <Scene key={car.id} car={car} index={i} total={cars.length} />
      ))}
    </section>
  )
}