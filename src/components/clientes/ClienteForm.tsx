import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/externalClient";
import { useToast } from "@/components/ui/use-toast";

interface Cliente {
  id?: string;
  nombre: string;
  cif: string;
  email: string;
  telefono: string;
  direccion: string;
}

interface ClienteFormProps {
  cliente?: Cliente | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ClienteForm = ({ cliente, onSuccess, onCancel }: ClienteFormProps) => {
  const [formData, setFormData] = useState<Cliente>({
    nombre: "",
    cif: "",
    email: "",
    telefono: "",
    direccion: "",
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (cliente) {
      setFormData(cliente);
    }
  }, [cliente]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (cliente?.id) {
        const { error } = await supabase
          .from('flota_general_clientes' as any)
          .update(formData as any)
          .eq('id', cliente.id);

        if (error) throw error;

        toast({
          title: "Éxito",
          description: "Cliente actualizado correctamente",
        });
      } else {
        const { error } = await supabase
          .from('flota_general_clientes' as any)
          .insert([formData] as any);

        if (error) throw error;

        toast({
          title: "Éxito",
          description: "Cliente creado correctamente",
        });
      }

      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo guardar el cliente",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof Cliente, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre *</Label>
          <Input
            id="nombre"
            value={formData.nombre}
            onChange={(e) => handleChange("nombre", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cif">CIF</Label>
          <Input
            id="cif"
            value={formData.cif}
            onChange={(e) => handleChange("cif", e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            type="tel"
            value={formData.telefono}
            onChange={(e) => handleChange("telefono", e.target.value)}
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

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : cliente?.id ? "Actualizar" : "Crear"}
        </Button>
      </div>
    </form>
  );
};
