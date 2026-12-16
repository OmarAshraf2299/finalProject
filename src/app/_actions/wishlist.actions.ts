"use server"

import { API_BASE } from "@/lib/api"
import { getBackendToken } from "@/lib/session-token"
import { ProductType } from "@/types/product .type"

export interface WishlistResult {
  status: "success" | "fail"
  message: string
  products: ProductType[]
  ids: string[]
}

async function wishlistRequest(path: string, init: RequestInit = {}) {
  const token = await getBackendToken()
  if (!token) return { status: "fail", message: "Please login first" }
  const res = await fetch(`${API_BASE}/wishlist${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", token },
    cache: "no-store",
  })
  return res.json().catch(() => ({ status: "fail", message: "Unexpected server response" }))
}

export async function getWishlist(): Promise<WishlistResult> {
  const res = await wishlistRequest("")
  if (res.status !== "success") return { status: "fail", message: res.message, products: [], ids: [] }
  const products: ProductType[] = res.data ?? []
  return { status: "success", message: "", products, ids: products.map((p) => p._id) }
}

// Add/remove return only the list of ids; the full list is re-read where it is displayed.
export async function addToWishlist(productId: string): Promise<WishlistResult> {
  const res = await wishlistRequest("", { method: "POST", body: JSON.stringify({ productId }) })
  if (res.status !== "success") return { status: "fail", message: res.message, products: [], ids: [] }
  return { status: "success", message: res.message, products: [], ids: res.data ?? [] }
}

export async function removeFromWishlist(productId: string): Promise<WishlistResult> {
  const res = await wishlistRequest(`/${productId}`, { method: "DELETE" })
  if (res.status !== "success") return { status: "fail", message: res.message, products: [], ids: [] }
  return { status: "success", message: res.message, products: [], ids: res.data ?? [] }
}
