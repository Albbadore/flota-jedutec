-- =============================================================
-- SCRIPT DE MIGRACION: flota_general_* → jedutec_*
-- Cliente: JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.
-- CIF: B11834728
-- Fecha: 2026-04-08
--
-- INSTRUCCIONES:
--   1. Acceder al SQL Editor de Supabase del proyecto de Jedutec
--   2. Ejecutar este script completo de una sola vez
--   3. Verificar que todas las tablas se crearon correctamente
--   4. Opcionalmente ejecutar el bloque de COPIA DE DATOS (Seccion 5)
--      solo si se desea migrar datos de prueba desde flota_general_
--
-- IMPORTANTE: Este script NO modifica ni elimina las tablas flota_general_*
-- =============================================================


-- =============================================================
-- 1. FUNCIONES DE NUMERACION
-- =============================================================

CREATE OR REPLACE FUNCTION public.jedutec_generate_albaran_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  today text;
  seq_num integer;
BEGIN
  today := to_char(now(), 'DDMMYY');
  SELECT COALESCE(MAX(CAST(SPLIT_PART(numero_albaran, '_', 2) AS integer)), 0) + 1
  INTO seq_num
  FROM public."jedutec_albaranes"
  WHERE fecha_albaran = CURRENT_DATE;
  RETURN today || '_' || seq_num::text;
END;
$$;

CREATE OR REPLACE FUNCTION public.jedutec_generate_factura_number(p_anio integer)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  next_num integer;
BEGIN
  SELECT COALESCE(MAX(CAST(SPLIT_PART(numero_factura, '/', 1) AS integer)), 0) + 1
  INTO next_num
  FROM public."jedutec_facturas"
  WHERE anio = p_anio;
  RETURN next_num::text || '/' || p_anio::text;
END;
$$;


-- =============================================================
-- 2. CREAR TABLAS (en orden para respetar las foreign keys)
-- =============================================================

-- 2.1 Clientes
CREATE TABLE IF NOT EXISTS public."jedutec_clientes" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  cif text,
  email text,
  telefono text,
  direccion text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_clientes_pkey PRIMARY KEY (id)
);

-- 2.2 Obras
CREATE TABLE IF NOT EXISTS public."jedutec_obras" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  cliente_id uuid REFERENCES public."jedutec_clientes"(id) ON DELETE CASCADE,
  direccion text,
  codigo_oferta text,
  email_contacto text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_obras_pkey PRIMARY KEY (id)
);

-- 2.3 Vehiculos
CREATE TABLE IF NOT EXISTS public."jedutec_vehiculos" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  matricula text NOT NULL,
  tipo text DEFAULT 'Camión',
  km_actuales numeric,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_vehiculos_pkey PRIMARY KEY (id),
  CONSTRAINT jedutec_vehiculos_matricula_key UNIQUE (matricula)
);

-- 2.4 Mantenimientos
CREATE TABLE IF NOT EXISTS public."jedutec_mantenimientos" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  vehiculo_id uuid REFERENCES public."jedutec_vehiculos"(id) ON DELETE CASCADE,
  tipo text,
  fecha date,
  km numeric,
  tipo_revision text,
  descripcion text,
  proxima_fecha date,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_mantenimientos_pkey PRIMARY KEY (id)
);

-- 2.5 Tipos de vehiculo personalizados
CREATE TABLE IF NOT EXISTS public."jedutec_tipos_vehiculo_custom" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_tipos_vehiculo_custom_pkey PRIMARY KEY (id),
  CONSTRAINT jedutec_tipos_vehiculo_custom_nombre_key UNIQUE (nombre)
);

-- 2.6 Tipos de revision personalizados
CREATE TABLE IF NOT EXISTS public."jedutec_tipos_revision_custom" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_tipos_revision_custom_pkey PRIMARY KEY (id),
  CONSTRAINT jedutec_tipos_revision_custom_nombre_key UNIQUE (nombre)
);

-- 2.7 Precios por origen-destino
CREATE TABLE IF NOT EXISTS public."jedutec_precios" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  origen text NOT NULL,
  destino text NOT NULL,
  precio numeric,
  precio_hora_espera numeric,
  precio_compartido numeric,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_precios_pkey PRIMARY KEY (id),
  CONSTRAINT jedutec_precios_origen_destino_key UNIQUE (origen, destino)
);

