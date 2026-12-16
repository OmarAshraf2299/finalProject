"use server"

import { getServerSession } from "next-auth"
import { headers } from "next/headers"
import { API_BASE } from "@/lib/api"
import { nextAuthConfig } from "@/lib/nextauth.config"
import { getBackendToken } from "@/lib/session-token"
import { OrderType, shippingAddressType } from "@/types/order.type"

export interface OrderActionResult {
  ok: boolean
  message: string
  /** Stripe checkout page, for card payments. */
  url?: string
}

async function postOrder(path: string, shippingAddress: shippingAddressType): Promise<OrderActionResult> {
  const token = await getBackendToken()
  if (!token) return { ok: false, message: "Please login first" }

  const res = await fetch(`${API_BASE}/orders${path}`, {
    method: "POST",
    headers: { token, "Content-Type": "application/json" },
    body: JSON.stringify(shippingAddress),
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  if (data.status !== "success") return { ok: false, message: data.message || "Could not place the order" }
  return { ok: true, message: "Order placed successfully", url: data.session?.url }
}

export async function createCashOrder(cartId: string, shippingAddress: shippingAddressType) {
  return postOrder(`/${cartId}`, shippingAddress)
}

export async function createCheckoutSession(cartId: string, shippingAddress: shippingAddressType) {
  // Stripe sends the user back to <origin>/allorders after paying.
  const h = await headers()
  const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`
  return postOrder(`/checkout-session/${cartId}?url=${encodeURIComponent(origin)}`, shippingAddress)
}

export async function getUserOrders(): Promise<OrderType[]> {
  const session = await getServerSession(nextAuthConfig)
  const userId = (session?.user as { id?: string } | undefined)?.id
  if (!userId) return []
  const res = await fetch(`${API_BASE}/orders/user/${userId}`, { cache: "no-store" })
  const data = await res.json().catch(() => [])
  return Array.isArray(data) ? data.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []
}

/** The API has no single-order endpoint for customers, so look it up in their own orders. */
export async function getUserOrder(orderId: string): Promise<OrderType | null> {
  const orders = await getUserOrders()
  return orders.find((o) => o._id === orderId) ?? null
}
