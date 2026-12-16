"use server"

import { CartResType, GuestCartLine } from "@/types/cart.type"
import { getBackendToken } from "@/lib/session-token"

const CART_URL = "https://ecommerce.routemisr.com/api/v2/cart"

function emptyCart(message: string, status = "fail"): CartResType {
  return { cartId: "", message, status, numOfItems: 0, data: { totalCartPrice: 0, products: [] } }
}

// The API has used both numOfCartItems/numOfItems and cartId/data._id; accept either.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(res: any, message?: string): CartResType {
  if (!res || res.status !== "success") return emptyCart(res?.message || message || "Something went wrong")
  return {
    status: "success",
    message: message ?? res.message ?? "",
    cartId: res.cartId ?? res.data?._id ?? "",
    numOfItems: res.numOfCartItems ?? res.numOfItems ?? res.data?.products?.length ?? 0,
    data: {
      totalCartPrice: res.data?.totalCartPrice ?? 0,
      totalAfterDiscount: res.data?.totalAfterDiscount ?? undefined,
      products: res.data?.products ?? [],
    },
  }
}

async function cartRequest(path: string, init: RequestInit = {}) {
  const token = await getBackendToken()
  if (!token) return { status: "fail", message: "Please login first" }
  const res = await fetch(`${CART_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", token },
    cache: "no-store",
  })
  return res.json().catch(() => ({ status: "fail", message: "Unexpected server response" }))
}

export async function getUserCart(): Promise<CartResType> {
  const res = await cartRequest("")
  // A user with no cart yet gets a 404 "No cart exist" — treat it as an empty cart.
  if (res.status !== "success") return emptyCart(res.message, "empty")
  return normalize(res)
}

export async function addProductToCart(id: string): Promise<CartResType> {
  const res = await cartRequest("", { method: "POST", body: JSON.stringify({ productId: id }) })
  if (res.status !== "success") return normalize(res)
  // The POST response returns un-populated products, so read the cart back.
  return normalize(await cartRequest(""), res.message)
}

export async function UpdateProductCart(id: string, count: number): Promise<CartResType> {
  if (count < 1) return deleteItemFromCart(id)
  return normalize(await cartRequest(`/${id}`, { method: "PUT", body: JSON.stringify({ count }) }), "Quantity updated")
}

export async function deleteItemFromCart(productId: string): Promise<CartResType> {
  return normalize(await cartRequest(`/${productId}`, { method: "DELETE" }), "Item removed from cart")
}

export async function clearCart(): Promise<CartResType> {
  const res = await cartRequest("", { method: "DELETE" })
  return res.message === "success" || res.status === "success"
    ? emptyCart("Cart cleared", "success")
    : normalize(res)
}

export async function applyCoupon(couponName: string): Promise<CartResType> {
  const code = couponName.trim()
  if (!code) return emptyCart("Please enter a coupon code")
  const res = await cartRequest("/applyCoupon", { method: "PUT", body: JSON.stringify({ couponName: code }) })
  if (res.status !== "success") {
    return emptyCart(res.message || "Invalid coupon code")
  }
  // The coupon response may omit populated products, so read the cart back and keep the discount.
  const cart = normalize(await cartRequest(""), "Coupon applied")
  if (cart.status === "success" && cart.data.totalAfterDiscount === undefined) {
    cart.data.totalAfterDiscount = res.data?.totalAfterDiscount
  }
  return cart
}

/**
 * Adds a guest's browser cart to the signed-in user's cart.
 * Quantities are added together for products already in the account cart.
 */
export async function mergeGuestCart(lines: GuestCartLine[]): Promise<CartResType & { merged: number }> {
  // Lines come from the browser: accept only real product ids (they go into a URL path).
  const valid = lines
    .filter((l) => /^[a-f0-9]{24}$/.test(l.productId) && Number.isInteger(l.count) && l.count > 0 && l.count <= 99)
    .slice(0, 50)
  if (valid.length === 0) return { ...(await getUserCart()), merged: 0 }

  const existing = await getUserCart()
  const counts = new Map(existing.data.products.map((p) => [p.product._id, p.count]))
  let merged = 0

  for (const line of valid) {
    const add = await cartRequest("", { method: "POST", body: JSON.stringify({ productId: line.productId }) })
    if (add.status !== "success") continue // product removed from the store, etc.
    const target = (counts.get(line.productId) ?? 0) + line.count
    if (target > 1) {
      await cartRequest(`/${line.productId}`, { method: "PUT", body: JSON.stringify({ count: target }) })
    }
    merged++
  }

  const cart = normalize(await cartRequest(""), "")
  return { ...cart, merged }
}
