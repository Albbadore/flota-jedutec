import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import SignatureCanvas from "react-signature-canvas";
import { supabase } from "@/integrations/supabase/externalClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Save, Send, Trash2, PenTool, Plus, User, Truck, Package, Clock, ArrowLeftRight } from "lucide-react";
import { ClienteForm } from "@/components/clientes/ClienteForm";
import { ObraFormInline } from "./ObraFormInline";
import { CatalogoInput } from "./CatalogoInput";
import { useRole } from "@/contexts/RoleContext";
import { useMatriculas } from "@/hooks/useMatriculas";
import { supabase as cloudSupabase } from "@/integrations/supabase/client";

const albaranSchema = z.object({
  cliente_id: z.string().min(1, "Selecciona un cliente"),
  obra_id: z.string().min(1, "Selecciona una obra"),
  matricula_camion: z.string().min(1, "La matrícula es obligatoria"),
  cantidad: z.number().min(1, "La cantidad mínima es 1"),
  material: z.string().optional(),
  descripcion_servicio: z.string().optional(),
  origen: z.string().optional(),
  destino: z.string().optional(),
  observaciones: z.string().optional(),
  horas_espera: z.number().optional(),
  origen_compartido: z.string().optional(),
  destino_compartido: z.string().optional(),
});

type AlbaranFormData = z.infer<typeof albaranSchema>;

interface AlbaranFormProps {
  albaran?: any;
  onClose: () => void;
}

