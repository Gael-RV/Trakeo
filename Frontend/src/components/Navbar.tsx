import { useState } from "react";

const liens = [
  { label: "Accueil", href: "#accueil" },
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Guide", href: "#guide" },
];

function LogoMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <path
        d="M4 20 L12 13 L22 6"
        stroke="#4263eb"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="4" cy="20" r="2.5" fill="#e8edff" stroke="#4263eb" strokeWidth="1.5" />
      <circle cx="12" cy="13" r="2.5" fill="#e8edff" stroke="#4263eb" strokeWidth="1.5" />
      <circle cx="22" cy="6" r="3" fill="#4263eb" />
    </svg>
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
        <a href="#accueil" className="flex items-center gap-3 text-2xl font-bold tracking-tight">
          <LogoMark />
          trakeo
        </a>

        {/* Liens (ordinateur et tablette) */}
        <ul className="hidden items-center gap-2 md:flex">
          {liens.map((lien) => (
            <li key={lien.href}>
              <a
                href={lien.href}
                className="rounded-full px-6 py-3 text-base font-medium text-muted transition-colors hover:bg-pale hover:text-ink"
              >
                {lien.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Bouton connexion (ordinateur et tablette) */}
        <a
          href="/login"
          className="hidden rounded-full bg-electric px-7 py-3.5 text-base font-semibold text-white transition-opacity hover:opacity-90 md:inline-flex"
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