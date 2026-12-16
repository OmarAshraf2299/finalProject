import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { RotateCcw, ShieldCheck, Truck } from "lucide-react"
import { getProductById, getProducts } from "@/services/product"
import AddToCardBtn from "../../_components/AddToCardBtn"
import WishlistButton from "../../_components/WishlistButton"
import RatingStars from "../../_components/RatingStars"
import Price from "../../_components/Price"
import ProductGrid from "../../_components/ProductGrid"
import SectionTitle from "../../_components/SectionTitle"
import ProductGallery from "./ProductGallery"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductById((await params).id)
  if (!product) return { title: "Product" }
  const description = product.description.slice(0, 160)
  return {
    title: product.title,
    description,
    // Link previews show the product photo.
    openGraph: { title: product.title, description, images: [{ url: product.imageCover, alt: product.title }] },
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const product = await getProductById(id)
  if (!product) notFound()

  const related = (await getProducts({ category: product.category._id, limit: 9 })).data
    ?.filter((p) => p._id !== product._id)
    .slice(0, 8)

  const images = product.images?.length ? product.images : [product.imageCover]
  const inStock = (product.quantity ?? 1) > 0

  return (
    <div className="page-container py-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-500">
        <Link href="/" className="hover:text-green-600">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/categories/${product.category._id}`} className="hover:text-green-600">
          {product.category.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-800">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={images} title={product.title} />

        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Link
              href={`/categories/${product.category._id}`}
              className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-100"
            >
              {product.category.name}
            </Link>
            <Link
              href={`/brands/${product.brand._id}`}
              className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
            >
              {product.brand.name}
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{product.title}</h1>
          <RatingStars
            rating={product.ratingsAverage}
            count={product.ratingsQuantity}
            size="md"
            className="mt-3"
          />
          <Price price={product.price} priceAfterDiscount={product.priceAfterDiscount} size="lg" className="mt-5" />

          <p className={`mt-3 text-sm font-medium ${inStock ? "text-green-600" : "text-red-600"}`}>
            {inStock ? `In stock${product.quantity ? ` · ${product.quantity} available` : ""}` : "Out of stock"}
          </p>

          <div className="mt-6 border-t border-gray-100 pt-6">
            <h2 className="mb-2 text-sm font-semibold text-gray-800">Description</h2>
            <p className="text-sm leading-relaxed text-gray-600">{product.description}</p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AddToCardBtn product={product} variant="full" className="flex-1" />
            <WishlistButton productId={product._id} withLabel className="flex-1" />
          </div>

          <ul className="mt-8 grid gap-3 rounded-xl border border-gray-200 p-4 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2 text-gray-600">
              <Truck className="h-5 w-5 text-green-600" /> Free shipping over 500 EGP
            </li>
            <li className="flex items-center gap-2 text-gray-600">
              <RotateCcw className="h-5 w-5 text-green-600" /> 10-day returns
            </li>
            <li className="flex items-center gap-2 text-gray-600">
              <ShieldCheck className="h-5 w-5 text-green-600" /> Secure payment
            </li>
          </ul>
        </div>
      </div>

      {related && related.length > 0 && (
        <section className="mt-16">
          <SectionTitle
            title="You May Also Like"
            href={`/categories/${product.category._id}`}
            linkLabel={`More in ${product.category.name}`}
          />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
