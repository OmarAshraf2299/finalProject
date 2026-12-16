export interface ProductType {
  _id: string
  title: string
  imageCover: string
  description: string
  price: number
  images: string[]
  ratingsAverage: number
  ratingsQuantity?: number
  /** Older code used this name; the API sends ratingsQuantity. */
  ratingsCount?: number
  priceAfterDiscount?: number
  quantity?: number
  sold?: number
  category: CategoryType
  brand: BrandType
  subcategory?: SubcategoryType[]
}

export interface CategoryType {
  _id: string
  name: string
  slug: string
  image: string
}

export interface BrandType {
  _id: string
  name: string
  slug: string
  image: string
}

export interface SubcategoryType {
  _id: string
  name: string
  slug: string
  category: string
}
