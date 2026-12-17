"use server"
import { db } from "@/server"
import { auth } from "@/server/auth"
import { orders, orderProduct, productVariants } from "@/server/schema"
import { eq, inArray } from "drizzle-orm"
import { Resend } from "resend"
import { createSafeActionClient } from "next-safe-action"
import { createOrderSchema, MAX_QTY_PER_LINE } from "@/types/order-schema"
import { getDispatchFee, getDispatchLabel } from "@/lib/dispatch-fees"
import formatPrice from "@/lib/format-price"

const action = createSafeActionClient()

const BRAND = process.env.BRAND_NAME ?? "CHEAP TESLA"

// Resend's test sender can only email the account owner. To email customers,
// verify a domain in Resend and set RESEND_FROM, e.g. "Cheap Tesla <orders@yourdomain.com>".
const FROM = process.env.RESEND_FROM ?? "Cheap Tesla <onboarding@resend.dev>"

/** A problem the customer should be told about. */
class OrderError extends Error {}

const round2 = (n: number) => Math.round(n * 100) / 100

// Customer-typed text goes into HTML, so it must be escaped.
const esc = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

const paymentLabel = (method: string) =>
  method === "bitcoin" ? "Bitcoin (BTC)" : method

type Line = {
  productID: number
  variantID: number
  quantity: number
  unitPrice: number
  lineTotal: number
  name: string
  colorName: string
}

/**
 * Looks every price up in the database. Nothing from the browser is trusted
 * except which colors were picked and how many.
 */
async function priceCartItems(items: { variantID: number; quantity: number }[]) {
  // merge repeated lines for the same color
  const wanted = new Map<number, number>()
  for (const item of items) {
    wanted.set(item.variantID, (wanted.get(item.variantID) ?? 0) + item.quantity)
  }

  const ids = [...wanted.keys()]
  const rows = await db.query.productVariants.findMany({
    where: inArray(productVariants.id, ids),
    with: { product: true },
  })

  if (rows.length !== ids.length) {
    throw new OrderError("One of the cars in your cart is no longer available.")
  }

  const lines: Line[] = rows.map((v) => {
    const name = v.product.trim
      ? `${v.product.title} ${v.product.trim}`
      : v.product.title
    if (!v.available) {
      throw new OrderError(`${name} in ${v.productType} is no longer available.`)
    }
    const quantity = wanted.get(v.id)!
    if (quantity > MAX_QTY_PER_LINE) {
      throw new OrderError(`You can order at most ${MAX_QTY_PER_LINE} of the same car.`)
    }
    const unitPrice = round2(v.product.price + v.priceAdjustment)
    return {
      productID: v.productID,
      variantID: v.id,
      quantity,
      unitPrice,
      lineTotal: round2(unitPrice * quantity),
      name,
      colorName: v.productType,
    }
  })

  const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0))
  return { lines, subtotal }
}

type EmailData = {
  orderId: number
  lines: Line[]
  subtotal: number
  dispatchFee: number
  total: number
  locationLabel: string
  paymentMethod: string
  customer: {
    fullName: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    postalCode: string
  }
}

function buildEmail(data: EmailData, heading: string) {
  const rows = data.lines
    .map(
      (l) => `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #ececec;">
          <div style="font-size:14px;font-weight:700;color:#000;">${esc(l.name)}</div>
          <div style="font-size:12px;color:#888;padding-top:3px;">${esc(l.colorName)} &nbsp;·&nbsp; Qty ${l.quantity}</div>
        </td>
        <td align="right" style="padding:14px 0;border-bottom:1px solid #ececec;font-size:14px;font-weight:700;white-space:nowrap;">${formatPrice(l.lineTotal)}</td>
      </tr>`
    )
    .join("")
  const c = data.customer

  return `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f4f4f4;font-family:Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 16px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;max-width:600px;width:100%;">
  <tr><td style="background:#000;padding:28px 40px;text-align:center;"><span style="font-size:22px;font-weight:900;color:#fff;letter-spacing:6px;">${esc(BRAND)}</span></td></tr>
  <tr><td style="padding:24px 40px 0;">
    <div style="font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#999;">${esc(heading)}</div>
    <div style="font-size:22px;font-weight:900;color:#000;padding-top:6px;">Order #${data.orderId}</div>
  </td></tr>
  <tr><td style="padding:16px 40px 0;"><table width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
  <tr><td style="padding:16px 40px 0;"><table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;color:#666;">
    <tr><td style="padding:4px 0;">Subtotal</td><td align="right" style="color:#000;">${formatPrice(data.subtotal)}</td></tr>
    <tr><td style="padding:4px 0;">Delivery (${esc(data.locationLabel)})</td><td align="right" style="color:#000;">${formatPrice(data.dispatchFee)}</td></tr>
    <tr><td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#000;">Total</td><td align="right" style="padding-top:10px;font-size:18px;font-weight:900;color:#000;">${formatPrice(data.total)}</td></tr>
  </table></td></tr>
  <tr><td style="padding:24px 40px 0;font-size:13px;color:#333;line-height:1.8;">
    <strong>${esc(c.fullName)}</strong><br>${esc(c.email)}<br>${esc(c.phone)}<br>
    ${esc(c.address)}, ${esc(c.city)}, ${esc(c.state)} ${esc(c.postalCode)}<br>
    <strong>Payment:</strong> ${esc(paymentLabel(data.paymentMethod))}
  </td></tr>
  <tr><td style="padding:28px 40px;font-size:11px;color:#bbb;text-align:center;">${esc(BRAND)}</td></tr>
</table></td></tr></table></body></html>`
}

