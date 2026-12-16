import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

/** Link-based pagination: keeps the other query params and only changes ?page=. */
export default function Pagination({
  currentPage,
  numberOfPages,
  basePath,
  params = {},
}: {
  currentPage: number
  numberOfPages: number
  basePath: string
  params?: Record<string, string | undefined>
}) {
  if (numberOfPages <= 1) return null

  const hrefFor = (page: number) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => v && k !== "page" && qs.set(k, v))
    if (page > 1) qs.set("page", String(page))
    const s = qs.toString()
    return s ? `${basePath}?${s}` : basePath
  }

  const pages = Array.from({ length: numberOfPages }, (_, i) => i + 1)
  const base = "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors"

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link href={hrefFor(currentPage - 1)} className={cn(base, "border-gray-200 hover:border-green-500 hover:text-green-600")} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className={cn(base, "border-gray-100 text-gray-300")}>
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}
      {pages.map((page) => (
        <Link
          key={page}
          href={hrefFor(page)}
          aria-current={page === currentPage ? "page" : undefined}
          className={cn(
            base,
            page === currentPage
              ? "border-green-600 bg-green-600 text-white"
              : "border-gray-200 text-gray-700 hover:border-green-500 hover:text-green-600",
          )}
        >
          {page}
        </Link>
      ))}
      {currentPage < numberOfPages ? (
        <Link href={hrefFor(currentPage + 1)} className={cn(base, "border-gray-200 hover:border-green-500 hover:text-green-600")} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className={cn(base, "border-gray-100 text-gray-300")}>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  )
}
