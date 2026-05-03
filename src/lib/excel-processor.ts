import * as XLSX from "xlsx";

export interface RegistroProcesado {
  Semestre: string;
  Componente?: string;
  Profesor: string;
  Materia: string;
  Departamento?: string;
  Horas_Totales: number;
  Fecha_Inicio?: string;
  Fecha_Fin?: string;
}

const ALIAS: Record<string, string[]> = {
  "Nombre profesor": ["Nombre profesor", "Nombre Profesor", "Profesor", "DOCENTE"],
  "Nombre del curso": ["Nombre del curso", "Nombre Curso", "Materia", "MATERIA", "ASIGNATURA"],
  "Ciclo Lectivo": ["Ciclo Lectivo", "Ciclo", "Semestre", "SEMESTRE", "PERIODO"],
  "Descripción Materia": [
    "Descripción Materia",
    "Descripcion Materia",
    "Departamento",
    "DEPARTAMENTO",
    "Depto",
  ],
  Componente: ["Componente", "COMPONENTE"],
  "F Inicial": ["F Inicial", "Fecha Inicio", "F_Inicial", "FECHA INICIO"],
  "Fecha Final": ["Fecha Final", "Fecha_Final", "F Final", "FECHA FIN"],
  "Hora Inicio": ["Hora Inicio", "HORA INICIO", "H_Inicio"],
  "Hora Final": ["Hora Final", "HORA FINAL", "H_Final"],
  "ID Sección Combinada": [
    "ID Sección Combinada",
    "ID Seccion Combinada",
    "ID_Seccion_Combinada",
  ],
  Día: ["Día", "Dia", "DIA", "DAY"],
  "ID Instalación": ["ID Instalación", "ID Instalacion", "Salón", "Salon", "SALON"],
};

function titleCase(s: string): string {
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/**
 * Convierte cualquier formato de hora que viene del Excel a un objeto Date.
 *
 * Casos que maneja:
 *  1. number  → fracción de día Excel (ej: 0.5416 = 13:00). Se usa cuando
 *               XLSX lee la celda como número puro (sin cellDates).
 *  2. Date    → ya viene convertido por la librería xlsx con cellDates:true.
 *  3. string  → "1:30 PM", "13:30", "1:30PM", "13:30:00", etc.
 *
 * Retorna null si no puede parsear — el llamador usará hrs=1 como fallback
 * y dejará un aviso en consola para facilitar el debug.
 */
function parsearHora(valor: unknown): Date | null {
  if (valor == null || valor === "") return null;

  // Caso 1: fracción de día Excel (número entre 0 y 1)
  if (typeof valor === "number") {
    // Puede llegar como fracción pura (0.54) o como serial completo (45123.54)
    const fraccion = valor % 1; // solo la parte decimal = hora del día
    const totalSegundos = Math.round(fraccion * 24 * 3600);
    const h = Math.floor(totalSegundos / 3600);
    const m = Math.floor((totalSegundos % 3600) / 60);
    const d = new Date(0);
    d.setUTCHours(h, m, 0, 0);
    return d;
  }

  // Caso 2: xlsx ya lo convirtió a Date (cellDates:true)
  if (valor instanceof Date) {
    // Normalizar a fecha base 0 para poder restar
    const d = new Date(0);
    d.setUTCHours(valor.getUTCHours(), valor.getUTCMinutes(), 0, 0);
    return d;
  }

  // Caso 3: string en distintos formatos
  let s = String(valor).trim().toUpperCase();

  // Normalizar "1:30PM" → "1:30 PM"
  s = s.replace(/([AP]M)$/, " $1").trim();
  // Quitar segundos si vienen: "13:30:00" → "13:30"
  s = s.replace(/^(\d{1,2}:\d{2}):\d{2}(\s*(AM|PM))?$/, "$1$2").trim();

  // Formato 12h: "1:30 PM", "12:00 AM"
  const m12 = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (m12) {
    let h = parseInt(m12[1], 10);
    const min = parseInt(m12[2], 10);
    const ap = m12[3];
    if (ap === "PM" && h !== 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    const d = new Date(0);
    d.setUTCHours(h, min, 0, 0);
    return d;
  }

  // Formato 24h: "13:30", "7:00"
  const m24 = s.match(/^(\d{1,2}):(\d{2})$/);
  if (m24) {
    const d = new Date(0);
    d.setUTCHours(parseInt(m24[1], 10), parseInt(m24[2], 10), 0, 0);
    return d;
  }

  return null;
}

function excelDateToISO(v: unknown): string | undefined {
  if (v == null || v === "") return undefined;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "number") {
    // Excel serial date
    const utc = Math.round((v - 25569) * 86400 * 1000);
    return new Date(utc).toISOString().slice(0, 10);
  }
  const d = new Date(String(v));
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return String(v);
}

function normalizeColumns(rows: Record<string, unknown>[]): Record<string, unknown>[] {
  if (rows.length === 0) return rows;
  const original = Object.keys(rows[0]).map((c) => c.trim());
  const renameMap: Record<string, string> = {};
  for (const [canonical, opciones] of Object.entries(ALIAS)) {
    for (const op of opciones) {
      if (original.includes(op) && !original.includes(canonical)) {
        renameMap[op] = canonical;
        break;
      }
    }
  }
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      const trimmed = k.trim();
      out[renameMap[trimmed] ?? trimmed] = v;
    }
    return out;
  });
}

