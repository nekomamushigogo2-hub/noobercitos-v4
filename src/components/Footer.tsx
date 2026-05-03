import unisabanaEscudo from "@/assets/unisabana-escudo.png";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <img
                src={unisabanaEscudo}
                alt="Universidad de La Sabana"
                className="h-14 w-14 object-contain drop-shadow-sm"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  Universidad de
                </span>
                <span className="text-sm font-bold text-foreground">La Sabana</span>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm text-muted-foreground">
              Sabana Profs es el sistema interno para consultar la carga docente
              por profesor, semestre y departamento.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">Enlaces</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a className="hover:text-primary" href="#">Universidad</a></li>
              <li><a className="hover:text-primary" href="#">Directorio académico</a></li>
              <li><a className="hover:text-primary" href="#">Ayuda</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a className="hover:text-primary" href="#">Política de datos</a></li>
              <li><a className="hover:text-primary" href="#">Términos de uso</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} Universidad de La Sabana — Sabana Profs</span>
          <span>Campus del Puente del Común · Chía, Cundinamarca</span>
        </div>
      </div>
    </footer>
  );
}
