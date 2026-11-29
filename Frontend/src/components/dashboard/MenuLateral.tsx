
import type { ReactNode } from "react";
import type { UtilisateurConnecte } from "../../services/auth";

export type Menu =
  | "vue-ensemble"
  | "nouvelle-demande"
  | "mes-demandes"
  | "demandes-a-traiter"
  | "utilisateurs"
  | "roles-equipes"
  | "workflows"
  | "categories";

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
      {
        id: "nouvelle-demande",
        libelle: "Nouvelle demande",
        icone: (
          <svg {...proprietesIcone}>
            <path d="M12 5v14M5 12h14" />
          </svg>
        ),
      },
      {
        id: "mes-demandes",
        libelle: "Mes demandes",
        icone: (
          <svg {...proprietesIcone}>
            <rect x="4" y="3" width="16" height="18" rx="2" />
            <path d="M8 8h8M8 12h8M8 16h5" />
          </svg>
        ),
      },
      {
        id: "demandes-a-traiter",
        libelle: "Demandes à traiter",
        icone: (
          <svg {...proprietesIcone}>
            <path d="M9 11l2 2 4-4" />
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M8 17h8" />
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
      {
        id: "workflows",
        libelle: "Workflows",
        icone: (
          <svg {...proprietesIcone}>
            <rect x="3" y="3" width="6" height="5" rx="1.5" />
            <rect x="15" y="16" width="6" height="5" rx="1.5" />
            <rect x="15" y="3" width="6" height="5" rx="1.5" />
            <path d="M9 5.5h3a3 3 0 0 1 3 3V16" />
            <path d="M12 16H9a3 3 0 0 0-3 3" />
          </svg>
        ),
      },
      {
        id: "categories",
        libelle: "Catégories",
        icone: (
          <svg {...proprietesIcone}>
            <path d="M20.5 13.5 13 21l-10-10V3h8l9.5 10.5Z" />
            <circle cx="7.5" cy="7.5" r="1" />
          </svg>
        ),
      },
    ],
  },
];

type Props = {
  menuActif: Menu;
  onChoisir: (menu: Menu) => void;
  utilisateur: UtilisateurConnecte;
};

export default function MenuLateral({
  menuActif,
  onChoisir,
  utilisateur,
}: Props) {
  const role = utilisateur.role.nom.trim().toLowerCase();

  const estAdministrateur = role === "administrateur";
  const estResponsable = role === "responsable";

  const sectionsAutorisees = sections
    .map((section) => ({
      ...section,
      menus: section.menus.filter((menu) => {
        if (menu.id === "demandes-a-traiter") {
          return estAdministrateur || estResponsable;
        }

        if (
          [
            "utilisateurs",
            "roles-equipes",
            "workflows",
            "categories",
          ].includes(menu.id)
        ) {
          return estAdministrateur;
        }

        return true;
      }),
    }))
    .filter((section) => section.menus.length > 0);

  return (
    <nav aria-label="Menu du dashboard">
      {sectionsAutorisees.map((section, index) => (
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
