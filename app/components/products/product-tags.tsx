"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useTransition, useRef, useEffect } from "react"
import { Search, X } from "lucide-react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

const bodyTypes = [
  { label: "All", value: "" },
  { label: "Sedan", value: "sedan" },
  { label: "SUV", value: "suv" },
  { label: "Truck", value: "truck" },
]

export default function ProductTags() {
  const router = useRouter()
  const params = useSearchParams()
  const category = params?.get("category") || ""
  const search = params?.get("search") || ""
  const [isPending, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)

  const updateURL = useCallback(
    (newCategory: string, newSearch: string) => {
      const query = new URLSearchParams()
      if (newCategory) query.set("category", newCategory)
      if (newSearch) query.set("search", newSearch)
      const qs = query.toString()
      startTransition(() => {
        router.replace(qs ? `/?${qs}#shop` : "/#shop", { scroll: false })
      })
    },
    [router]
  )

  // Debounce search: only update the URL 400ms after the person stops typing
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSearch = useCallback(
    (value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        updateURL(category, value.trim())
      }, 400)
    },
    [category, updateURL]
  )

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  const handleFilter = (value: string) => updateURL(value, search)

  const clearAll = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (inputRef.current) inputRef.current.value = ""
    router.replace("/#shop", { scroll: false })
  }

  return (
    <section
      id="shop"
      aria-label="Browse all models"
      className="w-full scroll-mt-16 bg-white"
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: [0.32, 0.72, 0, 1] }}
        className="mx-auto max-w-screen-2xl px-6 py-16 md:px-10 md:py-24"
      >
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.4em] text-[#5C5E62]">
              Browse
            </p>
            <h2 className="text-5xl font-medium leading-none tracking-[-0.035em] text-[#171A20] md:text-7xl">
              All models
            </h2>
          </div>

          <div className="relative w-full md:max-w-sm">
            <Search
              size={15}
              aria-hidden
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5C5E62]"
            />
            <input
              ref={inputRef}
              type="search"
              aria-label="Search models, colors or body types"
              defaultValue={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search models, colors or body types"
              className="w-full rounded-md border border-black/15 bg-white py-3 pl-10 pr-10 text-sm text-[#171A20] transition-colors placeholder:text-[#5C5E62]/70 focus:border-[#171A20] focus:outline-none"
            />
            {isPending && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <div className="h-3 w-3 animate-spin rounded-full border border-black/20 border-t-black" />
              </div>
            )}
          </div>
        </div>

        <div
          role="group"
          aria-label="Body type"
          className="flex flex-wrap items-center gap-2"
        >
          {bodyTypes.map((type) => {
            const active = category === type.value
            return (
              <button
                key={type.value}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilter(type.value)}
                className={cn(
                  "rounded-full border px-5 py-2 text-[13px] font-medium transition-colors duration-300",
                  active
                    ? "border-[#171A20] bg-[#171A20] text-white"
                    : "border-black/15 bg-white text-[#393C41] hover:border-[#171A20]"
                )}
              >
                {type.label}
              </button>
            )
          })}

          {(category || search) && (
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto flex items-center gap-1.5 text-[13px] font-medium text-[#5C5E62] transition-colors hover:text-[#171A20]"
            >
              <X size={13} />
              Clear all
            </button>
          )}
        </div>
      </motion.div>
    </section>
  )
}