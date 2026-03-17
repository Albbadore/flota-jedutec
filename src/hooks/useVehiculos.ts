import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/externalClient";

export interface Vehiculo {
  id: string;
  matricula: string;
  tipo: string;
  km_actuales: number;
  created_at: string;
  updated_at: string;
}

export interface Mantenimiento {
  id: string;
  vehiculo_id: string;
  tipo: string; // 'revision' | 'itv'
  fecha: string;
  km: number | null;
  tipo_revision: string | null;
  descripcion: string | null;
  proxima_fecha: string | null;
  created_at: string;
}

export function useVehiculos() {
  const queryClient = useQueryClient();

  const { data: vehiculos = [], isLoading } = useQuery({
    queryKey: ["vehiculos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("flota_general_vehiculos" as any)
        .select("*")
        .order("matricula");
      if (error) throw error;
      return data as unknown as Vehiculo[];
    },
  });

  const matriculas = vehiculos.map((v) => v.matricula);

  const addVehiculo = useMutation({
    mutationFn: async ({ matricula, tipo }: { matricula: string; tipo: string }) => {
      const { error } = await supabase
        .from("flota_general_vehiculos" as any)
        .insert({ matricula: matricula.trim(), tipo } as any);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vehiculos"] }),
  });

  const updateVehiculo = useMutation({
    mutationFn: async ({ id, matricula, tipo, km_actuales }: { id: string; matricula?: string; tipo?: string; km_actuales?: number }) => {
      const updates: Record<string, unknown> = {};
      if (matricula !== undefined) updates.matricula = matricula.trim();
      if (tipo !== undefined) updates.tipo = tipo;
      if (km_actuales !== undefined) updates.km_actuales = km_actuales;
      const { error } = await (supabase.from("flota_general_vehiculos" as any).update(updates) as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vehiculos"] }),
  });

  const removeVehiculo = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase.from("flota_general_vehiculos" as any).delete() as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vehiculos"] }),
  });

  return { vehiculos, matriculas, isLoading, addVehiculo, updateVehiculo, removeVehiculo };
}

export function useMantenimientos(vehiculoId?: string) {
  const queryClient = useQueryClient();

  const { data: mantenimientos = [], isLoading } = useQuery({
    queryKey: ["mantenimientos", vehiculoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("flota_general_mantenimientos" as any)
        .select("*")
        .eq("vehiculo_id", vehiculoId!)
        .order("fecha", { ascending: false });
      if (error) throw error;
      return data as unknown as Mantenimiento[];
    },
    enabled: !!vehiculoId,
  });

  const addMantenimiento = useMutation({
    mutationFn: async (m: Omit<Mantenimiento, "id" | "created_at">) => {
      const { error } = await supabase.from("flota_general_mantenimientos" as any).insert(m as any);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mantenimientos", vehiculoId] }),
  });

  const deleteMantenimiento = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase.from("flota_general_mantenimientos" as any).delete() as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mantenimientos", vehiculoId] }),
  });

  return { mantenimientos, isLoading, addMantenimiento, deleteMantenimiento };
}

export function useTiposRevisionCustom() {
  const queryClient = useQueryClient();

  const { data: tiposCustom = [] } = useQuery({
    queryKey: ["tipos-revision-custom"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("flota_general_tipos_revision_custom" as any)
        .select("*")
        .order("nombre");
      if (error) throw error;
      return (data as any[]).map((t: { nombre: string }) => t.nombre);
    },
  });

  const addTipoCustom = useMutation({
    mutationFn: async (nombre: string) => {
      const { error } = await supabase
        .from("flota_general_tipos_revision_custom" as any)
        .insert({ nombre: nombre.trim() } as any);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tipos-revision-custom"] }),
  });

  return { tiposCustom, addTipoCustom };
}

export function useProximosMantenimientos() {
  return useQuery({
    queryKey: ["proximos-mantenimientos"],
    queryFn: async () => {
      const hoy = new Date();
      const limite = new Date();
      limite.setDate(limite.getDate() + 30);

      const { data, error } = await supabase
        .from("flota_general_mantenimientos" as any)
        .select("*, flota_general_vehiculos(matricula, tipo)")
        .not("proxima_fecha", "is", null)
        .gte("proxima_fecha", hoy.toISOString().split("T")[0])
        .lte("proxima_fecha", limite.toISOString().split("T")[0])
        .order("proxima_fecha");
      if (error) throw error;
      return data as any[];
    },
  });
}
