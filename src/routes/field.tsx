import { Navigate, useParams } from "react-router-dom"
import { Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, XAxis, YAxis } from "recharts"

import { PageHeader } from "@/components/app-shell"
import { ContinuityRibbon, RibbonLegend } from "@/components/continuity-ribbon"
import { RangePicker } from "@/components/range-picker"
import { DeviceStatusLabel, LinkLabel, StatusLabel } from "@/components/status"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DEVICES,
  FIELD_BY_ID,
  lastReceived,
  linkState,
  pendingCount,
  type FieldId,
  type HourSample,
} from "@/data/seed"
import { continuitySummary, fieldColor, receivedSamples, samplesInRange } from "@/lib/fields"
import { fmt0, fmt1, fmtAgo, fmtDateTime, fmtDay, fmtTime } from "@/lib/format"
import { useRange } from "@/lib/range"
import { CircleCheck, CircleAlert, OctagonAlert } from "lucide-react"

const axis = {
  tickLine: false,
  axisLine: false,
  tick: { fontSize: 11 },
  className: "tnum",
} as const

export function FieldPage() {
  const { id } = useParams()
  const field = FIELD_BY_ID[id as FieldId]
  const { from, range } = useRange()
  if (!field) return <Navigate to="/" replace />

  const last = lastReceived(field.id)
  const pending = pendingCount(field.id)
  const sum = continuitySummary(field.id, from)
  const all = samplesInRange(field.id, from)
  const data = all.map((s) => (s.receivedAt === null ? { t: s.t } : s)) as Partial<HourSample>[]
  const tick = (t: number) => (range.hours <= 24 ? fmtTime(t) : fmtDay(t))
  const color = fieldColor(field.id)
  const devices = DEVICES.filter((d) => d.field === field.id)

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="h-8 w-1.5 rounded-full" style={{ background: color }} />
            Campo {field.name}
          </span>
        }
        description={`${field.municipio}, ${field.ha} ha. ${field.coverage}.`}
      >
        <RangePicker />
      </PageHeader>

      <div className="flex flex-col gap-5 px-4 pt-3 pb-10 md:px-8">
        {/* Continuidad */}
        <section aria-labelledby="cont-title" className="panel px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div>
              <h2 id="cont-title" className="text-lg font-bold tracking-[-0.01em]">
                Continuidad de los datos
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                <LinkLabel state={linkState(field.id)} />
                <span className="text-[13px] text-muted-foreground">
                  Última lectura recibida {fmtAgo(last.receivedAt ?? last.t)}
                </span>
              </div>
            </div>
            <RibbonLegend />
          </div>
          <ContinuityRibbon field={field.id} from={from} className="mt-4 h-9" />
          <dl className="mt-3 grid grid-cols-3 gap-4 text-[13px] sm:max-w-xl">
            <div>
              <dt className="text-muted-foreground">En vivo</dt>
              <dd className="text-lg font-semibold">{sum.live} h</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Recibidas al reconectar</dt>
              <dd className="text-lg font-semibold">{sum.late} h</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">En el gateway</dt>
              <dd className="text-lg font-semibold">{pending} h</dd>
            </div>
          </dl>
        </section>

        {/* Sectores */}
        <section aria-labelledby="sec-title" className="panel">
          <header className="border-b px-5 pt-4 pb-3">
            <h2 id="sec-title" className="text-lg font-bold tracking-[-0.01em]">
              Humedad del suelo por sector
            </h2>
            <p className="text-[13px] text-muted-foreground">
              Banda gris: rango de trabajo de 25–40 %. Línea roja: crítico, 20 %.
            </p>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {field.sectors.map((sec) => {
              const v = last.soil[sec.id]
              const state =
                v < 20
                  ? { tone: "critical" as const, icon: OctagonAlert, label: "Crítico" }
                  : v < 25
                    ? { tone: "warning" as const, icon: CircleAlert, label: "Bajo el rango" }
                    : { tone: "good" as const, icon: CircleCheck, label: "En rango" }
              const series = data.map((s) => ({ t: s.t, v: s.soil?.[sec.id] ?? null }))
              return (
                <article key={sec.id} className="border-b px-5 py-4 sm:[&:nth-child(odd)]:border-r xl:border-r xl:[&:nth-child(3n)]:border-r-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{sec.name}</h3>
                      <p className="truncate text-[13px] text-muted-foreground">
                        {sec.crop}, {sec.ha} ha
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl leading-none font-semibold">{fmt1(v)} %</p>
                      <StatusLabel tone={state.tone} icon={state.icon} className="mt-1">
                        {state.label}
                      </StatusLabel>
                    </div>
                  </div>
                  <ChartContainer config={{ v: { label: "Humedad", color } }} className="mt-2 aspect-auto h-[110px] w-full">
                    <LineChart data={series} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
                      <ReferenceArea y1={25} y2={40} fill="var(--muted)" stroke="none" />
                      <ReferenceLine y={20} stroke="var(--status-critical)" strokeDasharray="3 3" />
                      <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} hide />
                      <YAxis domain={[10, 42]} ticks={[20, 30, 40]} {...axis} />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            hideIndicator
                            labelFormatter={(_, p) => fmtDateTime(p?.[0]?.payload?.t as number)}
                            formatter={(value) => <span className="font-semibold tnum">{fmt1(value as number)} %</span>}
                          />
                        }
                      />
                      <Line dataKey="v" stroke="var(--color-v)" strokeWidth={2} dot={false} isAnimationActive={false} connectNulls={false} />
                    </LineChart>
                  </ChartContainer>
                </article>
              )
            })}
          </div>
        </section>

        {/* Clima y agua: tres gráficas separadas, una escala cada una */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <MiniPanel title="Temperatura del aire" value={`${fmt1(last.temp)} °C`}>
            <ChartContainer config={{ temp: { label: "Temperatura", color } }} className="aspect-auto h-[180px] w-full">
              <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--grid)" />
                <ReferenceLine y={3} stroke="var(--status-critical)" strokeDasharray="3 3" label={{ value: "Helada, 3 °C", position: "insideBottomLeft", fontSize: 11, fill: "var(--status-critical-ink)" }} />
                <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={tick} minTickGap={30} {...axis} />
                <YAxis domain={[-2, 28]} {...axis} />
                <ChartTooltip content={<ChartTooltipContent hideIndicator labelFormatter={(_, p) => fmtDateTime(p?.[0]?.payload?.t as number)} formatter={(v) => <span className="font-semibold tnum">{fmt1(v as number)} °C</span>} />} />
                <Line dataKey="temp" stroke="var(--color-temp)" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ChartContainer>
          </MiniPanel>

          <MiniPanel title="Humedad del aire" value={`${fmt0(last.rh)} %`}>
            <ChartContainer config={{ rh: { label: "Humedad relativa", color } }} className="aspect-auto h-[180px] w-full">
              <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--grid)" />
                <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={tick} minTickGap={30} {...axis} />
                <YAxis domain={[20, 100]} {...axis} />
                <ChartTooltip content={<ChartTooltipContent hideIndicator labelFormatter={(_, p) => fmtDateTime(p?.[0]?.payload?.t as number)} formatter={(v) => <span className="font-semibold tnum">{fmt0(v as number)} %</span>} />} />
                <Line dataKey="rh" stroke="var(--color-rh)" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ChartContainer>
          </MiniPanel>

          <MiniPanel title="Nivel del tanque" value={`${fmt0(last.tankPct)} %`} note={`Capacidad ${fmt0(field.tankCapacityM3)} m³`}>
            <ChartContainer config={{ tankPct: { label: "Nivel", color } }} className="aspect-auto h-[180px] w-full">
              <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--grid)" />
                <ReferenceLine y={35} stroke="var(--status-warning)" strokeDasharray="3 3" />
                <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={tick} minTickGap={30} {...axis} />
                <YAxis domain={[0, 100]} {...axis} />
                <ChartTooltip content={<ChartTooltipContent hideIndicator labelFormatter={(_, p) => fmtDateTime(p?.[0]?.payload?.t as number)} formatter={(v) => <span className="font-semibold tnum">{fmt1(v as number)} %</span>} />} />
                <Area dataKey="tankPct" stroke="var(--color-tankPct)" strokeWidth={2} fill="var(--color-tankPct)" fillOpacity={0.12} isAnimationActive={false} />
              </AreaChart>
            </ChartContainer>
          </MiniPanel>
        </div>

        {/* Dispositivos */}
        <section aria-labelledby="dev-title" className="panel">
          <header className="border-b px-5 pt-4 pb-3">
            <h2 id="dev-title" className="text-lg font-bold tracking-[-0.01em]">
              Dispositivos del campo
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {devices.length} equipos. {receivedSamples(field.id, from).length} h de lecturas recibidas en el periodo.
            </p>
          </header>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Equipo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Batería</TableHead>
                  <TableHead className="text-right">Señal</TableHead>
                  <TableHead className="pr-5 text-right">Último reporte</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {devices.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="pl-5 font-medium">{d.name}</TableCell>
                    <TableCell>
                      <DeviceStatusLabel status={d.status} />
                    </TableCell>
                    <TableCell className="text-right tnum">{d.battery === null ? "Red eléctrica" : `${d.battery} %`}</TableCell>
                    <TableCell className="text-right tnum">{d.signal} %</TableCell>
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

function MiniPanel({
  title,
  value,
  note,
  children,
}: {
  title: string
  value: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <section className="min-w-0 panel px-5 pt-4 pb-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold tracking-[-0.01em]">{title}</h2>
        <p className="text-xl font-semibold">{value}</p>
      </div>
      {note && <p className="text-[13px] text-muted-foreground">{note}</p>}
      <div className="mt-2">{children}</div>
    </section>
  )
}
