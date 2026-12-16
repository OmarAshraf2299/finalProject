import type { Metadata } from "next"
import { Heart } from "lucide-react"
import { getWishlist } from "../_actions/wishlist.actions"
import PageHeader from "../_components/PageHeader"
import WishlistItems from "./WishlistItems"

export const metadata: Metadata = { title: "Wishlist" }
export const dynamic = "force-dynamic"

export default async function WishlistPage() {
  const { products } = await getWishlist()

  return (
    <>
      <PageHeader
        title="My Wishlist"
        subtitle="Products you saved for later"
        crumbs={[{ label: "Wishlist" }]}
        icon={<Heart className="h-7 w-7" />}
      />
      <div className="page-container py-10">
        <WishlistItems initialProducts={products} />
      </div>
    </>
  )
}
