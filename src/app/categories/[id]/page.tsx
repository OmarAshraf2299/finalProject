import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PackageSearch } from "lucide-react"
import { getCategoryById, getSubcategoriesOfCategory } from "@/services/Categories"
import { getProducts } from "@/services/product"
import PageHeader from "../../_components/PageHeader"
import InfiniteProductGrid from "../../_components/InfiniteProductGrid"
import EmptyState from "../../_components/EmptyState"
import SectionTitle from "../../_components/SectionTitle"
import { cn } from "@/lib/utils"

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ sub?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryById((await params).id)
  return { title: category?.name ?? "Category" }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { id } = await params
  const { sub } = await searchParams

  const [category, subcategories, result] = await Promise.all([
    getCategoryById(id),
    getSubcategoriesOfCategory(id),
    getProducts({ category: id, subcategory: sub, limit: 20 }),
  ])
  if (!category) notFound()

  const products = result.data ?? []

  return (
    <>
      <PageHeader
        title={category.name}
        subtitle={`${result.results ?? products.length} products`}
        crumbs={[{ label: "Categories", href: "/categories" }, { label: category.name }]}
        icon={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={category.image} alt="" className="h-full w-full rounded-2xl object-cover" />
        }
      />

      <div className="page-container py-8">
        {subcategories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <Link
              href={`/categories/${id}`}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium",
                !sub ? "border-green-600 bg-green-600 text-white" : "border-gray-200 text-gray-700 hover:border-green-500",
              )}
            >
              All
            </Link>
            {subcategories.map((s) => (
              <Link
                key={s._id}
                href={`/categories/${id}?sub=${s._id}`}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium",
                  sub === s._id
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-gray-200 text-gray-700 hover:border-green-500",
                )}
              >
                {s.name}
              </Link>
            ))}
          </div>
        )}

        <SectionTitle title={`${category.name} Products`} />
        {products.length > 0 ? (
          <>
            <InfiniteProductGrid
              key={`${id}-${sub ?? "all"}`}
              initialProducts={products}
              numberOfPages={result.metadata?.numberOfPages ?? 1}
              totalResults={result.results}
              query={{ category: id, subcategory: sub }}
            />
          </>
        ) : (
          <EmptyState
            icon={<PackageSearch className="h-9 w-9" />}
            title="No products here yet"
            description="This category doesn't have any products at the moment."
            actionHref="/categories"
            actionLabel="Browse Other Categories"
          />
        )}
      </div>
    </>
  )
}
