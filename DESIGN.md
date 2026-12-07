# AgroTech IoT · Dashboard de demostración — plan de diseño (v2)

## Referencias

- **Marca real:** logotipo de AgroCampo del Norte (hoja de dos brotes, verde bosque, wordmark serif, lema "Cultivando un mejor mañana"). Versión oscura con texto blanco.
- **Movimiento y composición:** video de referencia del cliente (tablero tipo *bento*): tarjetas grandes muy redondeadas sobre un fondo con lavado de color, una tarjeta héroe con degradado y cifras blancas finas, un medidor circular con perilla que se llena mientras el porcentaje cuenta hacia arriba, gráficas de línea que se dibujan solas, chips en forma de píldora y botones negros redondeados.

La traducción: el lenguaje del video, pintado con los verdes del logo y aplicado a datos de campo reales de la demo.

## Tokens

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo (lavado) | `#EEF4EF` → `#F7F9F7` con halos verde menta | `#0A120D` → `#0F1A13` |
| Tarjeta | `#FFFFFF` | `#141F18` |
| Tinta (verde del wordmark) | `#0B2E1D` | `#E6EEE8` |
| Tinta secundaria | `#5D6F63` | `#94A59A` |
| Hoja (marca) | `#1B5E37` | `#5FBF83` |
| Brote (acento vivo) | `#2F9E5B` | `#6FD49A` |
| Degradado héroe | `#0F4A2A` → `#1F7A46` → `#5DBB7E` | igual, un paso más profundo |
| Botón primario / selección | negro verdoso `#0D1A12` píldora | `#E6EEE8` píldora |

Radios: 28 px tarjetas, 999 px píldoras, 12 px controles internos. Sin bordes visibles en claro (separación por color de fondo), borde de 1 px en oscuro.

**Series por campo:** se conservan los cuatro colores validados para daltonismo (Norte azul, Centro naranja, Sur aqua, Sierra ámbar); la marca vive en la interfaz, no en los datos.

## Tipografía

**Manrope** (variable). Cifras grandes en peso 300 (como el "9.3 ml" de la referencia) y porcentajes del medidor en 700. Texto de interfaz 500/600.

## Composición del Resumen (bento)

```
┌───────────────────────────┬──────────────────────────────────────────┐
│ HÉROE degradado verde      │ Campos de norte a sur (cintas animadas)  │
│ medidor 0 → 90.6 %         │                                          │
│ "Lecturas recibidas"       │                                          │
├──────────┬──────────┬──────┴─────┬────────────────────────────────────┤
│ Agua 24h │ Alertas  │ Sectores   │ Gateway Sierra: 9 h guardadas      │
│ (cifra   │ activas  │ bajo rango │ (pulso suave)                      │
│  fina)   │          │            │                                    │
├──────────┴──────────┴────────────┼────────────────────────────────────┤
│ Sector más seco (líneas se dibujan)│ Alertas que requieren atención   │
├────────────────────────────────────┼──────────────────────────────────┤
│ Agua por día (barras crecen)       │ Comunicación reciente            │
└────────────────────────────────────┴──────────────────────────────────┘
```

## Movimiento

Una sola secuencia de carga por vista: tarjetas que aparecen escalonadas (60 ms), cifras que cuentan, medidor que se llena, cintas que crecen de izquierda a derecha, líneas que se dibujan. El único movimiento continuo es el pulso del gateway sin enlace. Todo se apaga con `prefers-reduced-motion`.
