"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { API_BASE } from "@/lib/api"
import { cn } from "@/lib/utils"
import FormField from "../FormField"

const PASSWORD_RULE = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/

const emailSchema = z.object({ email: z.string().nonempty("Email is required").email("Invalid email address") })
const codeSchema = z.object({ resetCode: z.string().trim().regex(/^\d{4,6}$/, "Enter the code from the email") })
const passwordSchema = z
  .object({
    newPassword: z.string().regex(PASSWORD_RULE, "At least 8 characters with upper & lower case, a number and a symbol"),
    rePassword: z.string(),
  })
  .refine((v) => v.newPassword === v.rePassword, { error: "Passwords do not match", path: ["rePassword"] })

const STEPS = ["Email", "Verify Code", "New Password"]

async function callApi(path: string, method: "POST" | "PUT", body: object) {
  const res = await fetch(`${API_BASE}/auth/${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || "Something went wrong")
  return data
}

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)

  const emailForm = useForm<z.infer<typeof emailSchema>>({ defaultValues: { email: "" }, resolver: zodResolver(emailSchema) })
  const codeForm = useForm<z.infer<typeof codeSchema>>({ defaultValues: { resetCode: "" }, resolver: zodResolver(codeSchema) })
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    defaultValues: { newPassword: "", rePassword: "" },
    resolver: zodResolver(passwordSchema),
  })

  async function attempt(fn: () => Promise<void>) {
    setLoading(true)
    try {
      await fn()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong", { position: "top-center", richColors: true })
    } finally {
      setLoading(false)
    }
  }

  const sendCode = (values: { email: string }) =>
    attempt(async () => {
      await callApi("forgotPasswords", "POST", values)
      setEmail(values.email)
      toast.success("We sent a reset code to your email", { position: "top-center", richColors: true })
      setStep(1)
    })

  const verifyCode = (values: { resetCode: string }) =>
    attempt(async () => {
      await callApi("verifyResetCode", "POST", values)
      setStep(2)
    })

  const resetPassword = (values: { newPassword: string }) =>
    attempt(async () => {
      await callApi("resetPassword", "PUT", { email, newPassword: values.newPassword })
      toast.success("Password updated — please sign in", { position: "top-center", richColors: true })
      router.push("/login")
    })

  const submit = (label: string) => (
    <Button type="submit" className="h-11 w-full text-base" disabled={loading}>
      {loading && <Loader2 className="animate-spin" />}
      {label}
    </Button>
  )

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">Reset Your Password</h1>
      <p className="mt-1 text-sm text-gray-500">
        {step === 0 && "Enter your email and we'll send you a reset code."}
        {step === 1 && `Enter the code we sent to ${email}.`}
        {step === 2 && "Choose a new password for your account."}
      </p>

      <ol className="mt-6 flex gap-2" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex-1">
            <div className={cn("h-1.5 rounded-full", i <= step ? "bg-green-600" : "bg-gray-200")} />
            <span className={cn("mt-1 block text-xs", i === step ? "font-semibold text-green-700" : "text-gray-400")}>
              {label}
            </span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <form onSubmit={emailForm.handleSubmit(sendCode)} className="mt-6 space-y-5" noValidate>
          <FormField control={emailForm.control} name="email" label="Email" placeholder="you@example.com" type="email" autoComplete="email" />
          {submit("Send Reset Code")}
        </form>
      )}

      {step === 1 && (
        <form onSubmit={codeForm.handleSubmit(verifyCode)} className="mt-6 space-y-5" noValidate>
          <FormField control={codeForm.control} name="resetCode" label="Reset Code" placeholder="123456" autoComplete="one-time-code" />
          {submit("Verify Code")}
          <button
            type="button"
            onClick={() => sendCode({ email })}
            disabled={loading}
            className="w-full text-sm font-medium text-green-600 hover:underline"
          >
            Resend code
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={passwordForm.handleSubmit(resetPassword)} className="mt-6 space-y-5" noValidate>
          <FormField control={passwordForm.control} name="newPassword" label="New Password" type="password" autoComplete="new-password" />
          <FormField control={passwordForm.control} name="rePassword" label="Confirm New Password" type="password" autoComplete="new-password" />
          {submit("Update Password")}
        </form>
      )}

      <p className="mt-6 text-center text-sm text-gray-600">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-green-600 hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  )
}
