
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { CONTACTS } from "../data/contacts";

const navigation = [
  { label: "Accueil", href: "#accueil" },
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Guide", href: "#guide" },
  { label: "À propos", href: "#apropos" },
];

export default function Footer() {
  const contacts = CONTACTS.filter((c) => c.valeur);

  return (
    <footer className="relative isolate w-full overflow-hidden border-t border-ink/10 bg-[#f8f9fc]">

      {/* Décoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 -z-10 h-96 w-96 rounded-full bg-electric/10 blur-[100px]"
      />

      <div className="relative mx-auto max-w-6xl px-6 pt-16 md:pt-20">

        {/* Partie principale */}
        <div className="grid gap-12 pb-14 md:grid-cols-12 md:gap-8">

          {/* Identité */}
          <div className="md:col-span-5">
            <a
              href="#accueil"
              className="inline-flex items-center gap-2"
            >
              <img
                src={logo}
                alt="Trakeo"
                className="h-12 w-12 object-contain"
              />
              <span className="text-2xl font-bold tracking-tight text-ink">
                Trakeo
              </span>
            </a>

            <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">
              L’essentiel pour suivre et organiser vos demandes professionnelles.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-3 py-2 text-xs font-medium text-muted">
              <span className="h-2 w-2 rounded-full bg-electric" />
              Accès sur invitation de l’administrateur
            </div>
          </div>

          {/* Liens utiles */}
          <div className="grid grid-cols-2 gap-8 md:col-span-4">

            {/* Navigation */}
            <nav aria-label="Navigation du pied de page">
              <h3 className="text-sm font-bold text-ink">
                Explorer
              </h3>

              <ul className="mt-5 space-y-3">
                {navigation.map((lien) => (
                  <li key={lien.href}>
                    <a
                      href={lien.href}
                      className="text-sm text-muted transition-colors hover:text-electric"
                    >
                      {lien.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Compte */}
            <div>
              <h3 className="text-sm font-bold text-ink">
                Mon compte
              </h3>

              <ul className="mt-5 space-y-3">
                <li>
                  <Link
                    to="/login"
                    className="text-sm text-muted transition-colors hover:text-electric"
                  >
                    Se connecter
                  </Link>
                </li>

                <li>
                  <Link
                    to="/mot-de-passe-oublie"
                    className="text-sm text-muted transition-colors hover:text-electric"
                  >
                    Mot de passe oublié
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-ink">
              Nous contacter
            </h3>

            <ul className="mt-5 space-y-4">
              {contacts.map((c) => (
                <li key={c.libelle}>
                  <a
                    href={c.lien}
                    {...(c.type === "lien"
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group block"
                  >
                    <span className="text-xs text-muted">
                      {c.libelle}
                    </span>

                    <span className="mt-1 block break-words text-sm font-semibold text-ink transition-colors group-hover:text-electric">
                      {c.valeur}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Barre inférieure */}
        <div className="flex flex-col gap-4 border-t border-ink/10 py-6 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-muted">
            © {new Date().getFullYear()} Trakeo. Tous droits réservés.
          </p>

          <a
            href="#accueil"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-electric"
          >
            Retour en haut
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
