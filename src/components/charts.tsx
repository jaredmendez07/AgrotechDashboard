import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { FIELDS, type FieldId } from "@/data/seed"
import { fieldColor } from "@/lib/fields"
import { fmt0, fmt1, fmtDateTime, fmtDay, fmtTime } from "@/lib/format"
import { cn } from "@/lib/utils"

export const fieldChartConfig = Object.fromEntries(
  FIELDS.map((f) => [f.id, { label: f.name, color: fieldColor(f.id) }])
) satisfies ChartConfig

type Row = Record<string, number | null>

/* ------------------------------------------------------------------ marco */

export const pillItem =
  "h-7 rounded-full! px-3 text-[13px] font-semibold data-[state=on]:bg-[var(--ink-pill)] data-[state=on]:text-[var(--ink-pill-foreground)]"

const animate =
  typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function ChartPanel({
  title,
  description,
  table,
  children,
  className,
  actions,
}: {
  title: string
  description?: React.ReactNode
  table: React.ReactNode
  children: React.ReactNode
  className?: string
  actions?: React.ReactNode
}) {
  const [view, setView] = React.useState<"grafica" | "tabla">("grafica")
  const id = React.useId()
  return (
    <section aria-labelledby={id} className={cn("flex min-w-0 flex-col panel", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 px-6 pt-6">
        <div className="min-w-0">
          <h2 id={id} className="text-lg font-bold tracking-[-0.01em]">
            {title}
          </h2>
          {description && <p className="text-[13px] text-muted-foreground">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <ToggleGroup
            type="single"
            size="sm"
            value={view}
            className="rounded-full bg-secondary p-1"
            onValueChange={(v) => v && setView(v as typeof view)}
            aria-label="Forma de ver los datos"
          >
            <ToggleGroupItem value="grafica" className={pillItem}>
              Gráfica
            </ToggleGroupItem>
            <ToggleGroupItem value="tabla" className={pillItem}>
              Tabla
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </header>
      <div className="min-w-0 flex-1 px-4 pt-2 pb-5">
        {view === "grafica" ? children : <div className="max-h-[300px] overflow-auto px-2">{table}</div>}
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- leyenda */

export function FieldLegend({ fields = FIELDS.map((f) => f.id) }: { fields?: FieldId[] }) {
  return (
    <ul className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 px-2 pb-1 text-[13px] font-medium text-muted-foreground">
      {fields.map((id) => (
        <li key={id} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-[3px] w-3.5 rounded-full" style={{ background: fieldColor(id) }} />
          {FIELDS.find((f) => f.id === id)!.name}
        </li>
      ))}
    </ul>
  )
}

const ORDER = Object.fromEntries(FIELDS.map((f, i) => [f.id, i])) as Record<string, number>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const byField = (item: any) => ORDER[item?.dataKey as string] ?? 0

/* ------------------------------------------------------- ejes y formato */

function tickFor(hours: number) {
  return (t: number) => (hours <= 24 ? fmtTime(t) : fmtDay(t))
}

const axisProps = {
  tickLine: false,
  axisLine: { stroke: "var(--axis)" },
  tick: { fontSize: 12 },
  className: "tnum",
} as const

/**
 * Etiquetas directas al final de cada línea (relieve de contraste para colores claros).
 * Se separan en el eje vertical para que no se encimen.
 */
function endLabels(data: Row[], fields: FieldId[], domain: [number, number], plotHeight: number, unit: string) {
  const pxPerUnit = plotHeight / (domain[1] - domain[0])
  const finals = fields
    .map((id) => {
      let idx = -1
      for (let i = data.length - 1; i >= 0; i--)
        if (data[i][id] !== null && data[i][id] !== undefined) {
          idx = i
          break
        }
      return { id, idx, value: idx >= 0 ? (data[idx][id] as number) : NaN }
    })
    .filter((f) => f.idx >= 0)
    .sort((a, b) => b.value - a.value)
  // Desplazamiento en píxeles: mínimo 15 px entre etiquetas.
  const offset: Record<string, number> = {}
  let prevY = -Infinity
  for (const f of finals) {
    const y = (domain[1] - f.value) * pxPerUnit
    const placed = Math.max(y, prevY + 15)
    offset[f.id] = placed - y
    prevY = placed
  }
  const idxOf = Object.fromEntries(finals.map((f) => [f.id, f.idx]))
  return (id: FieldId) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (props: any) => {
      if (props.index !== idxOf[id] || props.value == null) return null
      return (
        <text x={props.x + 8} y={props.y + (offset[id] ?? 0)} dy={4} fontSize={12} fontWeight={600} fill="var(--foreground)" className="tnum">
          {FIELDS.find((f) => f.id === id)!.name} {fmt1(props.value)}
          {unit}
        </text>
      )
    }
}

/* --------------------------------------------------------------- líneas */

export function FieldLineChart({
  data,
  hours,
  unit,
  domain,
  band,
  threshold,
  fields = FIELDS.map((f) => f.id),
  height = 260,
}: {
  data: Row[]
  hours: number
  unit: string
  domain: [number, number]
  band?: { from: number; to: number; label: string }
  threshold?: { value: number; label: string }
  fields?: FieldId[]
  height?: number
}) {
  const label = endLabels(data, fields, domain, height - 36, unit)
  return (
    <ChartContainer config={fieldChartConfig} className="aspect-auto w-full" style={{ height }}>
      <LineChart data={data} margin={{ top: 8, right: 112, bottom: 0, left: -8 }}>
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        {band && (
          <ReferenceArea
            y1={band.from}
            y2={band.to}
            fill="var(--muted)"
            fillOpacity={0.9}
            stroke="none"
            ifOverflow="extendDomain"
            label={{ value: band.label, position: "insideTopLeft", fontSize: 12, fill: "var(--muted-foreground)" }}
          />
        )}
        {threshold && (
          <ReferenceLine
            y={threshold.value}
            stroke="var(--status-critical)"
            strokeDasharray="4 4"
            label={{
              value: threshold.label,
              position: "insideBottomLeft",
              fontSize: 12,
              fill: "var(--status-critical-ink)",
            }}
          />
        )}
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          tickFormatter={tickFor(hours)}
          minTickGap={28}
          {...axisProps}
        />
        <YAxis domain={domain} width={44} tickFormatter={(v) => `${v}`} {...axisProps} axisLine={false} />
        <ChartTooltip
          itemSorter={byField}
          cursor={{ stroke: "var(--axis)" }}
          content={
            <ChartTooltipContent
              labelFormatter={(_, p) => fmtDateTime(p?.[0]?.payload?.t as number)}
              formatter={(value, name) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: fieldColor(name as FieldId) }}
                    />
                    {FIELDS.find((f) => f.id === name)?.name}
                  </span>
                  <span className="font-semibold text-foreground tnum">
                    {fmt1(value as number)}
                    {unit}
                  </span>
                </div>
              )}
            />
          }
        />
        {fields.map((id) => (
          <Line
            key={id}
            dataKey={id}
            type="monotone"
            stroke={`var(--color-${id})`}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6, strokeWidth: 3, stroke: "var(--card)" }}
            connectNulls={false}
            isAnimationActive={animate}
            animationDuration={1400}
            animationBegin={300}
            label={label(id)}
          />
        ))}
      </LineChart>
    </ChartContainer>
  )
}

