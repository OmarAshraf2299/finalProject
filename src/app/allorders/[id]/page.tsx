import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Banknote, CreditCard, MapPin, Phone, Truck } from "lucide-react"
import { getUserOrder } from "../../_actions/orders.actions"
import PageHeader from "../../_components/PageHeader"
import { formatEGP } from "../../_components/Price"
import OrderTimeline from "../OrderTimeline"
import { cn } from "@/lib/utils"

type Props = { params: Promise<{ id: string }> }

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const order = await getUserOrder((await params).id)
  return { title: order ? `Order #${order.id}` : "Order" }
}

export default async function OrderDetailsPage({ params }: Props) {
  const order = await getUserOrder((await params).id)
  if (!order) notFound()

  const placed = new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  const itemsTotal = order.cartItems.reduce((sum, i) => sum + i.price * i.count, 0)
  const discount = Math.max(0, itemsTotal - order.totalOrderPrice)

  return (
    <>
      <PageHeader
        title={`Order #${order.id}`}
        subtitle={`Placed on ${placed}`}
        crumbs={[{ label: "Orders", href: "/allorders" }, { label: `#${order.id}` }]}
        icon={<Truck className="h-7 w-7" />}
      />

      <div className="page-container grid gap-8 py-10 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-6 text-lg font-semibold text-gray-900">Order Status</h2>
            <OrderTimeline order={order} />
            {!order.isDelivered && (
              <p className="mt-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
                Your order is being prepared. We&apos;ll update this page when it&apos;s delivered.
              </p>
            )}
          </section>

          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <h2 className="border-b border-gray-200 px-6 py-4 text-lg font-semibold text-gray-900">
              Items ({order.cartItems.length})
            </h2>
            <ul className="divide-y divide-gray-100 px-6">
              {order.cartItems.map((item) => (
                <li key={item._id} className="flex items-center gap-4 py-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.product.imageCover} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${item.product._id}`} className="line-clamp-1 text-sm font-medium text-gray-900 hover:text-green-600">
                      {item.product.title}
                    </Link>
                    <p className="text-xs text-gray-500">
                      {item.count} × {formatEGP(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{formatEGP(item.count * item.price)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Payment</h2>
            <p className="flex items-center gap-2 text-sm text-gray-700">
              {order.paymentMethodType === "card" ? <CreditCard className="h-4 w-4" /> : <Banknote className="h-4 w-4" />}
              {order.paymentMethodType === "card" ? "Credit / debit card" : "Cash on delivery"}
            </p>
            <span
              className={cn(
                "mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
                order.isPaid ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700",
              )}
            >
              {order.isPaid ? "Paid" : order.paymentMethodType === "cash" ? "Pay on delivery" : "Awaiting payment"}
            </span>
            <dl className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-600">Items</dt>
                <dd>{formatEGP(itemsTotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-gray-600">Discount</dt>
                  <dd className="text-red-600">−{formatEGP(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-gray-600">Shipping</dt>
                <dd className="text-green-600">Free</dd>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-bold">
                <dt>Total</dt>
                <dd className="text-green-600">{formatEGP(order.totalOrderPrice)}</dd>
              </div>
            </dl>
          </section>

          {order.shippingAddress && (
            <section className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">Delivery Address</h2>
              <p className="flex items-start gap-2 text-sm text-gray-700">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                {order.shippingAddress.details}, {order.shippingAddress.city}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                <Phone className="h-4 w-4 text-green-600" />
                {order.shippingAddress.phone}
              </p>
            </section>
          )}

          <Link href="/allorders" className="block text-center text-sm font-medium text-green-600 hover:underline">
            ← Back to all orders
          </Link>
        </aside>
      </div>
    </>
  )
}
