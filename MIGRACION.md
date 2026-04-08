# Guia de Migracion de Base de Datos - Jedutec

## Resumen

Este documento describe el proceso para crear las tablas de Supabase para
**JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.** a partir de la estructura de la demo base.

- **Prefijo original:** `flota_general_`
- **Prefijo nuevo:** `jedutec_`
- **Script:** `migracion_jedutec.sql`

---

## Tabla de Correspondencia

| Tabla Original | Tabla Nueva | Descripcion |
|----------------|-------------|-------------|
| `flota_general_clientes` | `jedutec_clientes` | Clientes y empresas |
| `flota_general_obras` | `jedutec_obras` | Obras y proyectos |
| `flota_general_vehiculos` | `jedutec_vehiculos` | Flota de vehiculos |
| `flota_general_mantenimientos` | `jedutec_mantenimientos` | Registros de mantenimiento |
| `flota_general_tipos_vehiculo_custom` | `jedutec_tipos_vehiculo_custom` | Tipos de vehiculo personalizados |
| `flota_general_tipos_revision_custom` | `jedutec_tipos_revision_custom` | Tipos de revision personalizados |
| `flota_general_precios` | `jedutec_precios` | Precios por origen-destino |
| `flota_general_albaranes` | `jedutec_albaranes` | Documentos de transporte |
| `flota_general_facturas` | `jedutec_facturas` | Facturas emitidas |
| `flota_general_factura_lineas` | `jedutec_factura_lineas` | Lineas de detalle de facturas |
| `flota_general_catalogo` | `jedutec_catalogo` | Catalogo de valores (lugares, materiales) |

**Total: 11 tablas**

---

## Funciones SQL Renombradas

| Funcion Original | Funcion Nueva | Descripcion |
|-----------------|---------------|-------------|
| `flota_general_generate_albaran_number()` | `jedutec_generate_albaran_number()` | Genera numero de albaran: DDMMYY_N |
| `flota_general_generate_factura_number(anio)` | `jedutec_generate_factura_number(anio)` | Genera numero de factura: N/AAAA |

---

## Estructura del Script SQL

El archivo `migracion_jedutec.sql` esta organizado en 6 secciones:

| Seccion | Contenido | Obligatorio |
|---------|-----------|-------------|
| 1 | Funciones de numeracion automatica | Si |
| 2 | Creacion de tablas (11 tablas) | Si |
| 3 | Activacion de Row Level Security (RLS) | Si |
| 4 | Politicas RLS permisivas | Si |
| 5 | Copia de datos desde `flota_general_*` | **Opcional** (comentado) |
| 6 | Consultas de verificacion post-migracion | **Opcional** (comentado) |

---

## Instrucciones de Ejecucion

### Opcion A: Instalacion nueva (base de datos limpia de Jedutec)

Esta es la opcion recomendada para produccion.

1. Acceder al **SQL Editor** del proyecto Supabase de Jedutec
2. Abrir el archivo `migracion_jedutec.sql`
3. Ejecutar **solo las secciones 1 a 4** (desde el inicio hasta el primer bloque `/* ... */`)
4. Verificar el resultado con las consultas de la Seccion 6

### Opcion B: Migracion con datos de prueba desde la demo

Solo si se quiere trasladar datos existentes de `flota_general_*` al proyecto de Jedutec.
Requiere que ambos proyectos esten en el **mismo proyecto Supabase**.

1. Ejecutar las secciones 1 a 4
2. Descomentar los INSERT de la **Seccion 5** que se necesiten
3. Ejecutar los INSERT (respetan el orden de dependencias entre tablas)
4. Verificar con las consultas de la Seccion 6

### Opcion C: Proyectos Supabase separados

Si Jedutec tiene su propio proyecto Supabase independiente:

1. Ejecutar las secciones 1 a 4 en el proyecto de Jedutec
2. Exportar datos del proyecto original con `pg_dump` o mediante CSV desde Supabase
3. Importar los datos en el nuevo proyecto

---

## Orden de Dependencias (Foreign Keys)

El script respeta el orden de creacion para que las FK funcionen correctamente:

```
jedutec_clientes          (independiente)
  └── jedutec_obras       (FK -> clientes)
jedutec_vehiculos         (independiente)
  └── jedutec_mantenimientos  (FK -> vehiculos)
jedutec_tipos_vehiculo_custom  (independiente)
jedutec_tipos_revision_custom  (independiente)
jedutec_precios           (independiente)
jedutec_albaranes         (FK -> clientes, obras)
  ← usa funcion jedutec_generate_albaran_number()
jedutec_facturas          (FK -> clientes)
  ← usa funcion jedutec_generate_factura_number()
  └── jedutec_factura_lineas  (FK -> facturas)
jedutec_catalogo          (independiente)
```

---

## Verificacion Post-Migracion

Descomentar y ejecutar la Seccion 6 del script para confirmar:

1. **Tablas creadas:** Deben aparecer las 11 tablas con 0 registros (si es instalacion limpia)
2. **Funciones creadas:** `jedutec_generate_albaran_number` y `jedutec_generate_factura_number`
3. **Politicas RLS:** 11 politicas "Allow all" activas, una por tabla

---

## Proximos Pasos Tras la Migracion

Una vez ejecutado el script SQL, el siguiente paso es actualizar el codigo de la aplicacion:

1. **Actualizar referencias en el codigo** (16 archivos):
   - Sustituir `flota_general_` por `jedutec_` en todas las queries
   - Actualizar `src/integrations/supabase/types.ts` con los nuevos tipos
2. **Actualizar credenciales** en `.env`:
   - `VITE_SUPABASE_URL` → URL del proyecto Supabase de Jedutec
   - `VITE_SUPABASE_PUBLISHABLE_KEY` → Clave del proyecto de Jedutec
3. **Actualizar `externalClient.ts`** para usar variables de entorno

---

## Notas Importantes

- El script usa `CREATE TABLE IF NOT EXISTS` → es seguro ejecutarlo multiples veces
- Las politicas RLS son permisivas (`FOR ALL USING (true)`) igual que en la demo
- Los datos de la demo (Urbexcon_*) NO se migran automaticamente; solo se ofrece
  la opcion de copiar desde `flota_general_*` si se necesita
- La columna `numero_albaran` usa un DEFAULT que llama a la funcion SQL;
  por eso los INSERT de la Seccion 5 especifican las columnas explicitamente
  para evitar conflictos con ese DEFAULT al copiar datos existentes
