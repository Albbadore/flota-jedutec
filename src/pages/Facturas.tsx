import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/externalClient";
import logoUrbexcon from "@/assets/logo-urbexcon.png";
import { useRole } from "@/contexts/RoleContext";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { FileText, Download, ArrowLeft, Euro, Trash2, Pencil, Plus, MapPin } from "lucide-react";
import { generateFacturaPDF, generateFacturaConAlbaranesPDF } from "@/components/facturas/utils/generateFacturaPDF";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

interface LineaFactura {
  albaran_id: string;
  numero_albaran: string;
  fecha: string;
  origen: string;
  destino: string;
  obra_nombre: string;
  descripcion: string;
  precio_unitario: number;
  cantidad: number;
  importe: number;
  es_hora_espera: boolean;
  horas_espera?: number;
  precio_hora_espera?: number;
  importe_espera?: number;
  es_compartido?: boolean;
  origen_compartido?: string;
  destino_compartido?: string;
  precio_compartido?: number;
  importe_compartido?: number;
}

const Facturas = () => {
  const { isAdmin } = useRole();
  const [clientes, setClientes] = useState<any[]>([]);
  const [selectedCliente, setSelectedCliente] = useState("");
  const [selectedMes, setSelectedMes] = useState("");
  const [selectedAnio, setSelectedAnio] = useState(new Date().getFullYear().toString());
  const [lineas, setLineas] = useState<LineaFactura[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPriceDialog, setShowPriceDialog] = useState(false);
  const [pendingPriceIndex, setPendingPriceIndex] = useState<number | null>(null);
  const [newPrice, setNewPrice] = useState("");
  const [newWaitPrice, setNewWaitPrice] = useState("");
  const [newSharedPrice, setNewSharedPrice] = useState("");
  const [facturaGenerada, setFacturaGenerada] = useState(false);
  const [clienteData, setClienteData] = useState<any>(null);
  const [existingFacturas, setExistingFacturas] = useState<any[]>([]);
  
  // Precios state
  const [precios, setPrecios] = useState<any[]>([]);
  const [editingPrecio, setEditingPrecio] = useState<any>(null);
  const [precioForm, setPrecioForm] = useState({ origen: "", destino: "", precio: "", precio_hora_espera: "", precio_compartido: "" });
  const [showPrecioForm, setShowPrecioForm] = useState(false);

  // Historial edit state
  const [editingFactura, setEditingFactura] = useState<any>(null);
  const [editLineas, setEditLineas] = useState<any[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    fetchClientes();
    fetchExistingFacturas();
    fetchPrecios();
  }, []);

  const fetchClientes = async () => {
    const { data } = await supabase.from('flota_general_clientes' as any).select('*').order('nombre') as any;
    setClientes(data || []);
  };

  const fetchExistingFacturas = async () => {
    const { data: facturasData } = await supabase
      .from('flota_general_facturas' as any)
      .select('*')
      .order('created_at', { ascending: false }) as any;
    
    if (!facturasData || facturasData.length === 0) {
      setExistingFacturas([]);
      return;
    }

    // Fetch clientes separately
    const clienteIds = [...new Set(facturasData.map((f: any) => f.cliente_id).filter(Boolean))];
    const { data: clientesData } = await supabase
      .from('flota_general_clientes' as any)
      .select('id, nombre, cif, direccion, telefono, email')
      .in('id', clienteIds) as any;
    
    const clientesMap = Object.fromEntries((clientesData || []).map((c: any) => [c.id, c]));
    
    const facturasWithClientes = facturasData.map((f: any) => ({
      ...f,
      flota_general_clientes: clientesMap[f.cliente_id] || null,
    }));
    
    setExistingFacturas(facturasWithClientes);
  };

  const fetchPrecios = async () => {
    const { data } = await supabase
      .from('flota_general_precios' as any)
      .select('*')
      .order('origen') as any;
    setPrecios(data || []);
  };

  const fetchAlbaranesWithRelations = async (ids: string[]) => {
    if (ids.length === 0) return [];
    const { data: albs } = await supabase
      .from('flota_general_albaranes' as any)
      .select('*')
      .in('id', ids)
      .order('fecha_albaran') as any;
    if (!albs || albs.length === 0) return [];

    const clienteIds = [...new Set(albs.map((a: any) => a.cliente_id).filter(Boolean))];
    const obraIds = [...new Set(albs.map((a: any) => a.obra_id).filter(Boolean))];

    const [clientesRes, obrasRes] = await Promise.all([
      clienteIds.length > 0 ? supabase.from('flota_general_clientes' as any).select('id, nombre, direccion, telefono').in('id', clienteIds) as any : { data: [] },
      obraIds.length > 0 ? supabase.from('flota_general_obras' as any).select('id, nombre, direccion').in('id', obraIds) as any : { data: [] },
    ]);

    const cMap = Object.fromEntries((clientesRes.data || []).map((c: any) => [c.id, c]));
    const oMap = Object.fromEntries((obrasRes.data || []).map((o: any) => [o.id, o]));

    return albs.map((a: any) => ({
      ...a,
      flota_general_clientes: cMap[a.cliente_id] || null,
      flota_general_obras: oMap[a.obra_id] || null,
    }));
  };

  const savePriceWithInverse = async (origen: string, destino: string, precio: number, precioEspera: number, precioCompartido?: number) => {
    const origenUp = origen.toUpperCase();
    const destinoUp = destino.toUpperCase();
    const priceData = {
      precio,
      precio_hora_espera: precioEspera,
      precio_compartido: precioCompartido || null,
      updated_at: new Date().toISOString(),
    };

    // Check if price exists for this route
    const { data: existing } = await supabase
      .from('flota_general_precios' as any)
      .select('id')
      .eq('origen', origenUp)
      .eq('destino', destinoUp)
      .maybeSingle() as any;

    if (existing) {
      await (supabase.from('flota_general_precios' as any).update(priceData) as any).eq('id', existing.id);
    } else {
      await (supabase.from('flota_general_precios' as any).insert({ origen: origenUp, destino: destinoUp, ...priceData }) as any);
    }

    // Handle inverse route
    const { data: inverseExists } = await supabase
      .from('flota_general_precios' as any)
      .select('id')
      .eq('origen', destinoUp)
      .eq('destino', origenUp)
      .maybeSingle() as any;

    if (inverseExists) {
      await (supabase.from('flota_general_precios' as any).update(priceData) as any).eq('id', inverseExists.id);
    } else {
      await (supabase.from('flota_general_precios' as any).insert({ origen: destinoUp, destino: origenUp, ...priceData }) as any);
    }
  };

  // ===== GENERAR FACTURA =====
  const handleGenerarFactura = async () => {
    if (!selectedCliente || !selectedMes || !selectedAnio) {
      toast.error("Selecciona cliente, mes y año");
      return;
    }
    setLoading(true);
    try {
      const mes = parseInt(selectedMes);
      const anio = parseInt(selectedAnio);
      const { data: cliente } = await supabase.from('flota_general_clientes' as any).select('*').eq('id', selectedCliente).single() as any;
      setClienteData(cliente);

      const startDate = `${anio}-${String(mes).padStart(2, '0')}-01`;
      const endDate = mes === 12 ? `${anio + 1}-01-01` : `${anio}-${String(mes + 1).padStart(2, '0')}-01`;

      const { data: albaranes } = await supabase
        .from('flota_general_albaranes' as any)
        .select('*')
        .eq('cliente_id', selectedCliente)
        .gte('fecha_albaran', startDate)
        .lt('fecha_albaran', endDate)
        .order('fecha_albaran') as any;

      // Fetch obras separately for obra names
      const obraIds = [...new Set((albaranes || []).map((a: any) => a.obra_id).filter(Boolean))];
      let obrasMap: Record<string, any> = {};
      if (obraIds.length > 0) {
        const { data: obrasData } = await supabase
          .from('flota_general_obras' as any)
          .select('id, nombre')
          .in('id', obraIds) as any;
        obrasMap = Object.fromEntries((obrasData || []).map((o: any) => [o.id, o]));
      }

      // Attach obra names
      const albaranesWithObras = (albaranes || []).map((a: any) => ({
        ...a,
        flota_general_obras: obrasMap[a.obra_id] || null,
      }));

      if (!albaranesWithObras || albaranesWithObras.length === 0) {
        toast.error("No hay albaranes para este cliente en el mes seleccionado");
        setLoading(false);
        return;
      }

      const { data: preciosData } = await supabase.from('flota_general_precios' as any).select('*') as any;
      const preciosMap = new Map();
      (preciosData || []).forEach((p: any) => preciosMap.set(`${p.origen}|${p.destino}`, p));

      const newLineas: LineaFactura[] = [];
      let needsPrice = false;

      for (const alb of albaranesWithObras) {
        const key = `${(alb.origen || '').toUpperCase()}|${(alb.destino || '').toUpperCase()}`;
        const precioExistente = preciosMap.get(key);
        const precio = precioExistente?.precio || 0;
        const cant = alb.cantidad || 1;
        const obraNombre = alb.flota_general_obras?.nombre || '';
        const tieneCompartido = !!(alb.origen_compartido && alb.destino_compartido);

        let precioCompartido = 0;
        if (tieneCompartido) {
          const keyComp = `${(alb.origen_compartido || '').toUpperCase()}|${(alb.destino_compartido || '').toUpperCase()}`;
          const precioComp = preciosMap.get(keyComp);
          precioCompartido = precioComp?.precio_compartido || precioComp?.precio || 0;
        }

        newLineas.push({
          albaran_id: alb.id,
          numero_albaran: alb.numero_albaran,
          fecha: alb.fecha_albaran,
          origen: alb.origen || '',
          destino: alb.destino || '',
          obra_nombre: obraNombre,
          descripcion: `${alb.origen || ''} A ${alb.destino || ''}`,
          precio_unitario: precio,
          cantidad: cant,
          importe: precio * cant,
          es_hora_espera: false,
          horas_espera: alb.horas_espera || 0,
          precio_hora_espera: precioExistente?.precio_hora_espera || 0,
          importe_espera: (alb.horas_espera || 0) * (precioExistente?.precio_hora_espera || 0),
          es_compartido: tieneCompartido,
          origen_compartido: alb.origen_compartido || '',
          destino_compartido: alb.destino_compartido || '',
          precio_compartido: precioCompartido,
          importe_compartido: precioCompartido * cant,
        });
        if (precio === 0) needsPrice = true;
      }

      setLineas(newLineas);
      setFacturaGenerada(true);

      if (needsPrice) {
        const idx = newLineas.findIndex(l => l.precio_unitario === 0);
        if (idx >= 0) {
          setPendingPriceIndex(idx);
          setShowPriceDialog(true);
        }
      }
    } catch (error: any) {
      toast.error("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSetPrice = async () => {
    if (pendingPriceIndex === null) return;
    const precio = parseFloat(newPrice) || 0;
    const precioEspera = parseFloat(newWaitPrice) || 0;
    const precioCompartido = parseFloat(newSharedPrice) || 0;
    const linea = lineas[pendingPriceIndex];

    await savePriceWithInverse(linea.origen, linea.destino, precio, precioEspera, precioCompartido);

    const updated = lineas.map(l => {
      if (l.origen.toUpperCase() === linea.origen.toUpperCase() && l.destino.toUpperCase() === linea.destino.toUpperCase()) {
        const importe = precio * l.cantidad;
        const importeEspera = (l.horas_espera || 0) * precioEspera;
        const importeComp = l.es_compartido ? precioCompartido * l.cantidad : 0;
        return { ...l, precio_unitario: precio, importe, precio_hora_espera: precioEspera, importe_espera: importeEspera, precio_compartido: l.es_compartido ? precioCompartido : 0, importe_compartido: importeComp };
      }
      return l;
    });
    setLineas(updated);
    setShowPriceDialog(false);
    setNewPrice(""); setNewWaitPrice(""); setNewSharedPrice("");

    const nextIdx = updated.findIndex(l => l.precio_unitario === 0);
    if (nextIdx >= 0) {
      setPendingPriceIndex(nextIdx);
      setShowPriceDialog(true);
    } else {
      setPendingPriceIndex(null);
      toast.success("Todos los precios establecidos");
    }
  };

  const handleUpdateLinePrice = (index: number, field: 'precio_unitario' | 'precio_hora_espera' | 'precio_compartido', value: number) => {
    const updated = [...lineas];
    const l = updated[index];
    if (field === 'precio_unitario') { l.precio_unitario = value; l.importe = value * l.cantidad; }
    else if (field === 'precio_hora_espera') { l.precio_hora_espera = value; l.importe_espera = (l.horas_espera || 0) * value; }
    else if (field === 'precio_compartido') { l.precio_compartido = value; l.importe_compartido = value * l.cantidad; }
    setLineas(updated);
  };

  const baseImponible = useMemo(() => lineas.reduce((sum, l) => sum + l.importe + (l.importe_espera || 0) + (l.importe_compartido || 0), 0), [lineas]);
  const ivaPorcentaje = 21;
  const ivaImporte = baseImponible * (ivaPorcentaje / 100);
  const total = baseImponible + ivaImporte;

  const handleGuardarFactura = async () => {
    if (lineas.some(l => l.precio_unitario === 0)) { toast.error("Hay líneas sin precio asignado"); return; }
    try {
      const anio = parseInt(selectedAnio);
      const mes = parseInt(selectedMes);
      const { data: numData } = await supabase.rpc('generate_factura_number', { p_anio: anio }) as any;
      const numeroFactura = numData || `1/${anio}`;

      for (const linea of lineas) {
        if (linea.origen && linea.destino) {
          await savePriceWithInverse(linea.origen, linea.destino, linea.precio_unitario, linea.precio_hora_espera || 0, linea.precio_compartido || 0);
        }
      }

      const { data: factura, error: facturaError } = await (supabase
        .from('flota_general_facturas' as any)
        .insert({ numero_factura: numeroFactura, cliente_id: selectedCliente, mes, anio, base_imponible: baseImponible, iva_porcentaje: ivaPorcentaje, iva_importe: ivaImporte, total })
        .select().single()) as any;
      if (facturaError) throw facturaError;

      const lineasToInsert = lineas.flatMap(l => {
        const items: any[] = [{ factura_id: factura.id, albaran_id: l.albaran_id, descripcion: `${l.origen} A ${l.destino}${l.obra_nombre ? ` (${l.obra_nombre})` : ''}`, precio_unitario: l.precio_unitario, cantidad: l.cantidad, importe: l.importe, es_hora_espera: false }];
        if (l.es_compartido && (l.precio_compartido || 0) > 0) {
          items.push({ factura_id: factura.id, albaran_id: l.albaran_id, descripcion: `PORTE COMPARTIDO: ${l.origen_compartido} A ${l.destino_compartido}`, precio_unitario: l.precio_compartido, cantidad: l.cantidad, importe: l.importe_compartido, es_hora_espera: false });
        }
        if ((l.horas_espera || 0) > 0 && (l.precio_hora_espera || 0) > 0) {
          items.push({ factura_id: factura.id, albaran_id: l.albaran_id, descripcion: `Horas de espera - Albarán ${l.numero_albaran}`, precio_unitario: l.precio_hora_espera, cantidad: l.horas_espera, importe: l.importe_espera, es_hora_espera: true });
        }
        return items;
      });

      await (supabase.from('flota_general_factura_lineas' as any).insert(lineasToInsert)) as any;

      // Fetch full albaran data for PDF appendix
      const albaranIds = lineas.map(l => l.albaran_id);
      const albaranesData = await fetchAlbaranesWithRelations(albaranIds);

      const doc = generateFacturaConAlbaranesPDF(
        { numero_factura: numeroFactura, cliente: clienteData, lineas, base_imponible: baseImponible, iva_porcentaje: ivaPorcentaje, iva_importe: ivaImporte, total, mes, anio },
        albaranesData || []
      );
      doc.save(`Factura_${numeroFactura.replace('/', '-')}.pdf`);

      toast.success(`Factura ${numeroFactura} generada y guardada`);
      fetchExistingFacturas();
      fetchPrecios();
      setFacturaGenerada(false);
      setLineas([]);
    } catch (error: any) {
      toast.error("Error al guardar factura: " + error.message);
    }
  };

  // ===== HISTORIAL =====
  const handleDeleteFactura = async (facturaId: string) => {
    try {
      await (supabase.from('flota_general_factura_lineas' as any).delete() as any).eq('factura_id', facturaId);
      const { error } = await (supabase.from('flota_general_facturas' as any).delete() as any).eq('id', facturaId);
      if (error) throw error;
      toast.success("Factura eliminada");
      fetchExistingFacturas();
      setShowDeleteConfirm(null);
    } catch (error: any) {
      toast.error("Error al eliminar: " + error.message);
    }
  };

  const handleEditFactura = async (factura: any) => {
    const { data: lineasData } = await supabase
      .from('flota_general_factura_lineas' as any)
      .select('*')
      .eq('factura_id', factura.id)
      .order('created_at') as any;
    setEditLineas(lineasData || []);
    setEditingFactura(factura);
  };

  const handleUpdateEditLinea = (index: number, field: string, value: number) => {
    const updated = [...editLineas];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'precio_unitario' || field === 'cantidad') {
      updated[index].importe = (updated[index].precio_unitario || 0) * (updated[index].cantidad || 1);
    }
    setEditLineas(updated);
  };

  const handleSaveEditFactura = async () => {
    try {
      const newBase = editLineas.reduce((sum: number, l: any) => sum + (l.importe || 0), 0);
      const newIva = newBase * 0.21;
      const newTotal = newBase + newIva;

      const { error: fError } = await (supabase.from('flota_general_facturas' as any).update({
        base_imponible: newBase, iva_importe: newIva, total: newTotal,
      }) as any).eq('id', editingFactura.id);
      if (fError) throw fError;

      for (const l of editLineas) {
        await (supabase.from('flota_general_factura_lineas' as any).update({
          precio_unitario: l.precio_unitario, cantidad: l.cantidad, importe: l.importe, descripcion: l.descripcion,
        }) as any).eq('id', l.id);
      }

      toast.success("Factura actualizada");
      setEditingFactura(null);
      fetchExistingFacturas();
    } catch (error: any) {
      toast.error("Error al actualizar: " + error.message);
    }
  };

  const handleDownloadExistingPDF = async (factura: any) => {
    const { data: lineasData } = await supabase.from('flota_general_factura_lineas' as any).select('*').eq('factura_id', factura.id).order('created_at') as any;
    const clienteInfo = factura.flota_general_clientes || {};
    
    // Map stored lineas back to PDF format
    const pdfLineas = (lineasData || []).filter((l: any) => !l.es_hora_espera).map((l: any) => {
      const espera = (lineasData || []).find((e: any) => e.es_hora_espera && e.albaran_id === l.albaran_id);
      const parts = l.descripcion?.split(' A ') || ['', ''];
      return {
        numero_albaran: l.albaran_id?.substring(0, 8) || '',
        fecha: factura.created_at,
        origen: parts[0] || '',
        destino: parts[1]?.replace(/\s*\(.*\)/, '') || '',
        obra_nombre: l.descripcion?.match(/\(([^)]+)\)/)?.[1] || '',
        precio_unitario: l.precio_unitario,
        cantidad: l.cantidad,
        importe: l.importe,
        horas_espera: espera?.cantidad || 0,
        precio_hora_espera: espera?.precio_unitario || 0,
        importe_espera: espera?.importe || 0,
      };
    });

    // Fetch albaranes for this invoice
    const albaranIds = (lineasData || []).map((l: any) => l.albaran_id as string).filter((v: string, i: number, a: string[]) => a.indexOf(v) === i);
    const albaranesData = await fetchAlbaranesWithRelations(albaranIds);

    const doc = generateFacturaConAlbaranesPDF({
      numero_factura: factura.numero_factura,
      cliente: { nombre: clienteInfo.nombre, cif: clienteInfo.cif, direccion: clienteInfo.direccion, telefono: clienteInfo.telefono, email: clienteInfo.email },
      lineas: pdfLineas,
      base_imponible: factura.base_imponible,
      iva_porcentaje: factura.iva_porcentaje,
      iva_importe: factura.iva_importe,
      total: factura.total,
      mes: factura.mes,
      anio: factura.anio,
    }, albaranesData || []);
    doc.save(`Factura_${factura.numero_factura.replace('/', '-')}.pdf`);
  };

  // ===== PRECIOS CRUD =====
  const handleSavePrecio = async () => {
    const origen = precioForm.origen.toUpperCase().trim();
    const destino = precioForm.destino.toUpperCase().trim();
    const precio = parseFloat(precioForm.precio) || 0;
    const precioEspera = parseFloat(precioForm.precio_hora_espera) || 0;
    const precioComp = parseFloat(precioForm.precio_compartido) || 0;

    if (!origen || !destino || precio <= 0) { toast.error("Origen, destino y precio son obligatorios"); return; }

    try {
      if (editingPrecio) {
        await (supabase.from('flota_general_precios' as any).update({
          origen, destino, precio, precio_hora_espera: precioEspera || null, precio_compartido: precioComp || null, updated_at: new Date().toISOString(),
        }) as any).eq('id', editingPrecio.id);
        toast.success("Precio actualizado");
      } else {
        await savePriceWithInverse(origen, destino, precio, precioEspera, precioComp);
        toast.success("Precio guardado (ida y vuelta)");
      }
      fetchPrecios();
      resetPrecioForm();
    } catch (error: any) {
      toast.error("Error: " + error.message);
    }
  };

  const handleDeletePrecio = async (id: string) => {
    await (supabase.from('flota_general_precios' as any).delete() as any).eq('id', id);
    toast.success("Precio eliminado");
    fetchPrecios();
  };

  const handleEditPrecio = (p: any) => {
    setEditingPrecio(p);
    setPrecioForm({ origen: p.origen, destino: p.destino, precio: String(p.precio), precio_hora_espera: String(p.precio_hora_espera || ''), precio_compartido: String(p.precio_compartido || '') });
    setShowPrecioForm(true);
  };

  const resetPrecioForm = () => {
    setEditingPrecio(null);
    setPrecioForm({ origen: "", destino: "", precio: "", precio_hora_espera: "", precio_compartido: "" });
    setShowPrecioForm(false);
  };

  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  const editBase = editLineas.reduce((s: number, l: any) => s + (l.importe || 0), 0);
  const editIva = editBase * 0.21;
  const editTotal = editBase + editIva;

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <nav className="border-b border-border bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-4 shrink-0">
              <img src={logoUrbexcon} alt="URBEXCON" className="h-10 sm:h-12 object-contain" />
            </div>
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
              <a href="/" className="px-3 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 rounded-md transition-colors">
                <ArrowLeft className="h-4 w-4 inline mr-1" />Inicio
              </a>
              <a href="/albaranes" className="px-3 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 rounded-md transition-colors">Albaranes</a>
              <a href="/facturas" className="px-3 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md">Facturas</a>
              <div className="ml-1 sm:ml-2 border-l border-secondary-foreground/20 pl-2 sm:pl-4">
                <RoleSwitcher />
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8 space-y-6">
        <h1 className="text-3xl font-bold text-foreground">Facturación</h1>

        <Tabs defaultValue="generar" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="generar">Generar</TabsTrigger>
            <TabsTrigger value="historial">Historial</TabsTrigger>
            <TabsTrigger value="precios">Precios</TabsTrigger>
          </TabsList>

          {/* ===== TAB GENERAR ===== */}
          <TabsContent value="generar" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Euro className="h-5 w-5 text-primary" />Generar Factura</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label>Cliente</Label>
                    <Select value={selectedCliente} onValueChange={setSelectedCliente}>
                      <SelectTrigger><SelectValue placeholder="Selecciona cliente" /></SelectTrigger>
                      <SelectContent>{clientes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Mes</Label>
                    <Select value={selectedMes} onValueChange={setSelectedMes}>
                      <SelectTrigger><SelectValue placeholder="Selecciona mes" /></SelectTrigger>
                      <SelectContent>{MESES.map((m, i) => <SelectItem key={i + 1} value={String(i + 1)}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Año</Label>
                    <Select value={selectedAnio} onValueChange={setSelectedAnio}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button onClick={handleGenerarFactura} disabled={loading} className="w-full">
                      <FileText className="h-4 w-4 mr-2" />{loading ? "Cargando..." : "Ver Albaranes"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {facturaGenerada && lineas.length > 0 && (
              <Card>
                <CardHeader><CardTitle>Albaranes de {clienteData?.nombre} - {MESES[(parseInt(selectedMes) || 1) - 1]} {selectedAnio}</CardTitle></CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nº Albarán</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Concepto</TableHead>
                          <TableHead>Obra</TableHead>
                          <TableHead className="text-right">Cant.</TableHead>
                          <TableHead className="text-right">Precio</TableHead>
                          <TableHead className="text-right">Importe</TableHead>
                          <TableHead className="text-right">H. Espera</TableHead>
                          <TableHead className="text-right">€/H</TableHead>
                          <TableHead className="text-right">Imp. Espera</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lineas.map((l, i) => (
                          <>{/* Main row */}
                            <TableRow key={`main-${i}`} className={l.precio_unitario === 0 ? "bg-destructive/10" : ""}>
                              <TableCell className="font-mono text-sm">{l.numero_albaran}</TableCell>
                              <TableCell>{new Date(l.fecha).toLocaleDateString('es-ES')}</TableCell>
                              <TableCell>{l.origen} A {l.destino}</TableCell>
                              <TableCell className="text-sm">{l.obra_nombre}</TableCell>
                              <TableCell className="text-right">{l.cantidad}</TableCell>
                              <TableCell className="text-right">
                                <Input type="number" step="0.01" value={l.precio_unitario || ""} onChange={(e) => handleUpdateLinePrice(i, 'precio_unitario', parseFloat(e.target.value) || 0)} className="w-24 text-right inline-block" />
                              </TableCell>
                              <TableCell className="text-right font-medium">{l.importe.toFixed(2)} €</TableCell>
                              <TableCell className="text-right">{l.horas_espera || 0}</TableCell>
                              <TableCell className="text-right">
                                {(l.horas_espera || 0) > 0 ? <Input type="number" step="0.01" value={l.precio_hora_espera || ""} onChange={(e) => handleUpdateLinePrice(i, 'precio_hora_espera', parseFloat(e.target.value) || 0)} className="w-24 text-right inline-block" /> : "-"}
                              </TableCell>
                              <TableCell className="text-right font-medium">{(l.horas_espera || 0) > 0 ? `${(l.importe_espera || 0).toFixed(2)} €` : "-"}</TableCell>
                            </TableRow>
                            {l.es_compartido && (
                              <TableRow key={`shared-${i}`} className="bg-muted/50">
                                <TableCell></TableCell><TableCell></TableCell>
                                <TableCell className="text-sm italic">PORTE COMPARTIDO: {l.origen_compartido} A {l.destino_compartido}</TableCell>
                                <TableCell></TableCell>
                                <TableCell className="text-right">{l.cantidad}</TableCell>
                                <TableCell className="text-right">
                                  <Input type="number" step="0.01" value={l.precio_compartido || ""} onChange={(e) => handleUpdateLinePrice(i, 'precio_compartido', parseFloat(e.target.value) || 0)} className="w-24 text-right inline-block" />
                                </TableCell>
                                <TableCell className="text-right font-medium">{(l.importe_compartido || 0).toFixed(2)} €</TableCell>
                                <TableCell colSpan={3}></TableCell>
                              </TableRow>
                            )}
                          </>
                        ))}
                      </TableBody>
                      <TableFooter>
                        <TableRow><TableCell colSpan={6} className="text-right font-bold">Base Imponible:</TableCell><TableCell colSpan={4} className="text-right font-bold">{baseImponible.toFixed(2)} €</TableCell></TableRow>
                        <TableRow><TableCell colSpan={6} className="text-right font-bold">IVA ({ivaPorcentaje}%):</TableCell><TableCell colSpan={4} className="text-right font-bold">{ivaImporte.toFixed(2)} €</TableCell></TableRow>
                        <TableRow><TableCell colSpan={6} className="text-right font-bold text-lg">TOTAL:</TableCell><TableCell colSpan={4} className="text-right font-bold text-lg text-primary">{total.toFixed(2)} €</TableCell></TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                  <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={() => { setFacturaGenerada(false); setLineas([]); }}>Cancelar</Button>
                    <Button onClick={handleGuardarFactura} disabled={lineas.some(l => l.precio_unitario === 0)}>
                      <Euro className="h-4 w-4 mr-2" />Generar Factura y Descargar PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ===== TAB HISTORIAL ===== */}
          <TabsContent value="historial" className="space-y-6">
            {editingFactura ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Editar Factura {editingFactura.numero_factura}</span>
                    <Button variant="outline" size="sm" onClick={() => setEditingFactura(null)}>Volver</Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Descripción</TableHead>
                          <TableHead className="text-right">Cantidad</TableHead>
                          <TableHead className="text-right">Precio Unit.</TableHead>
                          <TableHead className="text-right">Importe</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {editLineas.map((l: any, i: number) => (
                          <TableRow key={l.id}>
                            <TableCell>
                              <Input value={l.descripcion} onChange={(e) => { const u = [...editLineas]; u[i] = { ...u[i], descripcion: e.target.value }; setEditLineas(u); }} />
                            </TableCell>
                            <TableCell className="text-right">
                              <Input type="number" step="0.01" value={l.cantidad} onChange={(e) => handleUpdateEditLinea(i, 'cantidad', parseFloat(e.target.value) || 0)} className="w-24 text-right" />
                            </TableCell>
                            <TableCell className="text-right">
                              <Input type="number" step="0.01" value={l.precio_unitario} onChange={(e) => handleUpdateEditLinea(i, 'precio_unitario', parseFloat(e.target.value) || 0)} className="w-24 text-right" />
                            </TableCell>
                            <TableCell className="text-right font-medium">{(l.importe || 0).toFixed(2)} €</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                      <TableFooter>
                        <TableRow><TableCell colSpan={3} className="text-right font-bold">Base Imponible:</TableCell><TableCell className="text-right font-bold">{editBase.toFixed(2)} €</TableCell></TableRow>
                        <TableRow><TableCell colSpan={3} className="text-right font-bold">IVA (21%):</TableCell><TableCell className="text-right font-bold">{editIva.toFixed(2)} €</TableCell></TableRow>
                        <TableRow><TableCell colSpan={3} className="text-right font-bold text-lg">TOTAL:</TableCell><TableCell className="text-right font-bold text-lg text-primary">{editTotal.toFixed(2)} €</TableCell></TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={() => setEditingFactura(null)}>Cancelar</Button>
                    <Button onClick={handleSaveEditFactura}>Guardar Cambios</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader><CardTitle>Historial de Facturas</CardTitle></CardHeader>
                <CardContent>
                  {existingFacturas.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No hay facturas generadas</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nº Factura</TableHead>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Período</TableHead>
                          <TableHead className="text-right">Base Imp.</TableHead>
                          <TableHead className="text-right">IVA</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {existingFacturas.map((f: any) => (
                          <TableRow key={f.id}>
                            <TableCell className="font-mono">{f.numero_factura}</TableCell>
                            <TableCell>{f.flota_general_clientes?.nombre}</TableCell>
                            <TableCell>{MESES[(f.mes || 1) - 1]} {f.anio}</TableCell>
                            <TableCell className="text-right">{f.base_imponible?.toFixed(2)} €</TableCell>
                            <TableCell className="text-right">{f.iva_importe?.toFixed(2)} €</TableCell>
                            <TableCell className="text-right font-bold">{f.total?.toFixed(2)} €</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button variant="ghost" size="icon" onClick={() => handleDownloadExistingPDF(f)} title="Descargar PDF">
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleEditFactura(f)} title="Editar">
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                {showDeleteConfirm === f.id ? (
                                  <div className="flex gap-1">
                                    <Button variant="destructive" size="sm" onClick={() => handleDeleteFactura(f.id)}>Sí</Button>
                                    <Button variant="outline" size="sm" onClick={() => setShowDeleteConfirm(null)}>No</Button>
                                  </div>
                                ) : (
                                  <Button variant="ghost" size="icon" onClick={() => setShowDeleteConfirm(f.id)} title="Eliminar">
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ===== TAB PRECIOS ===== */}
          <TabsContent value="precios" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />Registro de Precios por Ruta</span>
                  {!showPrecioForm && <Button size="sm" onClick={() => { resetPrecioForm(); setShowPrecioForm(true); }}><Plus className="h-4 w-4 mr-2" />Nuevo Precio</Button>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {showPrecioForm && (
                  <div className="border border-border rounded-lg p-4 mb-6 space-y-4">
                    <h3 className="font-medium">{editingPrecio ? "Editar Precio" : "Nuevo Precio"}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Origen</Label>
                        <Input value={precioForm.origen} onChange={(e) => setPrecioForm({ ...precioForm, origen: e.target.value.toUpperCase() })} placeholder="Ej: JEREZ" className="uppercase" />
                      </div>
                      <div>
                        <Label>Destino</Label>
                        <Input value={precioForm.destino} onChange={(e) => setPrecioForm({ ...precioForm, destino: e.target.value.toUpperCase() })} placeholder="Ej: SEVILLA" className="uppercase" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>Precio por porte (€)</Label>
                        <Input type="number" step="0.01" value={precioForm.precio} onChange={(e) => setPrecioForm({ ...precioForm, precio: e.target.value })} placeholder="0.00" />
                      </div>
                      <div>
                        <Label>Precio hora espera (€)</Label>
                        <Input type="number" step="0.01" value={precioForm.precio_hora_espera} onChange={(e) => setPrecioForm({ ...precioForm, precio_hora_espera: e.target.value })} placeholder="0.00" />
                      </div>
                      <div>
                        <Label>Precio compartido (€)</Label>
                        <Input type="number" step="0.01" value={precioForm.precio_compartido} onChange={(e) => setPrecioForm({ ...precioForm, precio_compartido: e.target.value })} placeholder="0.00" />
                      </div>
                    </div>
                    {!editingPrecio && <p className="text-xs text-muted-foreground">Al guardar, también se creará automáticamente la ruta inversa si no existe.</p>}
                    <div className="flex gap-2">
                      <Button onClick={handleSavePrecio}>Guardar</Button>
                      <Button variant="outline" onClick={resetPrecioForm}>Cancelar</Button>
                    </div>
                  </div>
                )}

                {precios.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No hay precios registrados</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Origen</TableHead>
                        <TableHead>Destino</TableHead>
                        <TableHead className="text-right">Precio Porte</TableHead>
                        <TableHead className="text-right">€/H Espera</TableHead>
                        <TableHead className="text-right">Precio Compartido</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {precios.map((p: any) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium">{p.origen}</TableCell>
                          <TableCell>{p.destino}</TableCell>
                          <TableCell className="text-right">{p.precio?.toFixed(2)} €</TableCell>
                          <TableCell className="text-right">{p.precio_hora_espera ? `${p.precio_hora_espera.toFixed(2)} €` : '-'}</TableCell>
                          <TableCell className="text-right">{p.precio_compartido ? `${p.precio_compartido.toFixed(2)} €` : '-'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="icon" onClick={() => handleEditPrecio(p)}><Pencil className="h-4 w-4" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeletePrecio(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Price Dialog */}
      <Dialog open={showPriceDialog} onOpenChange={setShowPriceDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Establecer Precio</DialogTitle></DialogHeader>
          {pendingPriceIndex !== null && lineas[pendingPriceIndex] && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">No hay precio definido para la ruta:</p>
              <div className="bg-muted p-3 rounded-lg">
                <p className="font-medium">{lineas[pendingPriceIndex].origen} A {lineas[pendingPriceIndex].destino}</p>
                <p className="text-xs text-muted-foreground mt-1">También se guardará para la ruta inversa</p>
              </div>
              <div><Label>Precio por unidad (€)</Label><Input type="number" step="0.01" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="0.00" /></div>
              <div><Label>Precio por hora de espera (€)</Label><Input type="number" step="0.01" value={newWaitPrice} onChange={(e) => setNewWaitPrice(e.target.value)} placeholder="0.00" /></div>
              {lineas[pendingPriceIndex].es_compartido && (
                <div><Label>Precio porte compartido (€)</Label><Input type="number" step="0.01" value={newSharedPrice} onChange={(e) => setNewSharedPrice(e.target.value)} placeholder="0.00" /></div>
              )}
              <Button onClick={handleSetPrice} className="w-full">Guardar Precio</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Facturas;
