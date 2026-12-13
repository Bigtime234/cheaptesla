import type {
  BuildQueryResult,
  DBQueryConfig,
  ExtractTablesWithRelations,
} from "drizzle-orm"
import * as schema from "@/server/schema"

type Schema = typeof schema
type TSchema = ExtractTablesWithRelations<Schema>

export type IncludeRelation<TableName extends keyof TSchema> = DBQueryConfig<
  "one" | "many",
  boolean,
  TSchema,
  TSchema[TableName]
>["with"]

export type InferResultType<
  TableName extends keyof TSchema,
  With extends IncludeRelation<TableName> | undefined = undefined
> = BuildQueryResult<
  TSchema,
  TSchema[TableName],
  {
    with: With
  }
>

export type VariantsWithImagesTags = InferResultType<
  "productVariants",
  { variantImages: true; variantTags: true }
>

export type ProductsWithVariants = InferResultType<
  "products",
  { productVariants: true }
>

export type VariantsWithProduct = InferResultType<
  "productVariants",
  { variantImages: true; variantTags: true; product: true }
>

// Fixed: Should infer from "reviews" table and include user relation
export type ReviewsWithUser = InferResultType<
  "reviews",
  {
    user: true
  }
>

export type TotalOrders = InferResultType<
  "orderProduct",
  {
    order: { with: { user: true } }
    product: true
    productVariants: { with: { variantImages: true } }
  }
>
// Simple shapes the storefront (home page) components use.
// app/page.tsx builds them from the database.
export type CarColor = {
  id: number // the color's id; the product page is addressed by it
  name: string // "Pearl White"
  hex: string // swatch, "#e8e9eb"
  extra: number // extra cost for this color (0 = included)
  images: string[] // photos; the first is the main shot
}

export type CarCard = {
  id: number
  title: string // "Model 3"
  trim: string | null // "Performance"
  category: string // "sedan" | "suv" | "truck" | "all"
  price: number // base price
  colors: CarColor[] // available colors with photos; never empty
}