export function FieldTable({ data, unit, hours }: { data: Row[]; unit: string; hours: number }) {
  const rows = [...data].reverse()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{hours <= 24 ? "Hora" : "Fecha"}</TableHead>
          {FIELDS.map((f) => (
            <TableHead key={f.id} className="text-right">
              {f.name}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.slice(0, 200).map((r) => (
          <TableRow key={r.t}>
            <TableCell className="tnum">{fmtDateTime(r.t as number)}</TableCell>
            {FIELDS.map((f) => (
              <TableCell key={f.id} className="text-right tnum">
                {r[f.id] == null ? (
                  <span className="text-muted-foreground">En el gateway</span>
                ) : (
                  `${fmt1(r[f.id] as number)}${unit}`
                )}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/* ---------------------------------------------------------------- barras */

export function WaterBars({ data, height = 240 }: { data: Row[]; height?: number }) {
  return (
    <ChartContainer config={fieldChartConfig} className="aspect-auto w-full" style={{ height }}>
      <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -4 }} barGap={2} barCategoryGap="22%">
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        <XAxis dataKey="t" tickFormatter={(t) => fmtDay(t)} minTickGap={16} {...axisProps} />
        <YAxis width={48} {...axisProps} axisLine={false} tickFormatter={(v) => fmt0(v)} />
        <ChartTooltip
          itemSorter={byField}
          cursor={{ fill: "var(--muted)", opacity: 0.6 }}
          content={
            <ChartTooltipContent
              labelFormatter={(_, p) => fmtDay(p?.[0]?.payload?.t as number)}
              formatter={(value, name) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2 rounded-full" style={{ background: fieldColor(name as FieldId) }} />
                    {FIELDS.find((f) => f.id === name)?.name}
                  </span>
                  <span className="font-semibold text-foreground tnum">{fmt0(value as number)} m³</span>
                </div>
              )}
            />
          }
        />
        {FIELDS.map((f) => (
          <Bar
            key={f.id}
            dataKey={f.id}
            stackId="agua"
            fill={`var(--color-${f.id})`}
            stroke="var(--card)"
            strokeWidth={1}
            radius={f.id === "sierra" ? [8, 8, 0, 0] : 0}
            isAnimationActive={animate}
            animationDuration={900}
            animationBegin={300}
          />
        ))}
      </BarChart>
    </ChartContainer>
  )
}

export function WaterTable({ data }: { data: Row[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Día</TableHead>
          {FIELDS.map((f) => (
            <TableHead key={f.id} className="text-right">
              {f.name}
            </TableHead>
          ))}
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...data].reverse().map((r) => (
          <TableRow key={r.t}>
            <TableCell className="tnum">{fmtDay(r.t as number)}</TableCell>
            {FIELDS.map((f) => (
              <TableCell key={f.id} className="text-right tnum">
                {fmt0(r[f.id] as number)} m³
              </TableCell>
            ))}
            <TableCell className="text-right font-semibold tnum">
              {fmt0(FIELDS.reduce((a, f) => a + ((r[f.id] as number) ?? 0), 0))} m³
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
