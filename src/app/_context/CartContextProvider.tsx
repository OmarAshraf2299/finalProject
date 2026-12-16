"use client"
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { CartitemType, CartResType } from "@/types/cart.type"
import { ProductType } from "@/types/product .type"
import {
  addProductToCart,
  applyCoupon,
  clearCart,
  deleteItemFromCart,
  mergeGuestCart,
  UpdateProductCart,
} from "../_actions/cart.actions"

const GUEST_KEY = "freshcart-guest-cart"
const toastOpts = { position: "top-center" as const, richColors: true }

type CartContextType = {
  /** True when nobody is signed in: the cart lives in this browser. */
  isGuest: boolean
  cartId: string
  numberOfCartItems: number
  totalPriceOfCart: number
  /** Total after a coupon, if one is applied. */
  totalAfterDiscount?: number
  cartProducts: CartitemType[]
  /** Copy a successful cart response from a server action into state. */
  applyCart: (res: CartResType) => void
  addToCart: (product: ProductType) => Promise<boolean>
  updateCount: (productId: string, count: number) => Promise<boolean>
  removeItem: (productId: string) => Promise<boolean>
  clearAll: () => Promise<boolean>
  applyCouponCode: (code: string) => Promise<boolean>
}

export const cartContext = createContext<CartContextType>({} as CartContextType)
export const useCart = () => useContext(cartContext)

const unitPrice = (p: ProductType) =>
  p.priceAfterDiscount && p.priceAfterDiscount > 0 && p.priceAfterDiscount < p.price ? p.priceAfterDiscount : p.price

function readGuestCart(): CartitemType[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed.filter((l) => l?.product?._id && l.count > 0) : []
  } catch {
    return []
  }
}

export default function CartContextProvider({
  children,
  userCart,
  isLoggedIn,
}: {
  children: ReactNode
  userCart: CartResType | null
  isLoggedIn: boolean
}) {
  const isGuest = !isLoggedIn
  const [cartId, setCartId] = useState(userCart?.cartId || "")
  const [serverNumItems, setServerNumItems] = useState(userCart?.numOfItems || 0)
  const [serverTotal, setServerTotal] = useState(userCart?.data?.totalCartPrice || 0)
  const [totalAfterDiscount, setTotalAfterDiscount] = useState(userCart?.data?.totalAfterDiscount)
  const [serverProducts, setServerProducts] = useState<CartitemType[]>(userCart?.data?.products || [])
  const [guestLines, setGuestLines] = useState<CartitemType[]>([])

  const applyCart = useCallback((res: CartResType) => {
    if (res.status !== "success") return
    setCartId(res.cartId || "")
    setServerNumItems(res.numOfItems ?? 0)
    setServerTotal(res.data?.totalCartPrice ?? 0)
    setTotalAfterDiscount(res.data?.totalAfterDiscount)
    setServerProducts(res.data?.products ?? [])
  }, [])

  // Guest cart: load from this browser after mount (localStorage is not available on the server).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage once on mount
    if (isGuest) setGuestLines(readGuestCart())
  }, [isGuest])

  const saveGuest = useCallback((lines: CartitemType[]) => {
    setGuestLines(lines)
    localStorage.setItem(GUEST_KEY, JSON.stringify(lines))
  }, [])

  // After signing in: move the guest cart into the account cart, once.
  const merging = useRef(false)
  useEffect(() => {
    if (isGuest || merging.current) return
    const lines = readGuestCart()
    if (lines.length === 0) return
    merging.current = true
    mergeGuestCart(lines.map((l) => ({ productId: l.product._id, count: l.count })))
      .then((res) => {
        applyCart(res)
        localStorage.removeItem(GUEST_KEY)
        if (res.merged > 0) {
          toast.success(`Added ${res.merged} item${res.merged === 1 ? "" : "s"} from your guest cart`, toastOpts)
        }
      })
      .catch(() => toast.error("Could not move your guest cart to your account", toastOpts))
  }, [isGuest, applyCart])

  // Runs a server cart action and reports the outcome.
  const runServer = useCallback(
    async (action: () => Promise<CartResType>, successMessage?: string) => {
      const res = await action()
      if (res.status === "success") {
        applyCart(res)
        toast.success(successMessage ?? (res.message || "Cart updated"), toastOpts)
        return true
      }
      toast.error(res.message || "Could not update cart", toastOpts)
      return false
    },
    [applyCart],
  )

  const addToCart = useCallback(
    async (product: ProductType) => {
      if (!isGuest) return runServer(() => addProductToCart(product._id), "Added to cart")
      const lines = readGuestCart()
      const existing = lines.find((l) => l.product._id === product._id)
      if (existing) existing.count += 1
      else lines.push({ count: 1, price: unitPrice(product), product })
      saveGuest(lines)
      toast.success("Added to cart", toastOpts)
      return true
    },
    [isGuest, runServer, saveGuest],
  )

  const updateCount = useCallback(
    async (productId: string, count: number) => {
      if (!isGuest) return runServer(() => UpdateProductCart(productId, count))
      const lines = readGuestCart()
        .map((l) => (l.product._id === productId ? { ...l, count } : l))
        .filter((l) => l.count > 0)
      saveGuest(lines)
      return true
    },
    [isGuest, runServer, saveGuest],
  )

  const removeItem = useCallback(
    async (productId: string) => {
      if (!isGuest) return runServer(() => deleteItemFromCart(productId))
      saveGuest(readGuestCart().filter((l) => l.product._id !== productId))
      toast.success("Item removed from cart", toastOpts)
      return true
    },
    [isGuest, runServer, saveGuest],
  )

  const clearAll = useCallback(async () => {
    if (!isGuest) return runServer(clearCart)
    saveGuest([])
    toast.success("Cart cleared", toastOpts)
    return true
  }, [isGuest, runServer, saveGuest])

  const applyCouponCode = useCallback(
    async (code: string) => {
      if (isGuest) {
        toast.error("Please sign in to use a coupon", toastOpts)
        return false
      }
      return runServer(() => applyCoupon(code))
    },
    [isGuest, runServer],
  )

  const cartProducts = isGuest ? guestLines : serverProducts
  const value: CartContextType = {
    isGuest,
    cartId,
    cartProducts,
    // Same meaning as the API's numOfCartItems: number of different products.
    numberOfCartItems: isGuest ? guestLines.length : serverNumItems,
    totalPriceOfCart: isGuest ? guestLines.reduce((sum, l) => sum + l.price * l.count, 0) : serverTotal,
    totalAfterDiscount: isGuest ? undefined : totalAfterDiscount,
    applyCart,
    addToCart,
    updateCount,
    removeItem,
    clearAll,
    applyCouponCode,
  }

  return <cartContext.Provider value={value}>{children}</cartContext.Provider>
}
