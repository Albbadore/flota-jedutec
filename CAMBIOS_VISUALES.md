# Cambios Visuales - Adaptacion Jedutec

## Resumen

Adaptacion estetica completa de la demo original al branding corporativo de
JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.

- **Fecha:** 2026-04-08
- **Archivos modificados:** 2
- **Archivos nuevos (assets):** 1

---

## 1. Paleta de Colores

### Cambio de tema

| Elemento | Color anterior (URBEXCON) | Color nuevo (JEDUTEC) |
|----------|--------------------------|----------------------|
| Color primario | Rojo/coral `hsl(12 78% 54%)` `#E8491A` | Verde Jedutec `hsl(101 100% 23%)` `#257700` |
| Header / nav | Gris carbon `hsl(0 0% 12%)` | Navy Jedutec `hsl(219 25% 14%)` `#1A202B` |
| Sidebar fondo | Carbon oscuro `hsl(0 0% 8%)` | Navy oscuro `hsl(219 25% 11%)` |
| Sidebar primario | Rojo/coral | Verde Jedutec |
| Ring / focus | Rojo/coral | Verde Jedutec |
| Accent | Rojo/coral | Verde Jedutec |
| Glow shadow | Halo rojo | Halo verde |
| Gradiente primario | Rojo → naranja | Verde claro → verde |

### Colores sin cambio (estado/estructura)

| Token | HEX | Motivo |
|-------|-----|--------|
| Destructive | `hsl(0 72% 51%)` | Rojo de errores — estandar universal |
| Warning | `hsl(38 92% 50%)` | Ambar de advertencias — estandar universal |
| Background | `hsl(0 0% 98%)` | Blanco casi puro — igual que Jedutec web |
| Card | `hsl(0 0% 100%)` | Blanco |

---

## 2. Archivo Modificado: `src/index.css`

### Variables CSS actualizadas (`:root`)

```css
/* ANTES */
--primary: 12 78% 54%;           /* Rojo coral */
--secondary: 0 0% 12%;           /* Gris carbon */
--accent: 12 78% 54%;
--ring: 12 78% 54%;
--sidebar-background: 0 0% 8%;
--sidebar-primary: 12 78% 54%;
--gradient-primary: linear-gradient(135deg, hsl(12 78% 54%) 0%, hsl(18 85% 50%) 100%);
--shadow-glow: 0 0 20px hsl(12 78% 54% / 0.3);

/* DESPUES */
--primary: 101 100% 23%;         /* Verde Jedutec #257700 */
--secondary: 219 25% 14%;        /* Navy Jedutec #1A202B */
--accent: 101 100% 23%;
--ring: 101 100% 23%;
--sidebar-background: 219 25% 11%;
--sidebar-primary: 101 100% 23%;
--gradient-primary: linear-gradient(135deg, hsl(101 100% 23%) 0%, hsl(101 100% 30%) 100%);
--shadow-glow: 0 0 20px hsl(101 100% 23% / 0.35);
```

### Variables CSS actualizadas (`.dark`)

Mismas variables en modo oscuro, con el verde primario ligeramente mas brillante
(`hsl(101 100% 30%)`) para mejor visibilidad sobre fondos oscuros navy.

---

## 3. Archivo Modificado: `src/pages/Index.tsx`

### Logo integrado en 3 puntos

| Ubicacion | Tamano | Clase CSS |
|-----------|--------|-----------|
| Navbar (header) | h-10 | `h-10 w-auto object-contain` |
| Hero section | h-20 | `h-20 w-auto object-contain` |
| Footer | h-8 | `h-8 w-auto object-contain opacity-90` |

### Textos actualizados

| Elemento | Antes | Despues |
|----------|-------|---------|
| Titulo nav | "Gestión Flota" (texto) | Logo Jedutec + "Transportes y Excavaciones" |
| Hero H1 | "GESTIÓN FLOTA" | "JEDUTEC" |
| Hero subtitulo | "Gestión de Vehículos y Transportes" | "Transportes y Excavaciones" |
| Hero empresa | "Su Empresa" | "JEDUTEC TRANSPORTES Y EXCAVACIONES S.L." |
| Footer nombre | "Gestión Flota" | Logo + "JEDUTEC TRANSPORTES Y EXCAVACIONES S.L." |
| Footer datos | Sin datos | Direccion, telefonos, email, CIF |
| Copyright | "Gestión Flota" | "Jedutec · Gestion de Flota" |

### Tarjetas de servicios actualizadas

| Tarjeta | Antes | Despues |
|---------|-------|---------|
| Gestión de Vehículos | Descripcion generica | Menciona camiones, gondolas, baneras, pisos moviles |
| Seguimiento de Rutas | Descripcion generica | Menciona materiales de construccion, aridos, residuos |
| Gestión de Albaranes + Facturación | 2 tarjetas separadas | Combinadas en 1 |
| **Alquiler de Cubas** | No existia | **NUEVA** tarjeta con badge "Proximamente" |

---

## 4. Nuevo Asset: `src/assets/logo-jedutec.png`

- **Origen:** Descargado de `https://jedutec.com/wp-content/uploads/2026/03/cropped-logo-web-jedutec.png`
- **Dimensiones:** 300 x 188 px
- **Formato:** PNG con transparencia (RGBA)
- **Tamano:** 51 KB

---

## 5. Tarjeta "Alquiler de Cubas" (nueva)

Implementada como seccion visual informativa, preparada para futuro desarrollo:

```
- Borde punteado con color primario (distincion visual de "en desarrollo")
- Badge "Proximamente" en esquina superior derecha
- Icono: Container (lucide-react)
- Descripcion del servicio real de Jedutec
- 3 bullets informativos sobre el servicio
- Sin rutas ni funcionalidad backend (preparada para sprint futuro)
```

---

## 6. Coherencia Visual

Gracias al sistema de tokens CSS de shadcn/ui, al cambiar las variables en
`index.css` se propaga automaticamente a todos los componentes de la aplicacion:

- Botones primarios → verde Jedutec
- Links activos → verde Jedutec
- Focus rings → verde Jedutec
- Sidebar activo → verde Jedutec
- Headers y navbars → navy Jedutec
- Badges y estados → verde Jedutec
- Animaciones hover → verde Jedutec
- Gradientes → verde Jedutec

No fue necesario modificar ningun otro componente de UI.

---

## 7. Archivos NO modificados

| Archivo | Motivo |
|---------|--------|
| `tailwind.config.ts` | Ya lee de variables CSS — sin cambios necesarios |
| `src/App.tsx` | Sin colores ni branding |
| `src/components/ui/*` | Todos leen variables CSS — se actualizan automaticamente |
| Paginas internas (Clientes, Obras, etc.) | Solo layout — heredan colores via CSS vars |
| `src/components/dashboard/FlotaAlertas.tsx` | Usa clases Tailwind con tokens — hereda cambios |
