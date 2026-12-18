import { STOCKS, type Quote } from "@/lib/stocks"

/**
 * Live prices for every stock in lib/stocks.ts.
 * The Finnhub key stays on the server and is never sent to the browser.
 * Each price is cached for 60 seconds, so many visitors cost only one
 * request per stock per minute (Finnhub's free plan allows 60 per minute).
 */
export async function GET() {
  const key = process.env.FINNHUB_API_KEY
  if (!key) {
    return Response.json({ error: "Prices are not set up yet" }, { status: 503 })
  }

  const results = await Promise.allSettled(
    STOCKS.map(async (s): Promise<Quote> => {
      const res = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(s.symbol)}`,
        { headers: { "X-Finnhub-Token": key }, next: { revalidate: 60 } }
      )
      if (!res.ok) throw new Error(`Finnhub ${res.status}`)
      const q = await res.json()
      // Finnhub answers 0 for a symbol it doesn't know
      if (!q || typeof q.c !== "number" || q.c <= 0) throw new Error("No price")
      return {
        symbol: s.symbol,
        price: q.c,
        change: q.d ?? 0,
        changePct: q.dp ?? 0,
        open: q.o ?? q.c,
        high: q.h ?? q.c,
        low: q.l ?? q.c,
        prevClose: q.pc ?? q.c,
        time: q.t ?? 0,
      }
    })
  )

  // One stock failing must not take the others down with it
  const quotes = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []))
  if (quotes.length === 0) {
    return Response.json({ error: "Prices are unavailable right now" }, { status: 502 })
  }

  return Response.json(
    { quotes, updatedAt: Date.now() },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
  )
}