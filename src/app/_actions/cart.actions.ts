"use server"

import { CartResType } from "@/types/cart.type"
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
