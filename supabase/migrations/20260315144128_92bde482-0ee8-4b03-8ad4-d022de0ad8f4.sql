
CREATE TABLE public."Urbexcon_catalogo" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL,
  valor text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tipo, valor)
);

ALTER TABLE public."Urbexcon_catalogo" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública Urbexcon_catalogo" ON public."Urbexcon_catalogo" FOR SELECT TO public USING (true);
CREATE POLICY "Insertar Urbexcon_catalogo" ON public."Urbexcon_catalogo" FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Eliminar Urbexcon_catalogo" ON public."Urbexcon_catalogo" FOR DELETE TO public USING (true);
