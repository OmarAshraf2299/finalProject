"use client"
import React, { useState } from "react"
import { Heart, Loader2 } from "lucide-react"
import { useWishlist } from "../_context/WishlistContextProvider"
import { cn } from "@/lib/utils"

export default function WishlistButton({
  productId,
  className,
  withLabel = false,
}: {
  productId: string
  className?: string
  withLabel?: boolean
}) {
  const { isInWishlist, toggleWishlist } = useWishlist()
  const [loading, setLoading] = useState(false)
  const active = isInWishlist(productId)

  async function handleClick() {
    setLoading(true)
    await toggleWishlist(productId)
    setLoading(false)
  }

  const icon = loading ? (
    <Loader2 className="h-4 w-4 animate-spin" />
  ) : (
    <Heart className={cn("h-4 w-4", active && "fill-red-500 text-red-500")} />
  )

  if (withLabel) {
    return (
      <button
        onClick={handleClick}
        disabled={loading}
        className={cn(
          "flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600",
          className,
        )}
      >
        {icon}
        {active ? "In Wishlist" : "Add to Wishlist"}
      </button>
    )
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors hover:text-red-500",
        className,
      )}
    >
      {icon}
    </button>
  )
}
