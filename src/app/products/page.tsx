import type { Metadata } from "next"
import Link from "next/link"
import { PackageSearch, ShoppingBag, X } from "lucide-react"
import { getProducts } from "@/services/product"
import { getBrandById, getCategoryById } from "@/services/Categories"
import PageHeader from "../_components/PageHeader"
import ProductGrid from "../_components/ProductGrid"
import Pagination from "../_components/Pagination"
import EmptyState from "../_components/EmptyState"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Shop" }

const SORTS = [
  { value: "", label: "Featured" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-ratingsAverage", label: "Top Rated" },
  { value: "-sold", label: "Best Selling" },
]

type SearchParams = { q?: string; category?: string; brand?: string; sort?: string; page?: string }

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams
  const page = Math.max(1, Number(params.page) || 1)

  const [result, category, brand] = await Promise.all([
    getProducts({
      page,
      limit: 20,
      search: params.q,
      category: params.category,
      brand: params.brand,
      sort: params.sort,
    }),
    params.category ? getCategoryById(params.category) : null,
    params.brand ? getBrandById(params.brand) : null,
  ])

  const products = result.data ?? []
  const hrefWith = (changes: Partial<SearchParams>) => {
    const qs = new URLSearchParams()
    const merged = { ...params, page: undefined, ...changes }
    Object.entries(merged).forEach(([k, v]) => v && qs.set(k, v))
    const s = qs.toString()
    return s ? `/products?${s}` : "/products"
  }

  const chips = [
    params.q && { label: `“${params.q}”`, href: hrefWith({ q: undefined }) },
    category && { label: category.name, href: hrefWith({ category: undefined }) },
    brand && { label: brand.name, href: hrefWith({ brand: undefined }) },
  ].filter(Boolean) as { label: string; href: string }[]

  return (
    <>
      <PageHeader
        title={params.q ? "Search Results" : "All Products"}
        subtitle={`Showing ${result.results ?? products.length} products`}
        crumbs={[{ label: "Shop" }]}
        icon={<ShoppingBag className="h-7 w-7" />}
      />

      <div className="page-container py-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {chips.length > 0 && <span className="text-sm text-gray-500">Filters:</span>}
            {chips.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700 hover:bg-green-100"
              >
                {chip.label} <X className="h-3.5 w-3.5" />
              </Link>
            ))}
            {chips.length > 1 && (
              <Link href="/products" className="text-sm text-gray-500 underline hover:text-gray-800">
                Clear all
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500">Sort by:</span>
            {SORTS.map((sort) => (
              <Link
                key={sort.value}
                href={hrefWith({ sort: sort.value || undefined })}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm transition-colors",
                  (params.sort ?? "") === sort.value
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-gray-200 text-gray-700 hover:border-green-500 hover:text-green-600",
                )}
              >
                {sort.label}
              </Link>
            ))}
          </div>
        </div>

        {products.length > 0 ? (
          <>
            <ProductGrid products={products} />
            <Pagination
              currentPage={result.metadata?.currentPage ?? page}
              numberOfPages={result.metadata?.numberOfPages ?? 1}
              basePath="/products"
              params={params}
            />
          </>
        ) : (
          <EmptyState
            icon={<PackageSearch className="h-9 w-9" />}
            title="No products found"
            description="Try a different search term or remove some filters."
            actionHref="/products"
            actionLabel="View All Products"
          />
        )}
      </div>
    </>
  )
}
