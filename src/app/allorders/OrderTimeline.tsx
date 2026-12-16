import { Check, ClipboardList, PackageCheck, Truck } from "lucide-react"
import { OrderType } from "@/types/order.type"
import { cn } from "@/lib/utils"

const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : undefined

/** Steps built only from what the API reports: created, delivered (and paid). */
export function getOrderSteps(order: OrderType) {
  return [
    { key: "placed", label: "Order placed", date: formatDate(order.createdAt), done: true, Icon: ClipboardList },
    {
      key: "preparing",
      label: "Preparing & shipping",
      date: order.isDelivered ? undefined : "In progress",
      done: order.isDelivered,
      Icon: Truck,
    },
    {
      key: "delivered",
      label: "Delivered",
      date: order.isDelivered ? formatDate(order.deliveredAt ?? order.updatedAt) : undefined,
      done: order.isDelivered,
      Icon: PackageCheck,
    },
  ]
}

export default function OrderTimeline({ order, compact = false }: { order: OrderType; compact?: boolean }) {
  const steps = getOrderSteps(order)
  // The first step that is not done is the current one.
  const current = steps.findIndex((s) => !s.done)

  return (
    <ol className={cn("flex w-full", compact ? "gap-2" : "gap-4")} aria-label="Order progress">
      {steps.map((step, i) => {
        const isCurrent = i === current
        return (
          <li key={step.key} className="flex flex-1 flex-col" aria-current={isCurrent ? "step" : undefined}>
            <div className="flex items-center">
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-full border-2",
                  compact ? "h-7 w-7" : "h-10 w-10",
                  step.done && "border-green-600 bg-green-600 text-white",
                  isCurrent && "border-green-600 bg-white text-green-600",
                  !step.done && !isCurrent && "border-gray-200 bg-white text-gray-300",
                )}
              >
                {step.done ? (
                  <Check className={compact ? "h-3.5 w-3.5" : "h-5 w-5"} />
                ) : (
                  <step.Icon className={compact ? "h-3.5 w-3.5" : "h-5 w-5"} />
                )}
              </span>
              {i < steps.length - 1 && (
                <span className={cn("mx-2 h-0.5 flex-1 rounded", steps[i + 1].done || isCurrent ? "bg-green-600" : "bg-gray-200")} />
              )}
            </div>
            <span
              className={cn(
                "mt-2 font-medium",
                compact ? "text-xs" : "text-sm",
                step.done || isCurrent ? "text-gray-900" : "text-gray-400",
              )}
            >
              {step.label}
            </span>
            {!compact && step.date && <span className="text-xs text-gray-500">{step.date}</span>}
          </li>
        )
      })}
    </ol>
  )
}
