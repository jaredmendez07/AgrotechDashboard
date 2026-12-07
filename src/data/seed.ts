/**
 * Datos semilla de demostración para AgroTech IoT.
 *
 * Todo se genera de forma determinista (misma semilla → mismos datos) a partir
 * de perfiles de conectividad de referencia de cada campo. Ningún valor
 * proviene de sensores reales: es material para mostrar la interfaz.
 */

export type FieldId = "norte" | "centro" | "sur" | "sierra"

export type Severity = "critica" | "seria" | "advertencia"
export type AlertState = "activa" | "reconocida" | "resuelta"
export type TxState = "transmitida" | "con-retraso" | "pendiente"
export type LinkState = "en-linea" | "intermitente" | "sin-enlace"
export type SampleState = "vivo" | "tarde" | "pendiente"

export interface Sector {
  id: string
  name: string
  crop: string
  ha: number
}

export interface Field {
  id: FieldId
  name: string
  municipio: string
  ha: number
  coverage: string
  sectors: Sector[]
  tankCapacityM3: number
}

export interface HourSample {
  /** Hora de la medición (epoch ms). */
  t: number
  /** Hora en que la plataforma la recibió; null si sigue en el gateway. */
  receivedAt: number | null
  state: SampleState
  /** Humedad del suelo por sector (% volumétrico). */
  soil: Record<string, number>
  temp: number
  rh: number
  tankPct: number
  /** Consumo de agua en la hora (m³). */
  waterM3: number
}

export interface AlertItem {
  id: string
  field: FieldId
  sector?: string
  metric: "suelo" | "temperatura" | "tanque" | "consumo" | "dispositivo"
  severity: Severity
  title: string
  detail: string
  value: string
  generatedAt: number
  transmittedAt: number | null
  tx: TxState
  state: AlertState
  resolvedAt?: number
}

export type EventKind =
  | "enlace-perdido"
  | "enlace-restablecido"
  | "sincronizacion"
  | "bateria"
  | "sin-reporte"

export interface EventItem {
  id: string
  field: FieldId
  t: number
  kind: EventKind
  title: string
  detail: string
  readings?: number
  duplicates?: number
}

export interface Device {
  id: string
  field: FieldId
  name: string
  kind: "gateway" | "suelo" | "clima" | "nivel" | "caudal"
  sector?: string
  status: "en-linea" | "en-bufer" | "bateria-baja" | "sin-reporte"
  battery: number | null
  signal: number
  lastSeen: number
  bufferedReadings?: number
}

export interface Threshold {
  metric: string
  unit: string
  warning: string
  critical: string
  basis: string
}

/* ---------------------------------------------------------------- tiempo */

/** Momento de referencia de la demostración: 7 dic 2026, 08:12 (Monterrey, UTC−6). */
export const NOW = Date.UTC(2026, 11, 7, 14, 12, 0)
export const HOUR = 3_600_000
export const DAYS = 30
export const HOURS = DAYS * 24
/** Inicio de la primera hora medida; la última hora medida empieza a las 08:00. */
export const START = Date.UTC(2026, 11, 7, 14, 0, 0) - (HOURS - 1) * HOUR

/** Hora local (Monterrey) de un instante, 0–23. */
function localHour(t: number) {
  return (new Date(t).getUTCHours() + 24 - 6) % 24
}

/* ----------------------------------------------------------- aleatoriedad */

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round1 = (n: number) => Math.round(n * 10) / 10

/* ----------------------------------------------------------------- campos */

