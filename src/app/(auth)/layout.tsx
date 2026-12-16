import { ReactNode } from "react"
import { RotateCcw, ShieldCheck, Truck } from "lucide-react"

/** Two-column auth layout: brand panel on the left (desktop), form card on the right. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="page-container py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:grid-cols-2">
        <aside className="hidden flex-col justify-between bg-linear-to-br from-green-600 to-green-400 p-10 text-white lg:flex">
          <div>
            <h2 className="text-3xl font-bold leading-tight">Fresh Products Delivered to your Door</h2>
            <p className="mt-3 text-white/90">Join thousands of happy customers shopping on FreshCart.</p>
          </div>
          <ul className="space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20"><Truck className="h-5 w-5" /></span>
              Free shipping on orders over 500 EGP
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20"><ShieldCheck className="h-5 w-5" /></span>
              100% secure transactions
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20"><RotateCcw className="h-5 w-5" /></span>
              10-day return policy
            </li>
          </ul>
        </aside>
        <div className="p-8 sm:p-10">{children}</div>
      </div>
    </div>
  )
}
