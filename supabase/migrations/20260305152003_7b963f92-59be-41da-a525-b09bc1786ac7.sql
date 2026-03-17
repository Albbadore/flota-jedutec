
-- 1. Urbexcon_clientes
CREATE TABLE public."Urbexcon_clientes" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  cif text,
  email text,
  telefono text,
  direccion text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."Urbexcon_clientes" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública Urbexcon_clientes" ON public."Urbexcon_clientes" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_clientes" ON public."Urbexcon_clientes" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_clientes" ON public."Urbexcon_clientes" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_clientes" ON public."Urbexcon_clientes" FOR DELETE USING (true);

-- 2. Urbexcon_obras
CREATE TABLE public."Urbexcon_obras" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  cliente_id uuid REFERENCES public."Urbexcon_clientes"(id) ON DELETE CASCADE NOT NULL,
  direccion text,
  codigo_oferta text,
  email_contacto text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."Urbexcon_obras" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública Urbexcon_obras" ON public."Urbexcon_obras" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_obras" ON public."Urbexcon_obras" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_obras" ON public."Urbexcon_obras" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_obras" ON public."Urbexcon_obras" FOR DELETE USING (true);

-- 3. Urbexcon_albaranes
CREATE TABLE public."Urbexcon_albaranes" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_albaran text NOT NULL DEFAULT ('ALB-' || to_char(now(), 'YYYYMMDD-HH24MISS')),
  fecha_albaran date NOT NULL DEFAULT CURRENT_DATE,
  cliente_id uuid REFERENCES public."Urbexcon_clientes"(id) ON DELETE SET NULL,
  obra_id uuid REFERENCES public."Urbexcon_obras"(id) ON DELETE SET NULL,
  direccion_cliente text,
  nif_cliente text,
  nombre_conductor text,
  dni_conductor text,
  matricula_camion text,
  nombre_cargador text,
  direccion_cargador text,
  nif_cargador text,
  nombre_destinatario text,
  direccion_destinatario text,
  nif_destinatario text,
  origen text,
  destino text,
  cantidad numeric,
  unidades text,
  kg_transportados numeric,
  descripcion_servicio text,
  observaciones text,
  firma_base64 text,
  firmado boolean NOT NULL DEFAULT false,
  enviado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."Urbexcon_albaranes" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública Urbexcon_albaranes" ON public."Urbexcon_albaranes" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_albaranes" ON public."Urbexcon_albaranes" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_albaranes" ON public."Urbexcon_albaranes" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_albaranes" ON public."Urbexcon_albaranes" FOR DELETE USING (true);

-- 4. Urbexcon_vehiculos
CREATE TABLE public."Urbexcon_vehiculos" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  matricula text NOT NULL UNIQUE,
  tipo text NOT NULL DEFAULT 'Camión',
  km_actuales integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."Urbexcon_vehiculos" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública Urbexcon_vehiculos" ON public."Urbexcon_vehiculos" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_vehiculos" ON public."Urbexcon_vehiculos" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_vehiculos" ON public."Urbexcon_vehiculos" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_vehiculos" ON public."Urbexcon_vehiculos" FOR DELETE USING (true);

-- 5. Urbexcon_mantenimientos
CREATE TABLE public."Urbexcon_mantenimientos" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehiculo_id uuid REFERENCES public."Urbexcon_vehiculos"(id) ON DELETE CASCADE NOT NULL,
  tipo text NOT NULL,
  fecha date NOT NULL,
  km integer,
  tipo_revision text,
  descripcion text,
  proxima_fecha date,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."Urbexcon_mantenimientos" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública Urbexcon_mantenimientos" ON public."Urbexcon_mantenimientos" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_mantenimientos" ON public."Urbexcon_mantenimientos" FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar Urbexcon_mantenimientos" ON public."Urbexcon_mantenimientos" FOR UPDATE USING (true);
CREATE POLICY "Eliminar Urbexcon_mantenimientos" ON public."Urbexcon_mantenimientos" FOR DELETE USING (true);

-- 6. Urbexcon_tipos_revision_custom
CREATE TABLE public."Urbexcon_tipos_revision_custom" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."Urbexcon_tipos_revision_custom" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública Urbexcon_tipos_revision_custom" ON public."Urbexcon_tipos_revision_custom" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_tipos_revision_custom" ON public."Urbexcon_tipos_revision_custom" FOR INSERT WITH CHECK (true);

-- 7. Urbexcon_tipos_vehiculo_custom
CREATE TABLE public."Urbexcon_tipos_vehiculo_custom" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public."Urbexcon_tipos_vehiculo_custom" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública Urbexcon_tipos_vehiculo_custom" ON public."Urbexcon_tipos_vehiculo_custom" FOR SELECT USING (true);
CREATE POLICY "Insertar Urbexcon_tipos_vehiculo_custom" ON public."Urbexcon_tipos_vehiculo_custom" FOR INSERT WITH CHECK (true);
