import {
  boolean,
  timestamp,
  pgTable,
  text,
  primaryKey,
  integer,
  pgEnum,
  serial,
  index,
  uniqueIndex,
  check,
  numeric,
  real,
} from "drizzle-orm/pg-core"
import { createId } from "@paralleldrive/cuid2"
import { relations, sql } from "drizzle-orm"
import type { AdapterAccountType } from "next-auth/adapters"
import { carCategories } from "../types/product-schema"

/* ---------- Helpers ---------- */

// Money is stored as numeric(14,2), never float. It is returned to the app
// as a plain JS number, so existing code that does arithmetic keeps working.
const money = (name: string) =>
  numeric(name, { precision: 14, scale: 2, mode: "number" })

/* ---------- Enums ---------- */

export const RoleEnum = pgEnum("roles", ["user", "admin"])

// Built from the same list the forms validate against (types/product-schema.ts)
export const CategoryEnum = pgEnum("car_category", carCategories)

/* ---------- Auth (unchanged from N.S.A.) ---------- */

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => createId()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  password: text("password"),
  twoFactorEnabled: boolean("twoFactorEnabled").default(false),
  role: RoleEnum("roles").default("user"),
})

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
)

export const emailTokens = pgTable(
  "email_tokens",
  {
    id: text("id").notNull().$defaultFn(() => createId()),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
    email: text("email").notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.id, vt.token] })]
)

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: text("id").notNull().$defaultFn(() => createId()),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
    email: text("email").notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.id, vt.token] })]
)

export const twoFactorTokens = pgTable(
  "two_factor_tokens",
  {
    id: text("id").notNull().$defaultFn(() => createId()),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
    email: text("email").notNull(),
    userID: text("userID").references(() => users.id, { onDelete: "cascade" }),
  },
  (vt) => [primaryKey({ columns: [vt.id, vt.token] })]
)

/* ---------- Catalog: one product = one car trim ---------- */

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(), // "Model 3"
    trim: text("trim"), // "Performance", "Premium AWD"
    description: text("description").notNull(),
    price: money("price").notNull(), // base price
    category: CategoryEnum("category").default("all").notNull(),
    created: timestamp("created").defaultNow(),
  },
  (t) => [
    check("products_price_positive", sql`${t.price} > 0`),
    index("products_category_idx").on(t.category),
  ]
)

// One variant = one color of a car.
//   productType = the color's display name ("Pearl White"); also the URL key
//   color       = the swatch, as a hex code ("#e8e9eb")
export const productVariants = pgTable(
  "productVariants",
  {
    id: serial("id").primaryKey(),
    productType: text("productType").notNull(),
    color: text("color").notNull(),
    priceAdjustment: money("priceAdjustment").default(0).notNull(),
    available: boolean("available").default(true).notNull(),
    updated: timestamp("updated").defaultNow(),
    productID: integer("productID")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
  },
  (t) => [
    index("productVariants_productIdx").on(t.productID),
    // a car can't have two colors with the same name
    uniqueIndex("productVariants_product_type_uq").on(t.productID, t.productType),
    check("productVariants_adjustment_nonneg", sql`${t.priceAdjustment} >= 0`),
  ]
)

export const variantImages = pgTable(
  "variantImages",
  {
    id: serial("id").primaryKey(),
    url: text("url").notNull(),
    size: real("size").notNull(),
    name: text("name").notNull(),
    order: real("order").notNull(),
    variantID: integer("variantID")
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
  },
  (t) => [index("variantImages_variantIdx").on(t.variantID)]
)

export const variantTags = pgTable(
  "variantTags",
  {
    id: serial("id").primaryKey(),
    tag: text("tag").notNull(),
    variantID: integer("variantID")
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
  },
  (t) => [index("variantTags_variantIdx").on(t.variantID)]
)

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    rating: real("rating").notNull(),
    userID: text("userID")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productID: integer("productID")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    comment: text("comment"),
    created: timestamp("created").defaultNow(),
  },
  (t) => [
    index("reviews_productIdx").on(t.productID),
    // one rating per user per car (addReview already updates in place)
    uniqueIndex("reviews_user_product_uq").on(t.userID, t.productID),
    check("reviews_rating_range", sql`${t.rating} >= 1 AND ${t.rating} <= 5`),
  ]
)

