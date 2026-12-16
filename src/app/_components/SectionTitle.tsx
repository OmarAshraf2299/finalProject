import Link from "next/link"

/** Heading with the green accent bar used on the home page ("Shop By Category"). */
export default function SectionTitle({
  title,
  href,
  linkLabel,
}: {
  title: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-800">
        <span className="h-8 w-1 rounded bg-green-600" />
        {title}
      </h2>
      {href && (
        <Link href={href} className="text-sm font-medium text-green-600 hover:underline">
          {linkLabel ?? "View All"} →
        </Link>
      )}
    </div>
  )
}
