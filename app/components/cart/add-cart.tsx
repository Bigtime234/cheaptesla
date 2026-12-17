"use client"

import { useCartStore } from "@/lib/client-store"
import { MAX_QTY_PER_LINE } from "@/types/order-schema"
import { ShoppingBag } from "lucide-react"
import { toast } from "sonner"

export type AddCartItem = {
  productID: number // the car
  variantID: number // the color
  name: string // "Model 3 Performance, Pearl White"
  image: string
  price: number // shown in the cart; the server works out the real price
}

export default function AddCart({ item }: { item: AddCartItem }) {
  const addToCart = useCartStore((s) => s.addToCart)
  const setCartOpen = useCartStore((s) => s.setCartOpen)
  const inCart = useCartStore(
    (s) =>
      s.cart.find((c) => c.variant.variantID === item.variantID)?.variant
        .quantity ?? 0
  )
  const atMax = inCart >= MAX_QTY_PER_LINE

  const handleOrder = () => {
    if (atMax) {
      toast.info(
        `You already have the maximum of ${MAX_QTY_PER_LINE} of this car in your order`
      )
      setCartOpen(true)
      return
    }

    addToCart({
      id: item.productID,
      variant: { variantID: item.variantID, quantity: 1 },
      name: item.name,
      price: item.price,
      image: item.image,
    })
    toast.success(`${item.name} added to your order`)
    setCartOpen(true)
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleOrder}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-[#3E6AE1] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#3457b1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <ShoppingBag size={15} aria-hidden />
        Order now
      </button>
      {inCart > 0 && (
        <p role="status" className="text-center text-[12px] text-white/60">
          {inCart} in your order
        </p>
      )}
    </div>
  )
}