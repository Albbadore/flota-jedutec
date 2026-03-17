
-- Function to generate albaran number as DDMMYY_N (resets daily)
CREATE OR REPLACE FUNCTION public.generate_albaran_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  date_prefix text;
  next_num integer;
BEGIN
  date_prefix := to_char(CURRENT_DATE, 'DDMMYY');
  
  SELECT COALESCE(MAX(
    CASE 
      WHEN numero_albaran LIKE date_prefix || '_%' 
      THEN (split_part(numero_albaran, '_', 2))::integer 
      ELSE 0 
    END
  ), 0) + 1
  INTO next_num
  FROM public."flota_general_albaranes"
  WHERE numero_albaran LIKE date_prefix || '_%';
  
  RETURN date_prefix || '_' || next_num;
END;
$$;

-- Update default to use the new function
ALTER TABLE public."flota_general_albaranes" 
ALTER COLUMN numero_albaran SET DEFAULT public.generate_albaran_number();
