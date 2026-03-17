
-- Add shared transport fields to albaranes
ALTER TABLE public."Urbexcon_albaranes"
  ADD COLUMN IF NOT EXISTS origen_compartido text,
  ADD COLUMN IF NOT EXISTS destino_compartido text;

-- Add shared transport price to precios
ALTER TABLE public."Urbexcon_precios"
  ADD COLUMN IF NOT EXISTS precio_compartido numeric;
