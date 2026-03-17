import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2, Phone, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/externalClient";
import { useToast } from "@/components/ui/use-toast";

interface Cliente {
  id: string;
  nombre: string;
  cif: string | null;
  email: string;
  telefono: string | null;
  direccion: string | null;
}

interface ClientesListProps {
  onEdit: (cliente: Cliente) => void;
}

export const ClientesList = ({ onEdit }: ClientesListProps) => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchClientes = async () => {
    try {
      const { data, error } = await supabase
        .from('flota_general_clientes' as any)
        .select('*')
        .order('nombre');

      if (error) throw error;
      setClientes((data as any) || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los clientes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteCliente = async (id: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este cliente?")) return;

    try {
      const { error } = await (supabase
        .from('flota_general_clientes' as any)
        .delete() as any)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Cliente eliminado correctamente",
      });
      
      fetchClientes();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el cliente",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  if (loading) {
    return <div className="text-center p-4">Cargando clientes...</div>;
  }

  if (clientes.length === 0) {
    return (
      <div className="text-center p-8 text-muted-foreground">
        No hay clientes registrados
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>CIF</TableHead>
            <TableHead>Teléfono</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Dirección</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clientes.map((cliente) => (
            <TableRow key={cliente.id}>
              <TableCell className="font-medium">{cliente.nombre}</TableCell>
              <TableCell>{cliente.cif || "—"}</TableCell>
              <TableCell>
                {cliente.telefono && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {cliente.telefono}
                  </div>
                )}
              </TableCell>
              <TableCell>
                {cliente.email && (
                  <div className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {cliente.email}
                  </div>
                )}
              </TableCell>
              <TableCell className="truncate max-w-[200px]">{cliente.direccion}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(cliente)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteCliente(cliente.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
