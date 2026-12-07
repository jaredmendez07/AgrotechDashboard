import { Link } from "react-router-dom"

import { ContinuityRibbon, RibbonLegend } from "@/components/continuity-ribbon"
import { LinkLabel } from "@/components/status"
import {
  FIELDS,
  NOW,
  lastReceived,
  linkState,
  pendingCount,
  weightedSoil,
} from "@/data/seed"
import { fieldColor } from "@/lib/fields"
import { fmt0, fmt1, fmtAgo, fmtDay, fmtTime } from "@/lib/format"
import { useRange } from "@/lib/range"
import { cn } from "@/lib/utils"

/**
 * Transecto norte → sur: los cuatro campos en el orden en que se recorren
 * por carretera, con la continuidad de sus datos en el rango elegido.
 */
export function Transect({ className }: { className?: string }) {
  const { from, range } = useRange()

  return (
    <section aria-labelledby="transect-title" className={cn("panel overflow-hidden", className)}>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-6 pt-6 pb-2">
        <div className="min-w-0">
          <h2 id="transect-title" className="text-lg font-bold tracking-[-0.01em]">
            Campos de norte a sur
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Cada franja es una hora de lecturas en las últimas {range.label}.
          </p>
        </div>
        <RibbonLegend />
      </header>

      <ol className="flex flex-col gap-1 px-3 pb-3">
        {FIELDS.map((f) => {
          const last = lastReceived(f.id)
          const pending = pendingCount(f.id)
          const state = linkState(f.id)
          const stale = NOW - last.t > 90 * 60_000
          const query = range.id === "24h" ? "" : `?rango=${range.id}`
          return (
            <li key={f.id}>
              <Link
                to={`/campos/${f.id}${query}`}
                className="group block rounded-[1.25rem] px-3 pt-2.5 pb-3 transition-colors hover:bg-accent/70 focus-visible:bg-accent/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
                  {/* Identidad y enlace */}
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1 h-10 w-1 shrink-0 rounded-full"
                      style={{ background: fieldColor(f.id) }}
                    />
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-lg leading-tight font-semibold group-hover:underline group-hover:underline-offset-4">
                          {f.name}
                        </span>
                        <span className="text-[13px] text-muted-foreground">
                          {f.municipio}, {f.ha} ha
                        </span>
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <LinkLabel state={state} />
                        <span className="text-[13px] text-muted-foreground">
                          Última lectura recibida {fmtAgo(last.receivedAt ?? last.t)}
                        </span>
                        {pending > 0 && (
                          <span className="text-[13px] font-medium text-[var(--status-warning-ink)]">
                            {pending} h guardadas en el gateway, se enviarán al reconectar
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Lecturas recibidas más recientes */}
                  <div className="ml-4 sm:ml-0">
                    <dl className="grid grid-cols-3 gap-x-7">
                      <Reading label="Suelo" value={`${fmt1(weightedSoil(f, last))} %`} />
                      <Reading label="Aire" value={`${fmt1(last.temp)} °C`} />
                      <Reading label="Tanque" value={`${fmt0(last.tankPct)} %`} />
                    </dl>
                    {stale && (
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        Medido el {fmtDay(last.t)} a las {fmtTime(last.t)}
                      </p>
                    )}
                  </div>
                </div>

                <ContinuityRibbon field={f.id} from={from} className="mt-2.5 ml-4 h-7" />
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Reading({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-[12px] text-muted-foreground">{label}</dt>
      <dd className="text-xl font-bold tracking-[-0.02em] whitespace-nowrap">{value}</dd>
    </div>
  )
}
