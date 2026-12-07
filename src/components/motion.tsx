import * as React from "react"

import { cn } from "@/lib/utils"

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Cuenta de 0 al valor al montar (y al cambiar el valor). */
export function useCountUp(target: number, duration = 1200, delay = 150) {
  const [value, setValue] = React.useState(() => (reduced() ? target : 0))
  const from = React.useRef(0)

  React.useEffect(() => {
    if (reduced()) {
      from.current = target
      const id = requestAnimationFrame(() => setValue(target))
      return () => cancelAnimationFrame(id)
    }
    let raf = 0
    const start = performance.now() + delay
    const origin = from.current
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(origin + (target - origin) * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, delay])

  return value
}

export function CountUp({
  value,
  format,
  duration,
  delay,
}: {
  value: number
  format: (n: number) => string
  duration?: number
  delay?: number
}) {
  const v = useCountUp(value, duration, delay)
  return (
    <>
      {/* El valor final queda disponible para lectores de pantalla desde el inicio. */}
      <span aria-hidden="true">{format(v)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  )
}

/** Escalona la aparición de las tarjetas de una vista. */
export function Reveal({
  i = 0,
  as: Tag = "div",
  className,
  children,
  ...rest
}: {
  i?: number
  as?: React.ElementType
  className?: string
  children: React.ReactNode
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag className={cn("reveal", className)} style={{ "--i": i } as React.CSSProperties} {...rest}>
      {children}
    </Tag>
  )
}

/**
 * Medidor circular con perilla al final del arco, como en la referencia.
 * Se llena desde 0 mientras la cifra central cuenta.
 */
export function Gauge({
  value,
  size = 220,
  stroke = 14,
  children,
  className,
  track = "rgb(255 255 255 / 0.18)",
  fill = "#ffffff",
}: {
  value: number
  size?: number
  stroke?: number
  children?: React.ReactNode
  className?: string
  track?: string
  fill?: string
}) {
  const v = useCountUp(value, 1400, 250)
  const r = (size - stroke) / 2 - 6
  const c = size / 2
  // Arco de 300° que abre hacia abajo.
  const sweep = 300
  const startAngle = 120
  const arcLen = (2 * Math.PI * r * sweep) / 360
  const progress = Math.max(0, Math.min(1, v / 100))
  const angle = ((startAngle + sweep * progress) * Math.PI) / 180
  const kx = c + r * Math.cos(angle)
  const ky = c + r * Math.sin(angle)
  const circumference = 2 * Math.PI * r

  return (
    <div className={cn("relative", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <g transform={`rotate(${startAngle} ${c} ${c})`}>
          <circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={track}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${arcLen} ${circumference}`}
          />
          <circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={fill}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${arcLen * progress} ${circumference}`}
          />
        </g>
        <circle cx={kx} cy={ky} r={stroke / 2 + 4} fill={fill} />
        <circle cx={kx} cy={ky} r={stroke / 2 - 2} fill="var(--hero-via)" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}
