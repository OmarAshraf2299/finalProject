import { getToken } from "next-auth/jwt"
import { NextRequest, NextResponse } from "next/server"
import { AUTH_SECRET } from "@/lib/api"

const AUTH_PAGES = ["/login", "/signup", "/forgot-password"]

export default async function proxy(req: NextRequest) {
  const jwt = await getToken({ req, secret: AUTH_SECRET })
  const { pathname, search } = req.nextUrl

  // Logged-in users don't need the auth pages.
  if (AUTH_PAGES.includes(pathname)) {
    return jwt ? NextResponse.redirect(new URL("/", req.url)) : NextResponse.next()
  }

  if (!jwt) {
    const login = new URL("/login", req.url)
    login.searchParams.set("callbackUrl", pathname + search)
    return NextResponse.redirect(login)
  }
  return NextResponse.next()
}

// /cart is public: guests keep a cart in the browser (merged into the account at sign-in).
export const config = {
  matcher: [
    "/wishlist",
    "/checkout",
    "/allorders/:path*",
    "/profile",
    "/login",
    "/signup",
    "/forgot-password",
  ],
}
