import { create } from "zustand"
import { persist } from "zustand/middleware"
import { MAX_QTY_PER_LINE } from "@/types/order-schema"
import { dispatchLocations, getDispatchFee } from "@/lib/dispatch-fees"

export type Variant = {
  variantID: number
  quantity: number
}

// For display only. The server looks up the real price when the order is placed.
export type CartItem = {
  name: string
  image: string
  id: number
  variant: Variant
  price: number
}

export type CheckoutProgress = "cart-page" | "payment-page" | "confirmation-page"

export type CartState = {
  cart: CartItem[]
  checkoutProgress: CheckoutProgress
  setCheckoutProgress: (val: CheckoutProgress) => void
  addToCart: (item: CartItem) => void
  removeFromCart: (item: CartItem) => void
  clearCart: () => void
  cartOpen: boolean
  setCartOpen: (val: boolean) => void
  dispatchLocation: string
  dispatchFee: number
  setDispatchLocation: (location: string, fee: number) => void
}

const initialData = {
  cart: [] as CartItem[],
  cartOpen: false,
  checkoutProgress: "cart-page" as CheckoutProgress,
  dispatchLocation: "",
  dispatchFee: 0,
}

/** A saved cart line is only trusted if every field is the right type. */
function isCartItem(x: unknown): x is CartItem {
  if (!x || typeof x !== "object") return false
  const i = x as Record<string, any>
  return (
    typeof i.id === "number" &&
    typeof i.name === "string" &&
    typeof i.image === "string" &&
    typeof i.price === "number" &&
    Number.isFinite(i.price) &&
    !!i.variant &&
    Number.isInteger(i.variant.variantID) &&
    i.variant.variantID > 0 &&
    Number.isInteger(i.variant.quantity) &&
    i.variant.quantity >= 1 &&
    i.variant.quantity <= MAX_QTY_PER_LINE
  )
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      ...initialData,
      setCartOpen: (val) => set({ cartOpen: val }),
      clearCart: () => set({ cart: [] }),
      setCheckoutProgress: (val) => set({ checkoutProgress: val }),
      setDispatchLocation: (location, fee) =>
        set({ dispatchLocation: location, dispatchFee: fee }),

      // One line per color. Adding the same color again raises its quantity.
      addToCart: (item) =>
        set((state) => {
          const exists = state.cart.some(
            (c) => c.variant.variantID === item.variant.variantID
          )
          if (!exists) {
            return {
              cart: [
                ...state.cart,
                {
                  ...item,
                  variant: {
                    variantID: item.variant.variantID,
                    quantity: Math.min(item.variant.quantity, MAX_QTY_PER_LINE),
                  },
                },
              ],
            }
          }
          return {
            cart: state.cart.map((c) =>
              c.variant.variantID === item.variant.variantID
                ? {
                    ...c,
                    variant: {
                      ...c.variant,
                      quantity: Math.min(
                        c.variant.quantity + item.variant.quantity,
                        MAX_QTY_PER_LINE
                      ),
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
    }),
    {
      name: "cart-storage",
      // Version 3 = car store. Anything saved by an older version (the jersey
      // site, or an earlier build of this one) is discarded.
      version: 3,
      migrate: () => ({ ...initialData }) as unknown as CartState,

      // Save only plain data. Functions and the open/closed state of the
      // cart drawer are never saved.
      partialize: (state) =>
        ({
          cart: state.cart,
          dispatchLocation: state.dispatchLocation,
          dispatchFee: state.dispatchFee,
        }) as unknown as CartState,

      // Whatever is in the browser can never replace the store's functions,
      // and bad or outdated values are ignored instead of trusted.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Record<string, unknown>
        const location =
          typeof p.dispatchLocation === "string" &&
          dispatchLocations.some((l) => l.value === p.dispatchLocation)
            ? p.dispatchLocation
            : ""
        return {
          ...current,
          cart: Array.isArray(p.cart) ? p.cart.filter(isCartItem) : current.cart,
          dispatchLocation: location,
          // the fee always comes from the current price list, never from storage
          dispatchFee: location ? getDispatchFee(location) : 0,
        }
      },
    }
  )
)