export const FIELDS: Field[] = [
  {
    id: "norte",
    name: "Norte",
    municipio: "Allende",
    ha: 70,
    coverage: "Buena cobertura celular",
    tankCapacityM3: 900,
    sectors: [
      { id: "N-1", name: "Sector N-1", crop: "Tomate saladette", ha: 20 },
      { id: "N-2", name: "Sector N-2", crop: "Tomate saladette", ha: 18 },
      { id: "N-3", name: "Sector N-3", crop: "Chile serrano", ha: 17 },
      { id: "N-4", name: "Sector N-4", crop: "Chile serrano", ha: 15 },
    ],
  },
  {
    id: "centro",
    name: "Centro",
    municipio: "Montemorelos",
    ha: 55,
    coverage: "Cobertura irregular",
    tankCapacityM3: 700,
    sectors: [
      { id: "C-1", name: "Sector C-1", crop: "Calabacita", ha: 20 },
      { id: "C-2", name: "Sector C-2", crop: "Pepino", ha: 18 },
      { id: "C-3", name: "Sector C-3", crop: "Pepino", ha: 17 },
    ],
  },
  {
    id: "sur",
    name: "Sur",
    municipio: "General Terán",
    ha: 85,
    coverage: "Cobertura intermitente",
    tankCapacityM3: 1100,
    sectors: [
      { id: "S-1", name: "Sector S-1", crop: "Chile jalapeño", ha: 19 },
      { id: "S-2", name: "Sector S-2", crop: "Chile jalapeño", ha: 18 },
      { id: "S-3", name: "Sector S-3", crop: "Cebolla blanca", ha: 17 },
      { id: "S-4", name: "Sector S-4", crop: "Tomatillo", ha: 16 },
      { id: "S-5", name: "Sector S-5", crop: "Tomatillo", ha: 15 },
    ],
  },
  {
    id: "sierra",
    name: "Sierra",
    municipio: "Linares, zona rural",
    ha: 40,
    coverage: "Sin cobertura estable",
    tankCapacityM3: 500,
    sectors: [
      { id: "R-1", name: "Sector R-1", crop: "Brócoli", ha: 22 },
      { id: "R-2", name: "Sector R-2", crop: "Col", ha: 18 },
    ],
  },
]

export const FIELD_BY_ID = Object.fromEntries(FIELDS.map((f) => [f.id, f])) as Record<
  FieldId,
  Field
>

/** Umbrales de demostración (AG-27). Valores ilustrativos, pendientes de validar con agronomía. */
export const THRESHOLDS: Threshold[] = [
  {
    metric: "Humedad del suelo",
    unit: "% vol.",
    warning: "Menos de 25 %",
    critical: "Menos de 20 %",
    basis: "Rango de trabajo de 25–40 % para hortalizas en riego por goteo.",
  },
  {
    metric: "Temperatura ambiental",
    unit: "°C",
    warning: "Menos de 5 °C o más de 34 °C",
    critical: "Menos de 3 °C (riesgo de helada)",
    basis: "Daño por frío en hortalizas de hoja y fruto.",
  },
  {
    metric: "Nivel del tanque",
    unit: "% de capacidad",
    warning: "Menos de 35 %",
    critical: "Menos de 20 %",
    basis: "Reserva mínima para un día de riego.",
  },
  {
    metric: "Consumo nocturno de agua",
    unit: "m³/h, 00:00–05:00",
    warning: "Más de 2 m³/h sostenido 3 h",
    critical: "Más de 6 m³/h sostenido 3 h",
    basis: "No hay riego programado de noche: el consumo indica fuga o válvula abierta.",
  },
  {
    metric: "Dispositivo sin reporte",
    unit: "minutos",
    warning: "Más de 60 min con el gateway en línea",
    critical: "Más de 6 h con el gateway en línea",
    basis: "Distingue una falla del equipo de una caída de enlace.",
  },
]

/* ----------------------------------------------------- perfil de enlace */

interface LinkProfile {
  pDown: number
  pUp: number
  /** Horas finales forzadas: true = enlace arriba. */
  tail: boolean[]
}

const LINK: Record<FieldId, LinkProfile> = {
  norte: { pDown: 0.006, pUp: 0.7, tail: Array(6).fill(true) },
  centro: { pDown: 0.035, pUp: 0.4, tail: Array(4).fill(true) },
  // Sur: se reconectó hace 2 h tras 5 h sin enlace.
  sur: {
    pDown: 0.07,
    pUp: 0.28,
    tail: [true, false, false, false, false, false, true, true],
  },
  // Sierra: sin enlace desde las 23:00; las lecturas siguen en el gateway.
  sierra: {
    pDown: 0.22,
    pUp: 0.16,
    tail: [true, ...Array(9).fill(false)],
  },
}

/* ------------------------------------------------------------ generación */

export interface FieldSeries {
  field: Field
  samples: HourSample[]
  link: boolean[]
}

