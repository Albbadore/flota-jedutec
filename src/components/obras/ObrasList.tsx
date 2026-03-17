import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/externalClient";
import { useToast } from "@/components/ui/use-toast";
import { useRole } from "@/contexts/RoleContext";

interface Obra {
  id: string;
  nombre: string;
  direccion: string | null;
  codigo_oferta: string | null;
  email_contacto: string | null;
  cliente_id: string;
   flota_general_clientes: {
    nombre: string;
  } | null;
}

interface ObrasListProps {
  onEdit: (obra: Obra) => void;
}

export const ObrasList = ({ onEdit }: ObrasListProps) => {
  const [obras, setObras] = useState<Obra[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isAdmin } = useRole();

  const fetchObras = async () => {
    try {
      const { data, error } = await supabase
        .from('flota_general_obras' as any)
        .select(`
          *,
          flota_general_clientes(nombre)
        `)
        .order('nombre');

      if (error) throw error;
      setObras((data as any) || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las obras",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteObra = async (id: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar esta obra?")) return;

    try {
      const { error } = await (supabase
        .from('flota_general_obras' as any)
        .delete() as any)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Obra eliminada correctamente",
      });
      
      fetchObras();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la obra",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchObras();
  }, []);

  if (loading) {
    return <div className="text-center p-4">Cargando obras...</div>;
  }

  if (obras.length === 0) {
    return (
      <div className="text-center p-8 text-muted-foreground">
        No hay obras registradas
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Dirección</TableHead>
            <TableHead>Email Contacto</TableHead>
            <TableHead>Código Oferta</TableHead>
            {isAdmin && <TableHead className="text-right">Acciones</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {obras.map((obra) => (
            <TableRow key={obra.id}>
              <TableCell className="font-medium">{obra.nombre}</TableCell>
              <TableCell>{obra.flota_general_clientes?.nombre}</TableCell>
              <TableCell>
                {obra.direccion && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span className="truncate max-w-[200px]">{obra.direccion}</span>
                  </div>
                )}
              </TableCell>
              <TableCell>{obra.email_contacto}</TableCell>
              <TableCell>{obra.codigo_oferta}</TableCell>
              {isAdmin && (
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(obra)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteObra(obra.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
