import {
  Bell,
  Cpu,
  Gauge,
  LayoutDashboard,
  Moon,
  RefreshCcw,
  Sun,
  type LucideIcon,
} from "lucide-react"
import { NavLink, Outlet, useLocation } from "react-router-dom"

import logo from "@/assets/logo-agrocampo.png"
import logoClaro from "@/assets/logo-agrocampo-claro.png"
import { useTheme } from "@/components/theme-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { ALERTS, FIELDS, NOW } from "@/data/seed"
import { fieldColor } from "@/lib/fields"
import { fmtTime } from "@/lib/format"
import { cn } from "@/lib/utils"

const activeAlerts = ALERTS.filter((a) => a.state === "activa").length

const NAV: { to: string; label: string; icon: LucideIcon; badge?: number }[] = [
  { to: "/", label: "Resumen", icon: LayoutDashboard },
  { to: "/alertas", label: "Alertas", icon: Bell, badge: activeAlerts },
  { to: "/dispositivos", label: "Dispositivos", icon: Cpu },
  { to: "/sincronizacion", label: "Sincronización", icon: RefreshCcw },
  { to: "/umbrales", label: "Umbrales", icon: Gauge },
]

function Logo() {
  return (
    <>
      <img src={logo} alt="AgroCampo del Norte" width={640} height={492} className="h-auto w-[168px] dark:hidden" />
      <img src={logoClaro} alt="AgroCampo del Norte" width={640} height={492} className="hidden h-auto w-[168px] dark:block" />
    </>
  )
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const dark =
    theme === "dark" ||
    (theme === "system" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? "Usar tema claro" : "Usar tema oscuro"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  )
}

function AppSidebar() {
  const { search, pathname } = useLocation()
  const keep = new URLSearchParams(search).get("rango")
  const q = keep ? `?rango=${keep}` : ""

  return (
    <Sidebar collapsible="offcanvas" className="border-r-0">
      <SidebarHeader className="items-center px-3 pt-5 pb-3">
        <Logo />
        <p className="mt-1 rounded-full bg-secondary px-3 py-1 text-[12px] font-medium text-muted-foreground">
          Monitoreo AgroTech IoT
        </p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)}
                    className="h-10 rounded-full px-3.5 font-medium data-[active=true]:bg-[var(--ink-pill)] data-[active=true]:text-[var(--ink-pill-foreground)] data-[active=true]:hover:bg-[var(--ink-pill)] data-[active=true]:hover:text-[var(--ink-pill-foreground)]"
                  >
                    <NavLink to={item.to + q}>
                      <item.icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                  {item.badge ? (
                    <SidebarMenuBadge className="top-2.5 right-2 rounded-full bg-[var(--status-critical)] px-1.5 text-white peer-data-[active=true]/menu-button:text-white" aria-label={`${item.badge} alertas activas`}>{item.badge}</SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Campos</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {FIELDS.map((f) => (
                <SidebarMenuItem key={f.id}>
                  <SidebarMenuButton asChild isActive={pathname === `/campos/${f.id}`} className="h-10 rounded-full px-3.5 font-medium data-[active=true]:bg-[var(--ink-pill)] data-[active=true]:text-[var(--ink-pill-foreground)] data-[active=true]:hover:bg-[var(--ink-pill)] data-[active=true]:hover:text-[var(--ink-pill-foreground)]">
                    <NavLink to={`/campos/${f.id}${q}`}>
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: fieldColor(f.id) }}
                      />
                      <span>{f.name}</span>
                      <span className="ml-auto text-[12px] text-muted-foreground tnum">{f.ha} ha</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <div className="rounded-[1.25rem] bg-secondary p-2.5">
        <div className="flex items-center gap-2.5">
          <Avatar className="size-8">
            <AvatarFallback className="bg-secondary text-[12px] font-semibold">SC</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-medium">Supervisión de campo</p>
            <p className="truncate text-[12px] text-muted-foreground">Acceso de consulta y alertas</p>
          </div>
          <ThemeToggle />
        </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

export function AppShell() {
  return (
    <SidebarProvider>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <AppSidebar />
      <SidebarInset className="bg-transparent">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}

/** Encabezado de cada vista. */
export function PageHeader({
  title,
  description,
  children,
  className,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("reveal flex flex-col gap-4 px-4 pt-4 pb-3 md:px-8 md:pt-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <SidebarTrigger className="-ml-1 md:hidden" aria-label="Abrir menú" />
        <p className="ml-auto inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-[12px] font-medium text-muted-foreground shadow-[var(--panel-shadow)]">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--status-warning)]" />
          Demostración con datos simulados al 7 de diciembre de 2026, {fmtTime(NOW)}
        </p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="min-w-0 max-w-3xl">
          <h1 id="contenido" tabIndex={-1} className="text-[30px] leading-[1.05] font-bold tracking-[-0.03em] md:text-[40px]">
            {title}
          </h1>
          {description && <p className="mt-1 text-[15px] text-muted-foreground">{description}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}
