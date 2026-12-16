"use client"
import React, { useState } from "react"
import { Loader2, Plus, ShoppingCart } from "lucide-react"
import { useCart } from "../_context/CartContextProvider"
import { ProductType } from "@/types/product .type"
import { cn } from "@/lib/utils"

interface AddToCartBtnProps {
  product: ProductType
  /** "icon": round + button used on product cards; "full": wide labelled button. */
  variant?: "icon" | "full"
  className?: string
}

/** Works for guests too: their cart is kept in the browser until they sign in. */
export default function AddToCardBtn({ product, variant = "icon", className }: AddToCartBtnProps) {
  const { addToCart } = useCart()
  const [loading, setLoading] = useState(false)

  async function handleAddToCart() {
    setLoading(true)
    try {
      await addToCart(product)
    } finally {
      setLoading(false)
    }
  }

  if (variant === "full") {
    return (
      <button
        onClick={handleAddToCart}
        disabled={loading}
        className={cn(
          "flex items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-70",
          className,
        )}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
        Add to Cart
      </button>
    )
  }

  return (
    <button
      onClick={handleAddToCart}
      disabled={loading}
      aria-label={`Add ${product.title} to cart`}
      className={cn(
        "flex h-12 w-12 items-center justify-center self-end rounded-full bg-green-600 text-white transition-colors hover:bg-green-700 disabled:opacity-70",
        className,
      )}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-6 w-6" />}
    </button>
  )
}