/* ---------- Orders ---------- */

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    userID: text("userID")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    total: money("total").notNull(),
    status: text("status").notNull().default("pending"),
    created: timestamp("created").defaultNow(),
    receiptURL: text("receiptURL"),
    paymentIntentID: text("paymentIntentID"),
    paymentMethod: text("paymentMethod").default("PalmPay"),
    customerName: text("customerName"),
    customerEmail: text("customerEmail"),
    customerPhone: text("customerPhone"),
    customerWhatsapp: text("customerWhatsapp"),
    shippingAddress: text("shippingAddress"),
    shippingCity: text("shippingCity"),
    shippingState: text("shippingState"),
    shippingPostalCode: text("shippingPostalCode"),
    dispatchLocation: text("dispatchLocation"),
    dispatchFee: money("dispatchFee").default(0),
    updatedAt: timestamp("updatedAt").defaultNow(),
  },
  (t) => [
    index("orders_userIdx").on(t.userID),
    check("orders_total_nonneg", sql`${t.total} >= 0`),
  ]
)

export const orderProduct = pgTable(
  "orderProduct",
  {
    id: serial("id").primaryKey(),
    quantity: integer("quantity").notNull().default(1),
    unitPrice: money("unitPrice"), // price paid per car at purchase time
    // restrict: a car or color that has been ordered can't be deleted,
    // so order history stays intact. Hide it with available=false instead.
    productVariantID: integer("productVariantID")
      .notNull()
      .references(() => productVariants.id, { onDelete: "restrict" }),
    productID: integer("productID")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    orderID: integer("orderID")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
  },
  (t) => [
    index("orderProduct_productIdx").on(t.productID),
    index("orderProduct_orderIdx").on(t.orderID),
    check("orderProduct_quantity_positive", sql`${t.quantity} > 0`),
  ]
)

/* ---------- Relations ---------- */

export const productRelations = relations(products, ({ many }) => ({
  productVariants: many(productVariants, { relationName: "productVariants" }),
  reviews: many(reviews, { relationName: "reviews" }),
}))

export const productVariantsRelations = relations(
  productVariants,
  ({ many, one }) => ({
    product: one(products, {
      fields: [productVariants.productID],
      references: [products.id],
      relationName: "productVariants",
    }),
    variantImages: many(variantImages, { relationName: "variantImages" }),
    variantTags: many(variantTags, { relationName: "variantTags" }),
  })
)

export const variantImagesRelations = relations(variantImages, ({ one }) => ({
  productVariants: one(productVariants, {
    fields: [variantImages.variantID],
    references: [productVariants.id],
    relationName: "variantImages",
  }),
}))

export const variantTagsRelations = relations(variantTags, ({ one }) => ({
  productVariants: one(productVariants, {
    fields: [variantTags.variantID],
    references: [productVariants.id],
    relationName: "variantTags",
  }),
}))

export const reviewRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userID],
    references: [users.id],
    relationName: "user_reviews",
  }),
  product: one(products, {
    fields: [reviews.productID],
    references: [products.id],
    relationName: "reviews",
  }),
}))

export const userRelations = relations(users, ({ many }) => ({
  reviews: many(reviews, { relationName: "user_reviews" }),
  orders: many(orders, { relationName: "user_orders" }),
}))

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userID],
    references: [users.id],
    relationName: "user_orders",
  }),
  orderProduct: many(orderProduct, { relationName: "orderProduct" }),
}))

export const orderProductRelations = relations(orderProduct, ({ one }) => ({
  order: one(orders, {
    fields: [orderProduct.orderID],
    references: [orders.id],
    relationName: "orderProduct",
  }),
  product: one(products, {
    fields: [orderProduct.productID],
    references: [products.id],
    relationName: "products",
  }),
  productVariants: one(productVariants, {
    fields: [orderProduct.productVariantID],
    references: [productVariants.id],
    relationName: "productVariants",
  }),
}))

