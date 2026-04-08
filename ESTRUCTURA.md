# ESTRUCTURA DEL PROYECTO - Flota General

## 1. Estructura de Carpetas

```
Flota_general/
├── .env                           # Variables de entorno (credenciales Supabase)
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── components.json                # Configuracion shadcn/ui
├── vercel.json
├── supabase_flota_general.sql     # Schema completo de la base de datos
│
├── src/
│   ├── main.tsx
│   ├── App.tsx                    # Router principal y layout
│   ├── index.css / App.css
│   │
│   ├── assets/                    # Imagenes y logos
│   │   ├── logo-transportes-almagro.jpg.PNG
│   │   ├── logo-transportes-almagro.png
│   │   ├── logo-transportes-almagro-new.png.png
│   │   └── logo-urbexcon.png
│   │
│   ├── pages/                     # Paginas/rutas de la app
│   │   ├── Index.tsx              # Dashboard principal
│   │   ├── Clientes.tsx
│   │   ├── Obras.tsx
│   │   ├── Albaranes.tsx
│   │   ├── Flota.tsx
│   │   ├── VehiculoPerfil.tsx
│   │   ├── Facturas.tsx
│   │   └── NotFound.tsx
│   │
│   ├── components/
│   │   ├── albaranes/
│   │   │   ├── AlbaranesList.tsx
│   │   │   ├── AlbaranForm.tsx    # Formulario con firma y generacion PDF
│   │   │   ├── AlbaranesFilter.tsx
│   │   │   ├── CatalogoInput.tsx
│   │   │   ├── ObraFormInline.tsx
│   │   │   └── utils/
│   │   │       └── generateAlbaranPDF.ts
│   │   ├── clientes/
│   │   │   ├── ClienteForm.tsx
│   │   │   └── ClientesList.tsx
│   │   ├── obras/
│   │   │   ├── ObraForm.tsx
│   │   │   └── ObrasList.tsx
│   │   ├── dashboard/
│   │   │   └── FlotaAlertas.tsx   # Alertas de mantenimiento
│   │   ├── facturas/
│   │   │   └── utils/
│   │   │       └── generateFacturaPDF.ts
│   │   ├── RoleSwitcher.tsx
│   │   └── ui/                    # 40+ componentes shadcn/ui
│   │
│   ├── contexts/
│   │   └── RoleContext.tsx        # Gestion roles Admin/User
│   │
│   ├── hooks/
│   │   ├── useVehiculos.ts        # CRUD vehiculos y mantenimientos
│   │   ├── useMatriculas.ts
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   │
│   ├── integrations/
│   │   └── supabase/
│   │       ├── client.ts          # Cliente Supabase (auto-generado)
│   │       ├── externalClient.ts  # Cliente con credenciales hardcodeadas
│   │       └── types.ts           # Tipos TypeScript auto-generados
│   │
│   └── lib/
│       └── utils.ts
│
└── supabase/
    ├── config.toml
    ├── functions/
    │   └── enviar-albaran/        # Edge function para envio de albaranes
    └── migrations/
```

---

## 2. Tecnologias Utilizadas

| Categoria | Tecnologia | Version |
|-----------|-----------|---------|
| Framework | React | 18.3.1 |
| Build Tool | Vite | 5.4.19 |
| Lenguaje | TypeScript | 5.8.3 |
| Router | React Router DOM | 6.30.1 |
| UI Components | shadcn/ui + Radix UI | - |
| CSS | Tailwind CSS | 3.4.17 |
| Backend/DB | Supabase | 2.90.1 |
| Server State | TanStack React Query | 5.83.0 |
| Formularios | React Hook Form + Zod | 7.61.1 / 3.25.76 |
| PDF | jsPDF + html2canvas | 3.0.4 / 1.4.1 |
| Firma Digital | react-signature-canvas | 1.1.0-alpha.2 |
| Graficos | Recharts | 2.15.4 |
| Fechas | date-fns | 3.6.0 |
| Iconos | lucide-react | 0.462.0 |
| Notificaciones | Sonner | 1.7.4 |
| Deploy | Vercel | - |

