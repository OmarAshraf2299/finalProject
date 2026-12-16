"use client" // Error boundaries must be Client Components

import { useEffect } from "react"
import Link from "next/link"
import { RefreshCw, WifiOff } from "lucide-react"

/** Shown when a page fails to render — most often because the store API is unreachable. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined

  return (
    <div className="page-container flex flex-col items-center py-24 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <WifiOff className="h-9 w-9" />
      </span>
      <h1 className="mt-6 text-2xl font-bold text-gray-900">We couldn&apos;t load this page</h1>
      <p className="mt-2 max-w-md text-gray-500">
        The store might be having a moment. Please try again — if it keeps happening, come back in a few minutes.
      </p>
      <div className="mt-8 flex gap-3">
        <button
          onClick={() => retry()}
          className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
        >
          <RefreshCw className="h-4 w-4" /> Try Again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:border-green-500 hover:text-green-600"
        >
          Go Home
        </Link>
      </div>
      {digest && <p className="mt-6 text-xs text-gray-400">Error reference: {digest}</p>}
    </div>
  )
}