-- 2.8 Albaranes
-- NOTA: La funcion jedutec_generate_albaran_number() debe existir antes que esta tabla
CREATE TABLE IF NOT EXISTS public."jedutec_albaranes" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  numero_albaran text DEFAULT public.jedutec_generate_albaran_number(),
  fecha_albaran date,
  cliente_id uuid REFERENCES public."jedutec_clientes"(id),
  obra_id uuid REFERENCES public."jedutec_obras"(id),
  cantidad numeric,
  kg_transportados numeric,
  material text,
  matricula_camion text,
  origen text,
  destino text,
  origen_compartido text,
  destino_compartido text,
  descripcion_servicio text,
  observaciones text,
  horas_espera numeric,
  unidades numeric,
  nombre_conductor text,
  dni_conductor text,
  nombre_cargador text,
  direccion_cargador text,
  nif_cargador text,
  nombre_destinatario text,
  direccion_destinatario text,
  nif_destinatario text,
  direccion_cliente text,
  nif_cliente text,
  firmado boolean,
  enviado boolean,
  created_at timestamp with time zone DEFAULT now(),
  firma_base64 text,
  CONSTRAINT jedutec_albaranes_pkey PRIMARY KEY (id)
);

-- 2.9 Facturas
CREATE TABLE IF NOT EXISTS public."jedutec_facturas" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  numero_factura text,
  cliente_id uuid REFERENCES public."jedutec_clientes"(id),
  mes integer,
  anio integer,
  base_imponible numeric,
  iva_porcentaje numeric DEFAULT 21,
  iva_importe numeric,
  total numeric,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_facturas_pkey PRIMARY KEY (id),
  CONSTRAINT jedutec_facturas_numero_factura_key UNIQUE (numero_factura)
);

-- 2.10 Lineas de factura
CREATE TABLE IF NOT EXISTS public."jedutec_factura_lineas" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  factura_id uuid REFERENCES public."jedutec_facturas"(id) ON DELETE CASCADE,
  albaran_id uuid,
  descripcion text,
  precio_unitario numeric,
  cantidad numeric,
  importe numeric,
  es_hora_espera boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_factura_lineas_pkey PRIMARY KEY (id)
);

-- 2.11 Catalogo (lugares, tipos de material, etc.)
CREATE TABLE IF NOT EXISTS public."jedutec_catalogo" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tipo text NOT NULL,
  valor text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT jedutec_catalogo_pkey PRIMARY KEY (id),
  CONSTRAINT jedutec_catalogo_tipo_valor_key UNIQUE (tipo, valor)
);


-- =============================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- =============================================================

ALTER TABLE public."jedutec_clientes"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_obras"                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_vehiculos"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_mantenimientos"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_tipos_vehiculo_custom" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_tipos_revision_custom" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_precios"               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_albaranes"             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_facturas"              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_factura_lineas"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."jedutec_catalogo"              ENABLE ROW LEVEL SECURITY;


-- =============================================================
-- 4. POLITICAS RLS (permissive, igual que el original)
-- =============================================================

CREATE POLICY "Allow all on jedutec_clientes"
  ON public."jedutec_clientes" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_obras"
  ON public."jedutec_obras" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_vehiculos"
  ON public."jedutec_vehiculos" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_mantenimientos"
  ON public."jedutec_mantenimientos" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_tipos_vehiculo_custom"
  ON public."jedutec_tipos_vehiculo_custom" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_tipos_revision_custom"
  ON public."jedutec_tipos_revision_custom" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_precios"
  ON public."jedutec_precios" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_albaranes"
  ON public."jedutec_albaranes" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_facturas"
  ON public."jedutec_facturas" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_factura_lineas"
  ON public."jedutec_factura_lineas" FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on jedutec_catalogo"
  ON public."jedutec_catalogo" FOR ALL USING (true) WITH CHECK (true);


-- =============================================================
-- 5. COPIA DE DATOS DESDE flota_general_* (OPCIONAL)
--
-- Ejecutar SOLO si se quiere migrar datos existentes de la demo.
-- Si la instalacion es nueva (base de datos limpia), omitir
-- esta seccion completa.
--
-- DESCOMENTA los INSERT que necesites:
-- =============================================================

