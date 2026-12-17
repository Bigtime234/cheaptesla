'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react' // you have "motion" installed, not framer-motion
import { LogIn, Menu, X } from 'lucide-react'
import type { Session } from 'next-auth'
import CartDrawer from '../cart/cart-drawer'
import { UserButton } from './user-button'

interface NavProps {
  session: Session | null
}

/* Side menu items (opened by the hamburger icon). Edit to match your real routes. */
const MENU_ITEMS = [
  'Existing Inventory',
  'Used Inventory',
  'Trade-in',
  'Demo Drive',
  'Cybertruck',
  'Roadster',
  'Charging',
  'Powerwall',
  'Commercial Energy',
  'Find Us',
  'Support',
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

  // Transparent + white over the hero. Solid white + dark once scrolled or the menu is open.
  const solid = scrolled || menuOpen
  const textColor = solid ? 'text-[#171A20]' : 'text-white'
  const iconBtn = `grid h-10 w-10 place-items-center rounded-md transition-colors duration-300 ${
    solid ? 'hover:bg-black/5' : 'hover:bg-white/15'
  }`

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] transition-[background-color,backdrop-filter] duration-500 ${
          solid ? 'bg-white/90 backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        {/* soft top shade so white text stays readable on bright photos */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-black/35 to-transparent transition-opacity duration-500 ${
            solid ? 'opacity-0' : 'opacity-100'
          }`}
        />

        <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 md:h-16 md:px-8">
          {/* Logo: swap this text for your own SVG wordmark */}
          <Link
            href="/"
            aria-label="Home"
            className={`text-[17px] font-semibold uppercase tracking-[0.5em] transition-colors duration-300 md:text-[19px] ${textColor}`}
          >
            Tesla
          </Link>

          {/* Right side: cart, account, hamburger */}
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
              className={iconBtn}
            >
              <Menu size={22} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Side menu */}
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
              className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm"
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
              className="fixed right-0 top-0 z-[120] flex h-dvh w-full max-w-[22rem] flex-col bg-white px-6 pb-8 pt-4 text-[#171A20] shadow-2xl"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="grid h-10 w-10 place-items-center rounded-md transition-colors hover:bg-black/5"
                >
                  <X size={20} />
                </button>
              </div>

              <ul className="mt-2 flex-1 overflow-y-auto">
                {MENU_ITEMS.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.03, duration: 0.4, ease: EASE }}
                  >
                    <Link
                      href="/products"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-md px-3 py-2.5 text-[15px] font-medium transition-colors hover:bg-black/5"
                    >
                      {item}
                    </Link>
                  </motion.li>
                ))}
              </ul>

              {!session && (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="mt-4 flex items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] py-3 text-[14px] font-medium text-white transition-opacity hover:opacity-90"
                >
                  <LogIn size={16} />
                  Sign In
                </Link>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}