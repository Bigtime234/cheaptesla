
import type { Metadata } from "next"
import { ArrowUpRight } from "lucide-react"
import StocksBoard from "./StocksBoard"
import { telegramLink } from "@/lib/stocks"

export const metadata: Metadata = {
  title: "Stocks | Cheap Tesla",
  description: "Live prices on Tesla and other leading stocks.",
}

export default function StocksPage() {
  const telegram = telegramLink("Hi, I'd like to buy some stock. Please send me the details.")

  return (
    <main className="min-h-screen bg-[#0B0C0E] text-white">
      {/* intro */}
      <section className="relative overflow-hidden px-6 pb-14 pt-36 md:px-10 md:pb-20 md:pt-44">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_20%_0%,rgba(62,106,225,0.22),transparent_70%),radial-gradient(50%_50%_at_90%_10%,rgba(255,255,255,0.05),transparent_70%)]"
        />
        <div className="relative mx-auto max-w-screen-xl">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.4em] text-white/60">
            Live market
          </p>
          <h1 className="max-w-4xl text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[0.98] tracking-[-0.035em]">
            Tesla and the stocks that move with it.
          </h1>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-white/70">
            Live prices, updated every minute. When you&apos;re ready to buy, message us on
            Telegram and we&apos;ll take it from there.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#prices"
              className="flex h-12 items-center justify-center rounded-[4px] bg-white px-8 text-[14px] font-medium text-[#171A20] transition-colors hover:bg-white/85"
            >
              See live prices
            </a>
            {telegram && (
              <a
                href={telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-[4px] border border-white/25 px-8 text-[14px] font-medium text-white transition-colors hover:bg-white/10"
              >
                Message us on Telegram
                <ArrowUpRight size={16} aria-hidden />
              </a>
            )}
          </div>
        </div>
      </section>

      <StocksBoard />

      {/* closing call to action */}
      <section aria-label="Contact us" className="px-6 pb-24 md:px-10">
        <div className="mx-auto flex max-w-screen-xl flex-col items-start justify-between gap-8 rounded-3xl border border-white/10 bg-[radial-gradient(70%_120%_at_100%_0%,rgba(62,106,225,0.22),transparent_60%),#101216] p-8 md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
              Ready when you are.
            </h2>
            <p className="mt-3 max-w-md text-[15px] text-white/70">
              Tell us which stock you want and we&apos;ll send you the details on Telegram.
            </p>
          </div>
          {telegram && (
            <a
              href={telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 shrink-0 items-center gap-2 rounded-[4px] bg-[#3E6AE1] px-8 text-[14px] font-medium text-white transition-colors hover:bg-[#3457b1]"
            >
              Chat on Telegram
              <ArrowUpRight size={16} aria-hidden />
            </a>
          )}
        </div>

        <p className="mx-auto mt-8 max-w-screen-xl text-[12px] leading-relaxed text-white/40">
          Prices come from Finnhub and may be delayed. This page is for information only and is
          not financial advice. Orders are handled by our team on Telegram.
        </p>
      </section>
    </main>
  )
}