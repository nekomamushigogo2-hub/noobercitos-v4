import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import sabanaLogo from "@/assets/sabana-profs-logo.jpeg";

export const LandingNav = () => (
  <header className="fixed top-0 inset-x-0 z-50">
    <div className="mx-auto mt-4 max-w-6xl px-4">
      <nav className="glass-card flex items-center justify-between rounded-full px-3 py-2.5 md:px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={sabanaLogo} alt="Sabana Profs" className="h-8 w-8 rounded-lg object-cover" />
          <span className="text-base font-semibold tracking-tight text-foreground">Sabana Profs</span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          {[
            ["Problema", "#problema"],
            ["Cómo funciona", "#como"],
            ["Equipo", "#equipo"],
            ["FAQ", "#faq"],
          ].map(([label, href]) => (
            <a key={href} href={href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {label}
            </a>
          ))}
        </div>
        <Link
          to="/buscar"
          className="group inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:shadow-[var(--shadow-glow)]"
        >
          Abrir aplicación
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </nav>
    </div>
  </header>
);

export const Hero = () => (
  <section className="relative isolate overflow-hidden pt-36 pb-24 md:pt-44 md:pb-32" style={{ background: "var(--gradient-hero)" }}>
    {/* Animated blobs */}
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="animate-blob absolute -top-24 left-1/4 h-[520px] w-[520px] rounded-full bg-primary-glow/30 blur-3xl" />
      <div className="animate-blob absolute top-40 right-0 h-[420px] w-[420px] rounded-full bg-primary/20 blur-3xl" style={{ animationDelay: "-5s" }} />
    </div>

    <div className="mx-auto max-w-5xl px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-white/70 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur"
      >
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        IISE 782 · Facultad de Ingeniería · Universidad de La Sabana
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="mt-7 text-5xl font-semibold leading-[1.05] tracking-[-0.03em] text-foreground md:text-7xl"
      >
        Certificación docente,
        <br />
        <span className="font-serif-italic text-primary">automatizada</span> en segundos.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl"
      >
        10 años de programación académica de pregrado consolidados en una sola consulta.
        Sin servidor, sin base de datos, costo $0 — todo corre 100% en tu navegador.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
      >
        <Link
          to="/buscar"
          className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-all hover:scale-[1.02] hover:shadow-[var(--shadow-glow)]"
        >
          Abrir aplicación
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
        <a
          href="#como"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white/60 px-7 py-3.5 text-base font-semibold text-foreground backdrop-blur transition-colors hover:bg-white"
        >
          Ver cómo funciona
        </a>
      </motion.div>
    </div>
  </section>
);

const MARQUEE_ITEMS = [
  "Universidad de La Sabana",
  "IISE 782",
  "Facultad de Ingeniería",
  "React + TypeScript",
  "Vite",
  "Tailwind CSS",
  "SheetJS",
  "Vercel",
];

export const LogoMarquee = () => (
  <div className="border-y border-border/60 bg-white/50 py-8 backdrop-blur">
    <p className="mb-5 text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
      Construido con tecnología moderna y abierta
    </p>
    <div className="relative overflow-hidden">
      <div className="marquee-track flex w-max gap-14 pr-14">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
          <span key={i} className="whitespace-nowrap text-base font-semibold tracking-tight text-foreground/70">
            {item}
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent" />
    </div>
  </div>
);
