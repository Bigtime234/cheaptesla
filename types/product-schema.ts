import * as z from "zod"

/**
 * Single source of truth for car categories.
 * server/schema.ts builds the Postgres enum from this same list,
 * so the form, the API and the database can never drift apart.
 * "Performance" is a trim (see `trim`), not a body type.
 */
export const carCategories = ["all", "sedan", "suv", "truck"] as const
export type CarCategory = (typeof carCategories)[number]

export const ProductSchema = z.object({
  id: z.number().int().positive().optional(),

  // "Model 3", "Model Y", "Cybertruck"
  title: z
    .string()
    .trim()
    .min(3, { message: "Title must be at least 3 characters long" })
    .max(80, { message: "Title must be 80 characters or fewer" }),

  // "Performance", "Premium AWD". Optional; blank input becomes undefined.
  trim: z
    .string()
    .trim()
    .max(60, { message: "Trim must be 60 characters or fewer" })
    .optional()
    .transform((v) => (v ? v : undefined)),

  // Rich text (HTML) from the editor, so the limit is generous.
  description: z
    .string()
    .trim()
    .min(20, { message: "Description must be at least 20 characters long" })
    .max(10000, { message: "Description is too long" }),

  // Base price, before any color surcharge.
  price: z.coerce
    .number({ invalid_type_error: "Price must be a number" })
    .positive({ message: "Price must be greater than zero" })
    .max(99_999_999_999.99, { message: "Price is too large" })
    .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, {
      message: "Price can have at most 2 decimal places",
    }),

  category: z.enum(carCategories, {
    errorMap: () => ({ message: "Choose sedan, suv or truck" }),
  }),
})

export type zProductSchema = z.infer<typeof ProductSchema>