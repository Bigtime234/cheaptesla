'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { ArrowUpRight, Bitcoin, Car, MapPin } from 'lucide-react'
import formatPrice from '@/lib/format-price'
import type { CarCard } from '@/lib/infer-types'

const EASE = [0.32, 0.72, 0, 1] as const

/**
 * One clip and one still per body type. The files live in /public.
 * To swap a clip later, replace the file (same name) or change the path here.
 */
const MEDIA = {
  sedan: { mp4: '/roadster2.mp4', poster: '/sedan.jpg' },
  suv: { mp4: '/roadster1.mp4', poster: '/Suv.jpg' },
  truck: { mp4: '/roadster3.mp4', poster: '/truck.jpg' },
} as const

type BodyKey = keyof typeof MEDIA
type Media = (typeof MEDIA)[BodyKey]

const BODY_TYPES: { key: BodyKey; label: string; line: string }[] = [
  { key: 'sedan', label: 'Sedan', line: 'Quiet, quick and easy every day.' },
  { key: 'suv', label: 'SUV', line: 'Room for everyone and everything.' },
  { key: 'truck', label: 'Truck', line: 'Built for whatever you throw at it.' },
]

const STATEMENT =
  'Find the electric car that fits your life, and have it delivered to all 50 states.'

const STEPS = [
  {
    icon: Car,
    title: 'Pick your car',
    text: 'Browse the lineup, choose a model, then choose your color.',
  },
  {
    icon: Bitcoin,
    title: 'Pay with Bitcoin',
    text: 'Scan the QR code or copy the wallet address. Your order is confirmed once the payment is verified.',
  },
  {
    icon: MapPin,
    title: 'We deliver',
    text: 'Delivery to all 50 states. The cost for your state is shown before you pay.',
  },
]

/** Video is off for reduced-motion and data-saver visitors; they get the still image. */
function useVideoAllowed() {
  const reduce = useReducedMotion()
  const [allowed, setAllowed] = useState(false)
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection
    setAllowed(!reduce && !conn?.saveData)
  }, [reduce])
  return allowed
}

