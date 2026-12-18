export type StockGroup = "ev" | "tech"

export type StockInfo = {
  symbol: string // as Finnhub knows it
  name: string
  group: StockGroup
  tv: string // symbol for the TradingView chart
}

/** The stocks shown on the Stocks page. Add or remove lines to change the list. */
export const STOCKS: StockInfo[] = [
  { symbol: "TSLA", name: "Tesla", group: "ev", tv: "NASDAQ:TSLA" },
  { symbol: "RIVN", name: "Rivian", group: "ev", tv: "NASDAQ:RIVN" },
  { symbol: "LCID", name: "Lucid Group", group: "ev", tv: "NASDAQ:LCID" },
  { symbol: "NIO", name: "NIO", group: "ev", tv: "NYSE:NIO" },
  { symbol: "F", name: "Ford", group: "ev", tv: "NYSE:F" },
  { symbol: "GM", name: "General Motors", group: "ev", tv: "NYSE:GM" },
  { symbol: "NVDA", name: "NVIDIA", group: "tech", tv: "NASDAQ:NVDA" },
  { symbol: "AAPL", name: "Apple", group: "tech", tv: "NASDAQ:AAPL" },
  { symbol: "MSFT", name: "Microsoft", group: "tech", tv: "NASDAQ:MSFT" },
  { symbol: "AMZN", name: "Amazon", group: "tech", tv: "NASDAQ:AMZN" },
]

/** The big card at the top of the page. */
export const FEATURED_SYMBOL = "TSLA"

export type Quote = {
  symbol: string
  price: number
  change: number // in dollars, since yesterday's close
  changePct: number // in percent
  open: number
  high: number
  low: number
  prevClose: number
  time: number // unix seconds of the last trade
}

/**
 * Your Telegram link, for example https://t.me/yourname
 * Put it in .env.local as NEXT_PUBLIC_TELEGRAM_URL and restart the dev server.
 */
export const TELEGRAM_URL = process.env.NEXT_PUBLIC_TELEGRAM_URL ?? ""

/**
 * The link a "Buy" button opens. For a username link the message is already
 * typed in the chat; invite links can't do that, so they open as they are.
 * Returns null when no valid Telegram link is set.
 */
export function telegramLink(message: string, base: string = TELEGRAM_URL): string | null {
  let url = base.trim()
  if (url.startsWith("@")) url = `https://t.me/${url.slice(1)}`
  url = url.replace(/\/+$/, "")
  if (!/^https:\/\/(t|telegram)\.me\/\S+$/i.test(url)) return null

  if (/^https:\/\/(t|telegram)\.me\/[A-Za-z0-9_]{4,}$/i.test(url)) {
    return `${url}?text=${encodeURIComponent(message)}`
  }
  return url
}