export function AlbaranForm({ albaran, onClose }: AlbaranFormProps) {
  const [clientes, setClientes] = useState<any[]>([]);
  const [obras, setObras] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [firmado, setFirmado] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(albaran?.firma_base64 || null);
  const [showClienteDialog, setShowClienteDialog] = useState(false);
  const [showObraDialog, setShowObraDialog] = useState(false);
  const [porteCompartido, setPorteCompartido] = useState(false);
  const [descripcionManual, setDescripcionManual] = useState(!!albaran?.descripcion_servicio);
  const sigCanvas = useRef<SignatureCanvas>(null);
  const { isAdmin } = useRole();
  const { vehiculos } = useMatriculas();

  const form = useForm<AlbaranFormData>({
    resolver: zodResolver(albaranSchema),
    defaultValues: {
      cliente_id: albaran?.cliente_id || "",
      obra_id: albaran?.obra_id || "",
      matricula_camion: albaran?.matricula_camion || "",
      cantidad: albaran?.cantidad || 1,
      material: albaran?.material || "",
      descripcion_servicio: albaran?.descripcion_servicio || "",
      origen: albaran?.origen || "",
      destino: albaran?.destino || "",
      observaciones: albaran?.observaciones || "",
      horas_espera: albaran?.horas_espera || undefined,
      origen_compartido: albaran?.origen_compartido || "",
      destino_compartido: albaran?.destino_compartido || "",
    }
  });

  const selectedClienteId = form.watch("cliente_id");

  useEffect(() => {
    fetchClientes();
    if (albaran?.firmado) {
      setFirmado(true);
    }
    setSignatureDataUrl(albaran?.firma_base64 || null);
    if (albaran?.origen_compartido || albaran?.destino_compartido) {
      setPorteCompartido(true);
    }
  }, [albaran]);

  // Save new catalog values to DB after successful submit
  const saveCatalogValues = async (data: AlbaranFormData) => {
    const entries: { tipo: string; valor: string }[] = [];
    const addEntry = (tipo: string, val?: string) => {
      if (val && val.trim().length > 2 && !/^\d+$/.test(val.trim())) {
        entries.push({ tipo, valor: val.trim().toUpperCase() });
      }
    };
    addEntry("lugar", data.origen);
    addEntry("lugar", data.destino);
    addEntry("lugar", data.origen_compartido);
    addEntry("lugar", data.destino_compartido);
    addEntry("material", data.material);
    for (const entry of entries) {
      await cloudSupabase
        .from("flota_general_catalogo")
        .upsert(entry, { onConflict: "tipo,valor", ignoreDuplicates: true });
    }
  };

  // Auto-fill descripcion_servicio when material changes
  const materialValue = form.watch("material");
  useEffect(() => {
    if (!descripcionManual && materialValue) {
      form.setValue("descripcion_servicio", `TRANSPORTE DE ${materialValue.toUpperCase()}`);
    }
  }, [materialValue, descripcionManual]);

  useEffect(() => {
    if (selectedClienteId) {
      fetchObrasByCliente(selectedClienteId);
    } else {
      setObras([]);
    }
  }, [selectedClienteId]);

  const fetchClientes = async () => {
    const { data } = await supabase.from('flota_general_clientes' as any).select('id, nombre, direccion, telefono, email').order('nombre') as any;
    setClientes(data || []);
  };

  const fetchObrasByCliente = async (clienteId: string) => {
    const { data } = await supabase
      .from('flota_general_obras' as any)
      .select('id, nombre, direccion')
      .eq('cliente_id', clienteId)
      .order('nombre') as any;
    setObras(data || []);
    
    const currentObraId = form.getValues("obra_id");
    if (currentObraId && data && !data.some((obra: any) => obra.id === currentObraId)) {
      form.setValue("obra_id", "");
    }
  };

  const sigContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = sigContainerRef.current;
    const canvas = sigCanvas.current;
    if (!container || !canvas) return;

    const resizeCanvas = () => {
      const canvasEl = canvas.getCanvas();
      const rect = container.getBoundingClientRect();
      canvasEl.width = rect.width;
      canvasEl.height = rect.height;
      canvas.clear();
      setFirmado(false);
    };

    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const clearSignature = () => {
    sigCanvas.current?.clear();
    setFirmado(false);
    setSignatureDataUrl(null);
  };

  const handleSignatureEnd = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      setFirmado(true);
      setSignatureDataUrl(sigCanvas.current.toDataURL());
    }
  };

  const handleClienteCreated = () => {
    setShowClienteDialog(false);
    fetchClientes();
    toast.success("Cliente creado. Selecciónalo de la lista.");
  };

  const handleObraCreated = () => {
    setShowObraDialog(false);
    if (selectedClienteId) {
      fetchObrasByCliente(selectedClienteId);
    }
    toast.success("Obra creada. Selecciónala de la lista.");
  };

  const onSubmit = async (data: AlbaranFormData) => {
    setLoading(true);
    try {
      let firmaBase64 = signatureDataUrl;
      if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
        firmaBase64 = sigCanvas.current.toDataURL();
      }

      const albaranData: any = {
        cliente_id: data.cliente_id,
        obra_id: data.obra_id,
        matricula_camion: data.matricula_camion,
        cantidad: data.cantidad && data.cantidad >= 1 ? data.cantidad : 1,
        material: data.material || null,
        descripcion_servicio: data.descripcion_servicio || null,
        origen: data.origen || null,
        destino: data.destino || null,
        observaciones: data.observaciones || null,
        horas_espera: data.horas_espera || null,
        origen_compartido: porteCompartido ? (data.origen_compartido || null) : null,
        destino_compartido: porteCompartido ? (data.destino_compartido || null) : null,
        firmado: Boolean(firmaBase64),
        firma_base64: firmaBase64,
      };

      if (albaran) {
        albaranData.numero_albaran = albaran.numero_albaran;
        const { error } = await (supabase
          .from('flota_general_albaranes' as any)
          .update(albaranData) as any)
          .eq('id', albaran.id);
        if (error) throw error;

        toast.success("Albarán actualizado correctamente");
      } else {
        const newAlbaranId = crypto.randomUUID();
        // Generate numero_albaran client-side as fallback
        const today = new Date();
        const datePrefix = `${String(today.getDate()).padStart(2, '0')}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getFullYear()).slice(-2)}`;

        // Try to get next number from existing albaranes
        const { data: existingAlbs } = await supabase
          .from('flota_general_albaranes' as any)
          .select('numero_albaran')
          .like('numero_albaran', `${datePrefix}_%`) as any;

        const maxNum = (existingAlbs || []).reduce((max: number, a: any) => {
          const parts = (a.numero_albaran || '').split('_');
          const n = parseInt(parts[1]) || 0;
          return n > max ? n : max;
        }, 0);

        const numeroAlbaran = `${datePrefix}_${maxNum + 1}`;

        const { error } = await (supabase
          .from('flota_general_albaranes' as any)
          .insert({
            ...albaranData,
            id: newAlbaranId,
            numero_albaran: numeroAlbaran,
            fecha_albaran: today.toISOString().split('T')[0],
            enviado: false,
          } as any) as any);
        if (error) throw error;

        toast.success("Albarán creado correctamente");
      }
      
      // Save catalog values for future suggestions
      await saveCatalogValues(data);
      
      onClose();
    } catch (error: any) {
      toast.error("Error al guardar albarán: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEnviarAlbaran = async () => {
    const hasSignature = Boolean(signatureDataUrl) || Boolean(sigCanvas.current && !sigCanvas.current.isEmpty()) || Boolean(albaran?.firma_base64);
    if (!hasSignature) {
      toast.error("El albarán debe estar firmado antes de poder enviarlo");
      return;
    }

    const formData = form.getValues();
    await onSubmit(formData);

    try {
      const albaranId = albaran?.id;
      if (albaranId) {
        const { error } = await supabase.functions.invoke('enviar-albaran', {
          body: { albaranId }
        });
        if (error) throw error;
        toast.success("Albarán enviado por email correctamente");
      }
    } catch (error: any) {
      toast.error("Error al enviar albarán: " + error.message);
    }
  };

  const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
    <span className="flex items-center gap-1">
      {children}
      <span className="text-destructive">*</span>
    </span>
  );

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          {/* DATOS CLIENTE + MATRÍCULA + OBRA */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-primary" />
                Datos del Albarán
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="cliente_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel><RequiredLabel>Cliente</RequiredLabel></FormLabel>
                    <div className="flex gap-2">
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Selecciona un cliente" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clientes.map((cliente: any) => (
                            <SelectItem key={cliente.id} value={cliente.id}>{cliente.nombre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isAdmin && (
                        <Button type="button" variant="outline" size="icon" onClick={() => setShowClienteDialog(true)} title="Crear nuevo cliente">
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="matricula_camion" render={({ field }) => (
                  <FormItem>
                    <FormLabel><RequiredLabel>Matrícula</RequiredLabel></FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona matrícula" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vehiculos.map((vehiculo) => (
                          <SelectItem key={vehiculo.matricula} value={vehiculo.matricula}>
                            {vehiculo.matricula} {vehiculo.tipo && `(${vehiculo.tipo})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="obra_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel><RequiredLabel>Obra</RequiredLabel></FormLabel>
                    <div className="flex gap-2">
                      <Select onValueChange={field.onChange} value={field.value} disabled={!selectedClienteId}>
                        <FormControl>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder={!selectedClienteId ? "Primero selecciona cliente" : obras.length === 0 ? "No hay obras" : "Selecciona obra"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {obras.map((obra: any) => (
                            <SelectItem key={obra.id} value={obra.id}>{obra.nombre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button type="button" variant="outline" size="icon" onClick={() => setShowObraDialog(true)} disabled={!selectedClienteId} title="Crear nueva obra">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          {/* DATOS DEL SERVICIO */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5 text-primary" />
                Datos del Servicio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="cantidad" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cantidad</FormLabel>
                    <FormControl>
                      <Input type="number" min="1" placeholder="1" {...field} value={field.value ?? 1} onChange={(e) => {
                        const val = e.target.value ? parseFloat(e.target.value) : 1;
                        field.onChange(val < 1 ? 1 : val);
                      }} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="material" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material</FormLabel>
                    <FormControl>
                      <CatalogoInput
                        tipo="material"
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Ej: Mezclas, Arena, Grava..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="descripcion_servicio" render={({ field }) => (
                <FormItem>
                  <FormLabel>Trabajos Realizados</FormLabel>
                  <FormControl>
                    <Textarea placeholder="TRANSPORTE DE..." className="min-h-[80px] uppercase" {...field} onChange={(e) => {
                      setDescripcionManual(true);
                      field.onChange(e.target.value.toUpperCase());
                    }} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="origen" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Origen</FormLabel>
                    <FormControl>
                      <CatalogoInput
                        tipo="lugar"
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Lugar de origen"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="destino" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destino</FormLabel>
                    <FormControl>
                      <CatalogoInput
                        tipo="lugar"
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Lugar de destino"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Porte Compartido */}
              <div className="border border-border rounded-lg p-4 space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="porte_compartido" 
                    checked={porteCompartido}
                    onCheckedChange={(checked) => {
                      setPorteCompartido(!!checked);
                      if (!checked) {
                        form.setValue("origen_compartido", "");
                        form.setValue("destino_compartido", "");
                      }
                    }}
                  />
                  <label htmlFor="porte_compartido" className="text-sm font-medium flex items-center gap-2 cursor-pointer">
                    <ArrowLeftRight className="h-4 w-4 text-primary" />
                    Porte Compartido
                  </label>
                </div>
                {porteCompartido && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="origen_compartido" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Origen Compartido</FormLabel>
                        <FormControl>
                          <CatalogoInput
                            tipo="lugar"
                            value={field.value || ""}
                            onChange={field.onChange}
                            placeholder="Origen del porte compartido"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="destino_compartido" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Destino Compartido</FormLabel>
                        <FormControl>
                          <CatalogoInput
                            tipo="lugar"
                            value={field.value || ""}
                            onChange={field.onChange}
                            placeholder="Destino del porte compartido"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                )}
              </div>

              <FormField control={form.control} name="observaciones" render={({ field }) => (
                <FormItem>
                  <FormLabel>Observaciones</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Observaciones adicionales..." className="min-h-[60px] uppercase" {...field} onChange={(e) => field.onChange(e.target.value.toUpperCase())} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="horas_espera" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Horas de Espera
                  </FormLabel>
                  <FormControl>
                    <Input type="number" step="0.5" placeholder="0" {...field} value={field.value || ""} onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* FIRMA */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenTool className="h-5 w-5" />
                V.° B.° Cliente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div ref={sigContainerRef} className="border border-dashed border-border rounded-lg p-2 w-full h-[200px]">
                <SignatureCanvas
                  ref={sigCanvas}
                  onEnd={handleSignatureEnd}
                  canvasProps={{
                    className: 'signature-canvas w-full h-full border border-muted rounded bg-background'
                  }}
                />
              </div>
              <div className="flex gap-2 mt-2">
                <Button type="button" variant="outline" size="sm" onClick={clearSignature}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Limpiar
                </Button>
              </div>
              {firmado && (
                <p className="text-sm text-success mt-2">✓ Firma registrada</p>
              )}
              
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? "Guardando..." : "Guardar"}
            </Button>
            <Button 
              type="button" 
              onClick={handleEnviarAlbaran}
              disabled={loading || (!firmado && !albaran?.firmado)}
              variant="secondary"
            >
              <Send className="h-4 w-4 mr-2" />
              Enviar por Email
            </Button>
          </div>
        </form>
      </Form>

      {/* Dialog para crear cliente */}
      <Dialog open={showClienteDialog} onOpenChange={setShowClienteDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nuevo Cliente</DialogTitle>
          </DialogHeader>
          <ClienteForm onSuccess={handleClienteCreated} onCancel={() => setShowClienteDialog(false)} />
        </DialogContent>
      </Dialog>

      {/* Dialog para crear obra */}
      <Dialog open={showObraDialog} onOpenChange={setShowObraDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nueva Obra</DialogTitle>
          </DialogHeader>
          <ObraFormInline clienteId={selectedClienteId} onSuccess={handleObraCreated} onCancel={() => setShowObraDialog(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
