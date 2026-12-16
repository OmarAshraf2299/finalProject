import { API_BASE } from "@/lib/api"
import { BrandType, CategoryType, SubcategoryType } from "@/types/product .type"

const REVALIDATE = { next: { revalidate: 3600 } }

async function getData<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, REVALIDATE)
    if (!res.ok) return fallback
    const finalRes = await res.json()
    return finalRes.data ?? fallback
  } catch {
    return fallback
  }
}

export const getAllCategories = () => getData<CategoryType[]>("/categories", [])
export const getCategoryById = (id: string) => getData<CategoryType | null>(`/categories/${id}`, null)
export const getSubcategoriesOfCategory = (id: string) =>
  getData<SubcategoryType[]>(`/categories/${id}/subcategories`, [])

export const getAllBrands = () => getData<BrandType[]>("/brands?limit=100", [])
export const getBrandById = (id: string) => getData<BrandType | null>(`/brands/${id}`, null)
