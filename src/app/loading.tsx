import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-green-600">
      <Loader2 className="h-10 w-10 animate-spin" />
      <p className="text-sm text-gray-500">Loading...</p>
    </div>
  )
}
