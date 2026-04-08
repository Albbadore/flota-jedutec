# Cambios de Base de Datos - Adaptacion Jedutec

## Resumen

Actualizacion de todas las referencias de tablas Supabase en el codigo fuente.

- **Cambio:** Prefijo `flota_general_` → `jedutec_`
- **Fecha:** 2026-04-08
- **Archivos modificados:** 16
- **Referencias actualizadas:** 111

---

## Archivos Modificados

| Archivo | Referencias actualizadas | Tablas involucradas |
|---------|:------------------------:|---------------------|
| `src/integrations/supabase/types.ts` | 28 | Todas (tipos TypeScript) |
| `src/pages/Facturas.tsx` | 34 | clientes, facturas, albaranes, obras, precios, factura_lineas |
| `src/hooks/useVehiculos.ts` | 11 | vehiculos, mantenimientos, tipos_revision_custom |
| `src/components/obras/ObrasList.tsx` | 5 | obras, clientes |
| `src/components/albaranes/AlbaranesList.tsx` | 5 | albaranes, clientes, obras |
| `src/components/albaranes/AlbaranForm.tsx` | 6 | catalogo, clientes, obras, albaranes |
| `src/components/albaranes/utils/generateAlbaranPDF.ts` | 4 | clientes, obras (interfaces y accesos) |
| `src/components/facturas/utils/generateFacturaPDF.ts` | 4 | clientes, obras (interfaces y accesos) |
| `src/components/obras/ObraForm.tsx` | 3 | clientes, obras |
| `src/components/albaranes/CatalogoInput.tsx` | 2 | catalogo |
| `src/components/clientes/ClienteForm.tsx` | 2 | clientes |
| `src/components/clientes/ClientesList.tsx` | 2 | clientes |
| `src/pages/Flota.tsx` | 2 | vehiculos |
| `src/components/albaranes/ObraFormInline.tsx` | 1 | obras |
| `src/components/dashboard/FlotaAlertas.tsx` | 1 | mantenimientos |
| `src/pages/VehiculoPerfil.tsx` | 1 | vehiculos |
| **TOTAL** | **111** | |

---

## Detalle por Tipo de Cambio

### Queries Supabase (`.from(...)`)

Todos los `.from("flota_general_*")` actualizados a `.from("jedutec_*")`:

```typescript
// ANTES
supabase.from('flota_general_clientes')
supabase.from('flota_general_obras')
supabase.from('flota_general_vehiculos')
supabase.from('flota_general_mantenimientos')
supabase.from('flota_general_albaranes')
supabase.from('flota_general_facturas')
supabase.from('flota_general_factura_lineas')
supabase.from('flota_general_precios')
supabase.from('flota_general_catalogo')
supabase.from('flota_general_tipos_revision_custom')

// DESPUES
supabase.from('jedutec_clientes')
supabase.from('jedutec_obras')
supabase.from('jedutec_vehiculos')
supabase.from('jedutec_mantenimientos')
supabase.from('jedutec_albaranes')
supabase.from('jedutec_facturas')
supabase.from('jedutec_factura_lineas')
supabase.from('jedutec_precios')
supabase.from('jedutec_catalogo')
supabase.from('jedutec_tipos_revision_custom')
```

### Joins con notacion de punto (`.select("*, tabla(columna)")`)

```typescript
// ANTES
.select("*, flota_general_vehiculos(matricula, tipo)")

// DESPUES
.select("*, jedutec_vehiculos(matricula, tipo)")
```

### Accesos a datos en objetos resultado

```typescript
// ANTES
albaran.flota_general_clientes?.nombre
albaran.flota_general_obras?.nombre

// DESPUES
albaran.jedutec_clientes?.nombre
albaran.jedutec_obras?.nombre
```

### Tipos TypeScript (`src/integrations/supabase/types.ts`)

Las definiciones de tipo del Database schema actualizadas:

```typescript
// ANTES
Database['public']['Tables']['flota_general_clientes']['Row']
// DESPUES
Database['public']['Tables']['jedutec_clientes']['Row']
```

---

## Tablas Renombradas (referencia rapida)

| Nombre anterior | Nombre actual |
|-----------------|---------------|
| `flota_general_albaranes` | `jedutec_albaranes` |
| `flota_general_catalogo` | `jedutec_catalogo` |
| `flota_general_clientes` | `jedutec_clientes` |
| `flota_general_factura_lineas` | `jedutec_factura_lineas` |
| `flota_general_facturas` | `jedutec_facturas` |
| `flota_general_mantenimientos` | `jedutec_mantenimientos` |
| `flota_general_obras` | `jedutec_obras` |
| `flota_general_precios` | `jedutec_precios` |
| `flota_general_tipos_revision_custom` | `jedutec_tipos_revision_custom` |
| `flota_general_tipos_vehiculo_custom` | `jedutec_tipos_vehiculo_custom` |
| `flota_general_vehiculos` | `jedutec_vehiculos` |

---

## Verificacion

```bash
# Confirmar que no quedan referencias antiguas en src/
grep -rl "flota_general_" src/
# Resultado esperado: sin salida (0 archivos)

# Confirmar presencia de nuevas referencias
grep -rl "jedutec_" src/ | wc -l
# Resultado esperado: 16 archivos
```

---

## Archivos NO modificados (sin referencias a tablas)

Los siguientes archivos no tenian referencias a tablas y no requirieron cambios:

- `src/App.tsx`
- `src/main.tsx`
- `src/contexts/RoleContext.tsx`
- `src/components/RoleSwitcher.tsx`
- `src/integrations/supabase/client.ts`
- `src/integrations/supabase/externalClient.ts`
- `src/hooks/useMatriculas.ts`
- `src/pages/Index.tsx`
- `src/pages/Clientes.tsx`
- `src/pages/Obras.tsx`
- `src/pages/Albaranes.tsx`
- `src/pages/NotFound.tsx`
- Todos los componentes `src/components/ui/*`

---

## Proximos Pasos

Con el codigo actualizado, los siguientes pasos pendientes son:

1. **Ejecutar `migracion_jedutec.sql`** en el proyecto Supabase de Jedutec
2. **Actualizar `.env`** con las credenciales del proyecto Supabase de Jedutec
3. **Actualizar `src/integrations/supabase/externalClient.ts`** para usar variables de entorno
4. **Adaptacion visual:** colores corporativos, logo e informacion de empresa en PDFs
5. **Seccion Alquiler de Cubas** en el dashboard
