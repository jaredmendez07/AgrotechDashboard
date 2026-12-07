import { Activity, HardDriveDownload } from "lucide-react"
import { Link } from "react-router-dom"

import { PageHeader } from "@/components/app-shell"
import { ChartPanel, FieldLegend, FieldLineChart, FieldTable, WaterBars, WaterTable } from "@/components/charts"
import { CountUp, Gauge, Reveal } from "@/components/motion"
import { RangePicker } from "@/components/range-picker"
import { SeverityLabel, StatusLabel, TxLabel, severityMeta } from "@/components/status"
import { Transect } from "@/components/transect"
import { Button } from "@/components/ui/button"
import {
  ALERTS,
  DEVICES,
  EVENTS,
  FIELDS,
  FIELD_BY_ID,
  HOUR,
  HOURS,
  NOW,
  SERIES,
  START,
  lastReceived,
  pendingCount,
} from "@/data/seed"
import { combined, continuitySummary, dailyWater, fieldColor } from "@/lib/fields"
import { fmt0, fmt1, fmtAgo } from "@/lib/format"
import { useRange } from "@/lib/range"
import { cn } from "@/lib/utils"

export function Overview() {
  const { range, from } = useRange()
  const daily = range.hours > 24 * 7
  const soil = combined(from, (f, s) => Math.min(...f.sectors.map((sec) => s.soil[sec.id])), daily)
  const waterFrom = range.hours <= 24 ? START + (HOURS - 168) * HOUR : from
  const water = dailyWater(waterFrom)

  return (
    <>
      <PageHeader title="Operación de campo" description="Cuatro campos de hortalizas, 250 ha en el sur de Nuevo León.">
        <RangePicker />
      </PageHeader>

      {/* La clave repite la secuencia de entrada al cambiar de periodo. */}
      <div key={range.id} className="grid grid-cols-1 gap-4 px-4 pt-2 pb-10 md:grid-cols-2 md:px-8 xl:grid-cols-12">
        <Reveal i={0} className="md:col-span-2 xl:col-span-4">
          <HeroCard />
        </Reveal>
        <Reveal i={1} className="md:col-span-2 xl:col-span-8">
          <Transect className="h-full" />
        </Reveal>

        <Reveal i={2} className="xl:col-span-3">
          <WaterTile />
        </Reveal>
        <Reveal i={3} className="xl:col-span-3">
          <AlertsTile />
        </Reveal>
        <Reveal i={4} className="xl:col-span-3">
          <SectorsTile />
        </Reveal>
        <Reveal i={5} className="xl:col-span-3">
          <GatewayTile />
        </Reveal>

        <Reveal i={6} className="md:col-span-2 xl:col-span-8">
          <ChartPanel
            className="h-full"
            title="Sector más seco de cada campo"
            description={`Humedad del suelo ${daily ? "promedio por día" : "por hora"}. Un hueco al final de la línea son lecturas que siguen en el gateway.`}
            table={<FieldTable data={soil} unit=" %" hours={daily ? 48 : range.hours} />}
          >
            <FieldLegend />
            <FieldLineChart
              data={soil}
              hours={range.hours}
              unit=" %"
              domain={[10, 42]}
              band={{ from: 25, to: 40, label: "Rango de trabajo 25–40 %" }}
              threshold={{ value: 20, label: "Crítico, 20 %" }}
              height={300}
            />
          </ChartPanel>
        </Reveal>
        <Reveal i={7} className="md:col-span-2 xl:col-span-4">
          <AlertsPanel />
        </Reveal>

        <Reveal i={8} className="md:col-span-2 xl:col-span-8">
          <ChartPanel
            className="h-full"
            title="Agua usada por día"
            description={`Metros cúbicos registrados por los medidores de caudal${range.hours <= 24 ? ", últimos 7 días" : ""}.`}
            table={<WaterTable data={water} />}
          >
            <FieldLegend />
            <WaterBars data={water} height={260} />
          </ChartPanel>
        </Reveal>
        <Reveal i={9} className="md:col-span-2 xl:col-span-4">
          <EventsPanel />
        </Reveal>
      </div>
    </>
  )
}

/* -------------------------------------------------------------- tarjeta héroe */

