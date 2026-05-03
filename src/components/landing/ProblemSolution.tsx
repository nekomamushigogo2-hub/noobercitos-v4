import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Clock, Zap, AlertTriangle, FileSpreadsheet, CheckCircle2, FileX2 } from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

const beforeItems = [
  { icon: FileSpreadsheet, text: "Decenas de archivos Excel por semestre" },
  { icon: Clock, text: "Horas de revisión manual por consulta" },
  { icon: AlertTriangle, text: "Errores, duplicados y materias espejo" },
  { icon: FileX2, text: "Sin auditoría unificada para certificación" },
];

const afterItems = [
  { text: "Carga de archivos en un solo click" },
  { text: "Resultados en segundos, no en horas" },
  { text: "10 años consolidados (2016-2 → 2026-1)" },
  { text: "Exportación lista para certificar (CSV/Excel)" },
];

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1200;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.floor(p * to));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return (
    <span ref={ref} className="font-serif-italic text-6xl font-normal tracking-tight text-primary md:text-7xl">
      {n}
      {suffix}
    </span>
  );
}

export const ProblemSolution = () => (
  <section id="problema" className="relative bg-background py-24 md:py-32">
    <div className="mx-auto max-w-6xl px-6">
      <motion.div {...fadeUp(0)} className="mx-auto max-w-2xl text-center">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">El reto</p>
        <h2 className="text-4xl font-semibold tracking-[-0.02em] text-foreground md:text-5xl">
          De horas de Excel a una sola{" "}
          <span className="font-serif-italic text-primary">consulta</span>.
        </h2>
        <p className="mt-5 text-lg text-muted-foreground">
          Antes de Sabana Profs, certificar la carga docente histórica era un trabajo artesanal.
          Hoy es un dashboard.
        </p>
      </motion.div>

      <div className="mt-16 grid gap-6 md:grid-cols-2">
        <motion.div {...fadeUp(0.05)} className="rounded-3xl border border-border bg-muted/40 p-8 md:p-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> Antes
          </div>
          <h3 className="mb-6 text-2xl font-semibold text-foreground">Proceso manual</h3>
          <ul className="space-y-4">
            {beforeItems.map((it, i) => (
              <li key={i} className="flex items-start gap-3 text-muted-foreground">
                <span className="mt-0.5 inline-flex h-7 w-7 flex-none items-center justify-center rounded-full bg-background">
                  <it.icon className="h-3.5 w-3.5" />
                </span>
                <span className="leading-relaxed">{it.text}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          {...fadeUp(0.15)}
          className="relative rounded-3xl border-2 border-primary/30 bg-white p-8 md:p-10"
          style={{ boxShadow: "var(--shadow-elegant)" }}
        >
          <div className="absolute inset-x-0 -top-px mx-auto h-px w-2/3 bg-gradient-to-r from-transparent via-primary to-transparent" />
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            <Zap className="h-3.5 w-3.5" /> Ahora con Sabana Profs
          </div>
          <h3 className="mb-6 text-2xl font-semibold text-foreground">Consulta inteligente</h3>
          <ul className="space-y-4">
            {afterItems.map((it, i) => (
              <li key={i} className="flex items-start gap-3 text-foreground">
                <span className="mt-0.5 inline-flex h-7 w-7 flex-none items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <span className="leading-relaxed">{it.text}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* KPIs */}
      <motion.div {...fadeUp(0.25)} className="mt-20 grid gap-10 rounded-3xl border border-border bg-secondary/40 px-8 py-12 text-center md:grid-cols-3">
        <div>
          <Counter to={10} suffix="" />
          <p className="mt-2 text-sm font-medium uppercase tracking-wider text-muted-foreground">años consolidados</p>
        </div>
        <div className="md:border-x md:border-border">
          <Counter to={7} />
          <p className="mt-2 text-sm font-medium uppercase tracking-wider text-muted-foreground">campos extraídos</p>
        </div>
        <div>
          <span className="font-serif-italic text-6xl font-normal tracking-tight text-primary md:text-7xl">$0</span>
          <p className="mt-2 text-sm font-medium uppercase tracking-wider text-muted-foreground">costo de operación</p>
        </div>
      </motion.div>
    </div>
  </section>
);
