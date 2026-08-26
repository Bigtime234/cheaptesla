import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-black border-t border-white/10 py-10">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-white font-black text-sm tracking-[0.2em] uppercase">NSA</span>
          </Link>

          <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {['Home', 'Shop', 'Jerseys', 'Accessories'].map((item, i) => (
              <React.Fragment key={item}>
                <Link
                  href="/"
                  className="text-white/50 hover:text-white transition-colors uppercase"
                  style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.3em' }}
                >
                  {item}
                </Link>
                {i < 3 && <span className="text-white/20 hidden md:inline">·</span>}
              </React.Fragment>
            ))}
          </nav>

          <div className="flex items-center gap-8">
            <Link href="/" className="text-white/50 hover:text-white transition-colors" style={{ fontSize: '0.65rem', letterSpacing: '0.3em', fontWeight: 600, textTransform: 'uppercase' }}>
              Privacy
            </Link>
            <Link href="/" className="text-white/50 hover:text-white transition-colors" style={{ fontSize: '0.65rem', letterSpacing: '0.3em', fontWeight: 600, textTransform: 'uppercase' }}>
              Terms
            </Link>
            <span className="text-white/40" style={{ fontSize: '0.65rem', letterSpacing: '0.2em', fontWeight: 500, textTransform: 'uppercase' }}>
              © 2026 NSA
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}