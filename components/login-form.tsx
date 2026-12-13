"use client"

import { cn } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"
import { Login } from "@/lib/actions/authgoogle"
import { ArrowLeft, Truck, RotateCcw, Tag, Package } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { MotionConfig, motion, type Variants } from "motion/react"

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1]

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
}

const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

const BENEFITS = [
  { icon: Package, text: "Order tracking and history" },
  { icon: Truck, text: "Express checkout" },
  { icon: Tag, text: "Early access to new releases" },
  { icon: RotateCcw, text: "Easy reordering" },
]

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const searchParams = useSearchParams()
  const callbackUrl = searchParams?.get("callbackUrl") || "/"

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn("grid min-h-screen bg-black text-white md:grid-cols-2", className)}
        {...props}
      >
        {/* Form side */}
        <div className="flex flex-col justify-center px-6 pb-16 pt-28 md:px-16 md:py-0">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="mx-auto w-full max-w-sm"
          >
            <motion.div variants={rise}>
              <Link
                href="/"
                className="inline-flex w-fit items-center gap-2 rounded-sm text-[14px] font-medium text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3E6AE1]"
              >
                <ArrowLeft size={16} />
                Back to home
              </Link>
            </motion.div>

            <motion.h1
              variants={rise}
              className="mt-10 text-[40px] font-medium leading-[1.05] tracking-[-0.03em]"
            >
              Sign in
            </motion.h1>

            <motion.p variants={rise} className="mt-3 text-[15px] leading-relaxed text-white/60">
              Access your orders, track deliveries, and check out faster.
            </motion.p>

            {/* Google sign in */}
            <motion.button
              variants={rise}
              type="button"
              onClick={() => Login(callbackUrl)}
              className="mt-9 flex h-12 w-full items-center justify-center gap-3 rounded-[4px] bg-white text-[14px] font-medium text-[#171A20] transition-all duration-200 hover:bg-[#F4F4F4] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E6AE1]"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                <path
                  d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                  fill="currentColor"
                />
              </svg>
              Continue with Google
            </motion.button>

            {/* Benefits */}
            <motion.ul
              variants={rise}
              className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-8"
            >
              {BENEFITS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-[14px] text-white/70">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10">
                    <Icon size={15} strokeWidth={1.75} className="text-white/70" />
                  </span>
                  {text}
                </li>
              ))}
            </motion.ul>

            <motion.p variants={rise} className="mt-10 text-[12px] leading-relaxed text-white/40">
              By continuing, you agree to our{" "}
              <a href="#" className="underline underline-offset-4 transition-colors hover:text-white/70">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="underline underline-offset-4 transition-colors hover:text-white/70">
                Privacy Policy
              </a>
              .
            </motion.p>
          </motion.div>
        </div>

        {/* Image side */}
        <div className="relative hidden overflow-hidden md:block">
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.8, ease: EASE }}
          >
            <Image
              src="/cars/roadster.jpg"
              alt="White Tesla Roadster in a showroom"
              fill
              priority
              sizes="50vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* top shade keeps the white navbar readable over the bright photo */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/70 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

          <motion.div
            className="absolute bottom-12 left-12 right-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.9, ease: EASE }}
          >
            <h2 className="text-5xl font-medium leading-none tracking-[-0.03em]">Roadster</h2>
            <p className="mt-3 max-w-xs text-[15px] text-white/75">
              Sign in to reserve, order, and track yours.
            </p>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  )
}