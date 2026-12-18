
"use client"

import { useEffect, useRef } from "react"

/** A small TradingView price chart for one symbol, styled to sit on a dark card. */
export default function Tradingview({ symbol = "NASDAQ:TSLA" }: { symbol?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    el.innerHTML = ""
    const widget = document.createElement("div")
    widget.className = "tradingview-widget-container__widget h-full w-full"
    el.appendChild(widget)

    const s = document.createElement("script")
    s.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js"
    s.async = true
    s.innerHTML = JSON.stringify({
      symbol,
      width: "100%",
      height: "100%",
      locale: "en",
      dateRange: "1M",
      colorTheme: "dark",
      isTransparent: true,
      autosize: true,
      largeChartUrl: "",
    })
    el.appendChild(s)

    return () => {
      el.innerHTML = ""
    }
  }, [symbol])

  return <div ref={ref} className="tradingview-widget-container h-full w-full" />
}