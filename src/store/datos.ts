import { create } from "zustand";
import type { RegistroProcesado } from "@/lib/excel-processor";

interface DatosState {
  registros: RegistroProcesado[];
  archivos: string[];
  agregarArchivo: (nombre: string, registros: RegistroProcesado[]) => void;
  limpiar: () => void;
}

export const useDatos = create<DatosState>((set) => ({
  registros: [],
  archivos: [],
  agregarArchivo: (nombre, nuevos) =>
    set((state) => {
      if (state.archivos.includes(nombre)) return state;
      // Dedupe simple por clave compuesta
      const key = (r: RegistroProcesado) =>
        [r.Semestre, r.Componente, r.Profesor, r.Materia, r.Departamento].join("||");
      const vistos = new Set(state.registros.map(key));
      const merged = [...state.registros];
      for (const r of nuevos) {
        if (!vistos.has(key(r))) {
          vistos.add(key(r));
          merged.push(r);
        }
      }
      return { registros: merged, archivos: [...state.archivos, nombre] };
    }),
  limpiar: () => set({ registros: [], archivos: [] }),
}));
