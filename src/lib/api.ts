export const API_BASE = "https://ecommerce.routemisr.com/api/v1"

// The .env file defines BETTER_AUTH_SECRET while next-auth looks for NEXTAUTH_SECRET.
// Every place that signs or decodes the session JWT must use the same value.
export const AUTH_SECRET = process.env.NEXTAUTH_SECRET ?? process.env.BETTER_AUTH_SECRET

export interface ApiListResponse<T> {
  results: number
  metadata?: {
    currentPage: number
    numberOfPages: number
    limit: number
    nextPage?: number
    prevPage?: number
  }
  data: T[]
}
