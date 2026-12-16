import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"
import logo from "@/images/Freshcart-logo.png"

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All Products" },
      { href: "/categories", label: "Categories" },
      { href: "/brands", label: "Brands" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/profile", label: "My Account" },
      { href: "/allorders", label: "Order History" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/cart", label: "Shopping Cart" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/login", label: "Sign In" },
      { href: "/signup", label: "Create Account" },
      { href: "/forgot-password", label: "Forgot Password" },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-gray-50">
      <div className="page-container grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} alt="FreshCart" className="mb-4 h-8 w-auto" />
          <p className="max-w-sm text-sm leading-relaxed text-gray-600">
            FreshCart is your one-stop shop for fresh groceries, electronics, fashion and more — delivered right to your
            door.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-green-600" /> Cairo, Egypt
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-green-600" /> +20 100 000 0000
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-green-600" /> support@freshcart.com
            </li>
          </ul>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-800">{col.title}</h3>
            <ul className="space-y-2.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-green-600">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-200">
        <div className="page-container flex flex-col items-center justify-between gap-2 py-5 text-xs text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FreshCart. All rights reserved.</p>
          <p>Payments: Cash on delivery · Visa · Mastercard</p>
        </div>
      </div>
    </footer>
  )
}
