import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";

// Remplace ces valeurs par tes coordonnées.
// Les lignes dont la valeur est vide ("") ne s'affichent pas.
const CONTACTS = [
  { type: "mail", libelle: "E-mail", valeur: "prenom.nom@exemple.com", lien: "mailto:prenom.nom@exemple.com" },
  { type: "tel", libelle: "Téléphone", valeur: "+261 00 00 000 00", lien: "tel:+26100000000" },
  { type: "lien", libelle: "LinkedIn", valeur: "", lien: "" },
  { type: "lien", libelle: "GitHub", valeur: "", lien: "" },
];

const points = [
  "Demandes classées par catégories et par étapes",
  "Validations selon des règles définies",
  "Fonctionnalités adaptées au rôle de chacun",
  "Accès sur invitation de l’administrateur",
];

function Icone({ type }: { type: string }) {
  if (type === "mail") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="m4 7.5 8 6 8-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "tel") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Bouton pleine largeur avec une petite lumière qui fait le tour */
const HAUTEUR = 64;
const RAYON = 30.5;
const LONGUEUR_QUEUE = 72;
const LONGUEUR_TETE = 10;
const VITESSE = 280; // pixels par seconde

function BoutonLumineux() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [largeur, setLargeur] = useState(288);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observateur = new ResizeObserver(([entree]) => {
      setLargeur(Math.max(entree.contentRect.width, 120));
    });
    observateur.observe(element);

    return () => observateur.disconnect();
  }, []);

  // Périmètre du contour arrondi, pour garder la même taille de lumière quelle que soit la largeur
  const perimetre = 2 * (largeur - 3 - 2 * RAYON) + 2 * Math.PI * RAYON;
  const duree = `${(perimetre / VITESSE).toFixed(2)}s`;

  const styleQueue = {
    strokeDasharray: `${LONGUEUR_QUEUE} ${perimetre - LONGUEUR_QUEUE}`,
    animationDuration: duree,
    "--p": perimetre,
  } as CSSProperties;

  const styleTete = {
    strokeDasharray: `${LONGUEUR_TETE} ${perimetre - LONGUEUR_TETE}`,
    animationDuration: duree,
    "--p": perimetre,
  } as CSSProperties;

  return (
    <Link
      ref={ref}
      to="/login"
      className="group relative mt-10 flex h-16 w-full items-center justify-center rounded-full text-lg font-semibold text-white"
    >
      <span className="absolute inset-[3px] rounded-full bg-electric shadow-[0_14px_34px_-14px_rgba(66,99,235,0.8)] transition-[filter] group-hover:brightness-110" />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        viewBox={`0 0 ${largeur} ${HAUTEUR}`}
        fill="none"
      >
        <rect
          x="1.5"
          y="1.5"
          width={largeur - 3}
          height={HAUTEUR - 3}
          rx={RAYON}
          stroke="#4263eb"
          strokeOpacity="0.2"
          strokeWidth="3"
        />
        <rect
          className="etincelle-queue"
          x="1.5"
          y="1.5"
          width={largeur - 3}
          height={HAUTEUR - 3}
          rx={RAYON}
          style={styleQueue}
        />
        <rect
          className="etincelle-tete"
          x="1.5"
          y="1.5"
          width={largeur - 3}
          height={HAUTEUR - 3}
          rx={RAYON}
          style={styleTete}
        />
      </svg>
      <span className="relative">Commencer maintenant</span>
    </Link>
  );
}

export default function APropos() {
  const contacts = CONTACTS.filter((c) => c.valeur);

  return (
    <section id="apropos" className="relative isolate overflow-hidden px-4 pb-24 md:pb-32">
      {/* Décor de la section */}
      <div aria-hidden="true" className="grille-douce absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute right-[6%] top-[10%] -z-10 h-96 w-96 rounded-full bg-electric/20 blur-3xl" />
      <div aria-hidden="true" className="absolute bottom-[4%] left-[10%] -z-10 h-72 w-72 rounded-full bg-electric/15 blur-3xl" />

      <div className="verre mx-auto grid max-w-6xl gap-12 rounded-[2rem] p-8 md:p-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:p-16">
        {/* Présentation */}
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-electric" />
            À propos
          </p>

          <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.02em] md:text-5xl">
            Trakeo, <em className="text-electric">en bref</em>
          </h2>

          <p className="mt-5 text-lg leading-relaxed text-muted">
            Trakeo est une application web interne destinée aux entreprises. Les
            employés y déposent leurs demandes professionnelles et en suivent
            l’avancement, pendant que les responsables les examinent et prennent
            les décisions prévues.
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-electric">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="m2.5 6.2 2.4 2.3 4.6-4.8" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="text-base font-medium leading-snug">{point}</span>
              </li>
            ))}
          </ul>

          <BoutonLumineux />
        </div>

        {/* Contact */}
        <div className="self-center rounded-3xl border border-ink/10 bg-white/70 p-6 md:p-8">
          <h3 className="text-2xl font-semibold tracking-[-0.01em]">Contact</h3>
          <p className="mt-2 text-base leading-relaxed text-muted">
            Une question ou une démonstration du projet ? Écrivez-moi.
          </p>

          <ul className="mt-6 space-y-3">
            {contacts.map((c) => (
              <li key={c.libelle}>
                <a
                  href={c.lien}
                  {...(c.type === "lien" ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex items-center gap-4 rounded-2xl border border-ink/10 bg-white/80 p-4 transition-colors hover:bg-white"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-pale text-electric">
                    <Icone type={c.type} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{c.libelle}</span>
                    <span className="block truncate font-semibold">{c.valeur}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="ml-auto text-muted transition-transform group-hover:translate-x-1 group-hover:text-electric"
                  >
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}