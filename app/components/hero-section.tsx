'use client'

import { useEffect, useRef, useState } from 'react'
import { MotionConfig, motion, useReducedMotion, type Variants } from 'motion/react'

/* ---------- Edit this block to change the hero ---------- */
// Placeholder specs and prices: replace with your real data.
const HERO = {
  name: 'Cybertruck',
  line: 'Stainless steel exoskeleton. Tri-motor power. Room for five.',
  video: '/hero.mp4',
  poster: '/hero-poster.jpg',
  cue: 'Scroll to explore',
  stats: [
    { to: 325, suffix: ' mi', decimals: 0, label: 'Range (est.)' },
    { to: 2.6, suffix: ' s', decimals: 1, label: '0–60 mph' },
    { to: 79990, prefix: '$', decimals: 0, label: 'Starting price' },
  ],
}

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1]

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.35 } },
}

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
}

const maskUp: Variants = {
  hidden: { y: '110%' },
  show: { y: 0, transition: { duration: 1.1, ease: EASE } },
}

/* ---------- Count-up number ---------- */
function CountUp({
  to,
  decimals = 0,
  prefix = '',
  suffix = '',
  delay = 0.9,
  duration = 1.8,
  skip = false,
}: {
  to: number
  decimals?: number
  prefix?: string
  suffix?: string
  delay?: number
  duration?: number
  skip?: boolean
}) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (skip) {
      setValue(to)
      return
    }
    let raf = 0
    const start = performance.now() + delay * 1000
    const tick = (now: number) => {
      const p = Math.min(Math.max((now - start) / (duration * 1000), 0), 1)
      setValue(to * (1 - Math.pow(1 - p, 4))) // ease-out quart
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, delay, duration, skip])

  const fmt = (n: number) =>
    `${prefix}${n.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`

  return (
    <>
      <span aria-hidden className="tabular-nums">
        {fmt(value)}
      </span>
      <span className="sr-only">{fmt(to)}</span>
    </>
  )
}

/* ---------- Hero ---------- */
export default function HeroSection() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [fading, setFading] = useState(false)
  const reduce = useReducedMotion()

  // Play only while the hero is on screen; show the poster only if the person prefers reduced motion.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = true // some browsers ignore the muted attribute alone, and block autoplay without it
    if (reduce) {
      v.pause()
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.15 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [reduce])

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  // The clip's end doesn't match its start, so dip to black before restarting instead of a hard loop cut.
  const handleEnded = () => {
    setFading(true)
    timer.current = setTimeout(() => {
      const v = videoRef.current
      if (!v) return
      v.currentTime = 0
      v.play().catch(() => {})
      setFading(false)
    }, 500)
  }

  // Scrolls to whatever sits right below the hero.
  const handleScroll = () => {
    window.scrollTo({ top: window.innerHeight, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="hero-title"
        className="relative h-svh min-h-[620px] overflow-hidden bg-black text-white"
      >
        {/* Video: full-bleed on phones (the clip is portrait), right-hand panel on desktop */}
        <motion.div
          className="absolute inset-0 lg:left-auto lg:w-[56%]"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
        >
          <video
            ref={videoRef}
            src={HERO.video}
            poster={HERO.poster}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            onEnded={handleEnded}
            className={`h-full w-full object-cover transition-opacity duration-500 ${
              fading ? 'opacity-0' : 'opacity-100'
            }`}
          />
          {/* blends the video's left edge into the black text side */}
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-black via-black/25 to-transparent lg:block" />
          {/* keeps text readable at the bottom on phones */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/35 lg:from-black/50 lg:via-transparent" />
        </motion.div>

        {/* Content */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-screen-2xl flex-col justify-end px-5 pb-8 md:px-8 lg:justify-center lg:pb-0">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-[40rem]"
          >
            <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
              <motion.h1
                id="hero-title"
                variants={maskUp}
                className="text-[clamp(3rem,6.4vw,6.5rem)] font-medium leading-[0.95] tracking-[-0.035em]"
              >
                {HERO.name}
              </motion.h1>
            </span>

            <motion.p
              variants={rise}
              className="mt-4 max-w-md text-[15px] leading-relaxed text-white/75 md:text-base"
            >
              {HERO.line}
            </motion.p>

            {/* Scroll cue: no link needed, scrolls to the next section */}
            <motion.div variants={rise} className="mt-8">
              <button
                type="button"
                onClick={handleScroll}
                className="group inline-flex items-center gap-4 text-[12px] font-medium uppercase tracking-[0.2em] text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span className="relative block h-12 w-px overflow-hidden bg-white/25">
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-1/2 bg-white"
                    animate={reduce ? undefined : { y: ['-100%', '200%'] }}
                    transition={{
                      duration: 1.8,
                      ease: 'easeInOut',
                      repeat: Infinity,
                      repeatDelay: 0.4,
                    }}
                  />
                </span>
                {HERO.cue}
              </button>
            </motion.div>

            <motion.dl
              variants={rise}
              className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-5 lg:mt-14 lg:max-w-lg"
            >
              {HERO.stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-[12px] text-white/60 md:text-[13px]">{s.label}</dt>
                  <dd className="text-xl font-medium md:text-2xl">
                    <CountUp
                      to={s.to}
                      decimals={s.decimals}
                      prefix={'prefix' in s ? s.prefix : ''}
                      suffix={'suffix' in s ? s.suffix : ''}
                      skip={!!reduce}
                    />
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}