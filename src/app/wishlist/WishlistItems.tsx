"use client"
import Link from "next/link"
import { useState } from "react"
import { Heart, Loader2, Trash2 } from "lucide-react"
import { ProductType } from "@/types/product .type"
import { useWishlist } from "../_context/WishlistContextProvider"
import AddToCardBtn from "../_components/AddToCardBtn"
import EmptyState from "../_components/EmptyState"
import Price from "../_components/Price"

export default function WishlistItems({ initialProducts }: { initialProducts: ProductType[] }) {
  const { wishlistIds, toggleWishlist } = useWishlist()
  const [removing, setRemoving] = useState<string | null>(null)

  // The context is the source of truth, so a heart clicked anywhere updates this list.
  const products = initialProducts.filter((p) => wishlistIds.includes(p._id))

  async function remove(id: string) {
    setRemoving(id)
    await toggleWishlist(id)
    setRemoving(null)
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-9 w-9" />}
        title="Your wishlist is empty"
        description="Tap the heart on any product to save it here."
        actionLabel="Explore Products"
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="hidden grid-cols-12 gap-4 border-b border-gray-200 bg-gray-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 md:grid">
        <span className="col-span-6">Product</span>
        <span className="col-span-2">Price</span>
        <span className="col-span-4 text-right">Actions</span>
      </div>
      <ul className="divide-y divide-gray-200">
        {products.map((product) => (
          <li key={product._id} className="grid grid-cols-1 items-center gap-4 px-6 py-5 md:grid-cols-12">
            <div className="flex items-center gap-4 md:col-span-6">
              <Link
                href={`/product/${product._id}`}
                className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.imageCover} alt={product.title} className="h-full w-full object-cover" />
              </Link>
              <div>
                <Link href={`/product/${product._id}`} className="font-medium text-gray-900 hover:text-green-600">
                  {product.title}
                </Link>
                <p className="mt-1 text-sm text-gray-500">{product.category?.name}</p>
              </div>
            </div>
            <Price price={product.price} priceAfterDiscount={product.priceAfterDiscount} className="md:col-span-2" />
            <div className="flex items-center gap-3 md:col-span-4 md:justify-end">
              <AddToCardBtn productId={product._id} variant="full" className="px-4 py-2.5" />
              <button
                onClick={() => remove(product._id)}
                disabled={removing === product._id}
                aria-label={`Remove ${product.title} from wishlist`}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                {removing === product._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
