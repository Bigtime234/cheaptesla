"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, Check, Copy, Minus, Plus, ShieldAlert } from "lucide-react"
import { STOCKS } from "@/lib/stocks"

const EASE = [0.32, 0.72, 0, 1] as const
const PROCESS_MS = 4000
const BTC_ADDRESS = "bc1qe9nrt4jvqvhmr7g4xk2n3fuxt7auh84clr8ele"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const STEPS = ["Select", "Pay", "Support"]

function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-3" aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex items-center gap-3">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-medium transition-colors duration-500 ${
                done
                  ? "bg-white text-[#171A20]"
                  : active
                  ? "bg-[#3E6AE1] text-white"
                  : "border border-white/20 text-white/40"
              }`}
            >
              {done ? <Check size={12} aria-hidden /> : i + 1}
            </span>
            <span
              className={`text-[12px] uppercase tracking-[0.25em] ${
                active ? "text-white" : "text-white/40"
              }`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && <span aria-hidden className="h-px w-6 bg-white/15 sm:w-10" />}
          </li>
        )
      })}
    </ol>
  )
}

function PayInner() {
  const router = useRouter()
  const params = useSearchParams()
  const symbol = params.get("symbol") ?? "TSLA"
  const unit = Number(params.get("price")) || 0
  const info = STOCKS.find((s) => s.symbol === symbol) ?? STOCKS[0]

  const [qty, setQty] = useState(1)
  const [copied, setCopied] = useState(false)
  const [processing, setProcessing] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
      if (copyTimer.current) clearTimeout(copyTimer.current)
    },
    []
  )

  const total = unit * qty

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BTC_ADDRESS)
    } catch {
      // Fallback for older browsers / non-secure contexts
      const el = document.createElement("textarea")
      el.value = BTC_ADDRESS
      el.style.position = "fixed"
      el.style.opacity = "0"
      document.body.appendChild(el)
      el.select()
      document.execCommand("copy")
      document.body.removeChild(el)
    }
    setCopied(true)
    if (copyTimer.current) clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 2500)
  }

  const complete = () => {
    if (processing) return
    setProcessing(true)
    timer.current = setTimeout(
      () => router.push(`/Stocks/support?symbol=${info.symbol}&qty=${qty}`),
      PROCESS_MS
    )
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0B0C0E] px-6 pb-24 pt-32 text-white md:px-10 md:pt-40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(60%_60%_at_20%_0%,rgba(62,106,225,0.22),transparent_70%),radial-gradient(40%_50%_at_95%_5%,rgba(255,255,255,0.05),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-screen-lg">
        <Link
          href="/Stocks"
          className="mb-8 inline-flex items-center gap-2 text-[13px] text-white/60 transition-colors hover:text-white"
        >
          <ArrowLeft size={14} aria-hidden /> Back to stocks
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <Stepper current={1} />
          <h1 className="mt-8 text-[clamp(2.4rem,5.5vw,4rem)] font-medium leading-[1] tracking-[-0.035em]">
            Complete your order.
          </h1>
        </motion.div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          {/* payment */}
          <motion.section
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
            className="rounded-3xl border border-white/10 bg-[radial-gradient(80%_60%_at_0%_0%,rgba(62,106,225,0.12),transparent_60%),#101216] p-6 md:p-9"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-white/50">
                Pay with Bitcoin
              </p>
              <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] tracking-[0.2em] text-white/60">
                BTC · Bitcoin network
              </span>
            </div>

            <div className="mt-8">
              <div className="relative mx-auto aspect-square w-full max-w-[250px] overflow-hidden rounded-2xl bg-white p-3">
                <Image
                  src="/jubel-tesla-btcqrcode.jpg"
                  alt="Bitcoin wallet QR code"
                  fill
                  className="object-contain p-3"
                  sizes="250px"
                  priority
                />
              </div>
            </div>

            <div className="my-8 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">
                Or copy address
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/15 bg-black/40">
              <p className="select-all break-all px-5 py-5 font-mono text-[14px] leading-snug text-white sm:text-[15px]">
                {BTC_ADDRESS}
              </p>
              <button
                type="button"
                onClick={copy}
                className={`flex h-12 w-full items-center justify-center gap-2 border-t border-white/10 text-[13px] font-medium transition-colors duration-300 ${
                  copied ? "bg-white text-[#171A20]" : "hover:bg-white/10"
                }`}
              >
                {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                {copied ? "Address copied" : "Copy address"}
              </button>
            </div>

            <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] p-4">
              <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-300" aria-hidden />
              <p className="text-[12.5px] leading-relaxed text-amber-100/90">
                Send Bitcoin (BTC) only, on the Bitcoin network. Sending any other coin or using
                another network will result in permanent loss. Convert your order total at the
                current BTC rate before sending.
              </p>
            </div>
          </motion.section>

          {/* summary */}
          <motion.aside
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
            className="h-fit rounded-3xl border border-white/10 bg-[#101216] p-6 md:p-8 lg:sticky lg:top-28"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-white/50">
              Order summary
            </p>

            <div className="mt-6 flex items-center gap-4">
              <span
                aria-hidden
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[12px] font-semibold tracking-wide"
              >
                {info.symbol}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-medium">{info.name}</p>
                <p className="text-[12px] tabular-nums text-white/50">
                  {unit ? `${usd.format(unit)} per share` : "Price shown at checkout"}
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-6">
              <span className="text-[13px] text-white/60">Shares</span>
              <div className="flex items-center gap-1 rounded-full border border-white/15 p-1">
                <button
                  type="button"
                  aria-label="Fewer shares"
                  disabled={qty <= 1 || processing}
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10 disabled:opacity-30"
                >
                  <Minus size={14} aria-hidden />
                </button>
                <span className="w-8 text-center text-[14px] font-medium tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="More shares"
                  disabled={processing}
                  onClick={() => setQty((n) => Math.min(999, n + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10 disabled:opacity-30"
                >
                  <Plus size={14} aria-hidden />
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-6">
              <span className="text-[13px] text-white/60">Estimated total</span>
              <span className="text-[2rem] font-medium leading-none tracking-tight tabular-nums">
                {unit ? usd.format(total) : "—"}
              </span>
            </div>

            <button
              type="button"
              onClick={complete}
              disabled={processing}
              className="relative mt-8 flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-[4px] bg-[#3E6AE1] text-[15px] font-medium text-white transition-colors hover:bg-[#3457b1] disabled:hover:bg-[#3E6AE1]"
            >
              {processing && (
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 left-0 bg-white/20"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: PROCESS_MS / 1000, ease: "linear" }}
                />
              )}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={processing ? "p" : "i"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="relative flex items-center gap-3"
                >
                  {processing ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Processing…
                    </>
                  ) : (
                    "I've completed payment"
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </motion.aside>
        </div>
      </div>
    </main>
  )
}

export default function PayPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#0B0C0E]" />}>
      <PayInner />
    </Suspense>
  )
}