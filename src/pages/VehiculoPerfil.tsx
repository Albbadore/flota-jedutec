import { useState, useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Truck, Wrench, Shield, Gauge, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useVehiculos, useMantenimientos, useTiposRevisionCustom } from "@/hooks/useVehiculos";
import { useRole } from "@/contexts/RoleContext";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/externalClient";

const TIPOS_REVISION_BASE = ["Cambio aceite", "Frenos", "Neumáticos", "Filtros", "Revisión general", "Otro"];

function addMonths(date: Date, months: number): string {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split("T")[0];
}

function isProximaFechaCercana(fecha: string): boolean {
  const diff = new Date(fecha).getTime() - Date.now();
  return diff >= 0 && diff <= 30 * 24 * 60 * 60 * 1000;
}

function MantenimientoTable({ registros, onDelete, formatDate, showTipoRevision }: {
  registros: Array<{ id: string; fecha: string; km: number | null; tipo_revision: string | null; descripcion: string | null; proxima_fecha: string | null }>;
  onDelete?: (id: string) => void;
  formatDate: (d: string | null) => string;
  showTipoRevision?: boolean;
}) {
  if (registros.length === 0) {
    return <p className="text-center text-muted-foreground py-8">No hay registros</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Fecha</TableHead>
          {showTipoRevision && <TableHead>Tipo</TableHead>}
          <TableHead>Km</TableHead>
          <TableHead>Descripción</TableHead>
          <TableHead>Próxima fecha</TableHead>
          {onDelete && <TableHead className="text-right">Acciones</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {registros.map((r) => (
          <TableRow key={r.id}>
            <TableCell>{formatDate(r.fecha)}</TableCell>
            {showTipoRevision && (
              <TableCell>
                <Badge variant="secondary">{r.tipo_revision || "—"}</Badge>
              </TableCell>
            )}
            <TableCell>{r.km ? r.km.toLocaleString() : "—"}</TableCell>
            <TableCell className="max-w-xs truncate">{r.descripcion || "—"}</TableCell>
            <TableCell>
              {r.proxima_fecha ? (
                <Badge variant={isProximaFechaCercana(r.proxima_fecha) ? "destructive" : "outline"}>
                  {formatDate(r.proxima_fecha)}
                </Badge>
              ) : "—"}
            </TableCell>
            {onDelete && (
              <TableCell className="text-right">
                <Button size="sm" variant="outline" onClick={() => onDelete(r.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const VehiculoPerfil = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useRole();
  const { vehiculos, updateVehiculo } = useVehiculos();
  const { mantenimientos, addMantenimiento, deleteMantenimiento } = useMantenimientos(id);
  const { tiposCustom, addTipoCustom } = useTiposRevisionCustom();
  const queryClient = useQueryClient();
  const vehiculo = vehiculos.find((v) => v.id === id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formTipo, setFormTipo] = useState<"revision" | "itv">("revision");
  const [formFecha, setFormFecha] = useState(new Date().toISOString().split("T")[0]);
  const [formKm, setFormKm] = useState("");
  const [formTipoRevision, setFormTipoRevision] = useState("Revisión general");
  const [formDescripcion, setFormDescripcion] = useState("");
  const [formProximaFecha, setFormProximaFecha] = useState(addMonths(new Date(), 6));
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTipoNombre, setCustomTipoNombre] = useState("");

  const [editKm, setEditKm] = useState(false);
  const [newKm, setNewKm] = useState("");

  const [editProximaITV, setEditProximaITV] = useState(false);
  const [nuevaProximaITV, setNuevaProximaITV] = useState("");
  const [editProximaRevision, setEditProximaRevision] = useState(false);
  const [nuevaProximaRevision, setNuevaProximaRevision] = useState("");

  const allTiposRevision = useMemo(() => {
    const base = TIPOS_REVISION_BASE.filter(t => t !== "Otro");
    const merged = [...new Set([...base, ...tiposCustom])];
    merged.sort((a, b) => a.localeCompare(b));
    merged.push("Otro");
    return merged;
  }, [tiposCustom]);

  useEffect(() => {
    if (formFecha) {
      setFormProximaFecha(addMonths(new Date(formFecha), 6));
    }
  }, [formFecha]);

  if (!vehiculo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Vehículo no encontrado</p>
            <Button className="w-full mt-4" onClick={() => navigate("/flota")}>Volver a Flota</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const revisiones = mantenimientos.filter((m) => m.tipo === "revision");
  const itvs = mantenimientos.filter((m) => m.tipo === "itv");

  const handleSubmit = async () => {
    let tipoRevisionFinal = formTipoRevision;

    if (formTipo === "revision" && showCustomInput && customTipoNombre.trim()) {
      tipoRevisionFinal = customTipoNombre.trim();
      try {
        await addTipoCustom.mutateAsync(tipoRevisionFinal);
      } catch {
        // Already exists
      }
    }

    try {
      await addMantenimiento.mutateAsync({
        vehiculo_id: id!,
        tipo: formTipo,
        fecha: formFecha,
        km: formKm ? Number(formKm) : null,
        tipo_revision: formTipo === "revision" ? tipoRevisionFinal : "ITV",
        descripcion: formDescripcion || null,
        proxima_fecha: formProximaFecha || null,
      });

      if (formKm && Number(formKm) > (vehiculo.km_actuales || 0)) {
        await updateVehiculo.mutateAsync({ id: id!, km_actuales: Number(formKm) });
      }

      toast.success(formTipo === "itv" ? "ITV registrada" : "Revisión registrada");
      setDialogOpen(false);
      resetForm();
    } catch {
      toast.error("Error al guardar");
    }
  };

  const resetForm = () => {
    setFormFecha(new Date().toISOString().split("T")[0]);
    setFormKm("");
    setFormTipoRevision("Revisión general");
    setFormDescripcion("");
    setFormProximaFecha(addMonths(new Date(), 6));
    setShowCustomInput(false);
    setCustomTipoNombre("");
  };

  const handleDeleteMantenimiento = async (mId: string) => {
    if (confirm("¿Eliminar este registro?")) {
      await deleteMantenimiento.mutateAsync(mId);
      toast.success("Registro eliminado");
    }
  };

  const handleSaveKm = async () => {
    if (newKm && Number(newKm) >= 0) {
      await updateVehiculo.mutateAsync({ id: id!, km_actuales: Number(newKm) });
      setEditKm(false);
      toast.success("Kilómetros actualizados");
    }
  };

  const handleSaveProximaFecha = async (tipo: "itv" | "revision", fecha: string) => {
    const registros = tipo === "itv" ? itvs : revisiones;
    if (registros.length > 0) {
      const ultimo = registros[0];
      const { error } = await (supabase
        .from("flota_general_mantenimientos" as any)
        .update({ proxima_fecha: fecha } as any) as any)
        .eq("id", ultimo.id);
      if (error) {
        toast.error("Error al actualizar fecha");
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["mantenimientos", id] });
    } else {
      try {
        await addMantenimiento.mutateAsync({
          vehiculo_id: id!,
          tipo,
          fecha: new Date().toISOString().split("T")[0],
          km: null,
          tipo_revision: tipo === "itv" ? "ITV" : "Revisión general",
          descripcion: `Fecha próxima ${tipo === "itv" ? "ITV" : "revisión"} establecida manualmente`,
          proxima_fecha: fecha,
        });
      } catch {
        toast.error("Error al guardar");
        return;
      }
    }
    toast.success("Fecha actualizada");
    if (tipo === "itv") setEditProximaITV(false);
    else setEditProximaRevision(false);
  };

  const formatDateFn = (d: string | null) => {
    if (!d) return "—";
    try { return format(new Date(d), "dd/MM/yyyy", { locale: es }); } catch { return d; }
  };

  const proximaITV = itvs.find((i) => i.proxima_fecha);
  const proximaRevision = revisiones.find((r) => r.proxima_fecha);

  const handleTipoRevisionChange = (value: string) => {
    if (value === "Otro") {
      setShowCustomInput(true);
      setFormTipoRevision("Otro");
    } else {
      setShowCustomInput(false);
      setFormTipoRevision(value);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => navigate("/flota")}>
                <ArrowLeft className="h-4 w-4 mr-2" />Volver
              </Button>
              <h1 className="text-xl font-semibold">Perfil del Vehículo</h1>
            </div>
            <RoleSwitcher />
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8 space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Truck className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold font-mono">{vehiculo.matricula}</h2>
                  <p className="text-muted-foreground">{vehiculo.tipo}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Último kilometraje registrado</p>
                  {editKm ? (
                    <div className="flex items-center gap-2">
                      <Input type="number" value={newKm} onChange={(e) => setNewKm(e.target.value)} className="w-32" />
                      <Button size="sm" onClick={handleSaveKm}>Guardar</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditKm(false)}>✕</Button>
                    </div>
                  ) : (
                    <p className="text-xl font-bold cursor-pointer hover:text-primary transition-colors"
                      onClick={() => { setNewKm(String(vehiculo.km_actuales || 0)); setEditKm(true); }}>
                      <Gauge className="h-4 w-4 inline mr-1" />
                      {(vehiculo.km_actuales || 0).toLocaleString()} km
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Próxima ITV</p>
                    {editProximaITV ? (
                      <div className="flex items-center gap-2 mt-1">
                        <Input type="date" value={nuevaProximaITV} onChange={(e) => setNuevaProximaITV(e.target.value)} className="w-44" />
                        <Button size="sm" onClick={() => handleSaveProximaFecha("itv", nuevaProximaITV)}>Guardar</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditProximaITV(false)}>✕</Button>
                      </div>
                    ) : (
                      <p className="font-semibold">
                        {proximaITV?.proxima_fecha ? formatDateFn(proximaITV.proxima_fecha) : "Sin programar"}
                      </p>
                    )}
                  </div>
                </div>
                {isAdmin && !editProximaITV && (
                  <Button size="sm" variant="ghost" onClick={() => {
                    setNuevaProximaITV(proximaITV?.proxima_fecha || new Date().toISOString().split("T")[0]);
                    setEditProximaITV(true);
                  }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Wrench className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Próxima Revisión</p>
                    {editProximaRevision ? (
                      <div className="flex items-center gap-2 mt-1">
                        <Input type="date" value={nuevaProximaRevision} onChange={(e) => setNuevaProximaRevision(e.target.value)} className="w-44" />
                        <Button size="sm" onClick={() => handleSaveProximaFecha("revision", nuevaProximaRevision)}>Guardar</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditProximaRevision(false)}>✕</Button>
                      </div>
                    ) : (
                      <p className="font-semibold">
                        {proximaRevision?.proxima_fecha ? formatDateFn(proximaRevision.proxima_fecha) : "Sin programar"}
                      </p>
                    )}
                  </div>
                </div>
                {isAdmin && !editProximaRevision && (
                  <Button size="sm" variant="ghost" onClick={() => {
                    setNuevaProximaRevision(proximaRevision?.proxima_fecha || new Date().toISOString().split("T")[0]);
                    setEditProximaRevision(true);
                  }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Historial de Mantenimiento</CardTitle>
              {isAdmin && (
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm"><Plus className="h-4 w-4 mr-2" />Añadir registro</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Nuevo registro de mantenimiento</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Tipo</label>
                        <Select value={formTipo} onValueChange={(v) => setFormTipo(v as "revision" | "itv")}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="revision">Revisión / Mantenimiento</SelectItem>
                            <SelectItem value="itv">ITV</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Fecha</label>
                        <Input type="date" value={formFecha} onChange={(e) => setFormFecha(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Kilómetros</label>
                        <Input type="number" placeholder="Km actuales" value={formKm} onChange={(e) => setFormKm(e.target.value)} />
                      </div>
                      {formTipo === "revision" && (
                        <div>
                          <label className="text-sm font-medium">Tipo de revisión</label>
                          <Select value={formTipoRevision} onValueChange={handleTipoRevisionChange}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {allTiposRevision.map((t) => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {showCustomInput && (
                            <Input
                              className="mt-2"
                              placeholder="Nombre del nuevo tipo de revisión..."
                              value={customTipoNombre}
                              onChange={(e) => setCustomTipoNombre(e.target.value)}
                            />
                          )}
                        </div>
                      )}
                      <div>
                        <label className="text-sm font-medium">Descripción</label>
                        <Textarea placeholder="Detalles de la revisión..." value={formDescripcion} onChange={(e) => setFormDescripcion(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Próxima fecha programada</label>
                        <Input type="date" value={formProximaFecha} onChange={(e) => setFormProximaFecha(e.target.value)} />
                        <p className="text-xs text-muted-foreground mt-1">Por defecto 6 meses después de la fecha de revisión</p>
                      </div>
                      <Button className="w-full" onClick={handleSubmit} disabled={addMantenimiento.isPending}>
                        Guardar registro
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="revisiones">
              <TabsList>
                <TabsTrigger value="revisiones">Revisiones ({revisiones.length})</TabsTrigger>
                <TabsTrigger value="itv">ITV ({itvs.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="revisiones">
                <MantenimientoTable registros={revisiones} onDelete={isAdmin ? handleDeleteMantenimiento : undefined} formatDate={formatDateFn} showTipoRevision />
              </TabsContent>
              <TabsContent value="itv">
                <MantenimientoTable registros={itvs} onDelete={isAdmin ? handleDeleteMantenimiento : undefined} formatDate={formatDateFn} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default VehiculoPerfil;