function generateField(field: Field, seed: number): FieldSeries {
  const rnd = mulberry32(seed)
  const profile = LINK[field.id]

  // 1. Enlace hora por hora.
  const link: boolean[] = []
  let up = true
  for (let i = 0; i < HOURS; i++) {
    const tailIdx = i - (HOURS - profile.tail.length)
    if (tailIdx >= 0) {
      up = profile.tail[tailIdx]
    } else {
      up = up ? rnd() > profile.pDown : rnd() < profile.pUp
    }
    link.push(up)
  }

  // 2. Hora de recepción: si no hay enlace, la lectura llega en la siguiente hora con enlace.
  const receivedAt: (number | null)[] = Array(HOURS).fill(null)
  let nextUp: number | null = null
  for (let i = HOURS - 1; i >= 0; i--) {
    if (link[i]) nextUp = i
    const t = START + i * HOUR
    if (link[i]) receivedAt[i] = t + 2 * 60_000
    else receivedAt[i] = nextUp === null ? null : START + nextUp * HOUR + 4 * 60_000
  }

  // 3. Variables agronómicas.
  const isSierra = field.id === "sierra"
  const soil: Record<string, number> = {}
  const period: Record<string, number> = {}
  const offset: Record<string, number> = {}
  field.sectors.forEach((s, k) => {
    soil[s.id] = 29 + rnd() * 8
    period[s.id] = 3
    offset[s.id] = k % 3
  })
  // Riego reciente forzado para los casos de la demostración (último día de riego).
  const lastIrrigationDay: Record<string, number> = { "S-4": DAYS - 6, "C-2": DAYS - 4 }
  let tank = 0.8
  let refilling = false
  const samples: HourSample[] = []

  for (let i = 0; i < HOURS; i++) {
    const t = START + i * HOUR
    const h = localHour(t)
    const day = Math.floor(i / 24)

    // Temperatura: ciclo diario con un frente frío cuatro días antes del corte.
    const front = Math.exp(-(((day - 25.8) / 1.3) ** 2)) * (isSierra ? 5.5 : 5)
    const base = (isSierra ? 11.2 : 16.5) - front + Math.sin(day / 3.1) * 1.4
    const amp = isSierra ? 7.5 : 6.5
    const temp = base + amp * Math.sin(((h - 9) / 24) * 2 * Math.PI) + (rnd() - 0.5) * 0.8
    const rh = Math.min(97, Math.max(28, 92 - (temp - 6) * 2.6 + (rnd() - 0.5) * 6))

    // Humedad del suelo: riego por goteo (operado por personal) cada 3 días, de 07:00 a 10:00.
    let water = 0
    for (const s of field.sectors) {
      const et = h >= 9 && h <= 18 ? 0.27 + Math.max(0, temp - 16) * 0.02 : 0.06
      // Suelo con más retención en C-2 (arcilloso): seca más despacio.
      const retention = s.id === "C-2" ? 0.8 : 1
      let v = soil[s.id] - et * retention * (0.8 + rnd() * 0.4)
      const stop = lastIrrigationDay[s.id]
      const irrigates =
        h >= 7 && h <= 10 && day % period[s.id] === offset[s.id] && (stop === undefined || day <= stop)
      if (irrigates) {
        v += (38.5 - v) / (11 - h) + rnd() * 0.4
        water += (s.ha * 24) / 4 // ~24 m³/ha por riego, repartidos en 4 h
      }
      soil[s.id] = Math.min(41, Math.max(10, v))
    }

    // Agua: ruido de fondo + fuga nocturna en Centro hace poco más de tres días.
    water = water * (0.92 + rnd() * 0.16) + rnd() * 0.5
    const leak = field.id === "centro" && i >= HOURS - 80 && i < HOURS - 74 && h <= 5
    if (leak) water += 4.2 + rnd()

    // Tanque de regulación: baja con el riego y lo rellena la bomba del pozo.
    tank -= (water * 0.35) / field.tankCapacityM3
    if (tank < 0.55) refilling = true
    if (refilling) tank += 0.07
    if (tank > 0.92) refilling = false
    if (field.id === "sur" && i > HOURS - 30) {
      refilling = false
      tank -= 0.009 // Sur: el tanque baja más rápido que el consumo registrado
    }
    tank = Math.min(0.97, Math.max(0.12, tank))

    samples.push({
      t,
      receivedAt: receivedAt[i],
      state: receivedAt[i] === null ? "pendiente" : link[i] ? "vivo" : "tarde",
      soil: Object.fromEntries(Object.entries(soil).map(([k, v]) => [k, round1(v)])),
      temp: round1(temp),
      rh: Math.round(rh),
      tankPct: Math.round(tank * 1000) / 10,
      waterM3: round1(water),
    })
  }

  return { field, samples, link }
}