async function sendEmails(data: EmailData) {
  if (!process.env.RESEND_API_KEY) return
  const resend = new Resend(process.env.RESEND_API_KEY)

  const jobs: Promise<unknown>[] = []
  if (process.env.ORDER_NOTIFY_EMAIL) {
    jobs.push(
      resend.emails.send({
        from: FROM,
        to: process.env.ORDER_NOTIFY_EMAIL,
        subject: `New order #${data.orderId}`,
        html: buildEmail(data, "New order received"),
      })
    )
  }
  if (process.env.RESEND_FROM) {
    jobs.push(
      resend.emails.send({
        from: FROM,
        to: data.customer.email,
        subject: `Order confirmation #${data.orderId}`,
        html: buildEmail(data, "Thank you for your order"),
      })
    )
  }
  const results = await Promise.allSettled(jobs)
  results.forEach((r) => {
    if (r.status === "rejected") console.error("Order email failed:", r.reason)
  })
}

export const createOrder = action
  .schema(createOrderSchema)
  .action(async ({ parsedInput }) => {
    const session = await auth()
    if (!session?.user?.id) return { error: "Please sign in to place an order" }

    const { products, customerInfo, paymentMethod, dispatchLocation } = parsedInput

    try {
      // Every price comes from the database, never from the browser.
      const { lines, subtotal } = await priceCartItems(products)
      const dispatchFee = getDispatchFee(dispatchLocation)
      const total = round2(subtotal + dispatchFee)

      const [order] = await db
        .insert(orders)
        .values({
          status: "pending",
          total,
          userID: session.user.id,
          customerName: customerInfo.fullName,
          customerEmail: customerInfo.email,
          customerPhone: customerInfo.phone,
          customerWhatsapp: customerInfo.whatsapp || null,
          shippingAddress: customerInfo.address,
          shippingCity: customerInfo.city,
          shippingState: customerInfo.state,
          shippingPostalCode: customerInfo.postalCode,
          paymentMethod,
          dispatchLocation,
          dispatchFee,
        })
        .returning()

      try {
        await db.insert(orderProduct).values(
          lines.map((l) => ({
            orderID: order.id,
            productID: l.productID,
            productVariantID: l.variantID,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
          }))
        )
      } catch (err) {
        // never keep an order that has no items
        await db.delete(orders).where(eq(orders.id, order.id))
        throw err
      }

      // The order is saved. An email problem must not make it look failed,
      // or the customer will order again.
      try {
        await sendEmails({
          orderId: order.id,
          lines,
          subtotal,
          dispatchFee,
          total,
          locationLabel: getDispatchLabel(dispatchLocation),
          paymentMethod,
          customer: {
            fullName: customerInfo.fullName,
            email: customerInfo.email,
            phone: customerInfo.phone,
            address: customerInfo.address,
            city: customerInfo.city,
            state: customerInfo.state,
            postalCode: customerInfo.postalCode,
          },
        })
      } catch (err) {
        console.error("Order email failed:", err)
      }

      return { success: true, orderId: order.id }
    } catch (err) {
      if (err instanceof OrderError) return { error: err.message }
      console.error("createOrder failed:", err)
      return { error: "We couldn't place your order. Please try again." }
    }
  })