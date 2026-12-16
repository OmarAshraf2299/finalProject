import type { Metadata } from "next"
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

export const metadata: Metadata = {
  title: { default: "FreshCart", template: "%s | FreshCart" },
  description: "Fresh products delivered to your door.",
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
          <CartContextProvider userCart={userCart}>
            <WishlistContextProvider initialIds={wishlist?.ids ?? []}>
              <Toaster />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </WishlistContextProvider>
          </CartContextProvider>
        </MySessionProvider>
      </body>
    </html>
  )
}
