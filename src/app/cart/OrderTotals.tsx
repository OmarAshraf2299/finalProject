"use client"
import { useCart } from "../_context/CartContextProvider"
import { formatEGP } from "../_components/Price"

/** Subtotal / coupon discount / shipping / total — shared by the cart and checkout summaries. */
export default function OrderTotals({ showItems = true }: { showItems?: boolean }) {
  const { numberOfCartItems, totalPriceOfCart, totalAfterDiscount } = useCart()
  const discounted = totalAfterDiscount !== undefined && totalAfterDiscount < totalPriceOfCart
  const total = discounted ? totalAfterDiscount : totalPriceOfCart

  return (
    <dl className="space-y-3 text-sm">
      {showItems && (
        <div className="flex justify-between">
          <dt className="text-gray-600">Items</dt>
          <dd className="font-medium text-gray-900">{numberOfCartItems}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-gray-600">Subtotal</dt>
        <dd className="font-medium text-gray-900">{formatEGP(totalPriceOfCart)}</dd>
      </div>
      {discounted && (
        <div className="flex justify-between">
          <dt className="text-gray-600">Coupon discount</dt>
          <dd className="font-medium text-red-600">−{formatEGP(totalPriceOfCart - total)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-gray-600">Shipping</dt>
        <dd className="font-medium text-green-600">Free</dd>
      </div>
      <div className="flex justify-between border-t border-gray-200 pt-4 text-base">
        <dt className="font-bold text-gray-900">Total</dt>
        <dd className="font-bold text-green-600">{formatEGP(total)}</dd>
      </div>
    </dl>
  )
}
