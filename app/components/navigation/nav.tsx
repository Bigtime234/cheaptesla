'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, LogIn, LogOut, Menu, X } from 'lucide-react'
import type { Session } from 'next-auth'
import { Logout } from '@/lib/actions/authgoogle'
import CartDrawer from '../cart/cart-drawer'
import { UserButton } from './user-button'

interface NavProps {
  session: Session | null
}

/* Desktop navbar link (center). */
const NAV_LINKS = [{ label: 'Stocks', href: '/stocks' }]

/* Side menu links (mobile only). */
const SIDE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Stocks', href: '/Stocks' },
]

const EASE = [0.32, 0.72, 0, 1] as const

export default function Nav({ session }: NavProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  /* scroll state */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* close the mobile menu if the viewport grows to desktop size */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  /* lock body scroll + Esc to close while the side menu is open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const solid = scrolled || menuOpen
  const textColor = solid ? 'text-[#171A20]' : 'text-white'
  const iconBtn = `grid h-10 w-10 place-items-center rounded-md transition-colors duration-300 ${
    solid ? 'hover:bg-black/5' : 'hover:bg-white/15'
  }`

  const user = session?.user
  const initial = (user?.name ?? user?.email ?? '?').charAt(0).toUpperCase()

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] transition-[background-color,backdrop-filter] duration-500 ${
          solid ? 'bg-white/90 backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-black/35 to-transparent transition-opacity duration-500 ${
            solid ? 'opacity-0' : 'opacity-100'
          }`}
        />

        <div className="relative mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 md:h-16 md:px-8">
          <Link
            href="/"
            aria-label="Home"
            className={`text-[17px] font-semibold uppercase tracking-[0.5em] transition-colors duration-300 md:text-[19px] ${textColor}`}
          >
            Tesla
          </Link>

          {/* Desktop link (hidden on mobile) */}
          <nav
            aria-label="Primary"
            className="absolute left-1/2 hidden -translate-x-1/2 md:block"
          >
            {NAV_LINKS.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className={`group relative px-4 py-2 text-[14px] font-medium transition-colors duration-300 ${textColor}`}
              >
                {label}
                <span
                  aria-hidden
                  className="absolute inset-x-4 bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
              </Link>
            ))}
          </nav>

          <div className={`flex items-center gap-0.5 ${textColor}`}>
            {session && (
              <div className="flex h-10 items-center px-1">
                <CartDrawer />
              </div>
            )}

            {!session ? (
              <Link href="/login" aria-label="Sign in" className={iconBtn}>
                <LogIn size={20} strokeWidth={1.75} />
              </Link>
            ) : (
              <div className="flex h-10 items-center px-1">
                <UserButton expires={session?.expires ?? ''} user={session?.user} />
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={`${iconBtn} md:hidden`}
            >
              <Menu size={22} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Side menu (mobile only) */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm md:hidden"
            />

            <motion.aside
              key="panel"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.5, ease: EASE }}
              className="fixed right-0 top-0 z-[120] flex h-dvh w-full max-w-[22rem] flex-col bg-white px-7 pb-7 pt-4 text-[#171A20] shadow-2xl md:hidden"
            >
              {/* Top bar */}
              <div className="flex h-10 items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#171A20]/40">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="grid h-10 w-10 place-items-center rounded-full transition-all duration-300 hover:rotate-90 hover:bg-black/5"
                >
                  <X size={20} strokeWidth={1.75} />
                </button>
              </div>

              {/* Links */}
              <ul className="mt-10 flex-1 overflow-y-auto">
                {SIDE_LINKS.map(({ label, href }, i) => (
                  <motion.li
                    key={href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.07, duration: 0.55, ease: EASE }}
                    className="border-b border-black/[0.07] first:border-t"
                  >
                    <Link
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      className="group flex items-center justify-between py-5"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="w-5 text-[11px] font-medium tabular-nums tracking-[0.2em] text-[#171A20]/30 transition-colors duration-300 group-hover:text-[#3E6AE1]">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[30px] font-light leading-none tracking-[-0.03em] transition-transform duration-500 ease-out group-hover:translate-x-1.5">
                          {label}
                        </span>
                      </span>
                      <ArrowRight
                        size={20}
                        strokeWidth={1.5}
                        className="-translate-x-3 text-[#3E6AE1] opacity-0 transition-all duration-500 ease-out group-hover:translate-x-0 group-hover:opacity-100"
                      />
                    </Link>
                  </motion.li>
                ))}
              </ul>

              {/* Footer: account + sign out / sign in */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.55, ease: EASE }}
                className="mt-6"
              >
                {session && user ? (
                  <div>
                    <div className="flex items-center gap-3 px-1 pb-4">
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#363a42] to-[#0c0d10] text-[13px] font-semibold text-white ring-1 ring-black/10">
                        {user.image ? (
                          <Image
                            src={user.image}
                            alt={user.name ?? 'User'}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <span>{initial}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium tracking-[-0.01em]">
                          {user.name}
                        </p>
                        <p className="truncate text-[12px] text-[#171A20]/50">{user.email}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        Logout()
                      }}
                      className="group flex w-full items-center justify-between rounded-full border border-black/10 px-5 py-3.5 text-[14px] font-medium transition-all duration-300 hover:border-[#171A20] hover:bg-[#171A20] hover:text-white"
                    >
                      <span className="flex items-center gap-3">
                        <LogOut size={16} strokeWidth={1.75} />
                        Sign Out
                      </span>
                      <ArrowRight
                        size={16}
                        strokeWidth={1.75}
                        className="-translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                      />
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center justify-between rounded-full bg-[#3E6AE1] px-5 py-3.5 text-[14px] font-medium text-white transition-all duration-300 hover:bg-[#3458c0]"
                  >
                    <span className="flex items-center gap-3">
                      <LogIn size={16} strokeWidth={1.75} />
                      Sign In
                    </span>
                    <ArrowRight
                      size={16}
                      strokeWidth={1.75}
                      className="-translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  </Link>
                )}
              </motion.div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}