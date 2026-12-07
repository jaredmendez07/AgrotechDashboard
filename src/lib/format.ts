import { HOUR, NOW } from "@/data/seed"

const TZ = "America/Monterrey"
const LOCALE = "es-MX"

const dateTime = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TZ,
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})
const time = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})
const day = new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, day: "numeric", month: "short" })
const longDate = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
})
const rel = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" })

export const fmtDateTime = (t: number) => dateTime.format(t)
export const fmtTime = (t: number) => time.format(t)
export const fmtDay = (t: number) => day.format(t)
export const fmtLongDate = (t: number) => longDate.format(t)

/** "hace 12 min", "hace 9 h", "hace 3 días" respecto al momento de la demostración. */
export function fmtAgo(t: number) {
  const diff = t - NOW
  const min = Math.round(diff / 60_000)
  if (Math.abs(min) < 60) return rel.format(min, "minute")
  const h = Math.round(diff / HOUR)
  if (Math.abs(h) < 48) return rel.format(h, "hour")
  return rel.format(Math.round(h / 24), "day")
}

export function fmtDuration(ms: number) {
  const min = Math.round(ms / 60_000)
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

const n1 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1, minimumFractionDigits: 1 })
const n0 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })
export const fmt1 = (n: number) => n1.format(n)
export const fmt0 = (n: number) => n0.format(n)
