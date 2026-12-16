"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import type { ProductType } from "@/types/product .type"
import type { ProductQuery } from "@/services/product"
import { loadProductsPage } from "../_actions/products.actions"
import ProductGrid from "./ProductGrid"

/**
 * Product grid that loads the next page when the user scrolls near the end.
 * Give it a `key` that changes with the filters so it starts over when they change.
 */
export default function InfiniteProductGrid({
  initialProducts,
  numberOfPages,
  totalResults,
  query,
}: {
  initialProducts: ProductType[]
  numberOfPages: number
  totalResults?: number
  query: Omit<ProductQuery, "page" | "limit">
}) {
  const [products, setProducts] = useState(initialProducts)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(numberOfPages)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const hasMore = page < pages

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return
    setLoading(true)
    setFailed(false)
    try {
      const next = await loadProductsPage(query, page + 1)
      // Skip any product already shown (the catalogue can shift between requests).
      setProducts((prev) => {
        const seen = new Set(prev.map((p) => p._id))
        return [...prev, ...next.products.filter((p) => !seen.has(p._id))]
      })
      setPage((p) => p + 1)
      setPages(next.numberOfPages)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [loading, hasMore, query, page])

  useEffect(() => {
    const el = sentinel.current
    if (!el || !hasMore || failed) return
    const observer = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), {
      rootMargin: "600px 0px", // start loading before the user reaches the end
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore, hasMore, failed])

  return (
    <>
      <ProductGrid products={products} />

      <p className="sr-only" aria-live="polite">
        {`Showing ${products.length}${totalResults ? ` of ${totalResults}` : ""} products`}
      </p>

      <div ref={sentinel} className="mt-10 flex flex-col items-center gap-3 text-sm text-gray-500">
        {loading && (
          <span className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-green-600" /> Loading more products...
          </span>
        )}
        {!loading && hasMore && (
          <button
            onClick={loadMore}
            className="rounded-lg border border-gray-200 px-6 py-2.5 font-medium text-gray-700 hover:border-green-500 hover:text-green-600"
          >
            {failed ? "Couldn't load more — try again" : "Load more"}
          </button>
        )}
        {!hasMore && products.length > 20 && <span>You&apos;ve seen all {products.length} products</span>}
      </div>
    </>
  )
}
