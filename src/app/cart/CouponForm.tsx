"use client"
import { useState } from "react"
import Link from "next/link"
import { Loader2, Tag } from "lucide-react"
import { useCart } from "../_context/CartContextProvider"

export default function CouponForm() {
  const { applyCouponCode, isGuest, totalAfterDiscount, totalPriceOfCart } = useCart()
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const applied = totalAfterDiscount !== undefined && totalAfterDiscount < totalPriceOfCart

  if (isGuest) {
    return (
      <p className="mt-5 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
        <Tag className="h-4 w-4 text-green-600" />
        Have a coupon?{" "}
        <Link href="/login?callbackUrl=/cart" className="font-semibold text-green-600 hover:underline">
          Sign in to use it
        </Link>
      </p>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true)
    const ok = await applyCouponCode(code)
    setLoading(false)
    if (ok) setCode("")
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5">
      <label htmlFor="coupon" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700">
        <Tag className="h-4 w-4 text-green-600" /> {applied ? "Coupon applied — try another?" : "Coupon code"}
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter code"
          autoComplete="off"
          className="h-10 min-w-0 flex-1 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
        />
        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="flex h-10 items-center gap-1 rounded-lg border border-green-600 px-4 text-sm font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Apply
        </button>
      </div>
    </form>
  )
}
