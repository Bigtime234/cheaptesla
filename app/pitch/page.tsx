import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { ArrowUpRight, MessageCircle } from "lucide-react"

export const metadata: Metadata = {
  title: "Work With NSA — Custom Team & Brand Kits",
  description:
    "NSA designs and produces custom jerseys and kits for teams, clubs, and brands — from first sketch to matchday delivery.",
}

// TODO: replace with NSA's real WhatsApp number (digits only, country code, no leading zero)
const WHATSAPP_NUMBER = "2348000000000"
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hi NSA, I'd like to talk about a custom kit project."
)
const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`

const BTN_INVERT =
  "inline-flex items-center justify-center gap-3 bg-white text-black font-black uppercase tracking-[0.2em] py-4 px-8 text-[0.7rem] hover:bg-white/85 transition-colors duration-300"

const FILMSTRIP = [
  { src: "/girl-net.jpg", alt: "Player leaning on a goal post in an NSA jersey" },
  { src: "/staircase-jersey.jpg", alt: "Two people in NSA jerseys on a stoop" },
  { src: "/circle-jersey.jpg", alt: "Two friends in custom kits, fisheye city shot" },
  { src: "/cc7958ef7d02023a1e23edc54d939260.jpg", alt: "Group in a custom national-pride kit" },
]

const PROCESS = [
  { n: "01", title: "Brief", body: "You bring the identity — team name, colors, crest, story. We ask the questions that make the kit actually yours." },
  { n: "02", title: "Design", body: "Concepts back within days, not weeks. We revise until the design is one your squad would choose off the rack." },
  { n: "03", title: "Sample", body: "A physical sample before we touch bulk fabric. You check the fit, the fabric, the print — nothing ships blind." },
  { n: "04", title: "Delivery", body: "Full production run, named and numbered, packed and delivered ahead of matchday." },
]

const CAPABILITIES = [
  { title: "Team Kits", body: "Home, away, and third kits built around your club's identity." },
  { title: "Matchday Apparel", body: "Warm-ups, bench wear, and travel kit that matches the shirt." },
  { title: "Training Wear", body: "Durable training sets built for reps, not just photos." },
  { title: "Custom Numbering", body: "Player names and numbers, individually assigned per order." },
  { title: "Bulk Production", body: "Squad-sized runs to full league orders, one consistent standard." },
  { title: "Brand Collabs", body: "Streetwear drops and limited runs for brands entering sport." },
]

export default function PitchPage() {
  return (
    <main className="w-full bg-white">
      {/* Scoped styles — only used on this page, globals.css is untouched */}
      <style>{`
        @keyframes nsa-marquee-left {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes nsa-marquee-right {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
        .nsa-track-left {
          display: flex;
          width: max-content;
          animation: nsa-marquee-left 42s linear infinite;
        }
        .nsa-track-right {
          display: flex;
          width: max-content;
          animation: nsa-marquee-right 42s linear infinite;
        }
        .nsa-marquee-row:hover .nsa-track-left,
        .nsa-marquee-row:hover .nsa-track-right {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .nsa-track-left, .nsa-track-right { animation: none; }
        }
      `}</style>

      {/* HERO */}
      <section className="relative min-h-screen flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/net-jersey.jpg"
            alt="Custom NSA jersey shot through a goal net"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/30" />
        </div>

        <div className="relative z-10 w-full max-w-screen-2xl mx-auto px-6 md:px-10 pb-20 md:pb-28 pt-40">
          <p className="text-white/50 font-semibold uppercase tracking-[0.45em] text-xs mb-6">
            NSA Studio — Custom Production
          </p>
          <h1 className="text-white font-black uppercase leading-[0.9] tracking-tight text-6xl sm:text-7xl md:text-8xl lg:text-[7.5rem] mb-8 max-w-5xl">
            Your Pitch.
            <br />
            <span className="text-white/40">Our Production.</span>
          </h1>
          <p className="text-white/70 max-w-xl leading-relaxed mb-10" style={{ fontSize: "1rem" }}>
            From first sketch to matchday delivery, we build the kits your
            team, club, or brand actually wears. No templates. No shortcuts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={BTN_INVERT}>
              <MessageCircle size={14} />
              Start Your Project
            </a>
            <Link href="/products" className="btn-outline-white">
              View The Catalogue
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* STATEMENT */}
      <section className="py-24 md:py-36">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
          <p className="text-black/40 font-semibold uppercase tracking-[0.4em] text-xs mb-8">
            Why NSA
          </p>
          <p className="text-black font-black uppercase leading-[1.05] tracking-tight text-3xl sm:text-4xl md:text-6xl max-w-5xl">
            We don&apos;t do generic. Every kit starts with your identity —
            colors, crest, story — and ends on the pitch, worn by people who
            were part of building it.
          </p>
        </div>
      </section>

      {/* FILMSTRIP — signature element */}
      <section className="bg-black py-16 md:py-24 overflow-hidden">
        <div className="nsa-marquee-row overflow-hidden mb-4">
          <div className="nsa-track-left">
            {[...FILMSTRIP, ...FILMSTRIP].map((img, i) => (
              <div key={`row1-${i}`} className="relative shrink-0 w-[240px] h-[320px] md:w-[300px] md:h-[400px] mx-2 overflow-hidden">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  sizes="300px"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="nsa-marquee-row overflow-hidden">
          <div className="nsa-track-right">
            {[...FILMSTRIP.slice().reverse(), ...FILMSTRIP.slice().reverse()].map((img, i) => (
              <div key={`row2-${i}`} className="relative shrink-0 w-[240px] h-[320px] md:w-[300px] md:h-[400px] mx-2 overflow-hidden">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  sizes="300px"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="py-24 md:py-36">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
          <p className="text-black/40 font-semibold uppercase tracking-[0.4em] text-xs mb-4">
            How We Work
          </p>
          <h2 className="text-black font-black uppercase tracking-tight text-4xl md:text-6xl mb-16 leading-none">
            Brief to Bench.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8">
            {PROCESS.map((step) => (
              <div key={step.n} className="border-t border-black/10 pt-6">
                <span className="block text-black/20 font-black text-2xl mb-4">{step.n}</span>
                <h3 className="text-black font-black uppercase tracking-tight text-lg mb-3">{step.title}</h3>
                <p className="text-black/50 leading-relaxed text-sm">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="py-24 md:py-36 bg-white">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
          <p className="text-black/40 font-semibold uppercase tracking-[0.4em] text-xs mb-4">
            What We Handle
          </p>
          <h2 className="text-black font-black uppercase tracking-tight text-4xl md:text-6xl mb-16 leading-none">
            One Studio.
            <br />
            <span className="text-black/30">Every Kit.</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-black/10 border border-black/10">
            {CAPABILITIES.map((cap) => (
              <div key={cap.title} className="bg-white p-8 hover:bg-black transition-colors duration-300 group">
                <h3 className="text-black group-hover:text-white font-black uppercase tracking-tight text-base mb-3 transition-colors duration-300">
                  {cap.title}
                </h3>
                <p className="text-black/50 group-hover:text-white/60 leading-relaxed text-sm transition-colors duration-300">
                  {cap.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="bg-black py-28 md:py-40">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-10 text-center">
          <p className="text-white/40 font-semibold uppercase tracking-[0.45em] text-xs mb-8">
            Let&apos;s Talk
          </p>
          <h2 className="text-white font-black uppercase tracking-tight leading-[0.95] text-5xl sm:text-6xl md:text-7xl mb-12 max-w-4xl mx-auto">
            Ready to build a kit
            <br />
            you&apos;ll wear with pride?
          </h2>
          <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={BTN_INVERT}>
            <MessageCircle size={14} />
            Chat With Us on WhatsApp
          </a>
        </div>
      </section>
    </main>
  )
}