export const SERIES: Record<FieldId, FieldSeries> = {
  norte: generateField(FIELDS[0], 1101),
  centro: generateField(FIELDS[1], 2202),
  sur: generateField(FIELDS[2], 3303),
  sierra: generateField(FIELDS[3], 4404),
}

/* ------------------------------------------------------------- derivados */

export function weightedSoil(field: Field, s: HourSample) {
  let sum = 0
  for (const sec of field.sectors) sum += s.soil[sec.id] * sec.ha
  return round1(sum / field.ha)
}

/** Última muestra que la plataforma ya recibió. */
export function lastReceived(id: FieldId) {
  const samples = SERIES[id].samples
  for (let i = samples.length - 1; i >= 0; i--) {
    if (samples[i].receivedAt !== null) return samples[i]
  }
  return samples[0]
}

export function pendingCount(id: FieldId) {
  return SERIES[id].samples.filter((s) => s.receivedAt === null).length
}

export function linkState(id: FieldId): LinkState {
  const link = SERIES[id].link
  const last = link.slice(-24)
  const downs = last.filter((x) => !x).length
  if (!link[link.length - 1]) return "sin-enlace"
  if (downs >= 3) return "intermitente"
  return "en-linea"
}

/** Ventanas de desconexión (índices de hora). */
function outages(id: FieldId) {
  const link = SERIES[id].link
  const out: { from: number; to: number | null }[] = []
  let start: number | null = null
  link.forEach((up, i) => {
    if (!up && start === null) start = i
    if (up && start !== null) {
      out.push({ from: start, to: i })
      start = null
    }
  })
  if (start !== null) out.push({ from: start, to: null })
  return out
}

/* ----------------------------------------------------------------- eventos */

function buildEvents(): EventItem[] {
  const ev: EventItem[] = []
  let n = 0
  const rnd = mulberry32(77)
  for (const f of FIELDS) {
    for (const o of outages(f.id)) {
      const tFrom = START + o.from * HOUR + Math.floor(rnd() * 50) * 60_000
      ev.push({
        id: `E${++n}`,
        field: f.id,
        t: tFrom,
        kind: "enlace-perdido",
        title: "Enlace perdido",
        detail: `El gateway ${f.name} dejó de transmitir. Las lecturas se guardan en su memoria local.`,
      })
      if (o.to !== null) {
        const hours = o.to - o.from
        const readings = hours * (f.sectors.length + 4)
        const dup = rnd() < 0.35 ? 1 + Math.floor(rnd() * 4) : 0
        const tUp = START + o.to * HOUR + 2 * 60_000
        ev.push({
          id: `E${++n}`,
          field: f.id,
          t: tUp,
          kind: "enlace-restablecido",
          title: "Enlace restablecido",
          detail: `Sin enlace durante ${hours} h.`,
        })
        ev.push({
          id: `E${++n}`,
          field: f.id,
          t: tUp + 2 * 60_000,
          kind: "sincronizacion",
          title: "Sincronización completada",
          detail:
            dup > 0
              ? `${readings} lecturas recuperadas; ${dup} duplicadas descartadas por marca de tiempo.`
              : `${readings} lecturas recuperadas, sin duplicados.`,
          readings,
          duplicates: dup,
        })
      }
    }
  }
  ev.push(
    {
      id: `E${++n}`,
      field: "sur",
      t: NOW - 31 * HOUR,
      kind: "bateria",
      title: "Batería baja",
      detail: "Nodo de suelo S-5 al 18 %. Programar cambio en la próxima visita.",
    },
    {
      id: `E${n + 1}`,
      field: "centro",
      t: NOW - 3 * HOUR - 20 * 60_000,
      kind: "sin-reporte",
      title: "Nodo sin reporte",
      detail: "Nodo de suelo C-3 sin lecturas desde hace 3 h con el gateway en línea.",
    }
  )
  return ev.sort((a, b) => b.t - a.t)
}

