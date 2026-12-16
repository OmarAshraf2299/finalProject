import type { Metadata } from "next"
import Link from "next/link"
import { Tags } from "lucide-react"
import { getAllBrands } from "@/services/Categories"
import PageHeader from "../_components/PageHeader"

export const metadata: Metadata = { title: "Brands" }

export default async function BrandsPage() {
  const brands = await getAllBrands()

  return (
    <>
      <PageHeader
        title="Top Brands"
        subtitle="Shop your favourite brands"
        crumbs={[{ label: "Brands" }]}
        icon={<Tags className="h-7 w-7" />}
      />
      <div className="page-container py-10">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {brands.map((brand) => (
            <Link
              key={brand._id}
              href={`/brands/${brand._id}`}
              className="group flex flex-col items-center rounded-xl border border-gray-200 bg-white p-4 transition-shadow hover:border-green-200 hover:shadow-lg"
            >
              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={brand.image}
                  alt=""
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <h2 className="mt-3 text-sm font-semibold text-gray-800 group-hover:text-green-600">{brand.name}</h2>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
