import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/externalClient";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, FileText, Mail, Truck, Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { AlbaranesFilter } from "./AlbaranesFilter";
import { downloadAlbaranPDF } from "./utils/generateAlbaranPDF";
import { useRole } from "@/contexts/RoleContext";

interface Albaran {
  id: string;
  numero_albaran: string;
  fecha_albaran: string;
  matricula_camion: string;
  origen: string;
  destino: string;
  kg_transportados: number;
  observaciones?: string;
  firma_base64?: string;
  firmado: boolean;
  enviado: boolean;
  cliente_id: string;
  obra_id: string;
  clienteNombre?: string;
  obraNombre?: string;
}

interface Cliente {
  id: string;
  nombre: string;
}

interface Obra {
  id: string;
  nombre: string;
}

interface AlbaranesListProps {
  onEdit: (albaran: Albaran) => void;
}

export function AlbaranesList({ onEdit }: AlbaranesListProps) {
  const [albaranes, setAlbaranes] = useState<Albaran[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [obras, setObras] = useState<Obra[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useRole();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCliente, setSelectedCliente] = useState("all");
  const [selectedObra, setSelectedObra] = useState("all");
  const [selectedMes, setSelectedMes] = useState("all");

  const fetchData = async () => {
    try {
      const [albaranesRes, clientesRes, obrasRes] = await Promise.all([
        supabase
          .from('flota_general_albaranes' as any)
          .select('*')
          .order('created_at', { ascending: false }) as any,
        supabase.from('flota_general_clientes' as any).select('id, nombre, direccion, telefono').order('nombre') as any,
        supabase.from('flota_general_obras' as any).select('id, nombre, direccion').order('nombre') as any,
      ]);

      if (albaranesRes.error) throw albaranesRes.error;
      if (clientesRes.error) throw clientesRes.error;
      if (obrasRes.error) throw obrasRes.error;

      const clientesMap = Object.fromEntries((clientesRes.data || []).map((c: any) => [c.id, c.nombre]));
      const obrasMap = Object.fromEntries((obrasRes.data || []).map((o: any) => [o.id, o.nombre]));

      const albaranesWithNames = (albaranesRes.data || []).map((a: any) => ({
        ...a,
        clienteNombre: clientesMap[a.cliente_id] || 'Sin cliente',
        obraNombre: obrasMap[a.obra_id] || 'Sin obra',
      }));

      setAlbaranes(albaranesWithNames);
      setClientes(clientesRes.data || []);
      setObras(obrasRes.data || []);
    } catch (error: any) {
      toast.error("Error al cargar datos: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredAlbaranes = useMemo(() => {
    return albaranes.filter((albaran) => {
      const numeroAlbaran = (albaran.numero_albaran ?? '').toString();
      const matchesSearch = numeroAlbaran
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesCliente = selectedCliente === "all" || albaran.cliente_id === selectedCliente;
      const matchesObra = selectedObra === "all" || albaran.obra_id === selectedObra;
      
      let matchesMes = true;
      if (selectedMes !== "all") {
        const fecha = new Date(albaran.fecha_albaran);
        const yearMonth = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
        matchesMes = yearMonth === selectedMes;
      }
      
      return matchesSearch && matchesCliente && matchesObra && matchesMes;
    });
  }, [albaranes, searchTerm, selectedCliente, selectedObra, selectedMes]);

  const resumenMensual = useMemo(() => {
    if (selectedCliente === "all" || selectedMes === "all") return null;
    
    const cliente = clientes.find(c => c.id === selectedCliente);
    if (!cliente) return null;

    const albaranesCliente = filteredAlbaranes;
    const totalKg = albaranesCliente.reduce((sum, a) => sum + (a.kg_transportados || 0), 0);
    
    return {
      cliente: cliente.nombre,
      mes: selectedMes,
      totalAlbaranes: albaranesCliente.length,
      totalKg,
      albaranes: albaranesCliente
    };
  }, [filteredAlbaranes, selectedCliente, selectedMes, clientes]);

  const handleEnviarAlbaran = async (albaranId: string) => {
    try {
      const { error } = await supabase.functions.invoke('enviar-albaran', {
        body: { albaranId }
      });

      if (error) throw error;

      toast.success("Albarán enviado correctamente");
      fetchData();
    } catch (error: any) {
      toast.error("Error al enviar albarán: " + error.message);
    }
  };

  const handleDownloadPDF = (albaran: Albaran) => {
    // Build the object with nested relations expected by generateAlbaranPDF
    const cliente = clientes.find(c => c.id === albaran.cliente_id);
    const obra = obras.find(o => o.id === albaran.obra_id);
    const pdfData = {
      ...albaran,
      flota_general_clientes: cliente ? { nombre: cliente.nombre, direccion: (cliente as any).direccion || null, telefono: (cliente as any).telefono || null } : undefined,
      flota_general_obras: obra ? { nombre: obra.nombre, direccion: (obra as any).direccion || null } : undefined,
    };
    downloadAlbaranPDF(pdfData);
    toast.success("PDF descargado correctamente");
  };

  const handleDownloadResumen = () => {
    if (!resumenMensual) return;

    const [year, month] = resumenMensual.mes.split('-');
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const nombreMes = meses[parseInt(month) - 1];

    let csv = `RESUMEN MENSUAL - ${resumenMensual.cliente}\n`;
    csv += `Período: ${nombreMes} ${year}\n\n`;
    csv += `Total Albaranes: ${resumenMensual.totalAlbaranes}\n`;
    csv += `Total Kg Transportados: ${resumenMensual.totalKg.toFixed(2)}\n\n`;
    csv += `DETALLE DE ALBARANES\n`;
    csv += `Nº Albarán;Fecha;Obra;Origen;Destino;Kg;Firmado\n`;
    
    resumenMensual.albaranes.forEach(a => {
      csv += `${a.numero_albaran};${new Date(a.fecha_albaran).toLocaleDateString('es-ES')};${a.obraNombre || ''};${a.origen};${a.destino};${a.kg_transportados};${a.firmado ? 'Sí' : 'No'}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Resumen_${resumenMensual.cliente}_${nombreMes}_${year}.csv`;
    link.click();
    
    toast.success("Resumen descargado correctamente");
  };

  if (loading) {
    return <div className="text-center py-8">Cargando albaranes...</div>;
  }

  return (
    <div>
      <AlbaranesFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCliente={selectedCliente}
        onClienteChange={setSelectedCliente}
        selectedObra={selectedObra}
        onObraChange={setSelectedObra}
        selectedMes={selectedMes}
        onMesChange={setSelectedMes}
        clientes={clientes}
        obras={obras}
      />

      {isAdmin && resumenMensual && (
        <Card className="mb-4 bg-muted/50">
          <CardContent className="py-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="font-medium">Resumen: {resumenMensual.cliente}</p>
                <p className="text-sm text-muted-foreground">
                  {resumenMensual.totalAlbaranes} albaranes · {resumenMensual.totalKg.toFixed(2)} kg
                </p>
              </div>
              <Button onClick={handleDownloadResumen} variant="outline">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Descargar Resumen CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {filteredAlbaranes.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {albaranes.length === 0 
                ? "No hay albaranes registrados" 
                : "No se encontraron albaranes con los filtros aplicados"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredAlbaranes.map((albaran) => (
            <Card key={albaran.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Albarán #{albaran.numero_albaran}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {new Date(albaran.fecha_albaran).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={albaran.firmado ? "default" : "secondary"}>
                      {albaran.firmado ? "Firmado" : "Sin firmar"}
                    </Badge>
                    <Badge variant={albaran.enviado ? "default" : "secondary"}>
                      {albaran.enviado ? "Enviado" : "Pendiente"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p><strong>Cliente:</strong> {albaran.clienteNombre}</p>
                    <p><strong>Obra:</strong> {albaran.obraNombre}</p>
                    <p><strong>Matrícula:</strong> {albaran.matricula_camion}</p>
                  </div>
                  <div>
                    <p><strong>Origen:</strong> {albaran.origen}</p>
                    <p><strong>Destino:</strong> {albaran.destino}</p>
                    <p><strong>Kg transportados:</strong> {albaran.kg_transportados}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(albaran)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadPDF(albaran)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Descargar PDF
                  </Button>
                  {albaran.firmado && !albaran.enviado && (
                    <Button
                      size="sm"
                      onClick={() => handleEnviarAlbaran(albaran.id)}
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Enviar PDF
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
