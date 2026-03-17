import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

interface Cliente {
  id: string;
  nombre: string;
}

interface Obra {
  id: string;
  nombre: string;
}

interface AlbaranesFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCliente: string;
  onClienteChange: (value: string) => void;
  selectedObra: string;
  onObraChange: (value: string) => void;
  selectedMes: string;
  onMesChange: (value: string) => void;
  clientes: Cliente[];
  obras: Obra[];
}

const MESES = [
  { value: "01", label: "Enero" },
  { value: "02", label: "Febrero" },
  { value: "03", label: "Marzo" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Mayo" },
  { value: "06", label: "Junio" },
  { value: "07", label: "Julio" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

export function AlbaranesFilter({
  searchTerm,
  onSearchChange,
  selectedCliente,
  onClienteChange,
  selectedObra,
  onObraChange,
  selectedMes,
  onMesChange,
  clientes,
  obras,
}: AlbaranesFilterProps) {
  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por número de albarán..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={selectedCliente} onValueChange={onClienteChange}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filtrar por cliente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los clientes</SelectItem>
            {clientes.map((cliente) => (
              <SelectItem key={cliente.id} value={cliente.id}>
                {cliente.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={selectedObra} onValueChange={onObraChange}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filtrar por obra" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las obras</SelectItem>
            {obras.map((obra) => (
              <SelectItem key={obra.id} value={obra.id}>
                {obra.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedMes} onValueChange={onMesChange}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filtrar por mes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los meses</SelectItem>
            {years.map((year) => (
              MESES.map((mes) => (
                <SelectItem key={`${year}-${mes.value}`} value={`${year}-${mes.value}`}>
                  {mes.label} {year}
                </SelectItem>
              ))
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
