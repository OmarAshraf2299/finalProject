import Link from "next/link"
import { ReactNode } from "react"

export default function EmptyState({
  icon,
  title,
  description,
  actionHref = "/products",
  actionLabel = "Start Shopping",
}: {
  icon: ReactNode
  title: string
  description?: string
  actionHref?: string
  actionLabel?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">{icon}</div>
      <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
      {description && <p className="mt-2 max-w-sm text-sm text-gray-500">{description}</p>}
      <Link
        href={actionHref}
        className="mt-6 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
      >
        {actionLabel}
      </Link>
    </div>
  )
}
