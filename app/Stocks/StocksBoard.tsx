"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import { ArrowDownRight, ArrowUpRight, RefreshCw, Send } from "lucide-react"
import {
  FEATURED_SYMBOL,
  STOCKS,
  telegramLink,
  type Quote,
  type StockGroup,
  type StockInfo,
} from "@/lib/stocks"
import Tradingview from "./Tradingview"

const EASE = [0.32, 0.72, 0, 1] as const
const REFRESH_MS = 60_000
const MARKET_OPEN_WITHIN_SECONDS = 20 * 60

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const signedPct = (n: number) => `${n >= 0 ? "+" : "-"}${Math.abs(n).toFixed(2)}%`

type Tab = "all" | StockGroup
const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ev", label: "EV & Auto" },
  { key: "tech", label: "Tech" },
]

type Status = "loading" | "ready" | "error"

/** Loads the prices now, every minute, and again when the visitor comes back to the tab. */
function useQuotes() {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({})
  const [status, setStatus] = useState<Status>("loading")
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/stocks")
      if (!res.ok) throw new Error("bad response")
      const data = (await res.json()) as { quotes: Quote[]; updatedAt: number }
      setQuotes(Object.fromEntries(data.quotes.map((q) => [q.symbol, q])))
      setUpdatedAt(data.updatedAt)
      setStatus("ready")
    } catch {
      // if a refresh fails, keep showing the last prices instead of blanking the page
      setStatus((prev) => (prev === "ready" ? "ready" : "error"))
    }
  }, [])

  useEffect(() => {
    load()
    const visible = () => document.visibilityState === "visible"
    const id = setInterval(() => visible() && load(), REFRESH_MS)
    const onVisible = () => visible() && load()
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [load])

  return { quotes, status, updatedAt, reload: load }
}

/** The price, flashing green or red for a moment when it moves. */
function Price({ value, className = "" }: { value: number; className?: string }) {
  const prev = useRef(value)
  const dir = value > prev.current ? "up" : value < prev.current ? "down" : null
  useEffect(() => {
    prev.current = value
  }, [value])

  return (
    <motion.span
      key={value}
      initial={dir ? { color: dir === "up" ? "#34d399" : "#f87171" } : false}
      animate={{ color: "#ffffff" }}
      transition={{ duration: 1.6 }}
      className={`tabular-nums ${className}`}
    >
      {usd.format(value)}
    </motion.span>
  )
}

