// Server-only helper: reads the backend token stored inside the next-auth JWT cookie.
// Import it only from server actions / server components — never from a "use server"
// file as an export, or the token would be callable from the browser.
import { decode } from "next-auth/jwt"
import { cookies } from "next/headers"
import { AUTH_SECRET } from "./api"

const SESSION_COOKIES = ["__Secure-next-auth.session-token", "next-auth.session-token"]

export async function getBackendToken(): Promise<string | null> {
  const store = await cookies()
  const cookie = SESSION_COOKIES.map((name) => store.get(name)).find(Boolean)
  if (!cookie || !AUTH_SECRET) return null

  const decoded = await decode({ token: cookie.value, secret: AUTH_SECRET })
  const token = (decoded as { realTokenFromBackend?: string } | null)?.realTokenFromBackend
  return token ?? null
}