export const EVENTS = buildEvents()

/* ------------------------------------------------------------------ alertas */

function txFor(id: FieldId, t: number): { tx: TxState; transmittedAt: number | null } {
  const samples = SERIES[id].samples
  const idx = Math.min(samples.length - 1, Math.max(0, Math.round((t - START) / HOUR)))
  const s = samples[idx]
  if (s.receivedAt === null) return { tx: "pendiente", transmittedAt: null }
  if (s.state === "tarde") return { tx: "con-retraso", transmittedAt: s.receivedAt }
  return { tx: "transmitida", transmittedAt: t + 60_000 }
}

function sampleAt(id: FieldId, t: number) {
  const samples = SERIES[id].samples
  return samples[Math.min(samples.length - 1, Math.max(0, Math.round((t - START) / HOUR)))]
}

/** Temperatura mínima de un campo en una ventana de horas. */
function minTemp(id: FieldId, from: number, to: number) {
  const s = SERIES[id].samples.filter((x) => x.t >= from && x.t <= to)
  return s.reduce((m, x) => (x.temp < m.temp ? x : m), s[0])
}

const frost = minTemp("sierra", NOW - 5 * 24 * HOUR, NOW - 3 * 24 * HOUR)
const coldNow = sampleAt("sierra", NOW - 3 * HOUR)

function buildAlerts(): AlertItem[] {
  const list: Omit<AlertItem, "tx" | "transmittedAt">[] = [
    {
      id: "A-1042",
      field: "sur",
      sector: "S-4",
      metric: "suelo",
      severity: "critica",
      title: "Humedad del suelo crítica",
      detail: "Tomatillo, sector S-4. Sin riego registrado en cinco días.",
      value: `${SERIES.sur.samples.at(-1)!.soil["S-4"]} %`,
      generatedAt: NOW - 6 * HOUR,
      state: "activa",
    },
    {
      id: "A-1041",
      field: "sierra",
      metric: "temperatura",
      severity: "advertencia",
      title: "Temperatura baja",
      detail: "Estación de clima Sierra. Medida con el gateway sin enlace.",
      value: `${coldNow.temp} °C`,
      generatedAt: NOW - 3 * HOUR,
      state: "activa",
    },
    {
      id: "A-1040",
      field: "centro",
      sector: "C-2",
      metric: "suelo",
      severity: "advertencia",
      title: "Humedad del suelo bajo el rango",
      detail: "Pepino, sector C-2. Se acerca al límite crítico.",
      value: `${SERIES.centro.samples.at(-1)!.soil["C-2"]} %`,
      generatedAt: NOW - 4 * HOUR,
      state: "reconocida",
    },
    {
      id: "A-1039",
      field: "sur",
      metric: "tanque",
      severity: "seria",
      title: "Nivel del tanque bajando",
      detail: "El tanque de Sur baja más rápido que el consumo registrado.",
      value: `${SERIES.sur.samples.at(-1)!.tankPct} %`,
      generatedAt: NOW - 5 * HOUR,
      state: "activa",
    },
    {
      id: "A-1038",
      field: "centro",
      metric: "dispositivo",
      severity: "advertencia",
      title: "Nodo de suelo sin reporte",
      detail: "Nodo C-3 sin lecturas con el gateway en línea.",
      value: "3 h",
      generatedAt: NOW - 3 * HOUR - 20 * 60_000,
      state: "activa",
    },
    {
      id: "A-1031",
      field: "centro",
      metric: "consumo",
      severity: "seria",
      title: "Consumo nocturno fuera de rango",
      detail: "Flujo sostenido entre 00:00 y 05:00 sin riego programado. Válvula cerrada en sitio.",
      value: "4.9 m³/h",
      generatedAt: NOW - 79 * HOUR,
      state: "resuelta",
      resolvedAt: NOW - 70 * HOUR,
    },
    {
      id: "A-1027",
      field: "sierra",
      metric: "temperatura",
      severity: "critica",
      title: "Riesgo de helada",
      detail: "Brócoli y col. Alerta generada sin enlace; llegó al reconectar el gateway.",
      value: `${frost.temp} °C`,
      generatedAt: frost.t,
      state: "resuelta",
      resolvedAt: frost.t + 6 * HOUR,
    },
    {
      id: "A-1019",
      field: "norte",
      sector: "N-3",
      metric: "suelo",
      severity: "advertencia",
      title: "Humedad del suelo bajo el rango",
      detail: "Chile serrano, sector N-3. Se regó al día siguiente.",
      value: "23.8 %",
      generatedAt: NOW - 9 * 24 * HOUR,
      state: "resuelta",
      resolvedAt: NOW - 8 * 24 * HOUR - 18 * HOUR,
    },
    {
      id: "A-1012",
      field: "sur",
      sector: "S-5",
      metric: "dispositivo",
      severity: "advertencia",
      title: "Batería baja",
      detail: "Nodo de suelo S-5 al 18 %.",
      value: "18 %",
      generatedAt: NOW - 31 * HOUR,
      state: "reconocida",
    },
  ]
  return list
    .map((a) => {
      const tx = txFor(a.field, a.generatedAt)
      // Helada de Sierra: forzar el caso de alerta transmitida con retraso (AG-9).
      if (a.id === "A-1027") {
        const sent = frost.receivedAt !== null && frost.receivedAt > frost.t + HOUR ? frost.receivedAt : frost.t + 7 * HOUR
        return { ...a, tx: "con-retraso" as const, transmittedAt: sent }
      }
      return { ...a, ...tx }
    })
    .sort((a, b) => b.generatedAt - a.generatedAt)
}

