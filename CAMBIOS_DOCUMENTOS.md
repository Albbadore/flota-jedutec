# Cambios en Documentos PDF - Jedutec

## Resumen

Personalización de los formatos de albaranes y facturas generados por la aplicación
para reflejar la identidad corporativa de JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.

- **Fecha:** 2026-04-08
- **Archivos modificados:** 2
- **Archivo nuevo:** 1 (logo en base64)

---

## Archivos Modificados

### 1. `src/components/albaranes/utils/generateAlbaranPDF.ts`

**Cambios:**

| Elemento | Antes | Después |
|----------|-------|---------|
| Logo | Rectángulo gris con texto "Su Logo / Sus Datos" | Logo Jedutec real (PNG 48×24mm) |
| Nombre empresa | "Sus Datos de Empresa" | JEDUTEC TRANSPORTES Y EXCAVACIONES S.L. |
| Dirección | "Sus Datos de Contacto" | C/ Ayllones, 5A · C.P. 11620 – Jédula – Arcos de la Frontera, Cádiz |
| Teléfono | — | Telf.: 956 722 123 – 650 912 175 |
| Email / CIF | "Su Email de Empresa" | info@jedutec.com · CIF: B11834728 |
| Color acento | Rojo/coral `rgb(210, 70, 50)` | Verde Jedutec `rgb(37, 119, 0)` — `#257700` |
| Constante de color | `RED_COLOR` | `GREEN_COLOR` |

---

### 2. `src/components/facturas/utils/generateFacturaPDF.ts`

**Cambios:**

| Elemento | Antes | Después |
|----------|-------|---------|
| Logo | Rectángulo gris con texto "Su Logo / Sus Datos" | Logo Jedutec real (PNG 48×24mm) |
| Nombre empresa | "Sus Datos de Empresa" | JEDUTEC TRANSPORTES Y EXCAVACIONES S.L. |
| Dirección | "Sus Datos de Contacto" | C/ Ayllones, 5A · C.P. 11620 – Jédula – Arcos de la Frontera, Cádiz |
| Teléfono | — | Telf.: 956 722 123 – 650 912 175 |
| Email / CIF | "Su Email de Empresa" | info@jedutec.com · CIF: B11834728 |
| Color acento | Rojo/coral `rgb(210, 70, 50)` | Verde Jedutec `rgb(37, 119, 0)` — `#257700` |
| Constante de color | `RED` | `GREEN` |
| Color TOTAL factura | Rojo | Verde Jedutec |
| `addAlbaranPage()` | Logo y datos placeholder | Logo y datos Jedutec (via `drawHeader()`) |

**Refactorización incluida:**

Se extrajo una función `drawHeader(doc, lm, rm)` compartida que dibuja el logo y los
datos de empresa. Es usada tanto por `generateFacturaPDF()` como por `addAlbaranPage()`,
eliminando duplicación de código.

---

## Archivo Nuevo

### `src/assets/logo-jedutec-b64.ts`

Módulo TypeScript que exporta el logo de Jedutec como string base64 (`data:image/png;base64,...`).

**Motivo:** jsPDF trabaja de forma síncrona. Para embeber imágenes sin depender de
peticiones HTTP ni promesas, el logo se pre-codifica en base64 en tiempo de build.

**Generación:**

```bash
# Desde la raíz del proyecto:
node -e "
const fs = require('fs');
const buf = fs.readFileSync('./src/assets/logo-jedutec.png');
const b64 = buf.toString('base64');
const content = 'const logoJedutecBase64 = \"data:image/png;base64,' + b64 + '\";\nexport default logoJedutecBase64;\n';
fs.writeFileSync('./src/assets/logo-jedutec-b64.ts', content);
"
```

**Tamaño:** ~69 KB (base64 del PNG de 51 KB)

---

## Estructura del Encabezado en los PDFs

```
┌────────────────────────────────────────────────────────────────────────────┐
│  [LOGO JEDUTEC 48×24mm]    JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.        │
│                             C/ Ayllones, 5A · 11620 Jédula, Cádiz         │
│                             Telf.: 956 722 123 – 650 912 175              │
│                             info@jedutec.com · CIF: B11834728             │
│                                                            [Nº DOC verde] │
├────────────────────────────────────────────────────────────────────────────┤
│  Contenido del documento...                                                │
```

---

## Datos de Empresa Embebidos

Los datos se definen como constante `EMPRESA` al inicio de cada archivo,
facilitando futuros cambios sin buscar en el código:

```typescript
const EMPRESA = {
  nombre:    "JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.",
  direccion: "C/ Ayllones, 5A  ·  C.P. 11620 – Jédula – Arcos de la Frontera, Cádiz",
  telefono:  "Telf.: 956 722 123  –  650 912 175",
  email:     "info@jedutec.com  ·  CIF: B11834728",
};
```

---

## Fallback de Logo

Si por algún motivo falla la carga del logo (entorno de test, etc.), ambos archivos
tienen un bloque `try/catch` que muestra el texto "JEDUTEC" en verde corporativo:

```typescript
try {
  doc.addImage(logoJedutecBase64, "PNG", leftMargin, 6, 48, 24);
} catch {
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GREEN_COLOR);
  doc.text("JEDUTEC", leftMargin, 18);
}
```

---

## Coherencia de Color entre App y PDFs

| Elemento | Color HEX | RGB |
|----------|-----------|-----|
| Número de albarán (PDF) | `#257700` | `rgb(37, 119, 0)` |
| "FACTURA XXXX" header (PDF) | `#257700` | `rgb(37, 119, 0)` |
| Importe TOTAL factura (PDF) | `#257700` | `rgb(37, 119, 0)` |
| Color primario app (CSS) | `#257700` | `hsl(101 100% 23%)` |

Todos los acentos de color en la interfaz y en los documentos generados
usan el mismo verde corporativo de Jedutec.
