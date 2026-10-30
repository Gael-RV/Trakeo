import { useState } from "react";
import logo from "../assets/logo.png";

const liens = [
  { label: "Accueil", href: "#accueil" },
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Guide", href: "#guide" },
];

function LogoMark() {
  return (
   
    <img
    src={logo}
    alt="Logo Trakeo"
    className="w-17 h-17 object-contain"
  />
    
  );
}

export default function Navbar() {
  const [ouvert, setOuvert] = useState(false);

  return (
    <header className="fixed inset-x-0 top-5 z-50 px-4">
      <nav
        aria-label="Navigation principale"
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/80 bg-white/70 py-3 pl-7 pr-3 shadow-[0_8px_30px_rgba(32,41,56,0.08)] backdrop-blur-md"
      >
        {/* Logo */}
        <a href="#accueil" className="flex items-center gap-1 text-2xl font-bold tracking-tight">
          <LogoMark />
          Trakeo
        </a>

        {/* Liens (ordinateur et tablette) */}
        <ul className="hidden items-center gap-2 md:flex">
          {liens.map((lien) => (
            <li key={lien.href}>
              <a
                href={lien.href}
                className="rounded-full px-4 py-3 text-base font-medium text-muted transition-colors hover:bg-pale hover:text-ink lg:px-6"
              >
                {lien.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Bouton connexion (ordinateur et tablette) */}
        <a
          href="/login"
          className="hidden rounded-full bg-electric px-4 py-3.5 text-base font-semibold text-white transition-opacity hover:opacity-90 md:inline-flex lg:px-8"
        >
          Se connecter ↗
        </a>

        {/* Bouton menu (téléphone) */}
        <button
          type="button"
          onClick={() => setOuvert(!ouvert)}
          aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={ouvert}
          className="grid h-12 w-12 place-items-center rounded-full hover:bg-pale md:hidden"
        >
          <svg width="24" height="24" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            {ouvert ? (
              <path d="M5 5 L15 15 M15 5 L5 15" stroke="#202938" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M3 6 H17 M3 14 H17" stroke="#202938" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {/* Menu déroulant (téléphone) */}
      {ouvert && (
        <div className="mx-auto mt-3 max-w-6xl rounded-3xl border border-white/80 bg-white/90 p-4 shadow-[0_8px_30px_rgba(32,41,56,0.08)] backdrop-blur-md md:hidden">
          <ul className="flex flex-col gap-1">
            {liens.map((lien) => (
              <li key={lien.href}>
                <a
                  href={lien.href}
                  onClick={() => setOuvert(false)}
                  className="block rounded-2xl px-5 py-4 text-lg font-medium hover:bg-pale"
                >
                  {lien.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="/login"
            className="mt-3 block rounded-2xl bg-electric px-5 py-4 text-center text-lg font-semibold text-white"
          >
            Se connecter ↗
          </a>
        </div>
      )}
    </header>
  );
}