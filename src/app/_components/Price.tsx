import { cn } from "@/lib/utils"

export const formatEGP = (value: number) => `${value.toLocaleString("en-US")} EGP`

export default function Price({
  price,
  priceAfterDiscount,
  className,
  size = "sm",
}: {
  price: number
  priceAfterDiscount?: number
  className?: string
  size?: "sm" | "lg"
}) {
  // The API sends priceAfterDiscount: 0 for "no discount".
  const onSale = !!priceAfterDiscount && priceAfterDiscount > 0 && priceAfterDiscount < price
  const main = size === "lg" ? "text-3xl" : "text-base"
  const old = size === "lg" ? "text-lg" : "text-xs"

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      <span className={cn(main, "font-bold", onSale ? "text-green-600" : "text-gray-800")}>
        {formatEGP(onSale ? priceAfterDiscount! : price)}
      </span>
      {onSale && <span className={cn(old, "text-gray-400 line-through")}>{formatEGP(price)}</span>}
    </div>
  )
}
