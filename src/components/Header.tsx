import { NavLink } from "react-router-dom";
import sabanaProfsLogo from "@/assets/sabana-profs-logo.jpeg";

const navItems = [
  { to: "/", label: "Inicio" },
  { to: "/buscar", label: "Buscar" },
  { to: "/ayuda", label: "Ayuda" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <NavLink to="/" className="flex items-center gap-2">
            <img
              src={sabanaProfsLogo}
              alt="Sabana Profs"
              className="h-14 w-14 rounded-md object-cover"
            />
            <span className="text-base font-bold text-foreground">Sabana Profs</span>
          </NavLink>

        </div>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `relative px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-2 -bottom-[1px] h-0.5 rounded-full bg-primary" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
