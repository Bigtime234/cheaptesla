import { db } from "@/server"
import { eq } from "drizzle-orm"
import { productVariants } from "@/server/schema"
import HeroSection from "@/app/components/hero-section"
import Showroom from "@/app/components/feautured-jerseys"
import ProductTags from "@/app/components/products/product-tags"
import Products from "@/app/components/products/products"
import WhatsappFloat from "@/app/components/whatsapp-float"
import type { CarCard } from "@/lib/infer-types"

export default async function Home() {
  // One query: every car with its available colors and their photos.
  // Cheapest first.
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
    orderBy: (p, { asc }) => [asc(p.price), asc(p.id)],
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
            // always lowercase, so the body-type panels, the filter buttons and
            // the search all match: "sedan" | "suv" | "truck"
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
      <Showroom cars={cars} />
      <ProductTags />
      <Products cars={cars} />
      <WhatsappFloat />
    </main>
  )
}