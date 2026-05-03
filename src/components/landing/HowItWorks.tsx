import { motion } from "framer-motion";
import { Upload, Cpu, Download, ShieldCheck } from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

const steps = [
  {
    icon: Upload,
    title: "Sube",
    desc: "Arrastra los archivos .xlsx de programación académica de la Facultad. Uno o varios semestres a la vez.",
  },
  {
    icon: Cpu,
    title: "Procesa",
    desc: "El navegador normaliza columnas, multiplica horas × 16 semanas y elimina secciones combinadas y materias espejo.",
  },
  {
    icon: Download,
    title: "Filtra y exporta",
    desc: "Dashboard con filtros por semestre, profesor, departamento y componente. Descarga la certificación en CSV o Excel.",
  },
];

export const HowItWorks = () => (
  <section id="como" className="relative overflow-hidden py-24 md:py-32" style={{ background: "var(--gradient-hero)" }}>
    <div className="mx-auto max-w-6xl px-6">
      <motion.div {...fadeUp(0)} className="mx-auto max-w-2xl text-center">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">Cómo funciona</p>
        <h2 className="text-4xl font-semibold tracking-[-0.02em] text-foreground md:text-5xl">
          Tres pasos. <span className="font-serif-italic text-primary">Cero fricción</span>.
        </h2>
        <p className="mt-5 text-lg text-muted-foreground">
          Diseñado para que cualquier persona del equipo administrativo emita una certificación sin asistencia técnica.
        </p>
      </motion.div>

      <div className="relative mt-16 grid gap-6 md:grid-cols-3">
        {/* connector line on desktop */}
        <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent md:block" />

        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            {...fadeUp(0.1 + i * 0.1)}
            className="glass-card relative flex flex-col items-start rounded-3xl p-7"
          >
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[var(--shadow-glow)]">
              <s.icon className="h-5 w-5" />
            </div>
            <span className="absolute right-6 top-6 font-serif-italic text-5xl text-primary/15">
              0{i + 1}
            </span>
            <h3 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">{s.title}</h3>
            <p className="leading-relaxed text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>

      <motion.div {...fadeUp(0.45)} className="mt-12 flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/70 px-4 py-2 text-sm text-muted-foreground backdrop-blur">
          <ShieldCheck className="h-4 w-4 text-primary" />
          100% client-side · privacidad total · sin backend
        </div>
      </motion.div>
    </div>
  </section>
);
