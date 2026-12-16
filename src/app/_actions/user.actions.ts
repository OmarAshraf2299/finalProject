"use server"

import { API_BASE } from "@/lib/api"
import { getBackendToken } from "@/lib/session-token"

export async function changePassword(values: { currentPassword: string; password: string; rePassword: string }) {
  const token = await getBackendToken()
  if (!token) return { ok: false, message: "Please login first" }

  const res = await fetch(`${API_BASE}/users/changeMyPassword`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", token },
    body: JSON.stringify(values),
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.message !== "success") {
    return { ok: false, message: data.errors?.msg || data.message || "Could not change password" }
  }
  return { ok: true, message: "Password changed" }
}
