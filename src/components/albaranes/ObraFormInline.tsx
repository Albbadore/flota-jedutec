import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/externalClient";
import { useToast } from "@/components/ui/use-toast";

interface ObraFormInlineProps {
  clienteId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ObraFormInline = ({ clienteId, onSuccess, onCancel }: ObraFormInlineProps) => {
  const [formData, setFormData] = useState({
    nombre: "",
    direccion: "",
    codigo_oferta: "",
    email_contacto: "",
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('flota_general_obras' as any)
        .insert([{
          ...formData,
          cliente_id: clienteId,
        }] as any);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Obra creada correctamente",
      });

      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la obra",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre de la Obra *</Label>
          <Input
            id="nombre"
            value={formData.nombre}
            onChange={(e) => handleChange("nombre", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="direccion">Dirección</Label>
          <Input
            id="direccion"
            value={formData.direccion}
            onChange={(e) => handleChange("direccion", e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email_contacto">Email de Contacto</Label>
          <Input
            id="email_contacto"
            type="email"
            value={formData.email_contacto}
            onChange={(e) => handleChange("email_contacto", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="codigo_oferta">Código de Oferta</Label>
          <Input
            id="codigo_oferta"
            value={formData.codigo_oferta}
            onChange={(e) => handleChange("codigo_oferta", e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Creando..." : "Crear Obra"}
        </Button>
      </div>
    </form>
  );
};
