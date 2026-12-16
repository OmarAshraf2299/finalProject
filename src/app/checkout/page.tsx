"use client"
import React, { useContext, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Banknote, CreditCard, Loader2, Lock, ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cartContext } from "../_context/CartContextProvider"
import { createCashOrder, createCheckoutSession } from "../_actions/orders.actions"
import PageHeader from "../_components/PageHeader"
import EmptyState from "../_components/EmptyState"
import { formatEGP } from "../_components/Price"
import { checkoutSchema, CheckoutDataType } from "./checkout.schema"
import { cn } from "@/lib/utils"

const PAYMENT_OPTIONS = [
  { value: "cash", label: "Cash on Delivery", text: "Pay when your order arrives", Icon: Banknote },
  { value: "card", label: "Credit / Debit Card", text: "Secure online payment with Stripe", Icon: CreditCard },
] as const

export default function CheckoutPage() {
  const router = useRouter()
  const { cartId, cartProducts, totalPriceOfCart, applyCart } = useContext(cartContext)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<CheckoutDataType>({
    defaultValues: { details: "", city: "", phone: "", paymentMethod: "cash" },
    resolver: zodResolver(checkoutSchema),
  })
  const paymentMethod = form.watch("paymentMethod")

  async function handleCheckout(values: CheckoutDataType) {
    const shippingAddress = {
      shippingAddress: { details: values.details, city: values.city, phone: values.phone },
    }
    setSubmitting(true)
    try {
      if (values.paymentMethod === "card") {
        const res = await createCheckoutSession(cartId, shippingAddress)
        if (res.ok && res.url) {
          window.location.href = res.url // Stripe returns the user to /allorders
          return
        }
        toast.error(res.message, { position: "top-center", richColors: true })
      } else {
        const res = await createCashOrder(cartId, shippingAddress)
        if (res.ok) {
          // The backend empties the cart after an order.
          applyCart({ status: "success", message: "", cartId: "", numOfItems: 0, data: { totalCartPrice: 0, products: [] } })
          toast.success("Order placed successfully!", { position: "top-center", richColors: true })
          router.push("/allorders")
          return
        }
        toast.error(res.message, { position: "top-center", richColors: true })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const textField = (name: "details" | "city" | "phone", label: string, placeholder: string, type = "text") => (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input {...field} id={field.name} type={type} aria-invalid={fieldState.invalid} placeholder={placeholder} className="h-11" />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )

  return (
    <>
      <PageHeader
        title="Checkout"
        subtitle="Complete your order"
        crumbs={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]}
        icon={<Lock className="h-7 w-7" />}
      />

      <div className="page-container py-10">
        {cartProducts.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-9 w-9" />}
            title="Your cart is empty"
            description="Add some products to your cart before checking out."
          />
        ) : (
          <form onSubmit={form.handleSubmit(handleCheckout)} className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-8 lg:col-span-7">
              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="mb-5 text-lg font-semibold text-gray-900">Shipping Address</h2>
                <div className="space-y-4">
                  {textField("details", "Address details", "Street, building, apartment")}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {textField("city", "City", "e.g. Cairo")}
                    {textField("phone", "Phone", "01012345678", "tel")}
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="mb-5 text-lg font-semibold text-gray-900">Payment Method</h2>
                <Controller
                  name="paymentMethod"
                  control={form.control}
                  render={({ field }) => (
                    <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                      {PAYMENT_OPTIONS.map(({ value, label, text, Icon }) => (
                        <label
                          key={value}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-colors",
                            field.value === value ? "border-green-600 bg-green-50" : "border-gray-200 hover:border-gray-300",
                          )}
                        >
                          <input
                            type="radio"
                            name={field.name}
                            value={value}
                            checked={field.value === value}
                            onChange={() => field.onChange(value)}
                            className="mt-1 accent-green-600"
                          />
                          <div>
                            <span className="flex items-center gap-2 font-medium text-gray-900">
                              <Icon className="h-4 w-4 text-green-600" /> {label}
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">{text}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                />
              </section>
            </div>

            <aside className="lg:sticky lg:top-24 lg:col-span-5">
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="mb-4 border-b border-gray-200 pb-4 text-lg font-semibold text-gray-900">Order Summary</h2>
                <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {cartProducts.map((item) => (
                    <li key={item.product._id} className="flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.product.imageCover} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">{item.product.title}</p>
                        <p className="text-xs text-gray-500">Qty {item.count}</p>
                      </div>
                      <p className="whitespace-nowrap text-sm font-semibold text-gray-900">{formatEGP(item.price * item.count)}</p>
                    </li>
                  ))}
                </ul>
                <dl className="mt-5 space-y-3 border-t border-gray-200 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd className="font-medium">{formatEGP(totalPriceOfCart)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Shipping</dt>
                    <dd className="font-medium text-green-600">Free</dd>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base">
                    <dt className="font-bold">Total</dt>
                    <dd className="font-bold text-green-600">{formatEGP(totalPriceOfCart)}</dd>
                  </div>
                </dl>
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-70"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {paymentMethod === "card" ? "Continue to Payment" : "Place Order"}
                </button>
                <Link href="/cart" className="mt-3 block text-center text-sm text-gray-500 hover:text-green-600">
                  ← Back to cart
                </Link>
              </div>
            </aside>
          </form>
        )}
      </div>
    </>
  )
}
