import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom"
import { useEffect } from "react"

import { AppShell } from "@/components/app-shell"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AlertsPage } from "@/routes/alerts"
import { DevicesPage } from "@/routes/devices"
import { FieldPage } from "@/routes/field"
import { Overview } from "@/routes/overview"
import { SyncPage } from "@/routes/sync"
import { ThresholdsPage } from "@/routes/thresholds"

const TITLES: Record<string, string> = {
  "/": "Resumen",
  "/alertas": "Alertas",
  "/dispositivos": "Dispositivos",
  "/sincronizacion": "Sincronización",
  "/umbrales": "Umbrales",
}

function TitleSync() {
  const { pathname } = useLocation()
  useEffect(() => {
    const field = pathname.match(/^\/campos\/(\w+)/)?.[1]
    const name = field ? `Campo ${field[0].toUpperCase()}${field.slice(1)}` : TITLES[pathname] ?? "AgroTech IoT"
    document.title = `${name} | AgroTech IoT`
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

export function App() {
  return (
    <HashRouter>
      <TooltipProvider>
        <TitleSync />
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Overview />} />
            <Route path="campos/:id" element={<FieldPage />} />
            <Route path="alertas" element={<AlertsPage />} />
            <Route path="dispositivos" element={<DevicesPage />} />
            <Route path="sincronizacion" element={<SyncPage />} />
            <Route path="umbrales" element={<ThresholdsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </TooltipProvider>
    </HashRouter>
  )
}

export default App
