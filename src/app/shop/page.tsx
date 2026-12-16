import { redirect } from "next/navigation"

// Old URL: the cart used to live at /shop; "Shop" now means the product list.
export default function ShopRedirect() {
  redirect("/products")
}
