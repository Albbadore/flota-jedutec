
-- Add horas_espera to albaranes
ALTER TABLE public."Urbexcon_albaranes" ADD COLUMN IF NOT EXISTS horas_espera numeric DEFAULT NULL;

-- Prices table: origin/destination -> price
CREATE TABLE IF NOT EXISTS public."Urbexcon_precios" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  origen text NOT NULL,
  destino text NOT NULL,
  precio numeric NOT NULL,
  precio_hora_espera numeric DEFAULT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(origen, destino)
);

ALTER TABLE public."Urbexcon_precios" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública Urbexcon_precios" ON public."Urbexcon_precios" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_precios" ON public."Urbexcon_precios" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_precios" ON public."Urbexcon_precios" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_precios" ON public."Urbexcon_precios" FOR DELETE USING (true);

-- Invoices table
CREATE TABLE IF NOT EXISTS public."Urbexcon_facturas" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_factura text NOT NULL UNIQUE,
  cliente_id uuid NOT NULL,
  mes integer NOT NULL,
  anio integer NOT NULL,
  base_imponible numeric NOT NULL DEFAULT 0,
  iva_porcentaje numeric NOT NULL DEFAULT 21,
  iva_importe numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(cliente_id, mes, anio)
);

ALTER TABLE public."Urbexcon_facturas" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública Urbexcon_facturas" ON public."Urbexcon_facturas" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_facturas" ON public."Urbexcon_facturas" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_facturas" ON public."Urbexcon_facturas" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_facturas" ON public."Urbexcon_facturas" FOR DELETE USING (true);

-- Invoice line items
CREATE TABLE IF NOT EXISTS public."Urbexcon_factura_lineas" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  factura_id uuid NOT NULL REFERENCES public."Urbexcon_facturas"(id) ON DELETE CASCADE,
  albaran_id uuid NOT NULL,
  descripcion text NOT NULL,
  precio_unitario numeric NOT NULL DEFAULT 0,
  cantidad numeric NOT NULL DEFAULT 1,
  importe numeric NOT NULL DEFAULT 0,
  es_hora_espera boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public."Urbexcon_factura_lineas" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública Urbexcon_factura_lineas" ON public."Urbexcon_factura_lineas" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_factura_lineas" ON public."Urbexcon_factura_lineas" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_factura_lineas" ON public."Urbexcon_factura_lineas" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_factura_lineas" ON public."Urbexcon_factura_lineas" FOR DELETE USING (true);

-- Function to generate invoice number
CREATE OR REPLACE FUNCTION public.generate_factura_number(p_anio integer)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  next_num integer;
BEGIN
  SELECT COALESCE(MAX(
    (split_part(numero_factura, '/', 1))::integer
  ), 0) + 1
  INTO next_num
  FROM public."Urbexcon_facturas"
  WHERE anio = p_anio;
  
  RETURN next_num || '/' || p_anio;
END;
$$;