/*

-- Clientes
INSERT INTO public."jedutec_clientes"
  SELECT * FROM public."flota_general_clientes"
ON CONFLICT DO NOTHING;

-- Obras (depende de clientes)
INSERT INTO public."jedutec_obras"
  SELECT * FROM public."flota_general_obras"
ON CONFLICT DO NOTHING;

-- Vehiculos
INSERT INTO public."jedutec_vehiculos"
  SELECT * FROM public."flota_general_vehiculos"
ON CONFLICT DO NOTHING;

-- Mantenimientos (depende de vehiculos)
INSERT INTO public."jedutec_mantenimientos"
  SELECT * FROM public."flota_general_mantenimientos"
ON CONFLICT DO NOTHING;

-- Tipos de vehiculo personalizados
INSERT INTO public."jedutec_tipos_vehiculo_custom"
  SELECT * FROM public."flota_general_tipos_vehiculo_custom"
ON CONFLICT DO NOTHING;

-- Tipos de revision personalizados
INSERT INTO public."jedutec_tipos_revision_custom"
  SELECT * FROM public."flota_general_tipos_revision_custom"
ON CONFLICT DO NOTHING;

-- Precios por origen-destino
INSERT INTO public."jedutec_precios"
  SELECT * FROM public."flota_general_precios"
ON CONFLICT DO NOTHING;

-- Albaranes (insercion explicita de columnas para evitar conflicto con el DEFAULT del numero_albaran)
INSERT INTO public."jedutec_albaranes" (
  id, numero_albaran, fecha_albaran, cliente_id, obra_id, cantidad, kg_transportados,
  material, matricula_camion, origen, destino, origen_compartido, destino_compartido,
  descripcion_servicio, observaciones, horas_espera, unidades, nombre_conductor,
  dni_conductor, nombre_cargador, direccion_cargador, nif_cargador, nombre_destinatario,
  direccion_destinatario, nif_destinatario, direccion_cliente, nif_cliente,
  firmado, enviado, created_at, firma_base64
)
SELECT
  id, numero_albaran, fecha_albaran, cliente_id, obra_id, cantidad, kg_transportados,
  material, matricula_camion, origen, destino, origen_compartido, destino_compartido,
  descripcion_servicio, observaciones, horas_espera, unidades, nombre_conductor,
  dni_conductor, nombre_cargador, direccion_cargador, nif_cargador, nombre_destinatario,
  direccion_destinatario, nif_destinatario, direccion_cliente, nif_cliente,
  firmado, enviado, created_at, firma_base64
FROM public."flota_general_albaranes"
ON CONFLICT DO NOTHING;

-- Facturas (depende de clientes)
INSERT INTO public."jedutec_facturas"
  SELECT * FROM public."flota_general_facturas"
ON CONFLICT DO NOTHING;

-- Lineas de factura (depende de facturas)
INSERT INTO public."jedutec_factura_lineas"
  SELECT * FROM public."flota_general_factura_lineas"
ON CONFLICT DO NOTHING;

-- Catalogo
INSERT INTO public."jedutec_catalogo"
  SELECT * FROM public."flota_general_catalogo"
ON CONFLICT DO NOTHING;

*/


-- =============================================================
-- 6. VERIFICACION POST-MIGRACION
--
-- Ejecuta estas consultas para confirmar que todo se creo bien:
-- =============================================================

/*

-- Contar registros en cada tabla jedutec_
SELECT 'jedutec_clientes'              AS tabla, COUNT(*) AS registros FROM public."jedutec_clientes"
UNION ALL
SELECT 'jedutec_obras',                           COUNT(*) FROM public."jedutec_obras"
UNION ALL
SELECT 'jedutec_vehiculos',                       COUNT(*) FROM public."jedutec_vehiculos"
UNION ALL
SELECT 'jedutec_mantenimientos',                  COUNT(*) FROM public."jedutec_mantenimientos"
UNION ALL
SELECT 'jedutec_tipos_vehiculo_custom',           COUNT(*) FROM public."jedutec_tipos_vehiculo_custom"
UNION ALL
SELECT 'jedutec_tipos_revision_custom',           COUNT(*) FROM public."jedutec_tipos_revision_custom"
UNION ALL
SELECT 'jedutec_precios',                         COUNT(*) FROM public."jedutec_precios"
UNION ALL
SELECT 'jedutec_albaranes',                       COUNT(*) FROM public."jedutec_albaranes"
UNION ALL
SELECT 'jedutec_facturas',                        COUNT(*) FROM public."jedutec_facturas"
UNION ALL
SELECT 'jedutec_factura_lineas',                  COUNT(*) FROM public."jedutec_factura_lineas"
UNION ALL
SELECT 'jedutec_catalogo',                        COUNT(*) FROM public."jedutec_catalogo"
ORDER BY tabla;

-- Verificar que las funciones existen
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_name LIKE 'jedutec_%'
  AND routine_schema = 'public';

-- Verificar politicas RLS
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename LIKE 'jedutec_%'
ORDER BY tablename;

*/