export const ALERTS = buildAlerts()

/* -------------------------------------------------------------- dispositivos */

function buildDevices(): Device[] {
  const rnd = mulberry32(909)
  const out: Device[] = []
  for (const f of FIELDS) {
    const offline = !SERIES[f.id].link.at(-1)
    const last = lastReceived(f.id).receivedAt ?? NOW
    const sig = { norte: 86, centro: 58, sur: 41, sierra: 12 }[f.id]
    out.push({
      id: `GW-${f.id.toUpperCase()}`,
      field: f.id,
      name: `Gateway ${f.name}`,
      kind: "gateway",
      status: offline ? "en-bufer" : "en-linea",
      battery: Math.round(70 + rnd() * 28),
      signal: sig,
      lastSeen: offline ? last : NOW - Math.floor(rnd() * 8) * 60_000,
      bufferedReadings: pendingCount(f.id) * (f.sectors.length + 4),
    })
    const extra: [Device["kind"], string][] = [
      ["clima", `Estación de clima ${f.name}`],
      ["nivel", `Sensor de nivel, tanque ${f.name}`],
      ["caudal", `Medidor de caudal ${f.name}`],
    ]
    for (const s of f.sectors) {
      let status: Device["status"] = offline ? "en-bufer" : "en-linea"
      let battery = Math.round(45 + rnd() * 50)
      let lastSeen = offline ? last : NOW - Math.floor(rnd() * 15) * 60_000
      if (s.id === "C-3") {
        status = "sin-reporte"
        lastSeen = NOW - 3 * HOUR - 20 * 60_000
      }
      if (s.id === "S-5") {
        status = "bateria-baja"
        battery = 18
      }
      out.push({
        id: `ND-${s.id}`,
        field: f.id,
        name: `Nodo de suelo ${s.id}`,
        kind: "suelo",
        sector: s.id,
        status,
        battery,
        signal: Math.max(5, sig - Math.floor(rnd() * 15)),
        lastSeen,
      })
    }
    for (const [kind, name] of extra) {
      out.push({
        id: `${kind.slice(0, 2).toUpperCase()}-${f.id.toUpperCase()}`,
        field: f.id,
        name,
        kind,
        status: offline ? "en-bufer" : "en-linea",
        battery: kind === "clima" ? Math.round(60 + rnd() * 35) : null,
        signal: Math.max(5, sig - Math.floor(rnd() * 10)),
        lastSeen: offline ? last : NOW - Math.floor(rnd() * 12) * 60_000,
      })
    }
  }
  return out
}

export const DEVICES = buildDevices()
