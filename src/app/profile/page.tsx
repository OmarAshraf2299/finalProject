import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { Heart, Mail, Package, ShoppingCart, User } from "lucide-react"
import { nextAuthConfig } from "@/lib/nextauth.config"
import PageHeader from "../_components/PageHeader"
import ChangePasswordForm from "./ChangePasswordForm"

export const metadata: Metadata = { title: "My Account" }

const LINKS = [
  { href: "/allorders", label: "My Orders", text: "Track and review orders", Icon: Package },
  { href: "/wishlist", label: "Wishlist", text: "Products you saved", Icon: Heart },
  { href: "/cart", label: "Shopping Cart", text: "Ready to check out", Icon: ShoppingCart },
]

export default async function ProfilePage() {
  const session = await getServerSession(nextAuthConfig)
  if (!session) redirect("/login?callbackUrl=/profile")
  const { name, email } = session.user ?? {}

  return (
    <>
      <PageHeader
        title="My Account"
        subtitle={`Welcome back, ${name?.split(" ")[0] ?? "there"}!`}
        crumbs={[{ label: "Account" }]}
        icon={<User className="h-7 w-7" />}
      />
      <div className="page-container grid gap-8 py-10 lg:grid-cols-3">
        <div className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-2xl font-bold text-white">
                {name?.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-gray-900">{name}</h2>
                <p className="flex items-center gap-1.5 truncate text-sm text-gray-500">
                  <Mail className="h-4 w-4" /> {email}
                </p>
              </div>
            </div>
          </section>

          <nav className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            {LINKS.map(({ href, label, text, Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-4 border-b border-gray-100 px-6 py-4 last:border-0 hover:bg-gray-50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-medium text-gray-900">{label}</span>
                  <span className="block text-xs text-gray-500">{text}</span>
                </span>
              </Link>
            ))}
          </nav>
        </div>

        <section className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
          <p className="mt-1 text-sm text-gray-500">You will be signed out and asked to sign in with the new password.</p>
          <ChangePasswordForm />
        </section>
      </div>
    </>
  )
}