function HeroCard() {
  const { from, range } = useRange()
  let expected = 0
  let received = 0
  for (const f of FIELDS) {
    const s = continuitySummary(f.id, from)
    expected += s.hours
    received += s.live + s.late
  }
  const pct = (received / expected) * 100

  return (
    <section aria-labelledby="hero-title" className="panel-hero relative flex h-full min-h-[22rem] flex-col overflow-hidden p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1.5 pr-4 pl-1.5 text-[14px] font-semibold backdrop-blur-sm">
          <span className="grid size-7 place-items-center rounded-full bg-white text-[var(--hero-via)]">
            <Activity aria-hidden="true" className="size-4" strokeWidth={2.5} />
          </span>
          Continuidad de datos
        </p>
        <p className="pt-1.5 text-right text-[13px] text-white/75">Últimas {range.label}</p>
      </div>

      <div className="mt-3 flex flex-1 flex-col items-center justify-center gap-5 sm:flex-row xl:flex-col">
        <Gauge value={pct} size={210} stroke={14} className="shrink-0">
          <p id="hero-title" className="text-[13px] font-medium text-white/80">
            Lecturas recibidas
          </p>
          <p className="num-bold text-[48px]">
            <CountUp value={pct} duration={1400} delay={250} format={(n) => `${fmt1(n)}%`} />
          </p>
          <p className="text-[13px] text-white/80">de {fmt0(expected)} h medidas</p>
        </Gauge>

        <ul className="grid w-full grid-cols-1 gap-2 xl:grid-cols-2">
          {FIELDS.map((f) => {
            const s = continuitySummary(f.id, from)
            const p = ((s.live + s.late) / s.hours) * 100
            return (
              <li key={f.id} className="rounded-2xl bg-white/10 px-3.5 py-2.5 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="flex items-center gap-2 font-semibold">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full ring-2 ring-white/60"
                      style={{ background: fieldColor(f.id) }}
                    />
                    {f.name}
                  </span>
                  <span className="font-semibold tnum">{fmt1(p)} %</span>
                </div>
                <Bar value={p} />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** Barra que se llena al montar. */
function Bar({ value }: { value: number }) {
  return (
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
      <div
        className="reveal-bar h-full origin-left rounded-full bg-white"
        style={{ transform: `scaleX(${value / 100})` }}
      />
    </div>
  )
}

/* -------------------------------------------------------------- mosaicos */

function Tile({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("panel flex h-full min-h-[11.5rem] flex-col p-5", className)}>
      <h2 className="text-[14px] font-semibold text-muted-foreground">{title}</h2>
      {children}
    </section>
  )
}

function WaterTile() {
  const water24 = FIELDS.reduce(
    (a, f) =>
      a + SERIES[f.id].samples.slice(-24).filter((s) => s.receivedAt !== null).reduce((b, s) => b + s.waterM3, 0),
    0
  )
  const week = dailyWater(START + (HOURS - 192) * HOUR).slice(0, 7)
  const weekAvg = week.reduce((a, d) => a + FIELDS.reduce((b, f) => b + d[f.id], 0), 0) / week.length
  const delta = ((water24 - weekAvg) / weekAvg) * 100
  return (
    <section className="flex h-full min-h-[11.5rem] flex-col rounded-[1.75rem] bg-[linear-gradient(160deg,var(--sprout-soft),var(--card)_75%)] p-5 shadow-[var(--panel-shadow)] dark:border dark:border-[var(--panel-border)]">
      <h2 className="text-[14px] font-semibold text-muted-foreground">Agua usada en 24 h</h2>
      <p className="mt-auto flex items-baseline gap-1.5 text-[var(--leaf)]">
        <span className="num-light text-[56px]">
          <CountUp value={water24} format={(n) => fmt0(n)} />
        </span>
        <span className="text-xl font-medium">m³</span>
      </p>
      <p className="mt-1 text-[13px] text-muted-foreground">
        {delta >= 0 ? "+" : "−"}
        {fmt0(Math.abs(delta))} % frente al promedio de 7 días
      </p>
    </section>
  )
}

function AlertsTile() {
  const active = ALERTS.filter((a) => a.state === "activa")
  const bySeverity = (["critica", "seria", "advertencia"] as const)
    .map((s) => ({ s, n: active.filter((a) => a.severity === s).length }))
    .filter((x) => x.n > 0)
  return (
    <Tile title="Alertas activas">
      <p className="num-bold mt-auto text-[56px]">
        <CountUp value={active.length} format={(n) => fmt0(n)} />
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {bySeverity.map(({ s, n }) => (
          <StatusLabel key={s} tone={severityMeta[s].tone} icon={severityMeta[s].icon}>
            {n} {n === 1 ? severityMeta[s].label.toLowerCase() : `${severityMeta[s].label.toLowerCase()}s`}
          </StatusLabel>
        ))}
      </div>
    </Tile>
  )
}

function SectorsTile() {
  const low = FIELDS.flatMap((f) =>
    f.sectors.map((s) => ({ id: s.id, v: lastReceived(f.id).soil[s.id] })).filter((s) => s.v < 25)
  )
  return (
    <Tile title="Sectores bajo el rango de humedad">
      <p className="mt-auto flex items-baseline gap-2">
        <span className="num-bold text-[56px]">
          <CountUp value={low.length} format={(n) => fmt0(n)} />
        </span>
        <span className="text-lg font-medium text-muted-foreground">de 14</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {low.map((s) => (
          <StatusLabel
            key={s.id}
            tone={s.v < 20 ? "critical" : "warning"}
            icon={s.v < 20 ? severityMeta.critica.icon : severityMeta.advertencia.icon}
          >
            {s.id}, {fmt1(s.v)} %
          </StatusLabel>
        ))}
      </div>
    </Tile>
  )
}

function GatewayTile() {
  const f = FIELDS.find((x) => pendingCount(x.id) > 0)
  if (!f) {
    return (
      <Tile title="Gateways">
        <p className="mt-auto text-lg font-semibold">Todos los gateways están en línea.</p>
      </Tile>
    )
  }
  const hours = pendingCount(f.id)
  const readings = DEVICES.find((d) => d.kind === "gateway" && d.field === f.id)?.bufferedReadings ?? 0
  return (
    <section className="panel flex h-full min-h-[11.5rem] flex-col p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[14px] font-semibold text-muted-foreground">Gateway {f.name} sin enlace</h2>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[color-mix(in_oklab,var(--status-warning)_18%,transparent)] px-2.5 py-1 text-[12px] font-semibold text-[var(--status-warning-ink)]">
          <span aria-hidden="true" className="pulse-dot size-2 rounded-full bg-[var(--status-warning)]" />
          Guardando
        </span>
      </div>
      <p className="mt-auto flex items-baseline gap-1.5">
        <span className="num-light text-[56px]">
          <CountUp value={hours} format={(n) => fmt0(n)} />
        </span>
        <span className="text-xl font-medium">h de lecturas</span>
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <HardDriveDownload aria-hidden="true" className="size-3.5 shrink-0" />
        {fmt0(readings)} lecturas se enviarán al reconectar
      </p>
    </section>
  )
}

/* ----------------------------------------------------------------- alertas */

function AlertsPanel() {
  const open = ALERTS.filter((a) => a.state !== "resuelta").slice(0, 5)
  return (
    <section aria-labelledby="alerts-title" className="panel flex h-full min-w-0 flex-col">
      <header className="flex items-center justify-between gap-3 px-6 pt-6 pb-3">
        <h2 id="alerts-title" className="text-lg font-bold tracking-[-0.01em]">
          Alertas que requieren atención
        </h2>
        <Button asChild size="sm" className="pill-ink h-8 shrink-0 px-3.5 hover:opacity-90">
          <Link to="/alertas">Ver todas</Link>
        </Button>
      </header>
      <ul className="flex flex-1 flex-col gap-2 px-3 pb-3">
        {open.map((a) => (
          <li key={a.id} className="rounded-[1.25rem] bg-secondary/80 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <SeverityLabel severity={a.severity} />
              <span className="text-[12px] text-muted-foreground">{fmtAgo(a.generatedAt)}</span>
            </div>
            <p className="mt-1.5 text-[15px] leading-snug font-semibold">
              {a.title}
              <span className="font-normal text-muted-foreground">
                {" "}
                en {FIELD_BY_ID[a.field].name}
                {a.sector ? `, ${a.sector}` : ""}
              </span>
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-[14px] font-bold tnum">{a.value}</span>
              {a.tx !== "transmitida" && <TxLabel tx={a.tx} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ eventos */

function EventsPanel() {
  const recent = EVENTS.filter((e) => e.t <= NOW).slice(0, 6)
  return (
    <section aria-labelledby="events-title" className="panel flex h-full min-w-0 flex-col">
      <header className="flex items-center justify-between gap-3 px-6 pt-6 pb-2">
        <h2 id="events-title" className="text-lg font-bold tracking-[-0.01em]">
          Comunicación reciente
        </h2>
        <Button asChild size="sm" variant="secondary" className="h-8 shrink-0 rounded-full px-3.5">
          <Link to="/sincronizacion">Ver registro</Link>
        </Button>
      </header>
      <ol className="relative flex-1 px-6 pb-5">
        <span aria-hidden="true" className="absolute top-4 bottom-8 left-[1.78rem] w-px bg-border" />
        {recent.map((e) => (
          <li key={e.id} className="relative flex gap-3 py-2 pl-6">
            <span
              aria-hidden="true"
              className="absolute top-3.5 left-0 size-[9px] rounded-full ring-4 ring-card"
              style={{ background: fieldColor(e.field) }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] leading-snug">
                <span className="font-semibold">{e.title}</span>
                <span className="text-muted-foreground"> en {FIELD_BY_ID[e.field].name}</span>
              </p>
              <p className="text-[13px] text-muted-foreground">{e.detail}</p>
            </div>
            <span className="shrink-0 text-[12px] text-muted-foreground">{fmtAgo(e.t)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
