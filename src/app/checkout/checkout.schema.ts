import * as z from "zod"

export const checkoutSchema = z.object({
  details: z.string().trim().min(5, "Please enter your full address (street, building, apartment)"),
  city: z.string().trim().min(2, "City is required"),
  phone: z.string().trim().regex(/^01[0125][0-9]{8}$/, "Enter a valid Egyptian mobile number (e.g. 01012345678)"),
  paymentMethod: z.enum(["cash", "card"]),
})

export type CheckoutDataType = z.infer<typeof checkoutSchema>
