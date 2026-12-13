"use client"

import type { Session } from "next-auth"
import { Logout } from "@/lib/actions/authgoogle"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import { ChevronRight, LogOut, Package, Settings } from "lucide-react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1]

// Each block of the menu rises in slightly after the one before it
const reveal = (i: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.05 + i * 0.05, duration: 0.45, ease: EASE },
})

const tileClass =
  "group flex cursor-pointer flex-col items-start gap-3 rounded-xl bg-[#F4F4F4] p-3.5 text-[14px] font-medium text-[#171A20] outline-none transition-all duration-300 focus:bg-[#171A20] focus:text-white data-[highlighted]:bg-[#171A20] data-[highlighted]:text-white"

export const UserButton = ({
  user,
  onAction,
}: Session & { onAction?: () => void }) => {
  const router = useRouter()

  if (!user) return null

  const initial = (user.name ?? user.email ?? "?").charAt(0).toUpperCase()

  const go = (path: string) => {
    router.push(path)
    onAction?.()
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {/* Dark avatar with a thin light ring: reads on the dark hero and on the white navbar */}
        <button
          aria-label="Account menu"
          className="group relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#363a42] to-[#0c0d10] text-[13px] font-semibold text-white shadow-[0_2px_10px_rgba(0,0,0,0.35)] outline-none ring-1 ring-white/35 transition-all duration-300 hover:scale-105 hover:ring-white/70 focus-visible:ring-2 focus-visible:ring-[#3E6AE1] data-[state=open]:scale-105 data-[state=open]:ring-2 data-[state=open]:ring-[#3E6AE1]"
        >
          <span className="relative h-full w-full overflow-hidden rounded-full">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name ?? "User"}
                fill
                sizes="36px"
                className="object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center">{initial}</span>
            )}
          </span>
          {/* signed-in dot */}
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={14}
        className="w-[21rem] overflow-hidden rounded-2xl border-0 bg-white/85 p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5 backdrop-blur-2xl"
      >
        {/* Profile card */}
        <motion.div
          {...reveal(0)}
          className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#23272e] via-[#171A20] to-black p-4 text-white"
        >
          {/* soft light sweep in the corner */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10 blur-2xl"
          />
          <div className="relative flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/10 text-[17px] font-semibold ring-2 ring-white/20">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? "User"}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium tracking-[-0.01em]">{user.name}</p>
              <p className="truncate text-[13px] text-white/60">{user.email}</p>
            </div>
          </div>
        </motion.div>

        {/* Quick actions */}
        <motion.div {...reveal(1)} className="mt-2 grid grid-cols-2 gap-2">
          <DropdownMenuItem onClick={() => go("/dashboard/orders")} className={tileClass}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#171A20] shadow-sm transition-transform duration-300 group-data-[highlighted]:scale-110">
              <Package size={16} strokeWidth={1.75} />
            </span>
            My Orders
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => go("/dashboard/settings")} className={tileClass}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#171A20] shadow-sm transition-transform duration-300 group-data-[highlighted]:rotate-45 group-data-[highlighted]:scale-110">
              <Settings size={16} strokeWidth={1.75} />
            </span>
            Settings
          </DropdownMenuItem>
        </motion.div>

        {/* Sign out */}
        <motion.div {...reveal(2)} className="mt-2">
          <DropdownMenuItem
            onClick={() => {
              Logout()
              onAction?.()
            }}
            className="group flex cursor-pointer items-center justify-between rounded-xl px-3.5 py-3 text-[14px] font-medium text-[#171A20] outline-none transition-colors duration-200 focus:bg-red-50 focus:text-red-600 data-[highlighted]:bg-red-50 data-[highlighted]:text-red-600"
          >
            <span className="flex items-center gap-3">
              <LogOut size={16} strokeWidth={1.75} />
              Sign Out
            </span>
            <ChevronRight
              size={16}
              className="-translate-x-1 opacity-0 transition-all duration-300 group-data-[highlighted]:translate-x-0 group-data-[highlighted]:opacity-100"
            />
          </DropdownMenuItem>
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}