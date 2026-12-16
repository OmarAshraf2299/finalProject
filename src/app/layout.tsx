import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import Navbar from "./_components/Navbar"
import Footer from "./_components/Footer"
import { Toaster } from "sonner"
import MySessionProvider from "./_providers/MySessionProvider"
import CartContextProvider from "./_context/CartContextProvider"
import WishlistContextProvider from "./_context/WishlistContextProvider"
import { getUserCart } from "./_actions/cart.actions"
import { getWishlist } from "./_actions/wishlist.actions"
import { getServerSession } from "next-auth"
import { nextAuthConfig } from "@/lib/nextauth.config"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

// Absolute base for link previews: the configured site URL, else Vercel's production URL.
const siteUrl =
  process.env.NEXTAUTH_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "FreshCart", template: "%s | FreshCart" },
  description: "Fresh groceries, electronics, fashion and more — delivered to your door.",
  openGraph: {
    type: "website",
    siteName: "FreshCart",
    title: "FreshCart — Fresh products delivered to your door",
    description: "Shop groceries, electronics, fashion and more with free shipping on orders over 500 EGP.",
  },
  twitter: { card: "summary_large_image" },
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerSession(nextAuthConfig)

  // Only logged-in users have a cart / wishlist.
  const [userCart, wishlist] = session
    ? await Promise.all([getUserCart().catch(() => null), getWishlist().catch(() => null)])
    : [null, null]

  return (
    // Font variables live on <html> because globals.css applies font-sans there.
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-white antialiased" suppressHydrationWarning>
        <MySessionProvider>
          <CartContextProvider userCart={userCart} isLoggedIn={!!session}>
            <WishlistContextProvider initialIds={wishlist?.ids ?? []}>
              <Toaster />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              {/* Page-view analytics; active once Analytics is enabled in the Vercel dashboard. */}
              <Analytics />
            </WishlistContextProvider>
          </CartContextProvider>
        </MySessionProvider>
      </body>
    </html>
  )
}
