import { db } from "@/server"
import { eq } from "drizzle-orm"
import { productVariants } from "@/server/schema"
import HeroSection from "@/app/components/hero-section"
import ModelSections from "@/app/components/feautured-jerseys"
import ProductTags from "@/app/components/products/product-tags"
import Products from "@/app/components/products/products"
import WhatsappFloat from "@/app/components/whatsapp-float"
import type { CarCard } from "@/lib/infer-types"

export default async function Home() {
  const rows = await db.query.products.findMany({
    with: {
      productVariants: {
        where: eq(productVariants.available, true),
        orderBy: (v, { asc }) => [asc(v.id)],
        with: {
          variantImages: { orderBy: (img, { asc }) => [asc(img.order)] },
        },
      },
    },
    // Group by category so each video plays for a run of cars, then by price
    orderBy: (p, { asc }) => [asc(p.category), asc(p.price), asc(p.id)],
  })

  // Show a car only if it has at least one available color with a photo.
  const cars: CarCard[] = rows.flatMap((p) => {
    const colors = p.productVariants
      .filter((v) => v.variantImages.length > 0)
      .map((v) => ({
        id: v.id,
        name: v.productType,
        hex: v.color,
        extra: v.priceAdjustment,
        images: v.variantImages.map((img) => img.url),
      }))

    return colors.length
      ? [
          {
            id: p.id,
            title: p.title,
            trim: p.trim,
            // lowercase so "SUV" / "Suv" still match the sedan | suv | truck videos
            category: String(p.category ?? "").toLowerCase() as CarCard["category"],
            price: p.price,
            colors,
          },
        ]
      : []
  })

  return (
    <main className="w-full">
      <HeroSection />
      <ModelSections cars={cars} />
      <ProductTags />
      <Products cars={cars} />
      <WhatsappFloat />
    </main>
  )
}