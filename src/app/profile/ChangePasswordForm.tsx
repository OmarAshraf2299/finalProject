"use client"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { signOut } from "next-auth/react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import FormField from "../(auth)/FormField"
import { changePassword } from "../_actions/user.actions"

const schema = z
  .object({
    currentPassword: z.string().nonempty("Current password is required"),
    password: z
      .string()
      .regex(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/,
        "At least 8 characters with upper & lower case, a number and a symbol",
      ),
    rePassword: z.string(),
  })
  .refine((v) => v.password === v.rePassword, { error: "Passwords do not match", path: ["rePassword"] })

type Values = z.infer<typeof schema>

export default function ChangePasswordForm() {
  const [loading, setLoading] = useState(false)
  const form = useForm<Values>({
    defaultValues: { currentPassword: "", password: "", rePassword: "" },
    resolver: zodResolver(schema),
  })

  async function onSubmit(values: Values) {
    setLoading(true)
    const res = await changePassword(values)
    setLoading(false)
    if (!res.ok) {
      toast.error(res.message, { position: "top-center", richColors: true })
      return
    }
    toast.success("Password changed — please sign in again", { position: "top-center", richColors: true })
    // The backend invalidates existing tokens after a password change.
    await signOut({ callbackUrl: "/login" })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 max-w-md space-y-4" noValidate>
      <FormField control={form.control} name="currentPassword" label="Current Password" type="password" autoComplete="current-password" />
      <FormField control={form.control} name="password" label="New Password" type="password" autoComplete="new-password" />
      <FormField control={form.control} name="rePassword" label="Confirm New Password" type="password" autoComplete="new-password" />
      <Button type="submit" className="h-11 px-8" disabled={loading}>
        {loading && <Loader2 className="animate-spin" />}
        Update Password
      </Button>
    </form>
  )
}
