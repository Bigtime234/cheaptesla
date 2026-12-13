import { db } from "@/server"
import Link from "next/link"
import { DataTable } from "./data-table"
import { columns } from "./columns"
import placeholder from "@/public/placeholder_small(1).jpg"

export default async function Products() {
  const products = await db.query.products.findMany({
    with: {
      productVariants: { with: { variantImages: true, variantTags: true } },
    },
    orderBy: (products, { desc }) => [desc(products.id)],
  })

  // A brand-new store has no cars yet. That's normal, not an error.
  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <h2 className="text-xl font-semibold">No cars yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Add your first car, then add its colors and photos from this list.
        </p>
        <Link
          href="/dashboard/add-product"
          className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Add a car
        </Link>
      </div>
    )
  }

  const dataTable = products.map((product) => {
    // Use the first color's first photo, or a placeholder
    const image =
      product.productVariants?.[0]?.variantImages?.[0]?.url || placeholder.src

    return {
      id: product.id,
      title: product.title,
      trim: product.trim,
      category: product.category,
      price: product.price,
      variants: product.productVariants,
      image,
    }
  })

  return (
    <div>
      <DataTable columns={columns} data={dataTable} />
    </div>
  )
}