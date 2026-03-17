import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/externalClient";
import { useToast } from "@/components/ui/use-toast";

interface Cliente {
  id: string;
  nombre: string;
}

interface Obra {
  id?: string;
  nombre: string;
  cliente_id: string;
  direccion: string;
  codigo_oferta: string;
  email_contacto: string;
}

interface ObraFormProps {
  obra?: Obra | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ObraForm = ({ obra, onSuccess, onCancel }: ObraFormProps) => {
  const [formData, setFormData] = useState<Obra>({
    nombre: "",
    cliente_id: "",
    direccion: "",
    codigo_oferta: "",
    email_contacto: "",
  });
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchClientes();
    if (obra) {
      setFormData(obra);
    }
  }, [obra]);

  const fetchClientes = async () => {
    try {
      const { data, error } = await supabase
        .from('flota_general_clientes' as any)
        .select('id, nombre')
        .order('nombre');

      if (error) throw error;
      setClientes((data as any) || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los clientes",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (obra?.id) {
        const { error } = await supabase
          .from('flota_general_obras' as any)
          .update(formData as any)
          .eq('id', obra.id);

        if (error) throw error;

        toast({
          title: "Éxito",
          description: "Obra actualizada correctamente",
        });
      } else {
        const { error } = await supabase
          .from('flota_general_obras' as any)
          .insert([formData] as any);

        if (error) throw error;

        toast({
          title: "Éxito",
          description: "Obra creada correctamente",
        });
      }

      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo guardar la obra",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof Obra, value: string) => {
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
          <Label htmlFor="cliente">Cliente *</Label>
          <Select value={formData.cliente_id} onValueChange={(value) => handleChange("cliente_id", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un cliente" />
            </SelectTrigger>
            <SelectContent>
              {clientes.map((cliente) => (
                <SelectItem key={cliente.id} value={cliente.id}>
                  {cliente.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="direccion">Dirección</Label>
          <Input
            id="direccion"
            value={formData.direccion}
            onChange={(e) => handleChange("direccion", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email_contacto">Email de Contacto</Label>
          <Input
            id="email_contacto"
            type="email"
            value={formData.email_contacto}
            onChange={(e) => handleChange("email_contacto", e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="codigo_oferta">Código de Oferta</Label>
        <Input
          id="codigo_oferta"
          value={formData.codigo_oferta}
          onChange={(e) => handleChange("codigo_oferta", e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : obra?.id ? "Actualizar" : "Crear"}
        </Button>
      </div>
    </form>
  );
};
