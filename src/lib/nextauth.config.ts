import { NextAuthOptions } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { API_BASE, AUTH_SECRET } from "./api"

type BackendUser = { id: string; name: string; email: string; realTokenFromBackend: string }

export const nextAuthConfig: NextAuthOptions = {
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const res = await fetch(`${API_BASE}/auth/signin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: credentials?.email, password: credentials?.password }),
        })
        const data = await res.json()

        if (!res.ok || data.message !== "success" || !data.token) {
          throw new Error(data.message || "Invalid email or password")
        }

        // The sign-in response has no user id; the orders API needs it, so ask the backend.
        const verify = await fetch(`${API_BASE}/auth/verifyToken`, { headers: { token: data.token } })
        const verified = await verify.json().catch(() => null)

        const user: BackendUser = {
          id: verified?.decoded?.id ?? data.user.email,
          name: data.user.name,
          email: data.user.email,
          realTokenFromBackend: data.token,
        }
        return user
      },
    }),
  ],

  callbacks: {
    jwt({ token, user }) {
      if (user) {
        const u = user as unknown as BackendUser
        token.realTokenFromBackend = u.realTokenFromBackend
        token.userId = u.id
      }
      return token
    },
    session({ session, token }) {
      // Expose the user id (not the backend token) to the client.
      if (session.user) (session.user as { id?: string }).id = token.userId as string
      return session
    },
  },

  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  secret: AUTH_SECRET,
}
