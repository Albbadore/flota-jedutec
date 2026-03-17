import { useVehiculos } from "./useVehiculos";

export interface Vehiculo {
  matricula: string;
  tipo: string;
}

export function useMatriculas() {
  const { vehiculos: dbVehiculos, matriculas } = useVehiculos();

  // Map to legacy format for backward compatibility
  const vehiculos: Vehiculo[] = dbVehiculos.map((v) => ({
    matricula: v.matricula,
    tipo: v.tipo,
  }));

  // Legacy no-op functions (mutations now go through useVehiculos)
  const addVehiculo = () => {};
  const removeVehiculo = () => {};
  const updateVehiculo = () => {};
  const addMatricula = () => {};
  const removeMatricula = () => {};
  const updateMatricula = () => {};

  return {
    vehiculos,
    matriculas,
    addVehiculo,
    removeVehiculo,
    updateVehiculo,
    addMatricula,
    removeMatricula,
    updateMatricula,
  };
}
