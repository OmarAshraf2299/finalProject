"use client"
import React, { createContext, ReactNode, useCallback, useState } from "react"
import { CartitemType, CartResType } from "@/types/cart.type"

type CartContextType = {
  cartId: string
  setCartId: (id: string) => void
  numberOfCartItems: number
  setNumberOfCartItems: (count: number) => void
  totalPriceOfCart: number
  settotalPriceOfCart: (price: number) => void
  cartProducts: CartitemType[]
  setCartProducts: (products: CartitemType[]) => void
  /** Copy a successful cart response from a server action into state. */
  applyCart: (res: CartResType) => void
}

export const cartContext = createContext<CartContextType>({} as CartContextType)

export default function CartContextProvider({
  children,
  userCart,
}: {
  children: ReactNode
  userCart: CartResType | null
}) {
  const [cartId, setCartId] = useState(userCart?.cartId || "")
  const [numberOfCartItems, setNumberOfCartItems] = useState(userCart?.numOfItems || 0)
  const [totalPriceOfCart, settotalPriceOfCart] = useState(userCart?.data?.totalCartPrice || 0)
  const [cartProducts, setCartProducts] = useState<CartitemType[]>(userCart?.data?.products || [])

  const applyCart = useCallback((res: CartResType) => {
    if (res.status !== "success") return
    if (res.cartId) setCartId(res.cartId)
    setNumberOfCartItems(res.numOfItems ?? 0)
    settotalPriceOfCart(res.data?.totalCartPrice ?? 0)
    setCartProducts(res.data?.products ?? [])
  }, [])

  return (
    <cartContext.Provider
      value={{
        cartId,
        setCartId,
        numberOfCartItems,
        setNumberOfCartItems,
        totalPriceOfCart,
        settotalPriceOfCart,
        cartProducts,
        setCartProducts,
        applyCart,
      }}
    >
      {children}
    </cartContext.Provider>
  )
}
