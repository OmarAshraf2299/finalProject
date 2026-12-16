import * as z from "zod"

// Login only checks that fields are filled in; password rules belong to sign-up.
export const loginSchema = z.object({
  email: z.string().nonempty("Email is required").email("Invalid email address"),
  password: z.string().nonempty("Password is required"),
})

export type loginDataType = z.infer<typeof loginSchema>
