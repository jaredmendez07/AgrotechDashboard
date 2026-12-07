import { useSearchParams } from "react-router-dom"

import { PageHeader } from "@/components/app-shell"
import { pillItem } from "@/components/charts"
import { DeviceStatusLabel, deviceMeta } from "@/components/status"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DEVICES, FIELDS, FIELD_BY_ID, type Device } from "@/data/seed"
import { fieldColor } from "@/lib/fields"
import { fmtAgo } from "@/lib/format"

const KIND: Record<Device["kind"], string> = {
  gateway: "Gateway",
  suelo: "Humedad del suelo",
  clima: "Clima",
  nivel: "Nivel de tanque",
  caudal: "Caudal",
}

export function DevicesPage() {
  const [params, setParams] = useSearchParams()
  const field = params.get("campo") ?? "todos"
  const rows = DEVICES.filter((d) => field === "todos" || d.field === field)

  const counts = (Object.keys(deviceMeta) as Device["status"][]).map((s) => ({
    status: s,
    n: DEVICES.filter((d) => d.status === s).length,
  }))

  return (
    <>
      <PageHeader
        title="Dispositivos"
        description="Gateways y sensores de los cuatro campos, con su último reporte, batería y calidad de señal."
      />
      <div className="flex flex-col gap-5 px-4 pt-3 pb-10 md:px-8">
        <section aria-label="Resumen por estado" className="grid grid-cols-2 overflow-hidden panel md:grid-cols-4">
          {counts.map((c, k) => (
            <div
              key={c.status}
              className={["px-5 py-4", k % 2 ? "border-l" : "", k >= 2 ? "border-t md:border-t-0" : "", k === 2 ? "md:border-l" : ""].join(" ")}
            >
              <DeviceStatusLabel status={c.status} />
              <p className="mt-1 text-[30px] leading-none font-semibold">{c.n}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <ToggleGroup
            type="single"
            value={field}
            onValueChange={(v) => {
              if (!v) return
              const next = new URLSearchParams(params)
              if (v === "todos") next.delete("campo")
              else next.set("campo", v)
              setParams(next, { replace: true })
            }}
            aria-label="Campo"
            className="rounded-full bg-card p-1 shadow-[var(--panel-shadow)]"
          >
            <ToggleGroupItem value="todos" className={pillItem}>
              Todos
            </ToggleGroupItem>
            {FIELDS.map((f) => (
              <ToggleGroupItem key={f.id} value={f.id} className={pillItem}>
                {f.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="ml-auto text-[13px] text-muted-foreground" aria-live="polite">
            {rows.length} equipos
          </p>
        </div>

        <section className="overflow-hidden panel">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Equipo</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Campo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Batería</TableHead>
                  <TableHead className="text-right">Señal</TableHead>
                  <TableHead className="pr-5 text-right">Último reporte</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium">{d.name}</p>
                      {d.bufferedReadings ? (
                        <p className="text-[12px] text-[var(--status-warning-ink)]">
                          {d.bufferedReadings} lecturas guardadas, se enviarán al reconectar
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{KIND[d.kind]}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5">
                        <span aria-hidden="true" className="size-2 rounded-full" style={{ background: fieldColor(d.field) }} />
                        {FIELD_BY_ID[d.field].name}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DeviceStatusLabel status={d.status} />
                    </TableCell>
                    <TableCell className="text-right tnum">{d.battery === null ? "Red eléctrica" : `${d.battery} %`}</TableCell>
                    <TableCell className="text-right tnum">
                      <SignalBars value={d.signal} />
                    </TableCell>
                    <TableCell className="pr-5 text-right text-muted-foreground tnum">{fmtAgo(d.lastSeen)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </>
  )
}

function SignalBars({ value }: { value: number }) {
  const bars = value >= 75 ? 4 : value >= 50 ? 3 : value >= 25 ? 2 : 1
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-[2px]">
        {[1, 2, 3, 4].map((b) => (
          <span
            key={b}
            className={b <= bars ? "w-[3px] rounded-[1px] bg-foreground" : "w-[3px] rounded-[1px] bg-border"}
            style={{ height: `${b * 25}%` }}
          />
        ))}
      </span>
      {value} %
    </span>
  )
}
