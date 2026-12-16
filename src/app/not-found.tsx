import Link from "next/link"

export default function NotFound() {
  return (
    <div className="page-container flex flex-col items-center py-24 text-center">
      <p className="text-8xl font-extrabold text-green-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 max-w-md text-gray-500">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700">
          Go Home
        </Link>
        <Link href="/products" className="rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:border-green-500 hover:text-green-600">
          Browse Products
        </Link>
      </div>
    </div>
  )
}
