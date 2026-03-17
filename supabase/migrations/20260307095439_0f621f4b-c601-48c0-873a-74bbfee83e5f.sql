
-- Create a sequence for correlative albaran numbers
CREATE SEQUENCE IF NOT EXISTS public.urbexcon_albaran_seq START 1;

-- Update default to use correlative numbers
ALTER TABLE public."Urbexcon_albaranes" 
ALTER COLUMN numero_albaran SET DEFAULT nextval('public.urbexcon_albaran_seq')::text;
