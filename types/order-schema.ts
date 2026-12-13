import { z } from "zod"
import { dispatchLocations } from "@/lib/dispatch-fees"

export const MAX_QTY_PER_LINE = 5

/**
 * The browser only says WHAT it wants (which color, how many).
 * Prices, totals, fees and status are never accepted from the client;
 * the server works them out from the database.
 */
const orderItemSchema = z.object({
  variantID: z.number().int().positive(),
  quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
})

const phone = z
  .string()
  .trim()
  .regex(/^[+0-9()\-\s]{7,20}$/, "Enter a valid phone number")

const customerInfoSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  email: z.string().trim().email("Invalid email address").max(254),
  phone,
  whatsapp: z.union([phone, z.literal("")]).optional(),
  address: z.string().trim().min(1, "Address is required").max(300),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().min(1, "State is required").max(100),
  postalCode: z.string().trim().min(1, "Postal code is required").max(20),
})

export const createOrderSchema = z.object({
  products: z.array(orderItemSchema).min(1, "Your cart is empty").max(10),
  customerInfo: customerInfoSchema,
  paymentMethod: z.enum(["palmpay"]),
  dispatchLocation: z
    .string()
    .min(1, "Delivery location is required")
    .refine((v) => dispatchLocations.some((l) => l.value === v), {
      message: "Choose a valid delivery location",
    }),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type OrderItemInput = z.infer<typeof orderItemSchema>