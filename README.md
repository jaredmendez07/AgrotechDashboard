# AgroTech IoT · Dashboard de demostración

Dashboard de monitoreo para AgroCampo del Norte (4 campos, 250 ha). Usa **datos simulados**: un generador determinista crea 30 días de lecturas por hora con el perfil de conectividad de cada campo. La interfaz lo indica en todas las vistas.

## Vistas

| Ruta | Contenido | Historias |
|---|---|---|
| Resumen | Transecto de campos con continuidad de datos, cifras clave, sector más seco, agua, alertas y eventos | AG-8, AG-16–19 |
| Campo (×4) | Humedad por sector, clima, tanque, dispositivos del campo | AG-16–19, AG-29 |
| Alertas | Historial filtrable con estado de transmisión (en vivo, con retraso, pendiente en el gateway) | AG-20, AG-9 |
| Dispositivos | Gateways y sensores: estado, batería, señal, último reporte | AG-29 |
| Sincronización | Disponibilidad del enlace, caídas, lecturas recuperadas y duplicadas descartadas, registro | AG-1, AG-7, AG-14, AG-30 |
| Umbrales | Límites de advertencia y crítico (ilustrativos) | AG-27 |

Fuera de alcance, como en el plan: sin control de riego, sin actuadores, sin IA.

## Comandos

```powershell
npm install
npm run dev          # http://localhost:5173
npm run build:demo   # genera demo/index.html, un solo archivo para presentar
```

## Dónde cambiar cosas

- Datos semilla y escenarios de la demo: `src/data/seed.ts`
- Colores, tipografía y tokens: `src/index.css` y `DESIGN.md`
- Vistas: `src/routes/`

Stack: React 19, Vite, Tailwind CSS 4, shadcn/ui (Radix), Recharts. Tipografía Schibsted Grotesk (incluida en el paquete, funciona sin internet).
