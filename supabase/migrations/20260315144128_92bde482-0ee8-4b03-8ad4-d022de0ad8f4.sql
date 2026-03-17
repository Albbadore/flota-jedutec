
CREATE TABLE public."flota_general_catalogo" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL,
  valor text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tipo, valor)
);

ALTER TABLE public."flota_general_catalogo" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública flota_general_catalogo" ON public."flota_general_catalogo" FOR SELECT TO public USING (true);
CREATE POLICY "Insertar flota_general_catalogo" ON public."flota_general_catalogo" FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Eliminar flota_general_catalogo" ON public."flota_general_catalogo" FOR DELETE TO public USING (true);
