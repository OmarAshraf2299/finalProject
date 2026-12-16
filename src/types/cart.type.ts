import { ProductType } from "./product .type"

export interface CartResType {
  cartId: string
  message: string
  status: string
  numOfItems: number
  data: {
    totalCartPrice: number
    /** Set by the API after a coupon is applied. */
    totalAfterDiscount?: number
    products: CartitemType[]
  }
}

export interface CartitemType {
  count: number
  price: number
  product: ProductType
}

/** What a guest cart keeps in localStorage for each line. */
export interface GuestCartLine {
  productId: string
  count: number
}
