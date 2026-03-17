import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Edit, Save, X, Truck, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useVehiculos } from "@/hooks/useVehiculos";
import { useRole } from "@/contexts/RoleContext";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { supabase } from "@/integrations/supabase/externalClient";
import { toast } from "sonner";

const TIPOS_VEHICULO_BASE = ["Camión", "Furgoneta", "Remolque", "Trailer", "Otro"];

const useTiposVehiculoCustom = () => {
  const [customTipos, setCustomTipos] = useState<string[]>([]);

  const fetchCustomTipos = async () => {
    const { data } = await supabase
      .from("flota_general_tipos_vehiculo_custom" as any)
      .select("nombre")
      .order("nombre");
    if (data) setCustomTipos((data as any[]).map((d) => d.nombre));
  };

  const addCustomTipo = async (nombre: string) => {
    const { error } = await supabase
      .from("flota_general_tipos_vehiculo_custom" as any)
      .insert([{ nombre }] as any);
    if (!error) {
      setCustomTipos((prev) => [...prev, nombre].sort());
    }
    return !error;
  };

  useEffect(() => {
    fetchCustomTipos();
  }, []);

  const allTipos = [
    ...TIPOS_VEHICULO_BASE.filter((t) => t !== "Otro"),
    ...customTipos,
    "Otro",
  ];

  return { allTipos, addCustomTipo };
};

const Flota = () => {
  const navigate = useNavigate();
  const { vehiculos, addVehiculo, removeVehiculo, updateVehiculo, isLoading } = useVehiculos();
  const { isAdmin } = useRole();
  const { allTipos, addCustomTipo } = useTiposVehiculoCustom();
  const [newMatricula, setNewMatricula] = useState("");
  const [newTipo, setNewTipo] = useState("Camión");
  const [newCustomTipo, setNewCustomTipo] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMatricula, setEditMatricula] = useState("");
  const [editTipo, setEditTipo] = useState("");
  const [editCustomTipo, setEditCustomTipo] = useState("");

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Solo los administradores pueden acceder a la gestión de flota.
            </p>
            <Button className="w-full mt-4" onClick={() => navigate("/")}>Volver al inicio</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const resolveType = async (tipo: string, customTipo: string) => {
    if (tipo !== "Otro") return tipo;
    const trimmed = customTipo.trim();
    if (!trimmed) {
      toast.error("Escribe el tipo de vehículo personalizado");
      return null;
    }
    await addCustomTipo(trimmed);
    return trimmed;
  };

  const handleAdd = async () => {
    if (!newMatricula.trim()) return;
    const resolved = await resolveType(newTipo, newCustomTipo);
    if (!resolved) return;
    try {
      await addVehiculo.mutateAsync({ matricula: newMatricula, tipo: resolved });
      setNewMatricula("");
      setNewTipo("Camión");
      setNewCustomTipo("");
      toast.success("Vehículo añadido correctamente");
    } catch {
      toast.error("Error al añadir vehículo (¿matrícula duplicada?)");
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editMatricula.trim()) return;
    const resolved = await resolveType(editTipo, editCustomTipo);
    if (!resolved) return;
    try {
      await updateVehiculo.mutateAsync({ id, matricula: editMatricula, tipo: resolved });
      setEditingId(null);
      setEditCustomTipo("");
      toast.success("Vehículo actualizado");
    } catch {
      toast.error("Error al actualizar");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Eliminar este vehículo y todo su historial?")) {
      await removeVehiculo.mutateAsync(id);
      toast.success("Vehículo eliminado");
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <nav className="border-b border-border bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4 mr-1 sm:mr-2" />Volver
              </Button>
              <h1 className="text-lg sm:text-xl font-semibold">Flota</h1>
            </div>
            <RoleSwitcher />
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Vehículos de la Flota
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-2 mb-6">
              <Input
                placeholder="Nueva matrícula (ej: 1234-ABC)"
                value={newMatricula}
                onChange={(e) => setNewMatricula(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                className="flex-1"
              />
              <Select value={newTipo} onValueChange={(v) => { setNewTipo(v); if (v !== "Otro") setNewCustomTipo(""); }}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Tipo de vehículo" />
                </SelectTrigger>
                <SelectContent className="bg-popover z-50">
                  {allTipos.map((tipo) => (
                    <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {newTipo === "Otro" && (
                <Input
                  placeholder="Escribe el tipo..."
                  value={newCustomTipo}
                  onChange={(e) => setNewCustomTipo(e.target.value)}
                  className="w-full md:w-[180px]"
                />
              )}
              <Button onClick={handleAdd} disabled={addVehiculo.isPending}>
                <Plus className="h-4 w-4 mr-2" />Añadir
              </Button>
            </div>

            {isLoading ? (
              <p className="text-center text-muted-foreground py-8">Cargando vehículos...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Matrícula</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Km</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vehiculos.map((vehiculo) => (
                    <TableRow key={vehiculo.id}>
                      <TableCell>
                        {editingId === vehiculo.id ? (
                          <Input value={editMatricula} onChange={(e) => setEditMatricula(e.target.value)} className="max-w-xs" />
                        ) : (
                          <span className="font-mono">{vehiculo.matricula}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {editingId === vehiculo.id ? (
                          <div className="flex gap-2">
                            <Select value={editTipo} onValueChange={(v) => { setEditTipo(v); if (v !== "Otro") setEditCustomTipo(""); }}>
                              <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
                              <SelectContent className="bg-popover z-50">
                                {allTipos.map((tipo) => (
                                  <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {editTipo === "Otro" && (
                              <Input
                                placeholder="Tipo..."
                                value={editCustomTipo}
                                onChange={(e) => setEditCustomTipo(e.target.value)}
                                className="w-[120px]"
                              />
                            )}
                          </div>
                        ) : (
                          <span>{vehiculo.tipo}</span>
                        )}
                      </TableCell>
                      <TableCell>{(vehiculo.km_actuales || 0).toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        {editingId === vehiculo.id ? (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                              <X className="h-4 w-4" />
                            </Button>
                            <Button size="sm" onClick={() => handleSaveEdit(vehiculo.id)}>
                              <Save className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => navigate(`/flota/${vehiculo.id}`)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => { setEditingId(vehiculo.id); setEditMatricula(vehiculo.matricula); setEditTipo(vehiculo.tipo); }}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDelete(vehiculo.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            {!isLoading && vehiculos.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No hay vehículos registrados</p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Flota;
