import { db } from "@/server"
import { auth } from "@/server/auth"
import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"
import Link from "next/link"
import { productVariants } from "@/server/schema"
import ProductShowcase from "@/app/components/products/product-showcase"
import Reviews from "@/app/components/reviews/reviews"
import { getReviewAverage } from "@/lib/review-avarage"
import type { CarCard } from "@/lib/infer-types"

function NotAvailable() {
  return (
    <main className="flex min-h-[70svh] flex-col items-center justify-center gap-3 px-6 pt-24 text-center">
      <h1 className="text-3xl font-medium tracking-tight text-[#171A20]">
        This car isn&apos;t available
      </h1>
      <p className="max-w-sm text-[15px] text-[#5C5E62]">
        It may have been removed, or it isn&apos;t on sale right now.
      </p>
      <Link
        href="/#shop"
        className="mt-3 rounded-[4px] bg-[#3E6AE1] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#3457b1]"
      >
        See all models
      </Link>
    </main>
  )
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  // Signed-in customers only
  const session = await auth()
  if (!session) {
    redirect(`/login?callbackUrl=/products/${slug}`)
  }

  const id = Number(slug)
  if (!Number.isInteger(id) || id < 1) return <NotAvailable />

  // The page address is a color's id. Load that color's car with every
  // available color and its photos.
  const variant = await db.query.productVariants.findFirst({
    where: eq(productVariants.id, id),
    with: {
      product: {
        with: {
          reviews: true,
          productVariants: {
            where: eq(productVariants.available, true),
            orderBy: (v, { asc }) => [asc(v.id)],
            with: {
              variantImages: {
                orderBy: (img, { asc }) => [asc(img.order)],
              },
            },
          },
        },
      },
    },
  })

  if (!variant) return <NotAvailable />
  const product = variant.product

  // Only colors that are on sale and have a photo
  const colors = product.productVariants
    .filter((v) => v.variantImages.length > 0)
    .map((v) => ({
      id: v.id,
      name: v.productType,
      hex: v.color,
      extra: v.priceAdjustment,
      images: v.variantImages.map((img) => img.url),
    }))

  if (colors.length === 0) return <NotAvailable />

  // This color was hidden: send the customer to one that is on sale
  if (!colors.some((c) => c.id === id)) {
    redirect(`/products/${colors[0].id}`)
  }

  const car: CarCard = {
    id: product.id,
    title: product.title,
    trim: product.trim,
    category: product.category,
    price: product.price,
    colors,
  }

  const reviewAvg = getReviewAverage(product.reviews.map((r) => r.rating))

  return (
    <main>
      <ProductShowcase car={car} initialColorId={id} />

      <section className="bg-white text-[#171A20]">
        <div className="mx-auto grid max-w-screen-xl gap-12 px-6 py-16 md:px-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <h2 className="text-2xl font-medium tracking-tight">
              About this car
            </h2>
            <div
              className="mt-5 max-w-prose text-[15px] leading-relaxed text-[#393C41] [&_a]:text-[#3E6AE1] [&_a]:underline [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-medium [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-medium [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
          <aside aria-label="Ratings">
            <Reviews
              productID={product.id}
              averageRating={reviewAvg}
              totalReviews={product.reviews.length}
            />
          </aside>
        </div>
      </section>
    </main>
  )
}