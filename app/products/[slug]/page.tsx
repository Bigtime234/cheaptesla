// app/products/[slug]/page.tsx
import ProductType from "@/app/components/products/product-type"
import { db } from "@/server"
import { productVariants } from "@/server/schema"
import { eq } from "drizzle-orm"
import { Separator } from "@/components/ui/separator"
import formatPrice from "@/lib/format-price"
import ProductPick from "@/app/components/products/product-pick"
import SizePick from "@/app/components/products/size-pick"
import ProductShowcase from "@/app/components/products/product-showcase"
import Reviews from "@/app/components/reviews/reviews"
import { getReviewAverage } from "@/lib/review-avarage"
import AddCart from "@/app/components/cart/add-cart"
import CakeCustomizer from "@/app/components/products/cake-customizer"
import { auth } from "@/server/auth"
import { redirect } from "next/navigation"

export const revalidate = 60

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const data = await db.query.productVariants.findMany({
    with: {
      variantImages: true,
      variantTags: true,
      product: true,
    },
    orderBy: (productVariants, { desc }) => [desc(productVariants.id)],
  })
  return data.map((variant) => ({
    slug: variant.id.toString(),
  }))
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { slug } = await params
  const search = searchParams ? await searchParams : {}

  const session = await auth()
  if (!session) {
    redirect(`/login?callbackUrl=/products/${slug}`)
  }

  const variant = await db.query.productVariants.findFirst({
    where: eq(productVariants.id, Number(slug)),
    with: {
      product: {
        with: {
          reviews: true,
          productVariants: {
            with: {
              variantImages: true,
              variantTags: true,
            },
          },
        },
      },
    },
  })
  
  if (!variant) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Product Not Found</h1>
          <p className="text-gray-600 mt-2">
            The product with ID "{slug}" could not be found.
          </p>
        </div>
      </main>
    )
  }
  
  const reviewAvg = getReviewAverage(
    variant.product.reviews.map((r) => r.rating)
  )

  const isCakeProduct = 
    variant.product.title.toLowerCase().includes('cake') || 
    variant.productType.toLowerCase().includes('cake') ||
    variant.product.description?.toLowerCase().includes('cake') ||
    variant.product.productVariants.some(v => 
      v.productType.toLowerCase().includes('cake')
    )
    
  return (
    <main>
      <section className="flex flex-col lg:flex-row gap-4 lg:gap-12">
        <div className="flex-1">
          <ProductShowcase
            variants={variant.product.productVariants}
            currentVariantId={variant.id}
          />
        </div>
        <div className="flex flex-col flex-1">
          <h2 className="text-2xl font-bold">{variant.product.title}</h2>
          <div>
            <ProductType variants={variant.product.productVariants} />
          </div>
          <Separator className="my-2" />
          
          <div id="price-display">
            <p className="text-2xl font-medium py-2">
              {formatPrice(variant.product.price)}
            </p>
          </div>
          
          <div
            dangerouslySetInnerHTML={{ __html: variant.product.description }}
          />
          <p className="text-secondary-foreground font-medium my-2">
            {variant.product.itemType === "footwear" ? "Available Sizes" : "Available Colors"}
          </p>
          <div className="flex gap-4 flex-wrap">
            {variant.product.itemType === "footwear"
              ? variant.product.productVariants
                  .filter((prodVariant) => prodVariant.available && prodVariant.size)
                  .map((prodVariant) => (
                    <SizePick
                      key={prodVariant.id}
                      id={prodVariant.id}
                      size={prodVariant.size as string}
                      currentVariantId={variant.id}
                    />
                  ))
              : variant.product.productVariants.map((prodVariant) => (
                  <ProductPick
                    key={prodVariant.id}
                    productID={prodVariant.productID}
                    productType={prodVariant.productType}
                    id={prodVariant.id}
                    color={prodVariant.color}
                    price={variant.product.price}
                    title={variant.product.title}
                    image={prodVariant.variantImages?.[0]?.url}
                  />
                ))}
          </div>
          {variant.product.itemType === "footwear" &&
            variant.product.productVariants.filter((v) => v.available && v.size).length === 0 && (
              <p className="text-red-500 text-sm mt-1">
                Currently out of stock in all sizes.
              </p>
            )}
          
          {isCakeProduct ? (
            <CakeCustomizer 
              variant={variant}
              basePrice={variant.product.price}
            />
          ) : (
            <AddCart variant={variant} />
          )}
        </div>
      </section>
      <Reviews
        productID={variant.productID}
        averageRating={reviewAvg}
        totalReviews={variant.product.reviews.length}
      />
    </main>
  )
}