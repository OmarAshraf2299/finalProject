"use client"
import React, { createContext, ReactNode, useCallback, useContext, useState } from "react"
import { toast } from "sonner"
import { addToWishlist, removeFromWishlist } from "../_actions/wishlist.actions"

type WishlistContextType = {
  wishlistIds: string[]
  isInWishlist: (id: string) => boolean
  /** Adds or removes the product; returns false if the request failed. */
  toggleWishlist: (id: string) => Promise<boolean>
  setWishlistIds: (ids: string[]) => void
}

export const wishlistContext = createContext<WishlistContextType>({} as WishlistContextType)
export const useWishlist = () => useContext(wishlistContext)

export default function WishlistContextProvider({
  children,
  initialIds,
}: {
  children: ReactNode
  initialIds: string[]
}) {
  const [wishlistIds, setWishlistIds] = useState<string[]>(initialIds)

  const isInWishlist = useCallback((id: string) => wishlistIds.includes(id), [wishlistIds])

  const toggleWishlist = useCallback(
    async (id: string) => {
      const removing = wishlistIds.includes(id)
      const res = removing ? await removeFromWishlist(id) : await addToWishlist(id)
      if (res.status !== "success") {
        toast.error(res.message || "Please login first", { position: "top-center", richColors: true })
        return false
      }
      setWishlistIds(res.ids)
      toast.success(removing ? "Removed from wishlist" : "Added to wishlist", {
        position: "top-center",
        richColors: true,
      })
      return true
    },
    [wishlistIds],
  )

  return (
    <wishlistContext.Provider value={{ wishlistIds, isInWishlist, toggleWishlist, setWishlistIds }}>
      {children}
    </wishlistContext.Provider>
  )
}
