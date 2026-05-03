import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Uploader } from "@/components/Uploader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, RotateCcw, FileSpreadsheet, Inbox } from "lucide-react";
import { useDatos } from "@/store/datos";
import { exportarCSV, exportarXLSX } from "@/lib/excel-processor";
import { Link } from "react-router-dom";

function descargar(nombre: string, data: BlobPart, mime: string) {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

function formatFecha(s?: string) {
  if (!s) return "";
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString("es-CO", { day: "2-digit", month: "2-digit", year: "numeric" });
}

const Buscar = () => {
  const { registros, archivos, limpiar } = useDatos();

  const semestres = useMemo(
    () => Array.from(new Set(registros.map((r) => r.Semestre))).sort(),
    [registros],
  );

  const [rangeIdx, setRangeIdx] = useState<[number, number]>([0, 0]);
  const [busqueda, setBusqueda] = useState("");
  const [profSel, setProfSel] = useState<string>("");
  const [depto, setDepto] = useState<string>("Todos");
  const [comp, setComp] = useState<string>("Todos");

  // Sync rango cuando cambian semestres
  const maxIdx = Math.max(0, semestres.length - 1);
  const idxLo = Math.min(rangeIdx[0], maxIdx);
  const idxHi = Math.min(Math.max(rangeIdx[1], idxLo), maxIdx);
  const semLo = semestres[idxLo];
  const semHi = semestres[idxHi];

  // Filtrado en cascada
  const filtradoPorSemestre = useMemo(
    () =>
      registros.filter((r) => {
        if (!semLo || !semHi) return true;
        return r.Semestre >= semLo && r.Semestre <= semHi;
      }),
    [registros, semLo, semHi],
  );

  const filtradoBusqueda = useMemo(
    () =>
      busqueda
        ? filtradoPorSemestre.filter((r) =>
            r.Profesor.toLowerCase().includes(busqueda.toLowerCase()),
          )
        : filtradoPorSemestre,
    [filtradoPorSemestre, busqueda],
  );

  const profesores = useMemo(
    () => Array.from(new Set(filtradoBusqueda.map((r) => r.Profesor))).sort(),
    [filtradoBusqueda],
  );

  const profActivo = profSel && profesores.includes(profSel) ? profSel : profesores[0] ?? "";

  const deptos = useMemo(
    () =>
      Array.from(
        new Set(filtradoBusqueda.map((r) => r.Departamento).filter(Boolean) as string[]),
      ).sort(),
    [filtradoBusqueda],
  );
  const componentes = useMemo(
    () =>
      Array.from(
        new Set(filtradoBusqueda.map((r) => r.Componente).filter(Boolean) as string[]),
      ).sort(),
    [filtradoBusqueda],
  );

  const resultado = useMemo(() => {
    return filtradoBusqueda.filter((r) => {
      if (profActivo && r.Profesor !== profActivo) return false;
      if (depto !== "Todos" && r.Departamento !== depto) return false;
      if (comp !== "Todos" && r.Componente !== comp) return false;
      return true;
    });
  }, [filtradoBusqueda, profActivo, depto, comp]);

  // KPIs globales
  const kpis = useMemo(
    () => ({
      profesores: new Set(registros.map((r) => r.Profesor)).size,
      materias: new Set(registros.map((r) => r.Materia)).size,
      semestres: semestres.length,
      horas: registros.reduce((acc, r) => acc + r.Horas_Totales, 0),
    }),
    [registros, semestres],
  );

  const kpisProf = useMemo(
    () => ({
      total: resultado.reduce((acc, r) => acc + r.Horas_Totales, 0),
      materias: new Set(resultado.map((r) => r.Materia)).size,
      semestres: new Set(resultado.map((r) => r.Semestre)).size,
    }),
    [resultado],
  );

  // Estado vacío
  if (registros.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Inbox className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight">
            Aún no hay datos cargados
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Para consultar la carga docente, primero debes cargar un archivo Excel
            de programación académica.
          </p>
          <div className="mt-8 w-full max-w-md">
            <Uploader />
          </div>
          <Button asChild variant="ghost" className="mt-4">
            <Link to="/">Volver al inicio</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const inicial = profActivo ? profActivo[0].toUpperCase() : "?";
  const nombreArchivo = profActivo.replace(/\s+/g, "_");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Buscar carga docente
          </h1>
          <p className="text-sm text-muted-foreground">
            Filtra por profesor, departamento, componente o rango de semestres.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Filtros */}
          <aside className="space-y-5">
            <Card className="p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Filtros
              </h3>

              <div className="mt-5 space-y-5">
                <div>
                  <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Rango de semestres
                  </Label>
                  {maxIdx > 0 ? (
                    <>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-center">
                          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Desde</p>
                          <p className="mt-0.5 text-sm font-bold text-primary">{semLo}</p>
                        </div>
                        <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-center">
                          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Hasta</p>
                          <p className="mt-0.5 text-sm font-bold text-primary">{semHi}</p>
                        </div>
                      </div>
                      <Slider
                        value={[idxLo, idxHi]}
                        onValueChange={(v) => setRangeIdx([v[0], v[1]] as [number, number])}
                        max={maxIdx}
                        step={1}
                        className="mt-4"
                      />
                      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
                        <span>{semestres[0]}</span>
                        <span>{semestres[maxIdx]}</span>
                      </div>
                    </>
                  ) : (
                    <div className="mt-3 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-center">
                      <p className="text-sm font-bold text-primary">{semLo}</p>
                      <p className="text-[10px] text-muted-foreground">Único semestre disponible</p>
                    </div>
                  )}
                </div>

                <div>
                  <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Buscar profesor
                  </Label>
                  <Input
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Nombre…"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Docente
                  </Label>
                  <Select
                    value={profActivo}
                    onValueChange={setProfSel}
                    disabled={profesores.length === 0}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Sin resultados" />
                    </SelectTrigger>
                    <SelectContent>
                      {profesores.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {deptos.length > 0 && (
                  <div>
                    <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Departamento
                    </Label>
                    <Select value={depto} onValueChange={setDepto}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Todos">Todos</SelectItem>
                        {deptos.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {componentes.length > 0 && (
                  <div>
                    <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Componente
                    </Label>
                    <Select value={comp} onValueChange={setComp}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Todos">Todos</SelectItem>
                        {componentes.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </Card>

            <Button
              variant="outline"
              onClick={limpiar}
              className="w-full gap-2 border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
            >
              <RotateCcw className="h-4 w-4" /> Limpiar datos
            </Button>
          </aside>

          {/* Main */}
          <div className="space-y-6">
            <Uploader compact />

            {archivos.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {archivos.map((a) => (
                  <Badge
                    key={a}
                    variant="secondary"
                    className="gap-2 py-1.5 pl-2 pr-3 text-xs"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
                    {a}
                  </Badge>
                ))}
              </div>
            )}

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Card className="p-5">
                <p className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                  {kpis.profesores.toLocaleString("es-CO")}
                </p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Profesores
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                  {kpis.materias.toLocaleString("es-CO")}
                </p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Materias
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                  {kpis.semestres}
                </p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Semestres
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-3xl font-bold tracking-tight text-primary tabular-nums">
                  {Math.round(kpis.horas).toLocaleString("es-CO")}
                </p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Horas totales
                </p>
              </Card>
            </div>

            {/* Teacher card */}
            {profActivo && (
              <Card className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {inicial}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">{profActivo}</h3>
                      {resultado[0]?.Departamento && (
                        <p className="text-xs text-muted-foreground">{resultado[0].Departamento}</p>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {resultado.length} registros · {semLo} → {semHi}
                  </p>
                </div>
              </Card>
            )}

            <div className="grid gap-6 lg:grid-cols-[1fr_220px]">
              <Card className="overflow-hidden">
                <div className="max-h-[500px] overflow-auto">
                  <Table>
                    <TableHeader className="sticky top-0 bg-muted/80 backdrop-blur">
                      <TableRow>
                        <TableHead>Semestre</TableHead>
                        <TableHead>Componente</TableHead>
                        <TableHead>Materia</TableHead>
                        <TableHead>Departamento</TableHead>
                        <TableHead className="text-right">Horas / Semestre</TableHead>
                        <TableHead>Fecha inicio</TableHead>
                        <TableHead>Fecha fin</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {resultado.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="py-10 text-center text-sm text-muted-foreground"
                          >
                            No hay registros para los filtros seleccionados.
                          </TableCell>
                        </TableRow>
                      ) : (
                        resultado.map((r, i) => (
                          <TableRow key={i}>
                            <TableCell className="font-medium">{r.Semestre}</TableCell>
                            <TableCell>
                              {r.Componente && (
                                <Badge variant="outline" className="font-mono text-[11px]">
                                  {r.Componente}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>{r.Materia}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {r.Departamento}
                            </TableCell>
                            <TableCell className="text-right font-semibold tabular-nums">
                              {r.Horas_Totales.toFixed(1)} h
                            </TableCell>
                            <TableCell className="tabular-nums text-muted-foreground">
                              {formatFecha(r.Fecha_Inicio)}
                            </TableCell>
                            <TableCell className="tabular-nums text-muted-foreground">
                              {formatFecha(r.Fecha_Fin)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </Card>

              <div className="space-y-3">
                <Card className="p-4">
                  <p className="text-2xl font-bold tabular-nums text-primary">
                    {Math.round(kpisProf.total)}
                    <span className="ml-1 text-sm font-medium text-muted-foreground">h</span>
                  </p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Total en el período
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-2xl font-bold tabular-nums text-foreground">
                    {kpisProf.materias}
                  </p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Materias distintas
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-2xl font-bold tabular-nums text-foreground">
                    {kpisProf.semestres}
                  </p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Semestres activos
                  </p>
                </Card>
              </div>
            </div>

            {resultado.length > 0 && (
              <div className="flex flex-wrap gap-3">
                <Button
                  className="gap-2"
                  onClick={() =>
                    descargar(
                      `Datos_${nombreArchivo}.csv`,
                      exportarCSV(resultado),
                      "text/csv;charset=utf-8",
                    )
                  }
                >
                  <Download className="h-4 w-4" /> Descargar datos (CSV)
                </Button>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() =>
                    descargar(
                      `Datos_${nombreArchivo}.xlsx`,
                      exportarXLSX(resultado),
                      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    )
                  }
                >
                  <Download className="h-4 w-4" /> Descargar datos (Excel)
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Buscar;
