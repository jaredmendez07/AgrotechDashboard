import * as React from "react"
import { useSearchParams } from "react-router-dom"

import { PageHeader } from "@/components/app-shell"
import { pillItem } from "@/components/charts"
import { ContinuityRibbon, RibbonLegend } from "@/components/continuity-ribbon"
import { RangePicker } from "@/components/range-picker"
import { LinkLabel } from "@/components/status"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { EVENTS, FIELDS, FIELD_BY_ID, HOUR, NOW, SERIES, START, linkState, type EventKind } from "@/data/seed"
import { continuitySummary, fieldColor } from "@/lib/fields"
import { fmt0, fmt1, fmtDateTime } from "@/lib/format"
import { useRange } from "@/lib/range"

const KINDS: { id: EventKind | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "enlace-perdido", label: "Enlace perdido" },
  { id: "enlace-restablecido", label: "Restablecido" },
  { id: "sincronizacion", label: "Sincronización" },
]

function outageStats(id: (typeof FIELDS)[number]["id"], from: number) {
  const link = SERIES[id].link
  const start = Math.max(0, Math.round((from - START) / HOUR))
  let count = 0
  let longest = 0
  let run = 0
  for (let i = start; i < link.length; i++) {
    if (!link[i]) {
      if (run === 0) count++
      run++
      longest = Math.max(longest, run)
    } else run = 0
  }
  return { count, longest }
}

export function SyncPage() {
  const { from, range } = useRange()
  const [params, setParams] = useSearchParams()
  const kind = (KINDS.find((k) => k.id === params.get("tipo"))?.id ?? "todos") as EventKind | "todos"
  const setKind = (v: EventKind | "todos") => {
    const next = new URLSearchParams(params)
    if (v === "todos") next.delete("tipo")
    else next.set("tipo", v)
    setParams(next, { replace: true })
  }
  const [limit, setLimit] = React.useState(40)

  const inRange = EVENTS.filter((e) => e.t >= from && e.t <= NOW)
  const rows = inRange.filter((e) => kind === "todos" || e.kind === kind)
  const syncs = inRange.filter((e) => e.kind === "sincronizacion")
  const recovered = syncs.reduce((a, e) => a + (e.readings ?? 0), 0)
  const dups = syncs.reduce((a, e) => a + (e.duplicates ?? 0), 0)

  return (
    <>
      <PageHeader
        title="Sincronización"
        description="Cómo se comportó el enlace de cada campo y qué pasó con las lecturas guardadas durante las caídas."
      >
        <RangePicker />
      </PageHeader>
      <div className="flex flex-col gap-5 px-4 pt-3 pb-10 md:px-8">
        <section aria-label="Resumen del periodo" className="grid grid-cols-1 overflow-hidden panel sm:grid-cols-3">
          <Figure label={`Lecturas recuperadas tras reconectar, ${range.label}`} value={fmt0(recovered)} />
          <Figure label="Duplicadas detectadas y descartadas" value={fmt0(dups)} className="sm:border-l" />
          <Figure label="Lecturas perdidas" value="0" note="Todas las horas medidas se recibieron o siguen en un gateway." className="sm:border-l" />
        </section>

        <section aria-labelledby="by-field" className="panel">
          <header className="flex flex-wrap items-end justify-between gap-3 border-b px-5 pt-4 pb-3">
            <h2 id="by-field" className="text-lg font-bold tracking-[-0.01em]">
              Enlace por campo
            </h2>
            <RibbonLegend />
          </header>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Campo</TableHead>
                  <TableHead>Ahora</TableHead>
                  <TableHead className="min-w-[16rem]">Continuidad</TableHead>
                  <TableHead className="text-right">Disponibilidad</TableHead>
                  <TableHead className="text-right">Caídas</TableHead>
                  <TableHead className="pr-5 text-right">Caída más larga</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {FIELDS.map((f) => {
                  const s = continuitySummary(f.id, from)
                  const o = outageStats(f.id, from)
                  return (
                    <TableRow key={f.id}>
                      <TableCell className="pl-5">
                        <span className="flex items-center gap-2 font-medium">
                          <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: fieldColor(f.id) }} />
                          {f.name}
                        </span>
                        <span className="text-[12px] text-muted-foreground">{f.coverage}</span>
                      </TableCell>
                      <TableCell>
                        <LinkLabel state={linkState(f.id)} />
                      </TableCell>
                      <TableCell>
                        <ContinuityRibbon field={f.id} from={from} className="h-5" />
                      </TableCell>
                      <TableCell className="text-right tnum">{fmt1((s.live / s.hours) * 100)} %</TableCell>
                      <TableCell className="text-right tnum">{o.count}</TableCell>
                      <TableCell className="pr-5 text-right tnum">{o.longest} h</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </section>

        <section aria-labelledby="log" className="panel">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 pt-4 pb-3">
            <div>
              <h2 id="log" className="text-lg font-bold tracking-[-0.01em]">
                Registro de comunicación
              </h2>
              <p className="text-[13px] text-muted-foreground" aria-live="polite">
                {rows.length} eventos en {range.label}
              </p>
            </div>
            <ToggleGroup
              type="single"
              value={kind}
              onValueChange={(v) => {
                if (!v) return
                setKind(v as typeof kind)
                setLimit(40)
              }}
              aria-label="Tipo de evento"
              className="rounded-full bg-secondary p-1"
            >
              {KINDS.map((k) => (
                <ToggleGroupItem key={k.id} value={k.id} className={pillItem}>
                  {k.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </header>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Fecha</TableHead>
                  <TableHead>Campo</TableHead>
                  <TableHead>Evento</TableHead>
                  <TableHead className="pr-5">Detalle</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.slice(0, limit).map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="pl-5 text-muted-foreground tnum">{fmtDateTime(e.t)}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5">
                        <span aria-hidden="true" className="size-2 rounded-full" style={{ background: fieldColor(e.field) }} />
                        {FIELD_BY_ID[e.field].name}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{e.title}</TableCell>
                    <TableCell className="max-w-[32rem] pr-5 whitespace-normal text-muted-foreground">{e.detail}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {rows.length > limit && (
            <div className="border-t px-5 py-3">
              <Button variant="outline" size="sm" onClick={() => setLimit((l) => l + 40)}>
                Mostrar 40 eventos más
              </Button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

function Figure({ label, value, note, className }: { label: string; value: string; note?: string; className?: string }) {
  return (
    <div className={["border-b px-5 py-4 sm:border-b-0", className].join(" ")}>
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p className="mt-1 text-[30px] leading-none font-semibold">{value}</p>
      {note && <p className="mt-1 text-[13px] text-muted-foreground">{note}</p>}
    </div>
  )
}
