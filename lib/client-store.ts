import { create } from "zustand"
import { persist } from "zustand/middleware"

export type Variant = {
  variantID: number
  quantity: number
}

export type CartItem = {
  id: number // product id
  name: string
  image: string
  price: number
  variant: Variant
}

export type CheckoutProgress = "cart-page" | "payment-page" | "confirmation-page"

type CartState = {
  cart: CartItem[]
  checkoutProgress: CheckoutProgress
  setCheckoutProgress: (val: CheckoutProgress) => void
  cartOpen: boolean
  setCartOpen: (val: boolean) => void
  addToCart: (item: CartItem) => void
  removeFromCart: (item: CartItem) => void // removes one unit, and the item when it hits 0
  clearCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cart: [],
      checkoutProgress: "cart-page",
      setCheckoutProgress: (val) => set({ checkoutProgress: val }),
      cartOpen: false,
      setCartOpen: (val) => set({ cartOpen: val }),

      addToCart: (item) =>
        set((state) => {
          const exists = state.cart.some(
            (c) => c.variant.variantID === item.variant.variantID
          )
          if (!exists) return { cart: [...state.cart, item] }
          return {
            cart: state.cart.map((c) =>
              c.variant.variantID === item.variant.variantID
                ? {
                    ...c,
                    variant: {
                      ...c.variant,
                      quantity: c.variant.quantity + item.variant.quantity,
                    },
                  }
                : c
            ),
          }
        }),

      removeFromCart: (item) =>
        set((state) => ({
          cart: state.cart
            .map((c) =>
              c.variant.variantID === item.variant.variantID
                ? { ...c, variant: { ...c.variant, quantity: c.variant.quantity - 1 } }
                : c
            )
            .filter((c) => c.variant.quantity > 0),
        })),

      clearCart: () => set({ cart: [] }),
    }),
    {
      name: "cart-storage",
      // keep the cart across reloads, but always reopen on the cart step
      partialize: (state) => ({ cart: state.cart }),
    }
  )
)