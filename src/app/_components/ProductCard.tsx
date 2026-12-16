import Link from "next/link"
import { Eye } from "lucide-react"
import { ProductType } from "@/types/product .type"
import AddToCardBtn from "./AddToCardBtn"
import WishlistButton from "./WishlistButton"
import RatingStars from "./RatingStars"
import Price from "./Price"

export default function ProductCard({ product }: { product: ProductType }) {
  const discount =
    product.priceAfterDiscount && product.priceAfterDiscount < product.price
      ? Math.round(100 - (product.priceAfterDiscount / product.price) * 100)
      : 0

  return (
    <div className="group relative flex min-h-[418px] flex-col rounded-lg border border-gray-200 bg-white p-3 transition-shadow hover:shadow-lg">
      {discount > 0 && (
        <span className="absolute left-3 top-3 z-10 rounded-md bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
          -{discount}%
        </span>
      )}

      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
        <WishlistButton productId={product._id} />
        <Link
          href={`/product/${product._id}`}
          aria-label={`View ${product.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors hover:text-green-600"
        >
          <Eye className="h-4 w-4" />
        </Link>
      </div>

      <Link href={`/product/${product._id}`} className="mb-3 block h-40 overflow-hidden rounded-md bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageCover}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <p className="mb-2 text-xs text-gray-500">{product.category?.name}</p>
      <Link href={`/product/${product._id}`}>
        <h3 className="mb-2 line-clamp-2 text-sm font-semibold text-gray-800 hover:text-green-600">{product.title}</h3>
      </Link>

      <RatingStars
        rating={product.ratingsAverage}
        count={product.ratingsQuantity ?? product.ratingsCount}
        className="mb-3"
      />
      <Price price={product.price} priceAfterDiscount={product.priceAfterDiscount} className="mb-3" />

      <div className="mt-auto flex justify-end">
        <AddToCardBtn productId={product._id} />
      </div>
    </div>
  )
}
