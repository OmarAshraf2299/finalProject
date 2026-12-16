import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

export default function RatingStars({
  rating = 0,
  count,
  className,
  size = "sm",
}: {
  rating?: number
  count?: number
  className?: string
  size?: "sm" | "md"
}) {
  const iconSize = size === "sm" ? "h-3 w-3" : "h-4 w-4"
  return (
    <div className={cn("flex items-center gap-1.5", size === "sm" ? "text-xs" : "text-sm", className)}>
      <div className="flex gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn(iconSize, i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200")}
          />
        ))}
      </div>
      <span className="text-gray-500">
        {rating.toFixed(1)}
        {count !== undefined && ` (${count})`}
      </span>
    </div>
  )
}