---

## 3. Tablas de Supabase

### Tablas Principales (11)

| Tabla | Descripcion |
|-------|-------------|
| `flota_general_albaranes` | Documentos de transporte / albaran |
| `flota_general_clientes` | Clientes / empresas |
| `flota_general_obras` | Obras / proyectos |
| `flota_general_vehiculos` | Vehiculos de la flota |
| `flota_general_mantenimientos` | Registros de mantenimiento |
| `flota_general_precios` | Precios por origen-destino |
| `flota_general_facturas` | Facturas |
| `flota_general_factura_lineas` | Lineas de factura |
| `flota_general_catalogo` | Valores de catalogos (lugares, etc.) |
| `flota_general_tipos_revision_custom` | Tipos de revision personalizados |
| `flota_general_tipos_vehiculo_custom` | Tipos de vehiculo personalizados |

### Tablas Adicionales (en schema, no en codigo activo)

| Tabla | Descripcion |
|-------|-------------|
| `flota_general_registros_asistencia` | Registros de asistencia |
| `flota_general_trabajadores_externos` | Trabajadores externos |
| `flota_general_trabajadores_propios` | Trabajadores propios |

### Funciones SQL (2)

| Funcion | Descripcion |
|---------|-------------|
| `flota_general_generate_albaran_number()` | Genera numeracion albaranes: DDMMYY_[seq] |
| `flota_general_generate_factura_number(anio)` | Genera numeracion facturas: [num]/[anio] |

### Notas de Seguridad (RLS)
- Todas las tablas tienen Row Level Security (RLS) activado
- Todas las politicas RLS son permisivas (Allow all FOR ALL)

---

## 4. Conexion Supabase

### Credenciales
- **URL:** `https://zokivdvrsgmxoxhxccuj.supabase.co`
- **Clave:** Definida en `.env` como `VITE_SUPABASE_PUBLISHABLE_KEY`

### Archivos de conexion

| Archivo | Descripcion |
|---------|-------------|
| `src/integrations/supabase/client.ts` | Cliente principal (usa .env) |
| `src/integrations/supabase/externalClient.ts` | Cliente con credenciales hardcodeadas |
| `src/integrations/supabase/types.ts` | Tipos TypeScript auto-generados del schema |

**ATENCION:** `externalClient.ts` tiene las credenciales hardcodeadas directamente en el codigo. Para Jedutec se deberan usar nuevas credenciales en `.env`.

---

## 5. Archivos que Necesitan Modificacion

### Prioridad 1 - Referencias a tablas (111 ocurrencias en 16 archivos)

| Archivo | Tablas referenciadas |
|---------|---------------------|
| `src/components/albaranes/AlbaranesList.tsx` | albaranes, clientes, obras |
| `src/components/albaranes/AlbaranForm.tsx` | catalogo, clientes, obras, albaranes |
| `src/components/albaranes/CatalogoInput.tsx` | catalogo |
| `src/components/albaranes/ObraFormInline.tsx` | obras |
| `src/components/albaranes/utils/generateAlbaranPDF.ts` | clientes, obras |
| `src/components/clientes/ClienteForm.tsx` | clientes |
| `src/components/clientes/ClientesList.tsx` | clientes |
| `src/components/obras/ObraForm.tsx` | clientes, obras |
| `src/components/obras/ObrasList.tsx` | obras |
| `src/components/dashboard/FlotaAlertas.tsx` | mantenimientos |
| `src/components/facturas/utils/generateFacturaPDF.ts` | facturas, factura_lineas |
| `src/pages/Facturas.tsx` | todas las tablas de facturacion |
| `src/pages/VehiculoPerfil.tsx` | vehiculos, mantenimientos |
| `src/pages/Flota.tsx` | vehiculos |
| `src/hooks/useVehiculos.ts` | vehiculos, mantenimientos, tipos_revision_custom |
| `src/integrations/supabase/types.ts` | Tipos de todas las tablas (archivo completo) |

