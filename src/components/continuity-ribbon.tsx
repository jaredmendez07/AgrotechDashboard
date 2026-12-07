import type * as React from "react"

import type { FieldId } from "@/data/seed"
import { continuity, continuitySummary } from "@/lib/fields"
import { fmtDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Cinta de continuidad: cada tramo es una o varias horas de lecturas.
 * Verde sólido = recibido en vivo; verde claro = recibido al reconectar;
 * ámbar rayado = sigue en la memoria del gateway.
 */
export function ContinuityRibbon({
  field,
  from,
  className,
}: {
  field: FieldId
  from: number
  className?: string
}) {
  const buckets = continuity(field, from)
  const sum = continuitySummary(field, from)
  const label = `${sum.hours} h de lecturas: ${sum.live} h en vivo, ${sum.late} h recibidas al reconectar, ${sum.pending} h pendientes en el gateway.`

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("flex h-8 w-full items-stretch gap-[3px]", className)}
    >
      {buckets.map((b, k) => {
        const state = b.pending > 0 ? "pendiente" : b.late > b.hours / 2 ? "tarde" : "vivo"
        return (
          <span
            key={b.t}
            title={`${fmtDateTime(b.t)} · ${
              state === "pendiente"
                ? "Pendiente en el gateway"
                : state === "tarde"
                  ? "Recibido al reconectar"
                  : "Recibido en vivo"
            }`}
            style={{ "--k": k } as React.CSSProperties}
            className={cn(
              "ribbon-seg min-w-px flex-1 rounded-[4px]",
              state === "vivo" && "bg-[var(--ribbon-live)]",
              state === "tarde" && "ribbon-late",
              state === "pendiente" && "ribbon-pending"
            )}
          />
        )
      })}
    </div>
  )
}

export function RibbonLegend({ className }: { className?: string }) {
  const items = [
    { cls: "bg-[var(--ribbon-live)]", label: "Recibido en vivo" },
    { cls: "ribbon-late", label: "Recibido al reconectar" },
    { cls: "ribbon-pending", label: "Pendiente en el gateway" },
  ]
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-muted-foreground", className)}>
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-2">
          <span aria-hidden="true" className={cn("h-3 w-3 rounded-[4px]", i.cls)} />
          {i.label}
        </li>
      ))}
    </ul>
  )
}
