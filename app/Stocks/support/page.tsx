import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, MessageCircle } from "lucide-react"

export const metadata: Metadata = { title: "Contact support | Cheap Tesla" }

const TELEGRAM = "https://t.me/iloveelonlife"

const NEXT = [
  { t: "Message support", d: "Open Telegram and tell us the stock and number of shares." },
  { t: "We review your order", d: "Our team checks the details and replies with next steps." },
  { t: "Get your share details", d: "Ask us anything about your shares along the way." },
]

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ symbol?: string; qty?: string }>
}) {
  const { symbol, qty } = await searchParams
  const ref = symbol ? `${symbol.toUpperCase().slice(0, 6)}${qty ? ` × ${qty.slice(0, 3)}` : ""}` : null
  const text = encodeURIComponent(
    `Hi, I just placed an order${ref ? ` for ${ref}` : ""}. I'd like more info about my shares.`
  )

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0B0C0E] px-6 pb-24 pt-32 text-white md:px-10 md:pt-40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(62,106,225,0.24),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-2xl">
        <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-white/60">
          Last step
        </p>
        <h1 className="mt-5 text-[clamp(2.6rem,6.5vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.035em]">
          Contact customer support.
        </h1>
        <p className="mt-6 max-w-md text-[16px] leading-relaxed text-white/70">
          For more information about your shares, message our support team on Telegram.
        </p>

        {ref && (
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-[12px] tracking-[0.15em] text-white/70">
            Order · {ref}
          </p>
        )}

        <ol className="mt-12 divide-y divide-white/10 overflow-hidden rounded-3xl border border-white/10 bg-[#101216]">
          {NEXT.map((s, i) => (
            <li key={s.t} className="flex gap-5 p-6">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 text-[12px] font-medium text-white/70">
                {i + 1}
              </span>
              <div>
                <p className="text-[15px] font-medium">{s.t}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-white/55">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={`${TELEGRAM}?text=${text}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] px-8 text-[14px] font-medium transition-colors hover:bg-[#3457b1]"
          >
            <MessageCircle size={16} aria-hidden />
            Chat on Telegram
            <ArrowUpRight size={16} aria-hidden />
          </a>
          <Link
            href="/Stocks"
            className="flex h-12 items-center justify-center rounded-[4px] border border-white/25 px-8 text-[14px] font-medium transition-colors hover:bg-white/10"
          >
            Back to stocks
          </Link>
        </div>
      </div>
    </main>
  )
}