/** A still image with a looping silent clip that fades in over it once it is ready. */
function Clip({
  media,
  play,
  sizes,
  priority = false,
  className = '',
}: {
  media: Media
  play: boolean
  sizes: string
  priority?: boolean
  className?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [posterOk, setPosterOk] = useState(true)

  // iOS/Safari autoplay needs `muted` set as a property, not just an attribute
  useEffect(() => {
    const v = ref.current
    if (!play || !v) return
    v.muted = true
    if (v.readyState >= 2) setReady(true)
    v.play().catch(() => {})
  }, [play])

  useEffect(() => {
    if (!play) setReady(false)
  }, [play])

  return (
    <div aria-hidden className={`absolute inset-0 ${className}`}>
      {posterOk && (
        <Image
          src={media.poster}
          alt=""
          fill
          priority={priority}
          sizes={sizes}
          onError={() => setPosterOk(false)}
          className="object-cover"
        />
      )}
      {play && (
        <video
          ref={ref}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          poster={media.poster}
          onLoadedData={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={media.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Statement: the words light up one by one as you scroll           */
/* ------------------------------------------------------------------ */

function Word({
  text,
  progress,
  from,
  to,
  off,
}: {
  text: string
  progress: MotionValue<number>
  from: number
  to: number
  off: boolean
}) {
  const opacity = useTransform(progress, [from, to], [0.16, 1])
  return (
    <motion.span style={off ? undefined : { opacity }} className="inline-block">
      {text}
    </motion.span>
  )
}

function Statement() {
  const wrap = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const videoAllowed = useVideoAllowed()
  const near = useInView(wrap, { margin: '100% 0px 100% 0px' })
  const { scrollYProgress: p } = useScroll({
    target: wrap,
    offset: ['start start', 'end end'],
  })
  const zoom = useTransform(p, [0, 1], [1.18, 1])
  const bar = useTransform(p, [0, 1], [0, 1])
  const words = STATEMENT.split(' ')
  const off = !!reduce

  return (
    <div ref={wrap} className="relative h-[230svh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden bg-[#0B0C0E] px-6 md:px-12">
        <motion.div
          style={off ? undefined : { scale: zoom }}
          className="absolute inset-0"
        >
          <Clip media={MEDIA.suv} play={videoAllowed && near} priority sizes="100vw" />
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-[#0B0C0E]/70" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_50%,transparent,rgba(11,12,14,0.85))]"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.4em] text-white/60">
            The showroom
          </p>
          <h2 className="text-[clamp(2.1rem,6.2vw,5.6rem)] font-medium leading-[1.04] tracking-[-0.035em] text-white">
            {words.map((w, i) => {
              const from = 0.04 + (i / words.length) * 0.62
              return (
                <span key={i}>
                  <Word text={w} progress={p} from={from} to={from + 0.1} off={off} />{' '}
                </span>
              )
            })}
          </h2>
        </div>

        <div
          aria-hidden
          className="absolute inset-x-6 bottom-8 z-10 h-px bg-white/15 md:inset-x-12"
        >
          <motion.div
            style={off ? { scaleX: 1 } : { scaleX: bar }}
            className="h-full origin-left bg-white"
          />
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Browse by body type: three living panels, counts from your data  */
/* ------------------------------------------------------------------ */

type Stat = { key: BodyKey; label: string; line: string; count: number; from: number | null }

function Panel({ s, index, play }: { s: Stat; index: number; play: boolean }) {
  const body = (
    <>
      <Clip
        media={MEDIA[s.key]}
        play={play}
        sizes="(min-width: 768px) 45vw, 80vw"
        className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35"
      />
      <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-8">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-medium uppercase tracking-[0.35em] text-white/80">
            {String(index + 1).padStart(2, '0')}
          </span>
          {s.count > 0 && (
            <span
              aria-hidden
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#171A20] transition-colors duration-300 group-hover:bg-[#3E6AE1] group-hover:text-white"
            >
              <ArrowUpRight
                size={18}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </span>
          )}
        </div>

        <div>
          <h3 className="text-[clamp(2.4rem,4vw,3.6rem)] font-medium leading-none tracking-[-0.035em] text-white">
            {s.label}
          </h3>
          <p className="mt-3 max-w-[16rem] text-[14px] text-white/80 md:max-w-xs md:translate-y-2 md:opacity-0 md:transition-all md:duration-500 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100">
            {s.line}
          </p>
          <p className="mt-4 text-[13px] text-white/90">
            {s.count > 0 ? (
              <>
                {s.count} {s.count === 1 ? 'model' : 'models'}
                {s.from !== null && <> · From {formatPrice(s.from)}</>}
              </>
            ) : (
              'Coming soon'
            )}
          </p>
        </div>
      </div>
    </>
  )

  const cls =
    'group relative h-[28rem] w-[78vw] max-w-[22rem] shrink-0 snap-center overflow-hidden rounded-3xl bg-[#15171B] md:h-auto md:w-auto md:max-w-none md:flex-[1_1_0%] md:transition-[flex-grow] md:duration-700 md:ease-[cubic-bezier(0.32,0.72,0,1)] md:focus-within:flex-[2.4_1_0%] md:hover:flex-[2.4_1_0%]'

  // A panel opens the grid below, already filtered to that body type
  return s.count > 0 ? (
    <Link href={`/?category=${s.key}#shop`} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

function BodyTypes({ cars }: { cars: CarCard[] }) {
  const ref = useRef<HTMLElement>(null)
  const videoAllowed = useVideoAllowed()
  const near = useInView(ref, { margin: '40% 0px 40% 0px' })

  const stats: Stat[] = BODY_TYPES.map((b) => {
    const list = cars.filter((c) => String(c.category).toLowerCase() === b.key)
    const from = list.length
      ? Math.min(...list.map((c) => c.price + Math.min(...c.colors.map((x) => x.extra))))
      : null
    return { ...b, count: list.length, from }
  })

  return (
    <section
      ref={ref}
      aria-label="Browse by body type"
      className="relative bg-[#0B0C0E] py-24 text-white md:py-32"
    >
      <div className="mx-auto max-w-screen-2xl px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.4em] text-white/60">
            Browse by body type
          </p>
          <h2 className="text-[clamp(2.6rem,6vw,5.5rem)] font-medium leading-none tracking-[-0.035em]">
            Pick your shape.
          </h2>
        </motion.div>
      </div>

      <div className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-4 [scrollbar-width:none] md:mx-auto md:mt-14 md:h-[36rem] md:max-w-screen-2xl md:overflow-visible md:px-10 md:pb-0 [&::-webkit-scrollbar]:hidden">
        {stats.map((s, i) => (
          <Panel key={s.key} s={s} index={i} play={videoAllowed && near} />
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 3. How it works: three honest steps                                 */
/* ------------------------------------------------------------------ */

function Steps() {
  return (
    <section
      aria-label="How it works"
      className="relative bg-[#101216] py-24 text-white md:py-32"
    >
      <div className="mx-auto max-w-screen-xl px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: EASE }}
          className="mb-16 md:mb-20"
        >
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.4em] text-white/60">
            How it works
          </p>
          <h2 className="text-[clamp(2.6rem,6vw,5.5rem)] font-medium leading-none tracking-[-0.035em]">
            Three steps.
          </h2>
        </motion.div>

        <div className="relative grid gap-14 md:grid-cols-3 md:gap-10">
          {/* line that draws itself across the steps */}
          <motion.div
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-20%' }}
            transition={{ duration: 1.4, ease: EASE }}
            className="absolute left-[8%] right-[8%] top-7 hidden h-px origin-left bg-white/20 md:block"
          />

          {STEPS.map((step, i) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.8, delay: i * 0.12, ease: EASE }}
                className="relative"
              >
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-[#101216]">
                  <Icon size={22} aria-hidden />
                </span>
                <p
                  aria-hidden
                  className="mt-8 text-[5rem] font-medium leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]"
                >
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-4 text-2xl font-medium tracking-tight">{step.title}</h3>
                <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/70">
                  {step.text}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Closing: one clear next step                                     */
/* ------------------------------------------------------------------ */

function Closing() {
  return (
    <section
      aria-label="Start browsing"
      className="relative flex min-h-[80svh] items-center justify-center overflow-hidden bg-[#0B0C0E] px-6 py-24 text-center text-white"
    >
      <Clip media={MEDIA.sedan} play={false} sizes="100vw" className="scale-110 blur-sm" />
      <div aria-hidden className="absolute inset-0 bg-[#0B0C0E]/75" />

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative z-10 max-w-3xl"
      >
        <h2 className="text-[clamp(2.6rem,7vw,6rem)] font-medium leading-[0.98] tracking-[-0.035em]">
          Your next car is waiting.
        </h2>
        <p className="mx-auto mt-5 max-w-md text-[15px] text-white/70">
          Delivery to all 50 states. Pay with Bitcoin.
        </p>
        <Link
          href="/#shop"
          className="mt-10 inline-flex h-12 items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-8 text-[14px] font-medium text-white transition-colors hover:bg-[#3457b1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          See all models
          <ArrowUpRight size={16} aria-hidden />
        </Link>
      </motion.div>
    </section>
  )
}

export default function ModelSections({ cars }: { cars: CarCard[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <div id="models" className="relative bg-[#0B0C0E] text-white">
        <Statement />
        <BodyTypes cars={cars} />
        <Steps />
        <Closing />
      </div>
    </MotionConfig>
  )
}