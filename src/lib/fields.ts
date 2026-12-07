import {
  FIELDS,
  HOUR,
  SERIES,
  type Field,
  type FieldId,
  type HourSample,
  weightedSoil,
} from "@/data/seed"

export const fieldColor = (id: FieldId) => `var(--field-${id})`

/** Muestras de un campo dentro del rango, solo las que la plataforma ya recibió. */
export function receivedSamples(id: FieldId, from: number) {
  return SERIES[id].samples.filter((s) => s.t >= from && s.receivedAt !== null)
}

export function samplesInRange(id: FieldId, from: number) {
  return SERIES[id].samples.filter((s) => s.t >= from)
}

export interface Bucket {
  t: number
  hours: number
  live: number
  late: number
  pending: number
}

/** Agrupa horas en tramos para la cinta de continuidad (máximo ~84 tramos). */
export function continuity(id: FieldId, from: number): Bucket[] {
  const samples = samplesInRange(id, from)
  const size = samples.length <= 24 ? 1 : samples.length <= 168 ? 2 : 8
  const out: Bucket[] = []
  for (let i = 0; i < samples.length; i += size) {
    const chunk = samples.slice(i, i + size)
    out.push({
      t: chunk[0].t,
      hours: chunk.length,
      live: chunk.filter((s) => s.state === "vivo").length,
      late: chunk.filter((s) => s.state === "tarde").length,
      pending: chunk.filter((s) => s.state === "pendiente").length,
    })
  }
  return out
}

export function continuitySummary(id: FieldId, from: number) {
  const s = samplesInRange(id, from)
  return {
    hours: s.length,
    live: s.filter((x) => x.state === "vivo").length,
    late: s.filter((x) => x.state === "tarde").length,
    pending: s.filter((x) => x.state === "pendiente").length,
  }
}

/** Serie combinada para gráficas por campo: una fila por hora, una columna por campo. */
export function combined(
  from: number,
  pick: (f: Field, s: HourSample) => number,
  daily = false
) {
  const rows: Record<string, number | null>[] = []
  const perField = Object.fromEntries(
    FIELDS.map((f) => [f.id, SERIES[f.id].samples.filter((x) => x.t >= from)])
  ) as Record<FieldId, HourSample[]>
  perField.norte.forEach((b, i) => {
    const row: Record<string, number | null> = { t: b.t }
    for (const f of FIELDS) {
      const s = perField[f.id][i]
      row[f.id] = s && s.receivedAt !== null ? pick(f, s) : null
    }
    rows.push(row)
  })
  if (!daily) return rows
  // Agregado diario (promedio de lo recibido).
  const days: Record<string, number | null>[] = []
  for (let i = 0; i < rows.length; i += 24) {
    const chunk = rows.slice(i, i + 24)
    const row: Record<string, number | null> = { t: chunk[0].t as number }
    for (const f of FIELDS) {
      const vals = chunk.map((r) => r[f.id]).filter((v): v is number => v !== null)
      row[f.id] = vals.length ? Math.round((vals.reduce((a, v) => a + v, 0) / vals.length) * 10) / 10 : null
    }
    days.push(row)
  }
  return days
}

/** Consumo de agua por día y campo (m³). */
export function dailyWater(from: number) {
  const days: Record<string, number>[] = []
  const n = SERIES.norte.samples.filter((s) => s.t >= from).length
  const dayCount = Math.max(1, Math.round(n / 24))
  for (let d = 0; d < dayCount; d++) {
    const start = from + d * 24 * HOUR
    const row: Record<string, number> = { t: start }
    for (const f of FIELDS) {
      row[f.id] = Math.round(
        SERIES[f.id].samples
          .filter((s) => s.t >= start && s.t < start + 24 * HOUR && s.receivedAt !== null)
          .reduce((a, s) => a + s.waterM3, 0)
      )
    }
    days.push(row)
  }
  return days
}

export { weightedSoil }
