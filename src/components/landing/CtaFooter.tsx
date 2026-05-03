import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Github, ExternalLink } from "lucide-react";
import unisabanaEscudo from "@/assets/unisabana-escudo.png";
import iiseLogo from "@/assets/iise782-logo.jpg";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

const team = ["Samuel", "Mariana", "Shair", "Majo"];

export const CtaFooter = () => (
  <section id="equipo" className="relative">
    {/* CTA */}
    <div className="px-6 py-20 md:py-28">
      <motion.div
        {...fadeUp(0)}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] px-8 py-20 text-center md:px-16 md:py-24"
        style={{ background: "var(--gradient-cta)" }}
      >
        {/* glow */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-primary-glow/30 blur-3xl" />
        </div>

        <div className="relative">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-white/60">Listo cuando tú lo estés</p>
          <h2 className="mx-auto max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-white md:text-6xl">
            Listo para emitir tu próxima{" "}
            <span className="font-serif-italic text-white">certificación</span>.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
            Abre la aplicación, carga los Excels y descarga el reporte consolidado.
          </p>
          <Link
            to="/buscar"
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-primary shadow-2xl transition-all hover:scale-[1.02]"
          >
            Abrir aplicación
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.div>
    </div>

    {/* Footer */}
    <footer id="faq" className="border-t border-border bg-white/60 backdrop-blur">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
        <div className="flex items-center gap-4">
          <img src={unisabanaEscudo} alt="Universidad de La Sabana" className="h-14 w-auto object-contain" />
          <img src={iiseLogo} alt="IISE 782" className="h-12 w-auto object-contain" />
        </div>

        <div className="text-center text-sm text-muted-foreground md:text-left">
          <p className="mb-2 font-semibold text-foreground">Equipo Noobercitos</p>
          <p>{team.join(" · ")}</p>
          <p className="mt-3 text-xs">
            IISE 782 · Facultad de Ingeniería · Universidad de La Sabana · 2026
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 text-sm md:items-end">
          <a
            href="https://unisabanaprofs.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" /> App desplegada
          </a>
          <a
            href="#"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Github className="h-4 w-4" /> Código fuente
          </a>
        </div>
      </div>
      <div className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
        © 2026 Sabana Profs · Todos los derechos reservados.
      </div>
    </footer>
  </section>
);
