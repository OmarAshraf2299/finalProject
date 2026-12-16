"use client"
import React, { useContext, useState } from "react"
import { Loader2, Plus, ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { addProductToCart } from "../_actions/cart.actions"
import { cartContext } from "../_context/CartContextProvider"
import { cn } from "@/lib/utils"

interface AddToCartBtnProps {
  productId: string
  /** "icon": round + button used on product cards; "full": wide labelled button. */
  variant?: "icon" | "full"
  className?: string
  onAdded?: () => void
}

export default function AddToCardBtn({ productId, variant = "icon", className, onAdded }: AddToCartBtnProps) {
  const { applyCart } = useContext(cartContext)
  const [loading, setLoading] = useState(false)

  async function handleAddToCart() {
    setLoading(true)
    try {
      const res = await addProductToCart(productId)
      if (res.status === "success") {
        applyCart(res)
        toast.success(res.message || "Added to cart", { position: "top-center", richColors: true })
        onAdded?.()
      } else {
        toast.error(res.message || "Failed to add item to cart", { position: "top-center", richColors: true })
      }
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
      aria-label="Add to cart"
      className={cn(
        "flex h-12 w-12 items-center justify-center self-end rounded-full bg-green-600 text-white transition-colors hover:bg-green-700 disabled:opacity-70",
        className,
      )}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-6 w-6" />}
    </button>
  )
}
