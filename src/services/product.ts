import { API_BASE, ApiListResponse } from "@/lib/api"
import { ProductType } from "@/types/product .type"

export interface ProductQuery {
  page?: number
  limit?: number
  sort?: string
  category?: string
  subcategory?: string
  brand?: string
  /** Title search. The API has no keyword search, so this filters on our side. */
  search?: string
}

const REVALIDATE = { next: { revalidate: 60 } }

export async function getProducts(query: ProductQuery = {}): Promise<ApiListResponse<ProductType>> {
  const params = new URLSearchParams()
  if (query.sort) params.set("sort", query.sort)
  if (query.category) params.set("category[in]", query.category)
  if (query.subcategory) params.set("subcategory[in]", query.subcategory)
  if (query.brand) params.set("brand", query.brand)

  const search = query.search?.trim().toLowerCase()
  const limit = query.limit ?? 20
  const page = query.page ?? 1

  if (search) {
    // Fetch the whole (small) catalogue once, filter and paginate locally.
    params.set("limit", "200")
    const res = await fetch(`${API_BASE}/products?${params}`, REVALIDATE)
    const all: ApiListResponse<ProductType> = await res.json()
    const matches = (all.data ?? []).filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.brand?.name.toLowerCase().includes(search) ||
        p.category?.name.toLowerCase().includes(search),
    )
    const numberOfPages = Math.max(1, Math.ceil(matches.length / limit))
    return {
      results: matches.length,
      metadata: { currentPage: page, numberOfPages, limit },
      data: matches.slice((page - 1) * limit, page * limit),
    }
  }

  params.set("limit", String(limit))
  params.set("page", String(page))
  try {
    const res = await fetch(`${API_BASE}/products?${params}`, REVALIDATE)
    return await res.json()
  } catch {
    return { results: 0, data: [] }
  }
}

export async function getAllProducts(): Promise<ProductType[]> {
  const res = await getProducts({ limit: 40 })
  return res.data ?? []
}

export async function getProductById(id: string): Promise<ProductType | null> {
  try {
    const res = await fetch(`${API_BASE}/products/${id}`, REVALIDATE)
    if (!res.ok) return null
    const finalRes = await res.json()
    return finalRes.data ?? null
  } catch {
    return null
  }
}
