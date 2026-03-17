import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface CatalogoInputProps {
  tipo: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function CatalogoInput({ tipo, value, onChange, placeholder, className }: CatalogoInputProps) {
  const [opciones, setOpciones] = useState<{ id: string; valor: string }[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredOpciones, setFilteredOpciones] = useState<{ id: string; valor: string }[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOpciones();
  }, [tipo]);

  useEffect(() => {
    if (value) {
      setFilteredOpciones(
        opciones.filter(o => o.valor.includes(value.toUpperCase()))
      );
    } else {
      setFilteredOpciones(opciones);
    }
  }, [value, opciones]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchOpciones = async () => {
    const { data } = await supabase
      .from("flota_general_catalogo")
      .select("id, valor")
      .eq("tipo", tipo)
      .order("valor");
    setOpciones(data || []);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const { error } = await supabase
      .from("flota_general_catalogo")
      .delete()
      .eq("id", id);
    if (!error) {
      setOpciones(prev => prev.filter(o => o.id !== id));
    }
  };

  const handleSelect = (valor: string) => {
    onChange(valor);
    setShowDropdown(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        onFocus={() => setShowDropdown(true)}
        className={`uppercase ${className || ""}`}
      />
      {showDropdown && filteredOpciones.length > 0 && (
        <div className="absolute z-50 mt-1 w-full max-h-48 overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md">
          {filteredOpciones.map((op) => (
            <div
              key={op.id}
              className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
            >
              <span className="flex-1" onClick={() => handleSelect(op.valor)}>
                {op.valor}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-5 w-5 shrink-0 text-muted-foreground hover:text-destructive"
                onClick={(e) => handleDelete(op.id, e)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
