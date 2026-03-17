-- Crear enum para roles de trabajadores
CREATE TYPE public.tipo_trabajador AS ENUM ('peon', 'tecnico', 'oficial_1', 'oficial_2', 'oficial_3', 'gruista', 'visita');

-- Tabla de trabajadores propios de la constructora
CREATE TABLE public.trabajadores_propios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  tipo tipo_trabajador NOT NULL DEFAULT 'peon',
  telefono TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabla de trabajadores externos (empresas subcontratadas)
CREATE TABLE public.trabajadores_externos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  empresa TEXT NOT NULL,
  tipo tipo_trabajador NOT NULL DEFAULT 'peon',
  telefono TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabla de registros de asistencia diaria
CREATE TABLE public.registros_asistencia (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  trabajador_propio_id UUID REFERENCES public.trabajadores_propios(id) ON DELETE SET NULL,
  trabajador_externo_id UUID REFERENCES public.trabajadores_externos(id) ON DELETE SET NULL,
  nombre_manual TEXT, -- Para cuando se registra manualmente sin seleccionar trabajador existente
  tipo tipo_trabajador NOT NULL,
  empresa TEXT, -- Para externos
  tarea TEXT, -- Tarea asignada (de planificación o manual)
  es_trabajador_propio BOOLEAN NOT NULL DEFAULT false,
  ausente BOOLEAN NOT NULL DEFAULT false, -- Solo aplica a trabajadores propios
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Constraint para asegurar que al menos uno de los campos de identificación está presente
  CONSTRAINT check_trabajador CHECK (
    trabajador_propio_id IS NOT NULL OR 
    trabajador_externo_id IS NOT NULL OR 
    nombre_manual IS NOT NULL
  )
);

-- Habilitar RLS
ALTER TABLE public.trabajadores_propios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabajadores_externos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registros_asistencia ENABLE ROW LEVEL SECURITY;

-- Políticas públicas para lectura (sin autenticación por ahora para desarrollo)
CREATE POLICY "Lectura pública trabajadores propios" ON public.trabajadores_propios
  FOR SELECT USING (true);

CREATE POLICY "Insertar trabajadores propios" ON public.trabajadores_propios
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Actualizar trabajadores propios" ON public.trabajadores_propios
  FOR UPDATE USING (true);

CREATE POLICY "Lectura pública trabajadores externos" ON public.trabajadores_externos
  FOR SELECT USING (true);

CREATE POLICY "Insertar trabajadores externos" ON public.trabajadores_externos
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Actualizar trabajadores externos" ON public.trabajadores_externos
  FOR UPDATE USING (true);

CREATE POLICY "Lectura pública registros asistencia" ON public.registros_asistencia
  FOR SELECT USING (true);

CREATE POLICY "Insertar registros asistencia" ON public.registros_asistencia
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Actualizar registros asistencia" ON public.registros_asistencia
  FOR UPDATE USING (true);

CREATE POLICY "Eliminar registros asistencia" ON public.registros_asistencia
  FOR DELETE USING (true);

-- Insertar 5 trabajadores propios de prueba
INSERT INTO public.trabajadores_propios (nombre, tipo) VALUES
  ('Trabajador 1', 'oficial_1'),
  ('Trabajador 2', 'peon'),
  ('Trabajador 3', 'tecnico'),
  ('Trabajador 4', 'oficial_2'),
  ('Trabajador 5', 'gruista');