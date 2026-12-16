import Link from "next/link"
import { getAllCategories } from "@/services/Categories"
import SectionTitle from "./SectionTitle"

export default async function ShopByCategory() {
  let categories = await getAllCategories()

  // Put Books and Home first, next to each other (order used in the design).
  const books = categories.find((c) => c.name.toLowerCase().includes("book"))
  const home = categories.find((c) => c.name.toLowerCase().includes("home"))
  if (books && home) {
    categories = [books, home, ...categories.filter((c) => c !== books && c !== home)]
  }

  return (
    <section className="page-container py-10">
      <SectionTitle title="Shop By Category" href="/categories" linkLabel="View All Categories" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((item) => (
          <Link
            key={item._id}
            href={`/categories/${item._id}`}
            className="flex h-37 flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-4 text-center transition-shadow hover:border-green-200 hover:shadow-lg"
          >
            <div className="mb-2 h-20 w-20 overflow-hidden rounded-full bg-gray-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" className="h-full w-full object-cover" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800">{item.name}</h3>
          </Link>
        ))}
      </div>
    </section>
  )
}
