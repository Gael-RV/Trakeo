import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { CONTACTS } from "../data/contacts";

const navigation = [
  { label: "Accueil", href: "#accueil" },
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Guide", href: "#guide" },
  { label: "À propos", href: "#apropos" },
];

const masque = "linear-gradient(to bottom, black 30%, transparent 95%)";

export default function Footer() {
  const contacts = CONTACTS.filter((c) => c.valeur);

  return (
    <footer className="relative isolate overflow-hidden border-t border-ink/10 bg-white">
      {/* Décor */}
      <div aria-hidden="true" className="grille-douce absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute -top-24 left-[8%] -z-10 h-72 w-72 rounded-full bg-electric/15 blur-3xl" />

      <div className="mx-auto max-w-6xl px-6 pt-16 md:pt-20">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Marque */}
          <div className="md:col-span-5">
            <a href="#accueil" className="inline-flex items-center gap-2.5 text-2xl font-bold tracking-tight">
              <img src={logo} alt="" className="h-11 w-11 object-contain" />
              Trakeo
            </a>
            <p className="mt-6 max-w-sm text-xl font-medium leading-snug">
              L’essentiel pour suivre et organiser vos demandes professionnelles.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-electric" />
              Accès sur invitation de l’administrateur
            </p>
          </div>

          {/* Navigation */}
          <nav aria-label="Pied de page" className="md:col-span-2">
            <p className="text-sm font-semibold">Navigation</p>
            <ul className="mt-5 space-y-3">
              {navigation.map((lien) => (
                <li key={lien.href}>
                  <a href={lien.href} className="text-base text-muted transition-colors hover:text-electric">
                    {lien.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Compte */}
          <div className="md:col-span-2">
            <p className="text-sm font-semibold">Compte</p>
            <ul className="mt-5 space-y-3">
              <li>
                <Link to="/login" className="text-base text-muted transition-colors hover:text-electric">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link to="/mot-de-passe-oublie" className="text-base text-muted transition-colors hover:text-electric">
                  Mot de passe oublié
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3">
            <p className="text-sm font-semibold">Contact</p>
            <ul className="mt-5 space-y-4">
              {contacts.map((c) => (
                <li key={c.libelle}>
                  <a
                    href={c.lien}
                    {...(c.type === "lien" ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="group block"
                  >
                    <span className="block text-sm text-muted">{c.libelle}</span>
                    <span className="block break-words text-base font-semibold transition-colors group-hover:text-electric">
                      {c.valeur}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Ligne du bas */}
        <div className="mt-14 flex flex-col gap-4 border-t border-ink/10 pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Trakeo. Tous droits réservés.</p>
          <a
            href="#accueil"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-2.5 font-medium text-ink transition-colors hover:bg-pale hover:text-electric"
          >
            Retour en haut
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>

      {/* Grand nom en filigrane */}
      <div
        aria-hidden="true"
        className="select-none overflow-hidden"
        style={{ maskImage: masque, WebkitMaskImage: masque }}
      >
        <p className="translate-y-[12%] pt-6 text-center text-[clamp(4rem,21vw,17rem)] font-extrabold leading-[0.85] tracking-[-0.04em] text-ink/[0.06]">
          Trakeo
        </p>
      </div>
    </footer>
  );
}