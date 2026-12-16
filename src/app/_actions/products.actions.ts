"use server"

import { getProducts, ProductQuery } from "@/services/product"
import { ProductType } from "@/types/product .type"

/** Next page of a product list, for infinite scroll. Public catalogue data only. */
export async function loadProductsPage(
  query: Omit<ProductQuery, "page">,
  page: number,
): Promise<{ products: ProductType[]; numberOfPages: number }> {
  const safePage = Number.isInteger(page) && page > 0 && page < 1000 ? page : 1
  const res = await getProducts({ ...query, page: safePage, limit: 20 })
  return { products: res.data ?? [], numberOfPages: res.metadata?.numberOfPages ?? 1 }
}
