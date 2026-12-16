"use client"
import React, { useContext, useState } from "react"
import Link from "next/link"
import { Loader2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { cartContext } from "../_context/CartContextProvider"
import { CartResType } from "@/types/cart.type"
import { clearCart, deleteItemFromCart, UpdateProductCart } from "../_actions/cart.actions"
import PageHeader from "../_components/PageHeader"
import EmptyState from "../_components/EmptyState"
import { formatEGP } from "../_components/Price"

export default function CartPage() {
  const { cartProducts, totalPriceOfCart, numberOfCartItems, applyCart } = useContext(cartContext)
  // id of the row being updated, or "all" while clearing
  const [busy, setBusy] = useState<string | null>(null)

  async function run(key: string, action: () => Promise<CartResType>) {
    setBusy(key)
    try {
      const res = await action()
      if (res.status === "success") {
        applyCart(res)
        toast.success(res.message || "Cart updated", { position: "top-center", richColors: true })
      } else {
        toast.error(res.message || "Could not update cart", { position: "top-center", richColors: true })
      }
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Shopping Cart"
        subtitle={`${numberOfCartItems} item${numberOfCartItems === 1 ? "" : "s"} in your cart`}
        crumbs={[{ label: "Cart" }]}
        icon={<ShoppingCart className="h-7 w-7" />}
      />

      <div className="page-container py-10">
        {cartProducts.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-9 w-9" />}
            title="Your cart is empty"
            description="Looks like you haven't added anything to your cart yet."
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                  <h2 className="font-semibold text-gray-800">Cart Items</h2>
                  <button
                    onClick={() => run("all", clearCart)}
                    disabled={busy !== null}
                    className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-700 disabled:opacity-50"
                  >
                    {busy === "all" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    Clear cart
                  </button>
                </div>
                <ul role="list" className="divide-y divide-gray-200">
                  {cartProducts.map((item) => {
                    const id = item.product._id
                    const rowBusy = busy === id
                    return (
                      <li key={id} className="flex gap-4 px-6 py-5">
                        <Link
                          href={`/product/${id}`}
                          className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.product.imageCover} alt={item.product.title} className="h-full w-full object-cover" />
                        </Link>

                        <div className="flex flex-1 flex-col">
                          <div className="flex justify-between gap-4">
                            <div>
                              <Link href={`/product/${id}`} className="font-medium text-gray-900 hover:text-green-600">
                                {item.product.title}
                              </Link>
                              <p className="mt-1 text-sm text-gray-500">
                                {item.product.category?.name}
                                {item.product.brand?.name && ` · ${item.product.brand.name}`}
                              </p>
                              <p className="mt-1 text-sm text-gray-500">{formatEGP(item.price)} each</p>
                            </div>
                            <p className="whitespace-nowrap font-bold text-green-600">{formatEGP(item.price * item.count)}</p>
                          </div>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center rounded-lg border border-gray-200">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={busy !== null}
                                onClick={() => run(id, () => UpdateProductCart(id, item.count - 1))}
                                className="p-2 text-gray-500 hover:text-green-600 disabled:opacity-40"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="flex w-10 justify-center text-sm font-semibold text-gray-900">
                                {rowBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : item.count}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={busy !== null}
                                onClick={() => run(id, () => UpdateProductCart(id, item.count + 1))}
                                className="p-2 text-gray-500 hover:text-green-600 disabled:opacity-40"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                            <button
                              type="button"
                              disabled={busy !== null}
                              onClick={() => run(id, () => deleteItemFromCart(id))}
                              className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-700 disabled:opacity-40"
                            >
                              <Trash2 className="h-4 w-4" /> Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
              <Link href="/products" className="mt-4 inline-block text-sm font-medium text-green-600 hover:underline">
                ← Continue Shopping
              </Link>
            </div>

            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="mb-4 border-b border-gray-200 pb-4 text-lg font-semibold text-gray-900">Order Summary</h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Items</dt>
                    <dd className="font-medium text-gray-900">{numberOfCartItems}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd className="font-medium text-gray-900">{formatEGP(totalPriceOfCart)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Shipping</dt>
                    <dd className="font-medium text-green-600">Free</dd>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-4 text-base">
                    <dt className="font-bold text-gray-900">Total</dt>
                    <dd className="font-bold text-green-600">{formatEGP(totalPriceOfCart)}</dd>
                  </div>
                </dl>
                <Link
                  href="/checkout"
                  className="mt-6 block w-full rounded-lg bg-green-600 py-3 text-center text-sm font-semibold text-white hover:bg-green-700"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  )
}
