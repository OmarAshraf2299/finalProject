"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { API_BASE } from "@/lib/api"
import { signupDataType, signupSchema } from "./signup.schema"
import FormField from "../FormField"

export default function SignupPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<signupDataType>({
    defaultValues: { name: "", email: "", password: "", rePassword: "", phone: "" },
    resolver: zodResolver(signupSchema),
  })

  async function handleSignUp(values: signupDataType) {
    setIsLoading(true)
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success("Account created! Please sign in.", { position: "top-center", richColors: true })
        router.push("/login")
      } else {
        toast.error(data.message || data.errors?.msg || "Sign up failed", { position: "top-center", richColors: true })
      }
    } catch {
      toast.error("Something went wrong, please try again", { position: "top-center", richColors: true })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">Create an Account</h1>
      <p className="mt-1 text-sm text-gray-500">Start shopping fresh in under a minute</p>

      <form onSubmit={form.handleSubmit(handleSignUp)} className="mt-8 space-y-4" noValidate>
        <FormField control={form.control} name="name" label="Full Name" placeholder="Your name" autoComplete="name" />
        <FormField control={form.control} name="email" label="Email" placeholder="you@example.com" type="email" autoComplete="email" />
        <FormField control={form.control} name="phone" label="Phone" placeholder="01012345678" type="tel" autoComplete="tel" />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="password" label="Password" placeholder="Create a password" type="password" autoComplete="new-password" />
          <FormField control={form.control} name="rePassword" label="Confirm Password" placeholder="Repeat password" type="password" autoComplete="new-password" />
        </div>
        <p className="text-xs text-gray-500">
          At least 8 characters, with an upper-case letter, a lower-case letter, a number and a symbol.
        </p>
        <Button type="submit" className="h-11 w-full text-base" disabled={isLoading}>
          {isLoading && <Loader2 className="animate-spin" />}
          {isLoading ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-green-600 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  )
}
