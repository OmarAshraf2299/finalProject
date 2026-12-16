import { redirect } from "next/navigation"

// Old URL for the unfinished payment form.
export default function PaymentRedirect() {
  redirect("/checkout")
}
