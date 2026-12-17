"use client"

import { useState } from "react"
import {
  Package,
  User,
  Phone,
  MessageCircle,
  MapPin,
  Copy,
  Check,
  Bitcoin,
  ShieldAlert,
} from "lucide-react"
import Image from "next/image"
import { useCartStore } from "@/lib/client-store"
import { createOrder } from "@/lib/actions/create-order"
import { toast } from "sonner"
import { useAction } from "next-safe-action/hooks"
import formatPrice from "@/lib/format-price"
import { getDispatchLabel } from "@/lib/dispatch-fees"

type FormData = {
  fullName: string
  email: string
  phone: string
  whatsapp: string
  address: string
  city: string
  state: string
  postalCode: string
  paymentMethod: string
}

const inputClass =
  "w-full px-4 py-3 border border-black/15 bg-white text-black font-semibold text-sm placeholder:text-black/25 placeholder:font-normal focus:outline-none focus:border-black transition-colors duration-200"

const labelClass =
  "block text-black/50 font-bold uppercase tracking-[0.25em] mb-2"

const BTC_ADDRESS = "bc1qe9nrt4jvqvhmr7g4xk2n3fuxt7auh84clr8ele"

/** Pull the first human-readable message out of the server's validation errors. */
function firstValidationMessage(errors: unknown): string | undefined {
  if (!errors || typeof errors !== "object") return undefined
  const e = errors as Record<string, unknown>
  if (Array.isArray(e._errors) && typeof e._errors[0] === "string") {
    return e._errors[0]
  }
  for (const [key, value] of Object.entries(e)) {
    if (key === "_errors") continue
    const found = firstValidationMessage(value)
    if (found) return found
  }
  return undefined
}

