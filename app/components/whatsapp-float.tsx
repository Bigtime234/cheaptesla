"use client"

import { MotionConfig, motion } from "motion/react"
import { Send } from "lucide-react"

const TELEGRAM_HREF = "https://t.me/iloveelonlife"

export default function TelegramFloat() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.a
        href={TELEGRAM_HREF}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with support on Telegram"
        initial={{ opacity: 0, scale: 0.8, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
        className="group fixed bottom-5 right-5 z-50 flex items-center outline-none md:bottom-6 md:right-6"
      >
        {/* Label slides out on hover or keyboard focus (desktop) */}
        <span className="pointer-events-none mr-3 hidden translate-x-2 whitespace-nowrap rounded-full bg-white/90 px-4 py-2 text-[13px] font-medium text-[#171A20] opacity-0 shadow-[0_8px_30px_-8px_rgba(0,0,0,0.35)] ring-1 ring-black/5 backdrop-blur-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:block">
          Chat with support
        </span>

        {/* Button */}
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#363a42] to-[#0c0d10] text-white shadow-[0_10px_30px_-6px_rgba(0,0,0,0.5)] ring-1 ring-white/25 transition-all duration-300 group-hover:scale-105 group-hover:ring-white/60 group-focus-visible:ring-2 group-focus-visible:ring-[#3E6AE1]">
          <Send
            size={22}
            strokeWidth={1.75}
            className="-translate-x-px translate-y-px transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </motion.a>
    </MotionConfig>
  )
}