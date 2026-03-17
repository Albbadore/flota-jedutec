-- =============================================================
-- SCRIPT: Crear tablas flota_general_* en Supabase
-- Proyecto: zokivdvrsgmxoxhxccuj
-- IMPORTANTE: Este script NO modifica las tablas Urbexcon_*
-- =============================================================

-- 1. FUNCIONES DE NUMERACIÓN

CREATE OR REPLACE FUNCTION public.flota_general_generate_albaran_number()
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
  FROM public."flota_general_albaranes"
  WHERE fecha_albaran = CURRENT_DATE;
  RETURN today || '_' || seq_num::text;
END;
$$;

CREATE OR REPLACE FUNCTION public.flota_general_generate_factura_number(p_anio integer)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  next_num integer;
BEGIN
  SELECT COALESCE(MAX(CAST(SPLIT_PART(numero_factura, '/', 1) AS integer)), 0) + 1
  INTO next_num
  FROM public."flota_general_facturas"
  WHERE anio = p_anio;
  RETURN next_num::text || '/' || p_anio::text;
END;
$$;

-- 2. CREAR TABLAS

CREATE TABLE IF NOT EXISTS public."flota_general_clientes" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  cif text,
  email text,
  telefono text,
  direccion text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_clientes_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public."flota_general_obras" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  cliente_id uuid REFERENCES public."flota_general_clientes"(id) ON DELETE CASCADE,
  direccion text,
  codigo_oferta text,
  email_contacto text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_obras_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public."flota_general_vehiculos" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  matricula text NOT NULL,
  tipo text DEFAULT 'Camión',
  km_actuales numeric,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_vehiculos_pkey PRIMARY KEY (id),
  CONSTRAINT flota_general_vehiculos_matricula_key UNIQUE (matricula)
);

CREATE TABLE IF NOT EXISTS public."flota_general_mantenimientos" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  vehiculo_id uuid REFERENCES public."flota_general_vehiculos"(id) ON DELETE CASCADE,
  tipo text,
  fecha date,
  km numeric,
  tipo_revision text,
  descripcion text,
  proxima_fecha date,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_mantenimientos_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public."flota_general_tipos_vehiculo_custom" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_tipos_vehiculo_custom_pkey PRIMARY KEY (id),
  CONSTRAINT flota_general_tipos_vehiculo_custom_nombre_key UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS public."flota_general_tipos_revision_custom" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_tipos_revision_custom_pkey PRIMARY KEY (id),
  CONSTRAINT flota_general_tipos_revision_custom_nombre_key UNIQUE (nombre)
);

CREATE TABLE IF NOT EXISTS public."flota_general_precios" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  origen text NOT NULL,
  destino text NOT NULL,
  precio numeric,
  precio_hora_espera numeric,
  precio_compartido numeric,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_precios_pkey PRIMARY KEY (id),
  CONSTRAINT flota_general_precios_origen_destino_key UNIQUE (origen, destino)
);

CREATE TABLE IF NOT EXISTS public."flota_general_albaranes" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  numero_albaran text DEFAULT public.flota_general_generate_albaran_number(),
  fecha_albaran date,
  cliente_id uuid REFERENCES public."flota_general_clientes"(id),
  obra_id uuid REFERENCES public."flota_general_obras"(id),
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
  CONSTRAINT flota_general_albaranes_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public."flota_general_facturas" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  numero_factura text,
  cliente_id uuid REFERENCES public."flota_general_clientes"(id),
  mes integer,
  anio integer,
  base_imponible numeric,
  iva_porcentaje numeric DEFAULT 21,
  iva_importe numeric,
  total numeric,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_facturas_pkey PRIMARY KEY (id),
  CONSTRAINT flota_general_facturas_numero_factura_key UNIQUE (numero_factura)
);

CREATE TABLE IF NOT EXISTS public."flota_general_factura_lineas" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  factura_id uuid REFERENCES public."flota_general_facturas"(id) ON DELETE CASCADE,
  albaran_id uuid,
  descripcion text,
  precio_unitario numeric,
  cantidad numeric,
  importe numeric,
  es_hora_espera boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_factura_lineas_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public."flota_general_catalogo" (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tipo text NOT NULL,
  valor text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT flota_general_catalogo_pkey PRIMARY KEY (id),
  CONSTRAINT flota_general_catalogo_tipo_valor_key UNIQUE (tipo, valor)
);

-- 3. ROW LEVEL SECURITY

ALTER TABLE public."flota_general_clientes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_obras" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_vehiculos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_mantenimientos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_tipos_vehiculo_custom" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_tipos_revision_custom" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_precios" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_albaranes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_facturas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_factura_lineas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."flota_general_catalogo" ENABLE ROW LEVEL SECURITY;

-- RLS Policies (permissive, same as original)
CREATE POLICY "Allow all on flota_general_clientes" ON public."flota_general_clientes" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_obras" ON public."flota_general_obras" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_vehiculos" ON public."flota_general_vehiculos" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_mantenimientos" ON public."flota_general_mantenimientos" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_tipos_vehiculo_custom" ON public."flota_general_tipos_vehiculo_custom" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_tipos_revision_custom" ON public."flota_general_tipos_revision_custom" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_precios" ON public."flota_general_precios" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_albaranes" ON public."flota_general_albaranes" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_facturas" ON public."flota_general_facturas" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_factura_lineas" ON public."flota_general_factura_lineas" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on flota_general_catalogo" ON public."flota_general_catalogo" FOR ALL USING (true) WITH CHECK (true);

-- 4. COPIAR DATOS DESDE TABLAS ORIGINALES

INSERT INTO public."flota_general_clientes" SELECT * FROM public."Urbexcon_clientes" ON CONFLICT DO NOTHING;
INSERT INTO public."flota_general_obras" SELECT * FROM public."Urbexcon_obras" ON CONFLICT DO NOTHING;
INSERT INTO public."flota_general_vehiculos" SELECT * FROM public."Urbexcon_vehiculos" ON CONFLICT DO NOTHING;
INSERT INTO public."flota_general_mantenimientos" SELECT * FROM public."Urbexcon_mantenimientos" ON CONFLICT DO NOTHING;
INSERT INTO public."flota_general_tipos_vehiculo_custom" SELECT * FROM public."Urbexcon_tipos_vehiculo_custom" ON CONFLICT DO NOTHING;
INSERT INTO public."flota_general_tipos_revision_custom" SELECT * FROM public."Urbexcon_tipos_revision_custom" ON CONFLICT DO NOTHING;
INSERT INTO public."flota_general_precios" SELECT * FROM public."Urbexcon_precios" ON CONFLICT DO NOTHING;

-- Para albaranes: insertar sin usar el default de numero_albaran (usar el existente)
INSERT INTO public."flota_general_albaranes" (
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
FROM public."Urbexcon_albaranes"
ON CONFLICT DO NOTHING;

INSERT INTO public."flota_general_facturas" SELECT * FROM public."Urbexcon_facturas" ON CONFLICT DO NOTHING;
INSERT INTO public."flota_general_factura_lineas" SELECT * FROM public."Urbexcon_factura_lineas" ON CONFLICT DO NOTHING;