export default function Payment() {
  const { cart, clearCart, setCheckoutProgress, dispatchLocation, dispatchFee } =
    useCartStore()
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    whatsapp: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    paymentMethod: "bitcoin",
  })
  const [copied, setCopied] = useState(false)

  const itemsTotal = cart.reduce((sum, item) => {
    return sum + item.price * item.variant.quantity
  }, 0)

  const total = itemsTotal + dispatchFee

  const { execute, status } = useAction(createOrder, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        clearCart()
        toast.success("Order placed successfully!")
        setCheckoutProgress("confirmation-page")
        return
      }
      // The server understood the order but could not accept it
      // (for example, a color that is no longer available)
      toast.error(
        data?.error ?? "We couldn't place your order. Please try again."
      )
    },
    onError: ({ error }) => {
      toast.error(
        error.serverError ??
          firstValidationMessage(error.validationErrors) ??
          "Failed to create order"
      )
    },
  })

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty")
      return
    }

    if (!dispatchLocation) {
      toast.error("Please select a delivery location")
      return
    }

    const requiredFields: (keyof FormData)[] = [
      "fullName", "email", "phone", "whatsapp",
      "address", "city", "state", "postalCode",
    ]
    const missingFields = requiredFields.filter((field) => !formData[field])
    if (missingFields.length > 0) {
      toast.error("Please fill in all required fields")
      return
    }

    // Only say WHAT is being ordered. The server works out every price, the
    // delivery fee, the total and the status itself.
    execute({
      products: cart.map((item) => ({
        variantID: item.variant.variantID,
        quantity: item.variant.quantity,
      })),
      customerInfo: {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
      },
      paymentMethod: "bitcoin",
      dispatchLocation,
    })
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(BTC_ADDRESS)
    } catch {
      // Fallback for older browsers / non-secure contexts
      const el = document.createElement("textarea")
      el.value = BTC_ADDRESS
      el.style.position = "fixed"
      el.style.opacity = "0"
      document.body.appendChild(el)
      el.select()
      document.execCommand("copy")
      document.body.removeChild(el)
    }
    setCopied(true)
    toast.success("Bitcoin address copied")
    setTimeout(() => setCopied(false), 2500)
  }

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Package size={40} className="text-black/20 mb-4" />
        <p className="text-black font-black uppercase text-lg tracking-tight">
          Cart is empty
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 py-6">

      {/* Order summary */}
      <div>
        <p className={labelClass} style={{ fontSize: "0.55rem" }}>
          Order Summary
        </p>
        <div className="border border-black/10 divide-y divide-black/10">
          {cart.map((item) => (
            <div
              key={`${item.id}-${item.variant.variantID}`}
              className="flex items-center gap-4 p-4"
            >
              <div className="relative w-12 h-14 bg-black/5 flex-shrink-0 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-black font-black uppercase text-sm truncate tracking-tight">
                  {item.name}
                </p>
                <p className="text-black/40 uppercase font-bold tracking-[0.2em]"
                  style={{ fontSize: "0.55rem" }}>
                  Qty: {item.variant.quantity}
                </p>
              </div>
              <span className="text-black font-black text-sm shrink-0">
                {formatPrice(item.price * item.variant.quantity)}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-black/50 font-bold uppercase tracking-[0.3em]"
              style={{ fontSize: "0.6rem" }}>
              Subtotal
            </span>
            <span className="text-black font-bold text-sm">
              {formatPrice(itemsTotal)}
            </span>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-black/50 font-bold uppercase tracking-[0.3em]"
              style={{ fontSize: "0.6rem" }}>
              Dispatch Fee ({getDispatchLabel(dispatchLocation)})
            </span>
            <span className="text-black font-bold text-sm">
              {formatPrice(dispatchFee)}
            </span>
          </div>

          <div className="flex items-center justify-between p-4 bg-black/[0.02]">
            <span className="text-black/50 font-bold uppercase tracking-[0.3em]"
              style={{ fontSize: "0.6rem" }}>
              Total
            </span>
            <span className="text-black font-black text-lg">
              {formatPrice(total)}
            </span>
          </div>
        </div>
      </div>

      {/* Personal info */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <User size={14} className="text-black/40" />
          <p className={labelClass} style={{ fontSize: "0.55rem" }}>
            Personal Information
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} style={{ fontSize: "0.5rem" }}>Full Name</label>
            <input type="text" name="fullName" value={formData.fullName}
              onChange={handleInputChange} placeholder="Your full name" className={inputClass} />
          </div>
          <div>
            <label className={labelClass} style={{ fontSize: "0.5rem" }}>Email</label>
            <input type="email" name="email" value={formData.email}
              onChange={handleInputChange} placeholder="your@email.com" className={inputClass} />
          </div>
        </div>
      </div>

      {/* Contact */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Phone size={14} className="text-black/40" />
          <p className={labelClass} style={{ fontSize: "0.55rem" }}>
            Contact
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} style={{ fontSize: "0.5rem" }}>Phone</label>
            <input type="tel" name="phone" value={formData.phone}
              onChange={handleInputChange} placeholder="+234 xxx xxx xxxx" className={inputClass} />
          </div>
          <div>
            <label className={labelClass} style={{ fontSize: "0.5rem" }}>WhatsApp</label>
            <div className="relative">
              <MessageCircle size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30" />
              <input type="tel" name="whatsapp" value={formData.whatsapp}
                onChange={handleInputChange} placeholder="+234 xxx xxx xxxx"
                className={`${inputClass} pl-10`} />
            </div>
          </div>
        </div>
      </div>

      {/* Shipping */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <MapPin size={14} className="text-black/40" />
          <p className={labelClass} style={{ fontSize: "0.55rem" }}>
            Shipping Address
          </p>
        </div>

        <div className="flex items-center justify-between border border-black/10 bg-black/[0.02] px-4 py-3 mb-4">
          <span className="text-black/50 font-bold uppercase tracking-[0.2em]" style={{ fontSize: "0.55rem" }}>
            Delivery Location
          </span>
          <span className="text-black font-black uppercase text-sm">
            {getDispatchLabel(dispatchLocation)}
          </span>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className={labelClass} style={{ fontSize: "0.5rem" }}>Street Address</label>
            <textarea name="address" value={formData.address}
              onChange={handleInputChange} rows={2} placeholder="Enter your full address"
              className={`${inputClass} resize-none`} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass} style={{ fontSize: "0.5rem" }}>City</label>
              <input type="text" name="city" value={formData.city}
                onChange={handleInputChange} placeholder="City" className={inputClass} />
            </div>
            <div>
              <label className={labelClass} style={{ fontSize: "0.5rem" }}>State</label>
              <input type="text" name="state" value={formData.state}
                onChange={handleInputChange} placeholder="State" className={inputClass} />
            </div>
            <div>
              <label className={labelClass} style={{ fontSize: "0.5rem" }}>Postal Code</label>
              <input type="text" name="postalCode" value={formData.postalCode}
                onChange={handleInputChange} placeholder="100001" className={inputClass} />
            </div>
          </div>
        </div>
      </div>

      {/* Payment — Bitcoin */}
      <div>
        <p className={labelClass} style={{ fontSize: "0.55rem" }}>
          Payment Method
        </p>

        <div className="border border-black/10">
          {/* Method header */}
          <div className="flex items-center gap-3 p-4 sm:p-5 border-b border-black/10">
            <div className="w-10 h-10 bg-black flex items-center justify-center shrink-0">
              <Bitcoin size={20} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-black font-black uppercase text-sm tracking-tight">
                Bitcoin
              </p>
              <p className="text-black/40 uppercase font-bold tracking-[0.2em]"
                style={{ fontSize: "0.5rem" }}>
                BTC · Bitcoin network
              </p>
            </div>
            <div className="ml-auto w-4 h-4 border-2 border-black flex items-center justify-center shrink-0">
              <div className="w-2 h-2 bg-black" />
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col gap-6">

            {/* Amount due */}
            <div className="bg-black px-4 py-4 sm:px-5 sm:py-5">
              <p className="text-white/50 font-bold uppercase tracking-[0.3em] mb-1"
                style={{ fontSize: "0.5rem" }}>
                Order total (pay the BTC equivalent)
              </p>
              <p className="text-white font-black text-2xl sm:text-3xl tracking-tight">
                {formatPrice(total)}
              </p>
            </div>

            {/* QR code */}
            <div className="flex flex-col items-center">
              <p className={`${labelClass} self-start`} style={{ fontSize: "0.5rem" }}>
                Scan to pay
              </p>
              <div className="relative w-full max-w-[240px] sm:max-w-[280px] aspect-square bg-white border-2 border-black p-2">
                <Image
                  src="/jubel-tesla-btcqrcode.jpg"
                  alt="Bitcoin wallet QR code"
                  fill
                  className="object-contain p-2"
                  sizes="(max-width: 640px) 240px, 280px"
                  priority
                />
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-black/10" />
              <span className="text-black/30 font-bold uppercase tracking-[0.3em]"
                style={{ fontSize: "0.5rem" }}>
                Or copy address
              </span>
              <div className="flex-1 h-px bg-black/10" />
            </div>

            {/* BTC address — highly visible + copyable */}
            <div>
              <p className={labelClass} style={{ fontSize: "0.5rem" }}>
                Bitcoin Wallet Address
              </p>
              <div className="border-2 border-black bg-white">
                <p
                  className="px-4 py-4 font-mono font-black text-black text-[0.95rem] sm:text-lg leading-snug tracking-wide break-all select-all"
                >
                  {BTC_ADDRESS}
                </p>
                <button
                  type="button"
                  onClick={copyAddress}
                  className={`w-full flex items-center justify-center gap-2.5 py-3.5 font-black uppercase tracking-[0.3em] text-[0.65rem] transition-all duration-300 ${
                    copied
                      ? "bg-white text-black border-t-2 border-black"
                      : "bg-black text-white hover:bg-black/80"
                  }`}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Address Copied" : "Copy Address"}
                </button>
              </div>
            </div>

            {/* Warning */}
            <div className="flex gap-3 border border-black/15 bg-black/[0.02] p-4">
              <ShieldAlert size={16} className="text-black shrink-0 mt-0.5" />
              <p className="text-black/60 leading-relaxed" style={{ fontSize: "0.7rem" }}>
                Send <span className="font-black text-black">Bitcoin (BTC) only</span> on
                the <span className="font-black text-black">Bitcoin network</span>. Sending
                any other coin or using another network will result in permanent loss.
                Convert your order total at the current BTC rate before sending. Your order
                is confirmed after the payment is verified on the blockchain.
              </p>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={status === "executing"}
        className="w-full bg-black text-white font-black uppercase tracking-[0.3em] py-4 text-[0.7rem] hover:bg-black/80 transition-all duration-300 disabled:opacity-30 flex items-center justify-center gap-3"
      >
        {status === "executing" ? (
          <>
            <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          "I've Sent Payment · Complete Order"
        )}
      </button>
    </div>
  )
}