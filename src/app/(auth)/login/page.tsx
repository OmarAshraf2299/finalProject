"use client"

import React, { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signIn } from "next-auth/react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { loginDataType, loginSchema } from "./login.schema"
import FormField from "../FormField"

function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)
  const searchParams = useSearchParams()
  // Only follow same-site paths, never an absolute URL from the query string.
  const callback = searchParams.get("callbackUrl")
  const callbackUrl = callback?.startsWith("/") && !callback.startsWith("//") ? callback : "/"

  const form = useForm<loginDataType>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(loginSchema),
  })

  async function handleLogin(values: loginDataType) {
    setIsLoading(true)
    try {
      const result = await signIn("credentials", { ...values, redirect: false })
      if (result?.ok && !result.error) {
        toast.success("Welcome back!", { position: "top-center", richColors: true })
        // Full reload so the server layout loads this user's cart and wishlist.
        window.location.assign(callbackUrl)
        return
      }
      const message =
        !result?.error || result.error === "CredentialsSignin" ? "Invalid email or password" : result.error
      toast.error(message, { position: "top-center", richColors: true })
    } catch {
      toast.error("Something went wrong, please try again", { position: "top-center", richColors: true })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
      <p className="mt-1 text-sm text-gray-500">Sign in to continue shopping</p>

      <form onSubmit={form.handleSubmit(handleLogin)} className="mt-8 space-y-5" noValidate>
        <FormField control={form.control} name="email" label="Email" placeholder="you@example.com" type="email" autoComplete="email" />
        <div>
          <FormField control={form.control} name="password" label="Password" placeholder="Enter your password" type="password" autoComplete="current-password" />
          <Link href="/forgot-password" className="mt-2 inline-block text-sm font-medium text-green-600 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="h-11 w-full text-base" disabled={isLoading}>
          {isLoading && <Loader2 className="animate-spin" />}
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        New to FreshCart?{" "}
        <Link href="/signup" className="font-semibold text-green-600 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  )
}

export default function LoginPage() {
  // useSearchParams needs a Suspense boundary for static rendering.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
