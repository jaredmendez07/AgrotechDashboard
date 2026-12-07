import { pillItem } from "@/components/charts"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { RANGES, useRange, type RangeId } from "@/lib/range"

export function RangePicker() {
  const { range, setRange } = useRange()
  return (
    <ToggleGroup
      type="single"
      value={range.id}
      onValueChange={(v) => v && setRange(v as RangeId)}
      aria-label="Periodo"
      className="rounded-full bg-card p-1 shadow-[var(--panel-shadow)]"
    >
      {RANGES.map((r) => (
        <ToggleGroupItem key={r.id} value={r.id} className={cn(pillItem, "h-8 px-4")}>
          {r.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
