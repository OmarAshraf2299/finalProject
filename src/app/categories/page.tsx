import type { Metadata } from "next"
import Link from "next/link"
import { LayoutGrid } from "lucide-react"
import { getAllCategories } from "@/services/Categories"
import PageHeader from "../_components/PageHeader"

export const metadata: Metadata = { title: "Categories" }

export default async function CategoriesPage() {
  const categories = await getAllCategories()

  return (
    <>
      <PageHeader
        title="All Categories"
        subtitle="Browse our wide range of product categories"
        crumbs={[{ label: "Categories" }]}
        icon={<LayoutGrid className="h-7 w-7" />}
      />
      <div className="page-container py-10">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/categories/${category._id}`}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:border-green-200 hover:shadow-lg"
            >
              <div className="aspect-square overflow-hidden bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.image}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4 text-center">
                <h2 className="font-semibold text-gray-800 group-hover:text-green-600">{category.name}</h2>
                <p className="mt-1 text-xs text-green-600 opacity-0 transition-opacity group-hover:opacity-100">
                  View Subcategories →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
