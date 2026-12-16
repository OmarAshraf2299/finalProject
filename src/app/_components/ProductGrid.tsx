import { ProductType } from "@/types/product .type"
import ProductCard from "./ProductCard"

export default function ProductGrid({ products }: { products: ProductType[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  )
}
