import { useRef, useState } from "react";
import { Upload, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import excelIcon from "@/assets/excel-icon.png";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { procesarExcel } from "@/lib/excel-processor";
import { useDatos } from "@/store/datos";
import { toast } from "sonner";

interface UploaderProps {
  compact?: boolean;
  /** Si true, redirige a /buscar tras cargar el primer archivo */
  redirectOnLoad?: boolean;
}

export function Uploader({ compact = false, redirectOnLoad = false }: UploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { agregarArchivo, archivos } = useDatos();

  const procesar = async (f: File | null) => {
    if (!f) return;
    // Resetear el input para permitir volver a cargar el mismo archivo si el usuario quiere
    if (inputRef.current) inputRef.current.value = "";

    if (archivos.includes(f.name)) {
      toast.info(`${f.name} ya fue cargado.`);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const buffer = await f.arrayBuffer();
      const nombreSemestre = f.name.replace(/\.(xlsx|xls)$/i, "");
      const { registros, error: procError } = procesarExcel(buffer, nombreSemestre);
      if (procError) {
        setError(procError);
        toast.error(procError, { duration: 6000 });
        return;
      }
      if (registros.length === 0) {
        const msg = `El archivo "${f.name}" no produjo registros. Verifica que tenga datos válidos.`;
        setError(msg);
        toast.error(msg, { duration: 6000 });
        return;
      }
      agregarArchivo(f.name, registros);
      toast.success(`✓ ${f.name} — ${registros.length} registros cargados.`);
      if (redirectOnLoad) navigate("/buscar");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error procesando el archivo.";
      setError(msg);
      toast.error(msg, { duration: 6000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="uploader"
      className={cn(!compact && "mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8")}
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          procesar(e.dataTransfer.files?.[0] ?? null);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed bg-card p-8 text-center transition-colors",
          dragOver ? "border-primary bg-primary-soft/40" : "border-border hover:border-primary/40",
          compact && "p-5 text-left",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={(e) => procesar(e.target.files?.[0] ?? null)}
        />

        <div
          className={cn(
            "flex flex-col items-center gap-4",
            compact && "flex-row items-center justify-between gap-4 text-left",
          )}
        >
          <div className={cn(compact ? "h-10 w-10" : "h-16 w-16", "flex items-center justify-center")}>
            {loading ? (
              <Loader2 className={cn("animate-spin text-primary", compact ? "h-5 w-5" : "h-8 w-8")} />
            ) : error ? (
              <AlertCircle className={cn("text-destructive", compact ? "h-5 w-5" : "h-8 w-8")} />
            ) : archivos.length > 0 && compact ? (
              <CheckCircle2 className="h-5 w-5 text-primary" />
            ) : (
              <img src={excelIcon} alt="Excel" className="h-full w-full object-contain drop-shadow-md" />
            )}
          </div>
          <div className={compact ? "flex-1" : ""}>
            <h3 className="text-base font-semibold text-foreground">
              {compact ? "Agregar otro semestre" : "Cargar base de datos"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? "Procesando datos…"
                : "Arrastra tu archivo Excel o haz clic para seleccionar."}
            </p>
            {!compact && (
              <p className="mt-1 text-xs text-muted-foreground">Hasta 200 MB · XLSX, XLS</p>
            )}
            {error && (
              <p className="mt-2 text-xs text-destructive">{error}</p>
            )}
          </div>
          <Button
            onClick={() => inputRef.current?.click()}
            disabled={loading}
            className="gap-2"
          >
            <Upload className="h-4 w-4" /> Seleccionar archivo
          </Button>
        </div>
      </div>
    </section>
  );
}
