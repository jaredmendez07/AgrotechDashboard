import { useSearchParams } from "react-router-dom"

import { PageHeader } from "@/components/app-shell"
import { pillItem } from "@/components/charts"
import { AlertStateText, SeverityLabel, TxLabel } from "@/components/status"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { ALERTS, FIELDS, FIELD_BY_ID, type AlertState } from "@/data/seed"
import { fieldColor } from "@/lib/fields"
import { fmtDateTime, fmtDuration } from "@/lib/format"

const STATES: { id: AlertState | "todas"; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "activa", label: "Activas" },
  { id: "reconocida", label: "Reconocidas" },
  { id: "resuelta", label: "Resueltas" },
]

export function AlertsPage() {
  const [params, setParams] = useSearchParams()
  const state = (params.get("estado") ?? "todas") as AlertState | "todas"
  const field = params.get("campo") ?? "todos"

  const set = (key: string, value: string, empty: string) => {
    const next = new URLSearchParams(params)
    if (value === empty) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const rows = ALERTS.filter(
    (a) => (state === "todas" || a.state === state) && (field === "todos" || a.field === field)
  )
  const late = ALERTS.filter((a) => a.tx !== "transmitida")
  const pending = ALERTS.filter((a) => a.tx === "pendiente")

  return (
    <>
      <PageHeader
        title="Alertas"
        description="Condiciones fuera de los umbrales definidos para cada campo, con el registro de cuándo llegaron a la plataforma."
      />
      <div className="flex flex-col gap-5 px-4 pt-3 pb-10 md:px-8">
        <section
          aria-label="Alertas generadas sin enlace"
          className="grid grid-cols-1 gap-x-8 gap-y-3 panel px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div className="max-w-2xl">
            <h2 className="text-lg font-bold tracking-[-0.01em]">Alertas generadas sin enlace</h2>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Cuando un campo pierde la conexión, el gateway detecta la condición y guarda la alerta. Se envía en cuanto vuelve el
              enlace y la plataforma registra el retraso, para que nadie la confunda con un evento nuevo.
            </p>
          </div>
          <dl className="flex gap-8 self-center">
            <div>
              <dt className="text-[13px] text-muted-foreground">Pendientes ahora</dt>
              <dd className="text-[28px] leading-tight font-semibold">{pending.length}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-muted-foreground">Llegaron con retraso</dt>
              <dd className="text-[28px] leading-tight font-semibold">{late.length - pending.length}</dd>
            </div>
          </dl>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <ToggleGroup
            type="single"
            value={state}
            onValueChange={(v) => v && set("estado", v, "todas")}
            aria-label="Estado de la alerta"
            className="rounded-full bg-card p-1 shadow-[var(--panel-shadow)]"
          >
            {STATES.map((s) => (
              <ToggleGroupItem key={s.id} value={s.id} className={pillItem}>
                {s.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Select value={field} onValueChange={(v) => set("campo", v, "todos")}>
            <SelectTrigger className="h-10 w-48 rounded-full border-0 bg-card px-4 shadow-[var(--panel-shadow)]" aria-label="Campo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="todos">Todos los campos</SelectItem>
                {FIELDS.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    Campo {f.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <p className="ml-auto text-[13px] text-muted-foreground" aria-live="polite">
            {rows.length} {rows.length === 1 ? "alerta" : "alertas"}
          </p>
        </div>

        <section className="overflow-hidden panel">
          {rows.length === 0 ? (
            <Empty className="py-14">
              <EmptyHeader>
                <EmptyTitle>Sin alertas con estos filtros</EmptyTitle>
                <EmptyDescription>Elige otro estado o todos los campos para ver el historial completo.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-5">Severidad</TableHead>
                    <TableHead>Alerta</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead>Generada</TableHead>
                    <TableHead>Transmisión</TableHead>
                    <TableHead className="pr-5">Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((a) => (
                    <TableRow key={a.id} className="align-top">
                      <TableCell className="pl-5">
                        <SeverityLabel severity={a.severity} />
                      </TableCell>
                      <TableCell className="max-w-[26rem] whitespace-normal">
                        <p className="font-medium">{a.title}</p>
                        <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                          <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: fieldColor(a.field) }} />
                          Campo {FIELD_BY_ID[a.field].name}
                          {a.sector ? `, ${a.sector}` : ""}
                        </p>
                        <p className="mt-0.5 text-[13px] text-muted-foreground">{a.detail}</p>
                      </TableCell>
                      <TableCell className="text-right font-semibold tnum">{a.value}</TableCell>
                      <TableCell className="text-muted-foreground tnum">{fmtDateTime(a.generatedAt)}</TableCell>
                      <TableCell>
                        <TxLabel tx={a.tx} />
                        {a.tx === "con-retraso" && a.transmittedAt && (
                          <p className="text-[12px] text-muted-foreground">
                            {fmtDuration(a.transmittedAt - a.generatedAt)} después
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="pr-5">
                        <AlertStateText state={a.state} />
                        {a.resolvedAt && (
                          <p className="text-[12px] text-muted-foreground tnum">{fmtDateTime(a.resolvedAt)}</p>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
