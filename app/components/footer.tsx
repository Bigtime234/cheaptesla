'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Globe } from 'lucide-react'

/* ---------- Edit these ---------- */
const BRAND = 'Tesla'

const LINKS = [
  { label: 'Privacy & Legal', href: '/' },
  { label: 'Contact', href: '/' },
  { label: 'News', href: '/' },
  { label: 'Get Updates', href: '/' },
  { label: 'Locations', href: '/' },
]

const REGIONS = ['United States', 'Canada', 'Nigeria', 'United Kingdom', 'Germany', 'Australia']

// 'light' = white footer (what tesla.com does). 'dark' = black footer.
const TONES = {
  light: {
    bg: 'bg-white',
    text: 'text-[#5C5E62]',
    strong: 'text-[#171A20]',
    hover: 'hover:text-[#171A20]',
  },
  dark: {
    bg: 'bg-black',
    text: 'text-white/60',
    strong: 'text-white',
    hover: 'hover:text-white',
  },
}

export default function Footer({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const t = TONES[tone]
  const [region, setRegion] = useState(REGIONS[0])
  const focus =
    'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1]'

  return (
    <footer className={`${t.bg} ${t.text}`}>
      <div className="mx-auto max-w-screen-2xl px-6 py-8 md:px-10">
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[12px] font-medium">
          <li className={`font-semibold ${t.strong}`}>
            © {new Date().getFullYear()} {BRAND}
          </li>

          {LINKS.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className={`${t.hover} underline-offset-4 transition-colors hover:underline ${focus}`}
              >
                {l.label}
              </Link>
            </li>
          ))}

          <li>
            <label htmlFor="footer-region" className="sr-only">
              Region
            </label>
            <span className={`relative inline-flex items-center ${t.hover} transition-colors`}>
              <Globe size={14} aria-hidden className="pointer-events-none absolute left-0" />
              <select
                id="footer-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className={`cursor-pointer appearance-none bg-transparent py-0.5 pl-5 pr-1 text-[12px] font-medium text-inherit ${focus}`}
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r} className="text-[#171A20]">
                    {r}
                  </option>
                ))}
              </select>
            </span>
          </li>
        </ul>
      </div>
    </footer>
  )
}