### Prioridad 2 - Schema de base de datos

| Archivo | Cambios necesarios |
|---------|-------------------|
| `supabase_flota_general.sql` | Renombrar tablas, funciones y politicas RLS |

### Prioridad 3 - Credenciales y configuracion

| Archivo | Cambios necesarios |
|---------|-------------------|
| `.env` | Nueva URL y claves de Supabase de Jedutec |
| `src/integrations/supabase/externalClient.ts` | Usar variables de entorno (no hardcoded) |
| `package.json` | Nombre del proyecto (opcional) |

### Prioridad 4 - Branding y contenido visual

| Archivo | Cambios necesarios |
|---------|-------------------|
| `src/pages/Index.tsx` | Titulo "Gestion Flota", nombre empresa, logo |
| `src/assets/` | Sustituir logos actuales por logo Jedutec |
| `src/components/albaranes/utils/generateAlbaranPDF.ts` | Datos empresa en PDF albaranes |
| `src/components/facturas/utils/generateFacturaPDF.ts` | Datos empresa en PDF facturas |
| `src/index.css` o `tailwind.config.ts` | Colores corporativos Jedutec |

---

## 6. Tablas a Renombrar (flota_general_ -> jedutec_)

| Tabla Original | Tabla Nueva |
|----------------|-------------|
| `flota_general_albaranes` | `jedutec_albaranes` |
| `flota_general_clientes` | `jedutec_clientes` |
| `flota_general_obras` | `jedutec_obras` |
| `flota_general_vehiculos` | `jedutec_vehiculos` |
| `flota_general_mantenimientos` | `jedutec_mantenimientos` |
| `flota_general_precios` | `jedutec_precios` |
| `flota_general_facturas` | `jedutec_facturas` |
| `flota_general_factura_lineas` | `jedutec_factura_lineas` |
| `flota_general_catalogo` | `jedutec_catalogo` |
| `flota_general_tipos_revision_custom` | `jedutec_tipos_revision_custom` |
| `flota_general_tipos_vehiculo_custom` | `jedutec_tipos_vehiculo_custom` |
| `flota_general_registros_asistencia` | `jedutec_registros_asistencia` |
| `flota_general_trabajadores_externos` | `jedutec_trabajadores_externos` |
| `flota_general_trabajadores_propios` | `jedutec_trabajadores_propios` |

---

## 7. Datos de Empresa a Actualizar (Jedutec)

```
JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.
C/ Ayllones, 5A
C.P. 11620 - Jedula - Arcos de la Frontera, Cadiz (Espana)
Telf.: 956722123 - 650 912 175
E-mail: info@jedutec.com
CIF: B11834728
Web: https://jedutec.com
```

---

## 8. Resumen del Impacto de Cambios

| Tipo de Cambio | Cantidad | Archivos afectados | Dificultad |
|---------------|----------|--------------------|------------|
| Nombres de tablas en codigo | 111 referencias | 16 archivos | Alta |
| Tablas en schema SQL | 14 tablas | 1 archivo SQL | Media |
| Funciones SQL | 2 funciones | 1 archivo SQL | Media |
| Politicas RLS | 11 politicas | 1 archivo SQL | Media |
| Tipos TypeScript | Archivo completo | types.ts | Alta (auto-generado) |
| Credenciales Supabase | 2 archivos | client.ts, externalClient.ts | Baja |
| Branding y textos | Multiple | Index.tsx, PDF templates | Baja |
| Logo y assets | 4 imagenes | src/assets/ | Baja |
| Colores CSS | Paleta completa | index.css / tailwind.config.ts | Media |
