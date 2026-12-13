'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react' // you have "motion" installed, not framer-motion
import { LogIn, X } from 'lucide-react'
import type { Session } from 'next-auth'
import CartDrawer from '../cart/cart-drawer'
import { UserButton } from './user-button'

interface NavProps {
  session: Session | null
}

/* ---------- Edit these to match your real routes and data ---------- */

const NAV_LINKS = [
  { label: 'Vehicles', href: '/products', mega: true },
  { label: 'Energy', href: '/products' },
  { label: 'Charging', href: '/products' },
  { label: 'Discover', href: '/products' },
  { label: 'Shop', href: '/products' },
]

// Placeholder specs and prices: replace with your real data
const MEGA_CARS = [
  { name: 'Model S', tag: 'Luxury sedan', stat: '405 mi range', price: 'From $74,990' },
  { name: 'Model 3', tag: 'Sport sedan', stat: '363 mi range', price: 'From $38,990' },
  { name: 'Model X', tag: 'Family SUV', stat: '348 mi range', price: 'From $79,990' },
  { name: 'Model Y', tag: 'Compact SUV', stat: '327 mi range', price: 'From $44,990' },
  { name: 'Cybertruck', tag: 'Utility truck', stat: '325 mi range', price: 'From $79,990' },
]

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
  const [megaOpen, setMegaOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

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
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setMegaOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }
  const closeMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setMegaOpen(false), 120)
  }

  // Transparent + white text over the hero. Solid white + dark text once scrolled or a menu is open.
  const solid = scrolled || megaOpen || menuOpen
  const textColor = solid ? 'text-[#171A20]' : 'text-white'
  const pillHover = solid ? 'hover:bg-black/5' : 'hover:bg-white/15'
  const pill = `rounded-md px-3 py-1.5 text-[14px] font-medium transition-colors duration-300 ${pillHover}`

  return (
    <>
      <header
        onMouseLeave={closeMega}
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

          {/* Center links */}
          <nav className={`hidden items-center gap-1 lg:flex ${textColor}`} aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className={pill}
                onMouseEnter={l.mega ? openMega : () => setMegaOpen(false)}
                onFocus={l.mega ? openMega : undefined}
                aria-haspopup={l.mega ? 'true' : undefined}
                aria-expanded={l.mega ? megaOpen : undefined}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className={`flex items-center gap-1 ${textColor}`}>
            <Link href="/products" className={`${pill} hidden md:block`}>
              Help
            </Link>

            {session && (
              <div className="flex items-center px-1">
                <CartDrawer />
              </div>
            )}

            {!session ? (
              <Link href="/login" className={`${pill} flex items-center gap-2`}>
                <LogIn size={15} />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            ) : (
              <div className="flex items-center px-1">
                <UserButton expires={session?.expires ?? ''} user={session?.user} />
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setMegaOpen(false)
                setMenuOpen(true)
              }}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={pill}
            >
              Menu
            </button>
          </div>
        </div>

        {/* Vehicles mega menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              key="mega"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              onMouseEnter={openMega}
              className="absolute inset-x-0 top-full hidden border-t border-black/5 bg-white/95 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:block"
            >
              <div className="mx-auto grid max-w-screen-2xl grid-cols-5 gap-4 px-8 py-10">
                {MEGA_CARS.map((car, i) => (
                  <motion.div
                    key={car.name}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.4, ease: EASE }}
                    className="group"
                  >
                    {/* Image slot: replace with <Image /> of each car */}
                    <div className="mb-4 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-md bg-[#F4F4F4] transition-transform duration-500 group-hover:scale-[1.03]">
                      <span className="text-[11px] uppercase tracking-[0.3em] text-[#5C5E62]">
                        {car.name}
                      </span>
                    </div>
                    <p className="text-[15px] font-medium text-[#171A20]">{car.name}</p>
                    <p className="text-[13px] text-[#5C5E62]">
                      {car.tag} · {car.stat}
                    </p>
                    <p className="mt-1 text-[13px] text-[#393C41]">{car.price}</p>
                    <div className="mt-3 flex gap-5 text-[13px] font-medium text-[#171A20]">
                      <Link href="/products" className="underline-offset-4 hover:underline">
                        Learn
                      </Link>
                      <Link href="/products" className="underline-offset-4 hover:underline">
                        Order
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
                  className="rounded-md p-2 transition-colors hover:bg-black/5"
                >
                  <X size={20} />
                </button>
              </div>

              <ul className="mt-2 flex-1 overflow-y-auto">
                {/* main links also appear here so mobile has them */}
                {NAV_LINKS.map((l, i) => (
                  <motion.li
                    key={l.label}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.04, duration: 0.4, ease: EASE }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-md px-3 py-2.5 text-[15px] font-medium transition-colors hover:bg-black/5"
                    >
                      {l.label}
                    </Link>
                  </motion.li>
                ))}

                <li aria-hidden className="mx-3 my-3 h-px bg-black/10" />

                {MENU_ITEMS.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.03, duration: 0.4, ease: EASE }}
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