export interface ProcesarResultado {
  registros: RegistroProcesado[];
  error?: string;
}

export function procesarExcel(buffer: ArrayBuffer, nombreSemestre: string): ProcesarResultado {
  // cellDates:false → las fechas y horas vienen como números seriales de Excel,
  // lo que es más predecible que dejar que xlsx las convierta a Date (que puede
  // tener problemas de zona horaria). parsearHora() y excelDateToISO() manejan
  // ambos formatos (número y Date) así que esto es seguro.
  const wb = XLSX.read(buffer, { type: "array", cellDates: false });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  let rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: null, raw: false });
  rows = normalizeColumns(rows);

  if (rows.length === 0) {
    return { registros: [], error: `El archivo "${nombreSemestre}" está vacío.` };
  }

  const muestra = rows[0];
  if (!("Nombre profesor" in muestra) || !("Nombre del curso" in muestra)) {
    return {
      registros: [],
      error: `No se encontraron las columnas necesarias en "${nombreSemestre}". Columnas disponibles: ${Object.keys(
        muestra,
      ).join(", ")}`,
    };
  }

  // Limpiar y normalizar
  const limpios = rows
    .filter((r) => r["Nombre profesor"] != null && String(r["Nombre profesor"]).trim() !== "")
    .map((r) => {
      const out = { ...r };
      out["Nombre profesor"] = titleCase(String(r["Nombre profesor"]).trim());
      out["Nombre del curso"] = titleCase(String(r["Nombre del curso"] ?? "").trim());
      if (!("Ciclo Lectivo" in out) || out["Ciclo Lectivo"] == null || out["Ciclo Lectivo"] === "") {
        out["Ciclo Lectivo"] = nombreSemestre;
      }
      // ── Horas por sesión ──────────────────────────────────────────
      // El documento dice que cada sesión puede ser de 1, 2, 3, 4 o 5 horas.
      // Si no podemos parsear las horas, usamos 1h como fallback y avisamos
      // en consola para que sea fácil de detectar durante el desarrollo.
      const hi = parsearHora(r["Hora Inicio"]);
      const hf = parsearHora(r["Hora Final"]);
      let hrs = 1; // fallback conservador
      if (hi && hf) {
        const diffMs = hf.getTime() - hi.getTime();
        if (diffMs > 0) {
          hrs = diffMs / 3600000;
          // Redondear a la hora entera más cercana (1h, 2h, 3h…)
          // para evitar minutos residuales por conversiones de float
          hrs = Math.round(hrs);
          // Sanity check: la propuesta dice máx 5h por sesión
          if (hrs < 1 || hrs > 6) {
            console.warn(
              `[excel-processor] Duración inusual (${hrs}h) para`,
              r["Nombre profesor"], r["Nombre del curso"],
              "— usando 1h como fallback. HI:", r["Hora Inicio"], "HF:", r["Hora Final"]
            );
            hrs = 1;
          }
        } else {
          console.warn(
            `[excel-processor] Hora fin <= hora inicio para`,
            r["Nombre profesor"], "HI:", r["Hora Inicio"], "HF:", r["Hora Final"],
            "— usando 1h como fallback."
          );
        }
      } else if (r["Hora Inicio"] != null || r["Hora Final"] != null) {
        // Tenía datos pero no se pudieron parsear
        console.warn(
          `[excel-processor] No se pudo parsear hora para`,
          r["Nombre profesor"], "HI:", r["Hora Inicio"], "HF:", r["Hora Final"],
          "— usando 1h como fallback."
        );
      }
      out["Hrs_Sesion"] = hrs;
      return out;
    });

  // ── Deduplicar secciones combinadas y "materias espejo" ──────────
  // El documento explica dos casos:
  //   A) Columna "ID Sección Combinada" con valor → conservar solo 1 fila
  //      por combinación (Profesor + Día + HoraInicio + HoraFin + Salón)
  //   B) "Materia Espejo": mismo horario, día, salón y profesor aunque no
  //      tengan ID Sección Combinada. También se deduplican igual.
  let dataset = limpios;
  {
    const vistos = new Set<string>();
    const resultado: Record<string, unknown>[] = [];

    for (const r of limpios) {
      const id = r["ID Sección Combinada"];
      const esCombinada = id != null && String(id).trim() !== "";

      if (esCombinada) {
        // Caso A: deduplicar por clave de horario físico
        const key = [
          r["Nombre profesor"],
          r["Día"] ?? "",
          r["Hora Inicio"] ?? "",
          r["Hora Final"] ?? "",
          r["ID Instalación"] ?? "",
        ].join("|");
        if (!vistos.has(key)) {
          vistos.add(key);
          resultado.push(r);
        }
      } else {
        // Caso B: detectar espejo aunque no tenga ID Sección Combinada
        // Solo aplica si hay datos de horario (Día, HoraInicio, HoraFin, Salón)
        const tieneDatos =
          r["Día"] != null && r["Hora Inicio"] != null &&
          r["Hora Final"] != null && r["ID Instalación"] != null;

        if (tieneDatos) {
          const key = [
            r["Nombre profesor"],
            r["Día"],
            r["Hora Inicio"],
            r["Hora Final"],
            r["ID Instalación"],
            r["Nombre del curso"],
          ].join("|");
          if (!vistos.has(key)) {
            vistos.add(key);
            resultado.push(r);
          }
        } else {
          resultado.push(r); // sin datos de horario → incluir siempre
        }
      }
    }
    dataset = resultado;
  }

  // Agrupar
  const grupoCols = ["Ciclo Lectivo", "Componente", "Nombre profesor", "Nombre del curso", "Descripción Materia"];
  const groups = new Map<
    string,
    { row: Record<string, unknown>; totalHrs: number; fIni?: unknown; fFin?: unknown }
  >();

  for (const r of dataset) {
    const key = grupoCols.map((c) => String(r[c] ?? "")).join("||");
    const existing = groups.get(key);
    const hrs = Number(r["Hrs_Sesion"] ?? 0);
    if (existing) {
      existing.totalHrs += hrs;
      // min de F Inicial
      const fi = r["F Inicial"];
      if (fi != null && (existing.fIni == null || String(fi) < String(existing.fIni))) {
        existing.fIni = fi;
      }
      const ff = r["Fecha Final"];
      if (ff != null && (existing.fFin == null || String(ff) > String(existing.fFin))) {
        existing.fFin = ff;
      }
    } else {
      groups.set(key, {
        row: r,
        totalHrs: hrs,
        fIni: r["F Inicial"],
        fFin: r["Fecha Final"],
      });
    }
  }

  const registros: RegistroProcesado[] = [];
  for (const { row, totalHrs, fIni, fFin } of groups.values()) {
    registros.push({
      Semestre: String(row["Ciclo Lectivo"] ?? nombreSemestre).trim(),
      Componente: row["Componente"] != null ? String(row["Componente"]) : undefined,
      Profesor: String(row["Nombre profesor"]),
      Materia: String(row["Nombre del curso"]),
      Departamento:
        row["Descripción Materia"] != null ? String(row["Descripción Materia"]) : undefined,
      Horas_Totales: Math.round(totalHrs * 16 * 10) / 10,
      Fecha_Inicio: excelDateToISO(fIni),
      Fecha_Fin: excelDateToISO(fFin),
    });
  }

  return { registros };
}

export function exportarCSV(rows: RegistroProcesado[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]) as (keyof RegistroProcesado)[];
  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(",")];
  for (const r of rows) {
    lines.push(headers.map((h) => escape(r[h])).join(","));
  }
  return "\uFEFF" + lines.join("\n");
}

export function exportarXLSX(rows: RegistroProcesado[]): ArrayBuffer {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Datos Profesor");
  return XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
}