function Change({ q }: { q: Quote }) {
  const up = q.changePct >= 0
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums ${
        up ? "bg-emerald-400/10 text-emerald-300" : "bg-red-400/10 text-red-300"
      }`}
    >
      {up ? <ArrowUpRight size={13} aria-hidden /> : <ArrowDownRight size={13} aria-hidden />}
      {signedPct(q.changePct)}
    </span>
  )
}

function RangeBar({ q }: { q: Quote }) {
  const span = q.high - q.low
  const pos = span > 0 ? Math.min(100, Math.max(0, ((q.price - q.low) / span) * 100)) : 50
  return (
    <div>
      <div className="relative h-1 rounded-full bg-white/10">
        <span
          style={{ left: `${pos}%` }}
          className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.12)]"
        />
      </div>
      <div className="mt-2 flex justify-between text-[11px] tabular-nums text-white/50">
        <span>{usd.format(q.low)}</span>
        <span>Day range</span>
        <span>{usd.format(q.high)}</span>
      </div>
    </div>
  )
}

/** Opens Telegram with the stock and price already typed into the message. */
function BuyButton({ info, q, large = false }: { info: StockInfo; q?: Quote; large?: boolean }) {
  const message = `Hi, I'd like to buy ${info.name} (${info.symbol}) stock${
    q ? `, currently about ${usd.format(q.price)}` : ""
  }. Please send me the details.`
  const href = telegramLink(message)
  const base = `flex w-full items-center justify-center gap-2 rounded-[4px] font-medium transition-colors ${
    large ? "h-12 text-[15px]" : "h-11 text-[14px]"
  }`

  if (!href) {
    return (
      <span
        aria-disabled="true"
        title="Telegram link not set"
        className={`${base} cursor-not-allowed bg-white/10 text-white/40`}
      >
        <Send size={15} aria-hidden />
        Buy on Telegram
      </span>
    )
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Buy ${info.name} on Telegram`}
      className={`${base} bg-[#3E6AE1] text-white hover:bg-[#3457b1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
    >
      <Send size={15} aria-hidden />
      Buy on Telegram
    </a>
  )
}

const bar = "inline-block animate-pulse rounded bg-white/10"

function StockCard({ info, q, index }: { info: StockInfo; q?: Quote; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.08, ease: EASE }}
      className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-[#101216] p-6 transition-colors duration-300 hover:border-white/25"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[12px] font-semibold tracking-wide"
          >
            {info.symbol}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-medium">{info.name}</h3>
            <p className="text-[12px] tracking-[0.2em] text-white/50">{info.symbol}</p>
          </div>
        </div>
        {q && <Change q={q} />}
      </div>

      <p className="mt-6 text-[2rem] font-medium leading-none tracking-tight">
        {q ? <Price value={q.price} /> : <span className={`${bar} h-8 w-32`} aria-label="Loading price" />}
      </p>

      <div className="mt-5">
        {q ? <RangeBar q={q} /> : <span className={`${bar} h-8 w-full`} />}
      </div>

      <div className="mt-6">
        <BuyButton info={info} q={q} />
      </div>
    </motion.article>
  )
}

function FeaturedCard({ info, q }: { info: StockInfo; q?: Quote }) {
  const stats = q
    ? [
        ["Open", q.open],
        ["Previous close", q.prevClose],
        ["Day high", q.high],
        ["Day low", q.low],
      ]
    : []

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className="grid overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(80%_100%_at_0%_0%,rgba(62,106,225,0.16),transparent_60%),#101216] lg:grid-cols-[1.05fr_1fr]"
    >
      <div className="flex flex-col p-7 md:p-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-white/50">
          Featured · {info.symbol}
        </p>
        <h2 className="mt-3 text-3xl font-medium tracking-tight md:text-4xl">{info.name}</h2>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <p className="text-[clamp(2.8rem,6vw,4.5rem)] font-medium leading-none tracking-[-0.03em]">
            {q ? <Price value={q.price} /> : <span className={`${bar} h-14 w-56`} aria-label="Loading price" />}
          </p>
          {q && <Change q={q} />}
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6">
          {stats.map(([label, value]) => (
            <div key={label as string}>
              <dt className="text-[12px] text-white/50">{label}</dt>
              <dd className="mt-1 text-[15px] font-medium tabular-nums">
                {usd.format(value as number)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto pt-8">
          <BuyButton info={info} q={q} large />
        </div>
      </div>

      <div className="h-[20rem] border-t border-white/10 p-2 lg:h-auto lg:min-h-[26rem] lg:border-l lg:border-t-0">
        <Tradingview symbol={info.tv} />
      </div>
    </motion.div>
  )
}

export default function StocksBoard() {
  const { quotes, status, updatedAt, reload } = useQuotes()
  const [tab, setTab] = useState<Tab>("all")

  const featured = STOCKS.find((s) => s.symbol === FEATURED_SYMBOL) ?? STOCKS[0]
  const list = STOCKS.filter(
    (s) => s.symbol !== featured.symbol && (tab === "all" || s.group === tab)
  )

  const latestTrade = Math.max(0, ...Object.values(quotes).map((q) => q.time))
  const marketOpen =
    latestTrade > 0 && Date.now() / 1000 - latestTrade < MARKET_OPEN_WITHIN_SECONDS
  const updated = updatedAt
    ? new Date(updatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    : null

  return (
    <section
      id="prices"
      aria-label="Live prices"
      className="mx-auto max-w-screen-xl px-6 pb-24 md:px-10"
    >
      {status === "error" && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-[14px] text-white/80"
        >
          <span>We can&apos;t load live prices right now. You can still message us to buy.</span>
          <button
            type="button"
            onClick={reload}
            className="rounded-full border border-white/25 px-4 py-1.5 text-[13px] font-medium transition-colors hover:bg-white hover:text-[#171A20]"
          >
            Try again
          </button>
        </div>
      )}

      <FeaturedCard info={featured} q={quotes[featured.symbol]} />

      <div className="mt-14 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Stock type" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full border px-5 py-2 text-[13px] font-medium transition-colors duration-300 ${
                tab === t.key
                  ? "border-white bg-white text-[#171A20]"
                  : "border-white/20 text-white/80 hover:border-white/60"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[12px] text-white/60" role="status">
          {status === "ready" && (
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className={`h-2 w-2 rounded-full ${
                  marketOpen ? "animate-pulse bg-emerald-400" : "bg-white/30"
                }`}
              />
              {marketOpen ? "Market open" : "Market closed · showing last prices"}
              {updated && <span className="text-white/40">· Updated {updated}</span>}
            </span>
          )}
          <button
            type="button"
            onClick={reload}
            aria-label="Refresh prices"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 transition-colors hover:bg-white hover:text-[#171A20]"
          >
            <RefreshCw size={14} aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s, i) => (
          <StockCard key={s.symbol} info={s} q={quotes[s.symbol]} index={i} />
        ))}
      </div>
    </section>
  )
}