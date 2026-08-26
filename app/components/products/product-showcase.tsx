"use client"

import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { VariantsWithImagesTags } from "@/lib/infer-types"
import { useEffect, useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

// ✅ Explicitly declare prop type
interface ProductShowcaseProps {
  variants: VariantsWithImagesTags[]
  currentVariantId: number
}

export default function ProductShowcase({ variants, currentVariantId }: ProductShowcaseProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [activeThumbnail, setActiveThumbnail] = useState([0])

  const activeVariant =
    variants.find((v) => v.id === currentVariantId) ?? variants[0]

  const updatePreview = (index: number) => {
    api?.scrollTo(index)
  }

  useEffect(() => {
    if (!api) return
    api.on("slidesInView", (e) => {
      setActiveThumbnail(e.slidesInView())
    })
  }, [api])

  return (
    <Carousel setApi={setApi} opts={{ loop: true }}>
      <CarouselContent>
        {activeVariant.variantImages.map((img, index) => (
          <CarouselItem key={`${activeVariant.id}-${index}`}>
            <Image
              priority
              className="rounded-md"
              width={1280}
              height={720}
              src={img.url}
              alt={img.name}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="flex overflow-clip py-2 gap-4">
        {activeVariant.variantImages.map((img, index) => (
          <div key={`${activeVariant.id}-thumb-${index}`}>
            <Image
              onClick={() => updatePreview(index)}
              priority
              className={cn(
                index === activeThumbnail[0]
                  ? "opacity-100"
                  : "opacity-75",
                "rounded-md transition-all duration-300 ease-in-out cursor-pointer hover:opacity-75"
              )}
              width={72}
              height={48}
              src={img.url}
              alt={img.name}
            />
          </div>
        ))}
      </div>
    </Carousel>
  )
}