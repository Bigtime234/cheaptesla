"use server"

import { db } from "@/server"
import { auth } from "@/server/auth"
import { orders } from "@/server/schema"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { Resend } from "resend"
import { getDispatchLabel } from "@/lib/dispatch-fees"

const BRAND = process.env.BRAND_NAME ?? "JUBEL"

type OrderStatus = "pending" | "processing" | "succeeded" | "completed" | "cancelled"
const STATUSES: OrderStatus[] = ["pending", "processing", "succeeded", "completed", "cancelled"]

// Customer-typed text goes into HTML, so it must be escaped.
const esc = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

const naira = (n: number) =>
  "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 2 })

const loadOrder = (id: number) =>
  db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: { orderProduct: { with: { product: true, productVariants: true } } },
  })

type LoadedOrder = NonNullable<Awaited<ReturnType<typeof loadOrder>>>

/**
 * Who may change an order's status.
 *  - Admins: any change.
 *  - The customer: only cancel their own order while it is still pending.
 *    ("succeeded" means payment was confirmed, so customers can never set it.)
 */
function canChange(isAdmin: boolean, isOwner: boolean, current: string, next: OrderStatus) {
  if (isAdmin) return true
  return isOwner && current === "pending" && next === "cancelled"
}

export async function updateOrderStatus(orderId: string, newStatus: OrderStatus) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const id = Number(orderId)
  if (!Number.isInteger(id) || id < 1) throw new Error("Invalid order")
  if (!STATUSES.includes(newStatus)) throw new Error("Invalid status")

  const order = await loadOrder(id)
  if (!order) throw new Error("Order not found")

  const allowed = canChange(
    session.user.role === "admin",
    order.userID === session.user.id,
    order.status,
    newStatus
  )
  if (!allowed) throw new Error("Unauthorized to update this order")

  // Clicking the same button twice must not send a second email.
  if (order.status === newStatus) return { success: true }

  try {
    await db
      .update(orders)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(orders.id, id))
  } catch (error) {
    console.error("Error updating order status:", error)
    throw new Error("Failed to update order status")
  }

  // Payment confirmed: tell the customer. A failed email never undoes the update.
  if (newStatus === "succeeded") {
    try {
      await sendPaymentConfirmation(order)
    } catch (error) {
      console.error("Payment confirmation email failed:", error)
    }
  }

  revalidatePath("/dashboard/orders")
  return { success: true }
}

async function sendPaymentConfirmation(order: LoadedOrder) {
  // Resend's test sender can only email its owner, so customer emails
  // need a verified domain in RESEND_FROM.
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
    console.warn("Skipped customer email: set RESEND_API_KEY and RESEND_FROM")
    return
  }
  if (!order.customerEmail) return

  const dispatchFee = order.dispatchFee ?? 0
  const rows = order.orderProduct
    .map((item) => {
      const unit = item.unitPrice ?? item.product.price
      const name = item.product.trim
        ? `${item.product.title} ${item.product.trim}`
        : item.product.title
      return `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #ececec;">
          <div style="font-size:14px;font-weight:700;color:#000;">${esc(name)}</div>
          <div style="font-size:12px;color:#888;padding-top:3px;">${esc(item.productVariants.productType)} &nbsp;·&nbsp; Qty ${item.quantity}</div>
        </td>
        <td align="right" style="padding:14px 0;border-bottom:1px solid #ececec;font-size:14px;font-weight:700;white-space:nowrap;">${naira(unit * item.quantity)}</td>
      </tr>`
    })
    .join("")

  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f4f4f4;font-family:Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 16px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;max-width:600px;width:100%;">
  <tr><td style="background:#000;padding:28px 40px;text-align:center;"><span style="font-size:22px;font-weight:900;color:#fff;letter-spacing:6px;">${esc(BRAND)}</span></td></tr>
  <tr><td style="padding:32px 40px 0;">
    <div style="font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#999;">Payment received</div>
    <div style="font-size:26px;font-weight:900;color:#000;padding-top:8px;">Your order is confirmed.</div>
    <div style="font-size:14px;color:#444;line-height:1.7;padding-top:12px;">We've received your payment for order #${order.id}. We'll contact you to arrange delivery.</div>
  </td></tr>
  <tr><td style="padding:20px 40px 0;"><table width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
  <tr><td style="padding:16px 40px 0;"><table width="100%" cellpadding="0" cellspacing="0" style="background:#000;"><tr>
    <td style="padding:14px 16px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#fff;">Total paid</td>
    <td align="right" style="padding:14px 16px;font-size:18px;font-weight:900;color:#fff;">${naira(order.total)}</td>
  </tr></table></td></tr>
  <tr><td style="padding:24px 40px 0;font-size:13px;color:#333;line-height:1.8;">
    <strong>Delivery to</strong><br>
    ${esc(order.shippingAddress)}, ${esc(order.shippingCity)}, ${esc(order.shippingState)} ${esc(order.shippingPostalCode)}<br>
    ${esc(getDispatchLabel(order.dispatchLocation ?? ""))}${dispatchFee ? ` (delivery ${naira(dispatchFee)})` : ""}
  </td></tr>
  <tr><td style="padding:28px 40px;font-size:11px;color:#bbb;text-align:center;">${esc(BRAND)}</td></tr>
</table></td></tr></table></body></html>`

  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM,
    to: order.customerEmail,
    subject: `Payment received: order #${order.id} confirmed`,
    html,
  })
  if (error) console.error("Customer confirmation email failed:", error)
}