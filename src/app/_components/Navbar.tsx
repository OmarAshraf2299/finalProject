"use client"

import React, { useContext, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { Heart, LogOut, Menu, Search, ShoppingCart, User, X } from "lucide-react"
import logo from "@/images/Freshcart-logo.png"
import { cartContext } from "../_context/CartContextProvider"
import { useWishlist } from "../_context/WishlistContextProvider"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
]

function CountBadge({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="absolute -top-1.5 -right-2 min-w-5 h-5 px-1 rounded-full bg-green-600 text-white text-[11px] font-semibold flex items-center justify-center">
      {count > 99 ? "99+" : count}
    </span>
  )
}

export default function Navbar() {
  const { numberOfCartItems } = useContext(cartContext)
  const { wishlistIds } = useWishlist()
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState("")

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products")
    setMenuOpen(false)
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

  const searchForm = (
    <form onSubmit={handleSearch} className="relative w-full" role="search">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for products, brands and more..."
        aria-label="Search products"
        className="w-full rounded-full border border-gray-200 bg-gray-50 py-2.5 pl-5 pr-12 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white hover:bg-green-700"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav className="page-container flex h-18 items-center gap-6">
        <Link href="/" className="shrink-0" aria-label="FreshCart home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} alt="FreshCart" className="h-8 w-auto" />
        </Link>

        <div className="hidden flex-1 md:block max-w-xl">{searchForm}</div>

        <ul className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive(link.href) ? "text-green-600" : "text-gray-700 hover:text-green-600",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-5">
          <Link href="/wishlist" aria-label="Wishlist" className="relative text-gray-700 hover:text-green-600">
            <Heart className="h-5 w-5" />
            <CountBadge count={wishlistIds.length} />
          </Link>
          <Link href="/cart" aria-label="Cart" className="relative text-gray-700 hover:text-green-600">
            <ShoppingCart className="h-5 w-5" />
            <CountBadge count={numberOfCartItems} />
          </Link>

          {session ? (
            <div className="hidden sm:flex items-center gap-3">
              <Link href="/profile" className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-green-600">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <User className="h-4 w-4" />
                </span>
                <span className="max-w-28 truncate">{session.user?.name?.split(" ")[0]}</span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                aria-label="Log out"
                className="text-gray-500 hover:text-red-600"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:text-green-600">
                Login
              </Link>
              <Link href="/signup" className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700">
                Sign Up
              </Link>
            </div>
          )}

          <button
            className="lg:hidden text-gray-700"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white">
          <div className="page-container space-y-3 py-4">
            <div className="md:hidden">{searchForm}</div>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "block rounded-md px-2 py-2 text-sm font-medium",
                  isActive(link.href) ? "bg-green-50 text-green-700" : "text-gray-700",
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-gray-100 pt-3 sm:hidden">
              {session ? (
                <div className="flex items-center justify-between">
                  <Link href="/profile" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-700">
                    My Account
                  </Link>
                  <button onClick={() => signOut({ callbackUrl: "/login" })} className="text-sm font-medium text-red-600">
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-lg border border-gray-200 py-2 text-center text-sm font-medium">
                    Login
                  </Link>
                  <Link href="/signup" onClick={() => setMenuOpen(false)} className="flex-1 rounded-lg bg-green-600 py-2 text-center text-sm font-semibold text-white">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
