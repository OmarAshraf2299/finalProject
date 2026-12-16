import type { Metadata } from "next"
import Link from "next/link"
import { Banknote, CreditCard, MapPin, Package } from "lucide-react"
import { getUserOrders } from "../_actions/orders.actions"
import PageHeader from "../_components/PageHeader"
import EmptyState from "../_components/EmptyState"
import OrderTimeline from "./OrderTimeline"
import { formatEGP } from "../_components/Price"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "My Orders" }
export const dynamic = "force-dynamic"

function Badge({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
        ok ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700",
      )}
    >
      {ok ? yes : no}
    </span>
  )
}

export default async function OrdersPage() {
  const orders = await getUserOrders()

  return (
    <>
      <PageHeader
        title="My Orders"
        subtitle="Track and review your past orders"
        crumbs={[{ label: "Account", href: "/profile" }, { label: "Orders" }]}
        icon={<Package className="h-7 w-7" />}
      />
      <div className="page-container py-10">
        {orders.length === 0 ? (
          <EmptyState
            icon={<Package className="h-9 w-9" />}
            title="No orders yet"
            description="When you place an order it will show up here."
          />
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <article key={order._id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 bg-gray-50 px-6 py-4">
                  <div>
                    <h2 className="font-semibold text-gray-900">Order #{order.id}</h2>
                    <p className="text-xs text-gray-500">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge ok={order.isPaid} yes="Paid" no="Not paid" />
                    <Badge ok={order.isDelivered} yes="Delivered" no="Processing" />
                    <span className="flex items-center gap-1 text-xs text-gray-600">
                      {order.paymentMethodType === "card" ? (
                        <CreditCard className="h-3.5 w-3.5" />
                      ) : (
                        <Banknote className="h-3.5 w-3.5" />
                      )}
                      {order.paymentMethodType === "card" ? "Card" : "Cash"}
                    </span>
                  </div>
                </header>

                <div className="border-b border-gray-100 px-6 py-4">
                  <OrderTimeline order={order} compact />
                </div>

                <ul className="divide-y divide-gray-100 px-6">
                  {order.cartItems.map((item) => (
                    <li key={item._id} className="flex items-center gap-4 py-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.product.imageCover} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/product/${item.product._id}`}
                          className="line-clamp-1 text-sm font-medium text-gray-900 hover:text-green-600"
                        >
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

                <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-6 py-4">
                  {order.shippingAddress ? (
                    <p className="flex items-center gap-1.5 text-sm text-gray-600">
                      <MapPin className="h-4 w-4 text-green-600" />
                      {order.shippingAddress.details}, {order.shippingAddress.city} · {order.shippingAddress.phone}
                    </p>
                  ) : (
                    <span />
                  )}
                  <div className="flex items-center gap-4">
                    <p className="text-sm">
                      Total: <span className="text-lg font-bold text-green-600">{formatEGP(order.totalOrderPrice)}</span>
                    </p>
                    <Link
                      href={`/allorders/${order._id}`}
                      className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                    >
                      Track Order
                    </Link>
                  </div>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
