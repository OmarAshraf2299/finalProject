import React, { Suspense } from "react"
import { Headphones, Lock, RotateCcw, Truck } from "lucide-react"
import { getProducts } from "@/services/product"
import MySlider from "./_components/MySlider"
import ShopByCategory from "./_components/ShopByCategory"
import ProductGrid from "./_components/ProductGrid"
import SectionTitle from "./_components/SectionTitle"
import { Skeleton } from "@/components/ui/skeleton"
import heroImage from "@/images/19b048dcec278f9d9c89514b670e0d9f8909f6dc.png"

const images = [heroImage.src, heroImage.src, heroImage.src]

// Values taken from the existing design implementation (icon colours are Tailwind v4 palette).
const FEATURES = [
  { title: "Free Shipping", text: "On orders over 500 EGP", Icon: Truck, bg: "#FEF2F2", color: "#2B7FFF" },
  { title: "Secure Payment", text: "100% secure transactions", Icon: Lock, bg: "#ECFDF5", color: "#00BC7D" },
  { title: "Easy Returns", text: "10-day return policy", Icon: RotateCcw, bg: "#F3F4F6", color: "#FF6900" },
  { title: "24/7 Support", text: "Dedicated support team", Icon: Headphones, bg: "#F9FAFB", color: "#AD46FF" },
]

function CategoriesFallback() {
  return (
    <div className="page-container py-10">
      <Skeleton className="mb-6 h-8 w-56" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <Skeleton key={i} className="h-37 rounded-lg" />
        ))}
      </div>
    </div>
  )
}

export default async function Home() {
  const { data: products = [] } = await getProducts({ limit: 20 })

  return (
    <>
      <MySlider listOfImages={images} slidesPerView={1} />

      <section className="bg-white py-8">
        <div className="page-container grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ title, text, Icon, bg, color }) => (
            <div key={title} className="flex h-20 items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
              <div
                className="flex h-12 w-12 min-w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: bg, color }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
                <p className="text-xs text-gray-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Suspense fallback={<CategoriesFallback />}>
        <ShopByCategory />
      </Suspense>

      <section className="page-container py-10">
        <SectionTitle title="Featured Products" href="/products" linkLabel="View All Products" />
        <ProductGrid products={products} />
      </section>
    </>
  )
}
