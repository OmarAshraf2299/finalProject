import { ProductType } from "./product .type"

export interface shippingAddressType {
  shippingAddress: {
    city: string
    phone: string
    details: string
    postalCode?: string
  }
}

export interface OrderType {
  _id: string
  id: number
  createdAt: string
  totalOrderPrice: number
  paymentMethodType: "cash" | "card"
  isPaid: boolean
  isDelivered: boolean
  paidAt?: string
  deliveredAt?: string
  updatedAt?: string
  shippingAddress?: shippingAddressType["shippingAddress"]
  cartItems: { _id: string; count: number; price: number; product: ProductType }[]
}
