import { useSearchParams } from "react-router-dom"

import { HOUR, START, HOURS } from "@/data/seed"

export type RangeId = "24h" | "7d" | "30d"

export const RANGES: { id: RangeId; label: string; hours: number }[] = [
  { id: "24h", label: "24 h", hours: 24 },
  { id: "7d", label: "7 días", hours: 24 * 7 },
  { id: "30d", label: "30 días", hours: 24 * 30 },
]

/** El rango vive en la URL (?rango=7d) para que cada vista se pueda enlazar. */
export function useRange() {
  const [params, setParams] = useSearchParams()
  const raw = params.get("rango")
  const range = RANGES.find((r) => r.id === raw) ?? RANGES[0]
  const setRange = (id: RangeId) => {
    const next = new URLSearchParams(params)
    if (id === "24h") next.delete("rango")
    else next.set("rango", id)
    setParams(next, { replace: true })
  }
  return { range, setRange, from: START + (HOURS - range.hours) * HOUR }
}
