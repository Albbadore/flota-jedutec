
-- Create flota_general_trabajadores_propios
CREATE TABLE public.flota_general_trabajadores_propios (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo tipo_trabajador NOT NULL DEFAULT 'peon'::tipo_trabajador,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  nombre text NOT NULL,
  telefono text
);

ALTER TABLE public.flota_general_trabajadores_propios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública urbexcon trabajadores propios" ON public.flota_general_trabajadores_propios FOR SELECT USING (true);
CREATE POLICY "Insertar urbexcon trabajadores propios" ON public.flota_general_trabajadores_propios FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar urbexcon trabajadores propios" ON public.flota_general_trabajadores_propios FOR UPDATE USING (true);

-- Create flota_general_trabajadores_externos
CREATE TABLE public.flota_general_trabajadores_externos (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo tipo_trabajador NOT NULL DEFAULT 'peon'::tipo_trabajador,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  nombre text NOT NULL,
  empresa text NOT NULL,
  telefono text
);

ALTER TABLE public.flota_general_trabajadores_externos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública urbexcon trabajadores externos" ON public.flota_general_trabajadores_externos FOR SELECT USING (true);
CREATE POLICY "Insertar urbexcon trabajadores externos" ON public.flota_general_trabajadores_externos FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar urbexcon trabajadores externos" ON public.flota_general_trabajadores_externos FOR UPDATE USING (true);

-- Create flota_general_registros_asistencia
CREATE TABLE public.flota_general_registros_asistencia (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  trabajador_propio_id uuid REFERENCES public.flota_general_trabajadores_propios(id),
  trabajador_externo_id uuid REFERENCES public.flota_general_trabajadores_externos(id),
  tipo tipo_trabajador NOT NULL,
  es_trabajador_propio boolean NOT NULL DEFAULT false,
  ausente boolean NOT NULL DEFAULT false,
  tarea text,
  empresa text,
  nombre_manual text
);

ALTER TABLE public.flota_general_registros_asistencia ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública urbexcon registros asistencia" ON public.flota_general_registros_asistencia FOR SELECT USING (true);
CREATE POLICY "Insertar urbexcon registros asistencia" ON public.flota_general_registros_asistencia FOR INSERT WITH CHECK (true);
CREATE POLICY "Actualizar urbexcon registros asistencia" ON public.flota_general_registros_asistencia FOR UPDATE USING (true);
CREATE POLICY "Eliminar urbexcon registros asistencia" ON public.flota_general_registros_asistencia FOR DELETE USING (true);

-- Copy data from trabajadores_propios
INSERT INTO public.flota_general_trabajadores_propios (id, tipo, created_at, nombre, telefono)
SELECT id, tipo, created_at, nombre, telefono FROM public.trabajadores_propios;
