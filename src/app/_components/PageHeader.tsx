import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { ReactNode } from "react"

export interface Crumb {
  label: string
  href?: string
}

/** Green page banner with breadcrumbs, shared by every inner page. */
export default function PageHeader({
  title,
  subtitle,
  crumbs = [],
  icon,
}: {
  title: string
  subtitle?: string
  crumbs?: Crumb[]
  icon?: ReactNode
}) {
  const trail: Crumb[] = [{ label: "Home", href: "/" }, ...crumbs]
  return (
    <section className="bg-linear-to-r from-green-600 to-green-400 text-white">
      <div className="page-container py-10">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-white/80">
            {trail.map((crumb, i) => (
              <li key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                {crumb.href && i < trail.length - 1 ? (
                  <Link href={crumb.href} className="hover:text-white hover:underline">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-medium text-white">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex items-center gap-4">
          {icon && (
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              {icon}
            </span>
          )}
          <div>
            <h1 className="text-3xl font-bold leading-tight">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-white/90">{subtitle}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
