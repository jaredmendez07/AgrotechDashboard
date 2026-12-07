import {
  BatteryLow,
  CircleAlert,
  CircleCheck,
  CircleDot,
  CloudOff,
  Clock,
  HardDriveDownload,
  OctagonAlert,
  Radio,
  RadioTower,
  TriangleAlert,
  WifiOff,
  type LucideIcon,
} from "lucide-react"

import type { AlertState, Device, LinkState, Severity, TxState } from "@/data/seed"
import { cn } from "@/lib/utils"

type Tone = "good" | "warning" | "serious" | "critical" | "neutral"

const toneClass: Record<Tone, { dot: string; ink: string; bg: string }> = {
  good: { dot: "bg-good", ink: "text-[var(--status-good-ink)]", bg: "bg-[color-mix(in_oklab,var(--status-good)_12%,transparent)]" },
  warning: { dot: "bg-warning", ink: "text-[var(--status-warning-ink)]", bg: "bg-[color-mix(in_oklab,var(--status-warning)_18%,transparent)]" },
  serious: { dot: "bg-serious", ink: "text-[var(--status-serious-ink)]", bg: "bg-[color-mix(in_oklab,var(--status-serious)_16%,transparent)]" },
  critical: { dot: "bg-critical", ink: "text-[var(--status-critical-ink)]", bg: "bg-[color-mix(in_oklab,var(--status-critical)_12%,transparent)]" },
  neutral: { dot: "bg-muted-foreground", ink: "text-muted-foreground", bg: "bg-muted" },
}

/** Estado con icono y texto: el color nunca va solo. */
export function StatusLabel({
  tone,
  icon: Icon,
  children,
  className,
}: {
  tone: Tone
  icon: LucideIcon
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold",
        toneClass[tone].ink,
        toneClass[tone].bg,
        className
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
      <span className="truncate">{children}</span>
    </span>
  )
}

export function StatusDot({ tone, className }: { tone: Tone; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-2 shrink-0 rounded-full", toneClass[tone].dot, className)}
    />
  )
}

export const severityMeta: Record<Severity, { tone: Tone; icon: LucideIcon; label: string }> = {
  critica: { tone: "critical", icon: OctagonAlert, label: "Crítica" },
  seria: { tone: "serious", icon: TriangleAlert, label: "Seria" },
  advertencia: { tone: "warning", icon: CircleAlert, label: "Advertencia" },
}

export function SeverityLabel({ severity }: { severity: Severity }) {
  const m = severityMeta[severity]
  return (
    <StatusLabel tone={m.tone} icon={m.icon}>
      {m.label}
    </StatusLabel>
  )
}

export const linkMeta: Record<LinkState, { tone: Tone; icon: LucideIcon; label: string }> = {
  "en-linea": { tone: "good", icon: RadioTower, label: "En línea" },
  intermitente: { tone: "warning", icon: Radio, label: "Intermitente" },
  "sin-enlace": { tone: "critical", icon: WifiOff, label: "Sin enlace" },
}

export function LinkLabel({ state }: { state: LinkState }) {
  const m = linkMeta[state]
  return (
    <StatusLabel tone={m.tone} icon={m.icon}>
      {m.label}
    </StatusLabel>
  )
}

export const txMeta: Record<TxState, { tone: Tone; icon: LucideIcon; label: string }> = {
  transmitida: { tone: "good", icon: CircleCheck, label: "Transmitida" },
  "con-retraso": { tone: "warning", icon: Clock, label: "Transmitida con retraso" },
  pendiente: { tone: "critical", icon: CloudOff, label: "Pendiente en el gateway" },
}

export function TxLabel({ tx }: { tx: TxState }) {
  const m = txMeta[tx]
  return (
    <StatusLabel tone={m.tone} icon={m.icon}>
      {m.label}
    </StatusLabel>
  )
}

const alertStateLabel: Record<AlertState, string> = {
  activa: "Activa",
  reconocida: "Reconocida",
  resuelta: "Resuelta",
}
export function AlertStateText({ state }: { state: AlertState }) {
  return (
    <span
      className={cn(
        "text-[13px]",
        state === "activa" ? "font-semibold text-foreground" : "text-muted-foreground"
      )}
    >
      {alertStateLabel[state]}
    </span>
  )
}

export const deviceMeta: Record<Device["status"], { tone: Tone; icon: LucideIcon; label: string }> = {
  "en-linea": { tone: "good", icon: CircleDot, label: "En línea" },
  "en-bufer": { tone: "warning", icon: HardDriveDownload, label: "Guardando en el gateway" },
  "bateria-baja": { tone: "serious", icon: BatteryLow, label: "Batería baja" },
  "sin-reporte": { tone: "critical", icon: CircleAlert, label: "Sin reporte" },
}

export function DeviceStatusLabel({ status }: { status: Device["status"] }) {
  const m = deviceMeta[status]
  return (
    <StatusLabel tone={m.tone} icon={m.icon}>
      {m.label}
    </StatusLabel>
  )
}
