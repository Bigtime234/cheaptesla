import * as z from "zod"

/** Swatch color as a 6-digit hex code, e.g. #1f3a6e */
export const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, {
    message: "Use a 6-digit hex color like #1f3a6e",
  })

/**
 * One variant = one color of one car.
 *  - productType : the color's display name ("Pearl White"). It is also the
 *                  key used in the URL, so it must be unique per car.
 *  - color       : the swatch, as a hex code.
 */
export const VariantSchema = z.object({
  productID: z.number().int().positive(),
  id: z.number().int().positive().optional(),
  editMode: z.boolean(),

  productType: z
    .string()
    .trim()
    .min(3, { message: "Color name must be at least 3 characters long" })
    .max(40, { message: "Color name must be 40 characters or fewer" }),

  color: hexColor,

  // Extra cost for this color on top of the car's base price (0 = included).
  priceAdjustment: z.coerce
    .number({ invalid_type_error: "Price adjustment must be a number" })
    .min(0, { message: "Price adjustment can't be negative" })
    .max(99_999_999.99, { message: "Price adjustment is too large" })
    .default(0),

  available: z.boolean(),

  tags: z
    .array(z.string().trim().min(1).max(30))
    .min(1, { message: "You must provide at least one tag" })
    .max(10, { message: "Use 10 tags or fewer" }),

  variantImages: z
    .array(
      z.object({
        url: z.string().refine((url) => url.search("blob:") !== 0, {
          message: "Please wait for the image to upload",
        }),
        size: z.number(),
        key: z.string().optional(),
        id: z.number().optional(),
        name: z.string(),
      })
    )
    .min(1, { message: "You must provide at least one image" })
    .max(10, { message: "Use 10 images or fewer" }),
})

export type zVariantSchema = z.infer<typeof VariantSchema>