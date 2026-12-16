import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PackageSearch } from "lucide-react"
import { getBrandById } from "@/services/Categories"
import { getProducts } from "@/services/product"
import PageHeader from "../../_components/PageHeader"
import InfiniteProductGrid from "../../_components/InfiniteProductGrid"
import EmptyState from "../../_components/EmptyState"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = await getBrandById((await params).id)
  return { title: brand?.name ?? "Brand" }
}

export default async function BrandPage({ params }: Props) {
  const { id } = await params

  const [brand, result] = await Promise.all([getBrandById(id), getProducts({ brand: id, limit: 20 })])
  if (!brand) notFound()
  const products = result.data ?? []

  return (
    <>
      <PageHeader
        title={brand.name}
        subtitle={`${result.results ?? products.length} products`}
        crumbs={[{ label: "Brands", href: "/brands" }, { label: brand.name }]}
        icon={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brand.image} alt="" className="h-full w-full rounded-2xl bg-white object-contain p-1" />
        }
      />
      <div className="page-container py-8">
        {products.length > 0 ? (
          <>
            <InfiniteProductGrid
              key={id}
              initialProducts={products}
              numberOfPages={result.metadata?.numberOfPages ?? 1}
              totalResults={result.results}
              query={{ brand: id }}
            />
          </>
        ) : (
          <EmptyState
            icon={<PackageSearch className="h-9 w-9" />}
            title="No products from this brand yet"
            actionHref="/brands"
            actionLabel="Browse Other Brands"
          />
        )}
      </div>
    </>
  )
}
