
import type { ReactNode } from "react";

export type Menu = "vue-ensemble" | "utilisateurs" | "roles-equipes";

type Section = {
  titre: string;
  menus: { id: Menu; libelle: string; icone: ReactNode }[];
};

const proprietesIcone = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-5 w-5 shrink-0",
  "aria-hidden": true,
};

// Les autres menus de la maquette seront ajoutés ici, section par section.
// À faire plus tard : n'afficher « Administration » qu'aux administrateurs.
const sections: Section[] = [
  {
    titre: "Espace principal",
    menus: [
      {
        id: "vue-ensemble",
        libelle: "Vue d’ensemble",
        icone: (
          <svg {...proprietesIcone}>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        ),
      },
    ],
  },
  {
    titre: "Administration",
    menus: [
      {
        id: "utilisateurs",
        libelle: "Utilisateurs",
        icone: (
          <svg {...proprietesIcone}>
            <circle cx="9" cy="8" r="3.2" />
            <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
            <circle cx="17" cy="9" r="2.5" />
            <path d="M16.5 14.2c2.7.3 4.5 2.4 4.5 5.8" />
          </svg>
        ),
      },
      {
        id: "roles-equipes",
        libelle: "Rôles et équipes",
        icone: (
          <svg {...proprietesIcone}>
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M8 4V2.5M16 4V2.5M3 9h18" />
            <path d="M8 14h3M8 17h6" />
          </svg>
        ),
      },
    ],
  },
];

type Props = {
  menuActif: Menu;
  onChoisir: (menu: Menu) => void;
};

export default function MenuLateral({ menuActif, onChoisir }: Props) {
  return (
    <nav aria-label="Menu du dashboard">
      {sections.map((section, index) => (
        <div
          key={section.titre}
          className={index > 0 ? "mt-3 border-t border-gray-100 pt-3" : ""}
        >
          <p className="px-4 pb-2 pt-1 text-xs font-medium uppercase tracking-wide text-muted">
            {section.titre}
          </p>

          <ul className="space-y-1">
            {section.menus.map((menu) => {
              const actif = menu.id === menuActif;

              return (
                <li key={menu.id}>
                  <button
                    type="button"
                    onClick={() => onChoisir(menu.id)}
                    aria-current={actif ? "page" : undefined}
                    className={`group relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 ${
                      actif
                        ? "bg-electric/10 font-semibold text-electric"
                        : "text-gray-600 hover:bg-mineral hover:text-gray-900 active:bg-electric/10"
                    }`}
                  >
                    {/* Barre d'accent du menu actif */}
                    {actif && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-electric"
                      />
                    )}

                    <span
                      className={`transition duration-150 ${
                        actif
                          ? ""
                          : "text-gray-400 group-hover:translate-x-0.5 group-hover:text-electric"
                      }`}
                    >
                      {menu.icone}
                    </span>

                    {menu.libelle}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
