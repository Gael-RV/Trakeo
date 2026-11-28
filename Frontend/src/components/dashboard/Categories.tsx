
import { useCallback, useEffect, useMemo,  useState } from "react";
import type { FormEvent } from "react";

import {
  type Categorie,
  type CategorieCreate,
  type CategorieUpdate,
  listerCategories,
  creerCategorie,
  modifierCategorie,
  supprimerCategorie,
} from "../../services/categories";

import {
  type Workflow,
  listerWorkflows,
} from "../../services/workflows";

// ======================================
// TYPES
// ======================================

type Notification = {
  type: "succes" | "erreur" | "avertissement";
  titre: string;
  message: string;
};

type FormulaireCategorie = {
  nom: string;
  description: string;
  delai_relance_heures: string;
  delai_escalade_heures: string;
  workflow_id: string;
};

type FiltreStatut = "tous" | "actif" | "inactif";

// ======================================
// CONSTANTES
// ======================================

const FORMULAIRE_INITIAL: FormulaireCategorie = {
  nom: "",
  description: "",
  delai_relance_heures: "",
  delai_escalade_heures: "",
  workflow_id: "",
};

const CHAMP =
  "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-electric focus:ring-2 focus:ring-electric/25";

const BOUTON_PRINCIPAL =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const BOUTON_SECONDAIRE =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400/40 disabled:cursor-not-allowed disabled:opacity-50";

const BOUTON_ACTION =
  "inline-flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50";

const ACTION_MODIFIER = `${BOUTON_ACTION} border-electric/30 bg-electric/10 text-electric hover:bg-electric hover:text-white focus-visible:ring-electric/40`;

const ACTION_ACTIVER = `${BOUTON_ACTION} border-green-300 bg-green-50 text-green-800 hover:bg-green-600 hover:text-white focus-visible:ring-green-500/40`;

const ACTION_DESACTIVER = `${BOUTON_ACTION} border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-500 hover:text-white focus-visible:ring-amber-500/40`;

const ACTION_SUPPRIMER = `${BOUTON_ACTION} border-red-300 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white focus-visible:ring-red-500/40`;

const LIBELLE = "mb-1.5 block text-sm font-semibold text-gray-800";

// ======================================
// ICÔNES
// ======================================

function Icone({
  nom,
  taille = "h-5 w-5",
}: {
  nom:
    | "plus"
    | "search"
    | "edit"
    | "trash"
    | "clock"
    | "workflow"
    | "filter"
    | "close"
    | "check"
    | "category"
    | "refresh"
    | "power";
  taille?: string;
}) {
  const chemins = {
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    edit: (
      <>
        <path d="m16 4 4 4" />
        <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2" />
        <path d="m19 6-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    workflow: (
      <>
        <rect x="3" y="3" width="6" height="6" rx="1" />
        <rect x="15" y="15" width="6" height="6" rx="1" />
        <path d="M9 6h3a3 3 0 0 1 3 3v6" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M7 12h10m-7 6h4" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
    check: <path d="m5 12 4 4L19 6" />,
    category: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5" />
        <path d="M4 17v-5h5" />
        <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12M4 12l2.7 5a7 7 0 0 0 11.7-2" />
      </>
    ),
    power: (
      <>
        <path d="M12 3v9" />
        <path d="M6.3 6.8a8 8 0 1 0 11.4 0" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={taille}
      aria-hidden="true"
    >
      {chemins[nom]}
    </svg>
  );
}

// ======================================
// NOTIFICATION
// ======================================

function NotificationCentrale({
    notification,
    onFermer,
  }: {
    notification: Notification;
    onFermer: () => void;
  }) {
    const [sortie, setSortie] = useState(false);
  
    useEffect(() => {
      setSortie(false);
  
      const minuterie = window.setTimeout(() => {
        setSortie(true);
      }, 4500);
  
      const fermeture = window.setTimeout(() => {
        onFermer();
      }, 4800);
  
      return () => {
        window.clearTimeout(minuterie);
        window.clearTimeout(fermeture);
      };
    }, [notification, onFermer]);
  
    const styles = {
      succes: {
        icone: "✓",
        couleur: "text-green-600",
        fond: "bg-green-50",
        barre: "bg-green-500",
        libelle: "Opération réussie",
      },
      erreur: {
        icone: "!",
        couleur: "text-red-600",
        fond: "bg-red-50",
        barre: "bg-red-500",
        libelle: "Une erreur est survenue",
      },
      avertissement: {
        icone: "!",
        couleur: "text-amber-600",
        fond: "bg-amber-50",
        barre: "bg-amber-500",
        libelle: "Attention",
      },
    };
  
    const style = styles[notification.type];
  
    return (
      <>
        <style>
          {`
            @keyframes notification-entree {
              from {
                opacity: 0;
                transform: translateY(25px) scale(0.94);
              }
              to {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
  
            @keyframes notification-sortie {
              from {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
              to {
                opacity: 0;
                transform: translateY(-15px) scale(0.97);
              }
            }
  
            @keyframes notification-progression {
              from { width: 100%; }
              to { width: 0%; }
            }
          `}
        </style>
  
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/35 px-5 backdrop-blur-[3px]">
          <div
            role={notification.type === "erreur" ? "alert" : "status"}
            aria-live="assertive"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            style={{
              animation: sortie
                ? "notification-sortie 300ms ease-in forwards"
                : "notification-entree 350ms cubic-bezier(0.16, 1, 0.3, 1) both",
            }}
          >
            <div className="p-7 text-center sm:p-9">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl font-bold ${style.fond} ${style.couleur}`}
              >
                {style.icone}
              </div>
  
              <p
                className={`mt-5 text-xs font-semibold uppercase tracking-wider ${style.couleur}`}
              >
                {style.libelle}
              </p>
  
              <h2 className="mt-2 text-xl font-semibold text-gray-900">
                {notification.titre}
              </h2>
  
              <p className="mt-3 break-words text-sm leading-6 text-gray-600">
                {notification.message}
              </p>
  
              <button
                type="button"
                onClick={onFermer}
                className="mt-7 w-full rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 active:scale-[0.98]"
              >
                Compris
              </button>
            </div>
  
            <div className="h-1 w-full bg-gray-100">
              <div
                className={`h-full ${style.barre}`}
                style={{
                  animation: "notification-progression 4500ms linear forwards",
                }}
              />
            </div>
          </div>
        </div>
      </>
    );
  }
  
// ======================================
// OUTILS
// ======================================

function afficherDelai(valeur: number | null): string {
  return valeur !== null ? `${valeur} h` : "Non défini";
}

// ======================================
// COMPOSANT PRINCIPAL
// ======================================

export default function Categories() {
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);

  const [chargement, setChargement] = useState(true);
  const [actionEnCours, setActionEnCours] = useState(false);

  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState<FiltreStatut>("tous");

  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [categorieSelectionnee, setCategorieSelectionnee] =
    useState<Categorie | null>(null);

  const [formulaire, setFormulaire] =
    useState<FormulaireCategorie>(FORMULAIRE_INITIAL);

  const [notification, setNotification] =
    useState<Notification | null>(null);

  // --------------------------------------
  // NOTIFICATION
  // --------------------------------------

  const afficherNotification = useCallback(
    (type: Notification["type"], titre: string, message: string) => {
      setNotification({ type, titre, message });
    },
    [],
  );

  // --------------------------------------
  // CHARGEMENT
  // --------------------------------------

  const chargerDonnees = useCallback(async () => {
    try {
      setChargement(true);

      const [donneesCategories, donneesWorkflows] = await Promise.all([
        listerCategories(),
        listerWorkflows(),
      ]);

      setCategories(donneesCategories);
      setWorkflows(donneesWorkflows);
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Chargement impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de récupérer les catégories.",
      );
    } finally {
      setChargement(false);
    }
  }, [afficherNotification]);

  useEffect(() => {
    chargerDonnees();
  }, [chargerDonnees]);

  // --------------------------------------
  // INDICATEURS
  // --------------------------------------

  const nombreActif = categories.filter((c) => c.actif).length;
  const nombreInactif = categories.length - nombreActif;

  // --------------------------------------
  // FILTRAGE
  // --------------------------------------

  const categoriesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return categories.filter((categorie) => {
      const correspondRecherche =
        !terme ||
        categorie.nom.toLowerCase().includes(terme) ||
        (categorie.description ?? "").toLowerCase().includes(terme);

      const correspondStatut =
        filtreStatut === "tous" ||
        (filtreStatut === "actif" && categorie.actif) ||
        (filtreStatut === "inactif" && !categorie.actif);

      return correspondRecherche && correspondStatut;
    });
  }, [categories, recherche, filtreStatut]);

  // --------------------------------------
  // OUVERTURE DU FORMULAIRE
  // --------------------------------------

  function ouvrirCreation() {
    setCategorieSelectionnee(null);
    setFormulaire(FORMULAIRE_INITIAL);
    setFormulaireOuvert(true);
  }

  function ouvrirModification(categorie: Categorie) {
    setCategorieSelectionnee(categorie);

    setFormulaire({
      nom: categorie.nom,
      description: categorie.description ?? "",
      delai_relance_heures:
        categorie.delai_relance_heures !== null
          ? String(categorie.delai_relance_heures)
          : "",
      delai_escalade_heures:
        categorie.delai_escalade_heures !== null
          ? String(categorie.delai_escalade_heures)
          : "",
      workflow_id:
        categorie.workflow_id !== null
          ? String(categorie.workflow_id)
          : "",
    });

    setFormulaireOuvert(true);
  }

  // --------------------------------------
  // VALIDATION DU FORMULAIRE
  // --------------------------------------

  function convertirDelai(valeur: string): number | null {
    if (!valeur.trim()) return null;

    const nombre = Number(valeur);

    if (!Number.isInteger(nombre) || nombre <= 0) {
      throw new Error("Les délais doivent être des nombres entiers positifs.");
    }

    return nombre;
  }

  // --------------------------------------
  // CRÉATION / MODIFICATION
  // --------------------------------------

  async function enregistrerCategorie(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (actionEnCours) return;

    const nom = formulaire.nom.trim();

    if (!nom) {
      afficherNotification(
        "erreur",
        "Nom obligatoire",
        "Veuillez renseigner le nom de la catégorie.",
      );
      return;
    }

    try {
      const delaiRelance = convertirDelai(
        formulaire.delai_relance_heures,
      );

      const delaiEscalade = convertirDelai(
        formulaire.delai_escalade_heures,
      );

      const workflowId = formulaire.workflow_id
        ? Number(formulaire.workflow_id)
        : null;

      if (
        workflowId !== null &&
        !workflows.some((w) => w.id === workflowId && w.actif)
      ) {
        throw new Error("Veuillez sélectionner un workflow actif.");
      }

      setActionEnCours(true);

      if (categorieSelectionnee) {
        const donnees: CategorieUpdate = {
          nom,
          description: formulaire.description.trim() || null,
          delai_relance_heures: delaiRelance,
          delai_escalade_heures: delaiEscalade,
          workflow_id: workflowId,
        };

        const resultat = await modifierCategorie(
          categorieSelectionnee.id,
          donnees,
        );

        setCategories((anciennes) =>
          anciennes.map((c) =>
            c.id === resultat.id ? resultat : c,
          ),
        );

        afficherNotification(
          "succes",
          "Catégorie modifiée !",
          `La catégorie « ${resultat.nom} » a été mise à jour.`,
        );
      } else {
        const donnees: CategorieCreate = {
          nom,
          description: formulaire.description.trim() || null,
          delai_relance_heures: delaiRelance,
          delai_escalade_heures: delaiEscalade,
          workflow_id: workflowId,
        };

        const resultat = await creerCategorie(donnees);

        setCategories((anciennes) => [...anciennes, resultat]);

        afficherNotification(
          "succes",
          "Catégorie créée !",
          `La catégorie « ${resultat.nom} » a été créée.`,
        );
      }

      setFormulaireOuvert(false);
      setCategorieSelectionnee(null);
      setFormulaire(FORMULAIRE_INITIAL);
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Enregistrement impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible d'enregistrer cette catégorie.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // ACTIVATION / DÉSACTIVATION
  // --------------------------------------

  async function changerEtat(categorie: Categorie) {
    if (actionEnCours) return;

    try {
      setActionEnCours(true);

      const resultat = await modifierCategorie(categorie.id, {
        actif: !categorie.actif,
      });

      setCategories((anciennes) =>
        anciennes.map((c) =>
          c.id === resultat.id ? resultat : c,
        ),
      );

      afficherNotification(
        "succes",
        resultat.actif ? "Catégorie activée !" : "Catégorie désactivée !",
        resultat.actif
          ? `La catégorie « ${resultat.nom} » est maintenant active.`
          : `La catégorie « ${resultat.nom} » est maintenant inactive.`,
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Modification impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de modifier le statut.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // SUPPRESSION
  // --------------------------------------

  async function supprimer(categorie: Categorie) {
    if (actionEnCours) return;

    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer la catégorie « ${categorie.nom} » ?`,
    );

    if (!confirmation) return;

    try {
      setActionEnCours(true);

      await supprimerCategorie(categorie.id);

      setCategories((anciennes) =>
        anciennes.filter((c) => c.id !== categorie.id),
      );

      afficherNotification(
        "succes",
        "Catégorie supprimée !",
        `La catégorie « ${categorie.nom} » a été supprimée.`,
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Suppression impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de supprimer cette catégorie.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // ONGLETS DE STATUT (filtre + compteurs)
  // --------------------------------------

  const onglets: { valeur: FiltreStatut; libelle: string; total: number }[] = [
    { valeur: "tous", libelle: "Toutes", total: categories.length },
    { valeur: "actif", libelle: "Actives", total: nombreActif },
    { valeur: "inactif", libelle: "Inactives", total: nombreInactif },
  ];

  // ======================================
  // AFFICHAGE
  // ======================================

  return (
    <>
      <div className="space-y-5">

        {/* EN-TÊTE */}

        <section className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-electric">
              Administration / Configuration
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900">
              Catégories
            </h1>

            <p className="mt-1 max-w-xl text-sm text-gray-600">
              Chaque catégorie définit un type de demande, ses délais de
              traitement et le workflow qui s'applique.
            </p>
          </div>

          <button
            type="button"
            onClick={ouvrirCreation}
            className={BOUTON_PRINCIPAL}
          >
            <Icone nom="plus" taille="h-4 w-4" />
            Nouvelle catégorie
          </button>
        </section>

        {/* LISTE */}

        <section className="overflow-hidden rounded-xl border border-gray-300 bg-white">

          {/* OUTILS : statut + recherche + actualiser */}

          <div className="flex flex-col gap-3 border-b border-gray-200 bg-gray-50 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Filtrer par statut"
              className="flex flex-wrap gap-2"
            >
              {onglets.map((onglet) => {
                const actif = filtreStatut === onglet.valeur;

                return (
                  <button
                    key={onglet.valeur}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setFiltreStatut(onglet.valeur)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40 ${
                      actif
                        ? "border-electric bg-electric text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {onglet.libelle}
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                        actif
                          ? "bg-white/25 text-white"
                          : "bg-gray-200 text-gray-800"
                      }`}
                    >
                      {onglet.total}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 sm:w-72">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  <Icone nom="search" taille="h-4 w-4" />
                </span>

                <input
                  type="text"
                  value={recherche}
                  onChange={(event) => setRecherche(event.target.value)}
                  placeholder="Rechercher par nom ou description"
                  aria-label="Rechercher une catégorie"
                  className={`${CHAMP} pl-10`}
                />
              </div>

              <button
                type="button"
                onClick={chargerDonnees}
                disabled={chargement}
                className={BOUTON_SECONDAIRE}
              >
                <Icone nom="refresh" taille="h-4 w-4" />
                Actualiser
              </button>
            </div>
          </div>

          {/* CONTENU */}

          {chargement ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-electric" />
              <p className="text-sm font-medium text-gray-700">
                Chargement des catégories…
              </p>
            </div>
          ) : categoriesFiltrees.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-electric/10 text-electric">
                <Icone nom="category" taille="h-7 w-7" />
              </div>

              <h3 className="mt-4 text-base font-semibold text-gray-900">
                {categories.length === 0
                  ? "Aucune catégorie enregistrée"
                  : "Aucun résultat"}
              </h3>

              <p className="mt-1 text-sm text-gray-600">
                {categories.length === 0
                  ? "Commencez par créer votre première catégorie."
                  : "Modifiez votre recherche ou choisissez un autre statut."}
              </p>

              {categories.length === 0 && (
                <button
                  type="button"
                  onClick={ouvrirCreation}
                  className={`mt-5 ${BOUTON_PRINCIPAL}`}
                >
                  <Icone nom="plus" taille="h-4 w-4" />
                  Créer une catégorie
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1080px] text-left">
                <thead className="bg-electric/70 text-white">
                  <tr className="text-sm font-semibold">
                    <th className="px-5 py-3.5">Catégorie</th>
                    <th className="px-5 py-3.5">Délai de relance</th>
                    <th className="px-5 py-3.5">Délai d'escalade</th>
                    <th className="px-5 py-3.5">Workflow</th>
                    <th className="px-5 py-3.5">Statut</th>
                    <th className="px-5 py-3.5">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {categoriesFiltrees.map((categorie) => {
                    const workflow = workflows.find(
                      (w) => w.id === categorie.workflow_id,
                    );

                    return (
                      <tr
                        key={categorie.id}
                        className="transition hover:bg-electric/5"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {categorie.nom}
                          </p>

                          <p className="mt-0.5 max-w-[260px] truncate text-xs text-gray-600">
                            {categorie.description || "Aucune description"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 text-sm ${
                              categorie.delai_relance_heures !== null
                                ? "font-semibold text-gray-900"
                                : "text-gray-500"
                            }`}
                          >
                            <Icone
                              nom="clock"
                              taille="h-4 w-4 text-gray-500"
                            />
                            {afficherDelai(categorie.delai_relance_heures)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 text-sm ${
                              categorie.delai_escalade_heures !== null
                                ? "font-semibold text-gray-900"
                                : "text-gray-500"
                            }`}
                          >
                            <Icone
                              nom="clock"
                              taille="h-4 w-4 text-gray-500"
                            />
                            {afficherDelai(categorie.delai_escalade_heures)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {workflow ? (
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-gray-900">
                              <Icone
                                nom="workflow"
                                taille="h-4 w-4 text-electric"
                              />
                              {workflow.nom}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-500">
                              Non associé
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-bold ${
                              categorie.actif
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                categorie.actif
                                  ? "bg-green-600"
                                  : "bg-gray-500"
                              }`}
                            />
                            {categorie.actif ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={actionEnCours}
                              onClick={() => ouvrirModification(categorie)}
                              className={ACTION_MODIFIER}
                            >
                              <Icone nom="edit" taille="h-3.5 w-3.5" />
                              Modifier
                            </button>

                            <button
                              type="button"
                              disabled={actionEnCours}
                              onClick={() => changerEtat(categorie)}
                              className={
                                categorie.actif
                                  ? ACTION_DESACTIVER
                                  : ACTION_ACTIVER
                              }
                            >
                              <Icone
                                nom={categorie.actif ? "power" : "check"}
                                taille="h-3.5 w-3.5"
                              />
                              {categorie.actif ? "Désactiver" : "Activer"}
                            </button>

                            <button
                              type="button"
                              disabled={actionEnCours}
                              onClick={() => supprimer(categorie)}
                              className={ACTION_SUPPRIMER}
                            >
                              <Icone nom="trash" taille="h-3.5 w-3.5" />
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-col gap-1 border-t border-gray-200 bg-gray-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold text-gray-800">
              {categoriesFiltrees.length} catégorie(s) affichée(s) sur{" "}
              {categories.length}
            </p>

            <p className="text-xs text-gray-600">
              Les catégories servent à organiser et configurer le traitement des demandes.
            </p>
          </div>
        </section>
      </div>

      {/* ======================================
          FORMULAIRE CATÉGORIE
      ====================================== */}

      {formulaireOuvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setFormulaireOuvert(false)}
            className="fixed inset-0 bg-gray-950/60"
          />

          <form
            onSubmit={enregistrerCategorie}
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-formulaire-categorie"
            className="relative my-auto w-full max-w-xl overflow-hidden rounded-xl border-t-4 border-electric bg-white shadow-2xl"
          >
            {/* EN-TÊTE */}

            <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5">
              <div>
                <h2
                  id="titre-formulaire-categorie"
                  className="text-xl font-bold text-gray-900"
                >
                  {categorieSelectionnee
                    ? "Modifier la catégorie"
                    : "Nouvelle catégorie"}
                </h2>

                <p className="mt-1 text-sm text-gray-600">
                  Les champs marqués d'une étoile sont obligatoires.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setFormulaireOuvert(false)}
                aria-label="Fermer le formulaire"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-gray-700 transition hover:bg-gray-100"
              >
                <Icone nom="close" taille="h-4 w-4" />
              </button>
            </div>

            {/* CHAMPS */}

            <div className="max-h-[65vh] space-y-6 overflow-y-auto px-6 py-6">

              {/* INFORMATIONS GÉNÉRALES */}

              <section>
                <h3 className="border-l-4 border-electric pl-3 text-sm font-bold text-gray-900">
                  Informations générales
                </h3>

                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="categorie-nom" className={LIBELLE}>
                      Nom de la catégorie <span className="text-red-600">*</span>
                    </label>

                    <input
                      id="categorie-nom"
                      autoFocus
                      required
                      maxLength={100}
                      value={formulaire.nom}
                      onChange={(event) =>
                        setFormulaire((ancien) => ({
                          ...ancien,
                          nom: event.target.value,
                        }))
                      }
                      placeholder="Ex. Demande administrative"
                      className={CHAMP}
                    />
                  </div>

                  <div>
                    <label htmlFor="categorie-description" className={LIBELLE}>
                      Description
                    </label>

                    <textarea
                      id="categorie-description"
                      rows={3}
                      value={formulaire.description}
                      onChange={(event) =>
                        setFormulaire((ancien) => ({
                          ...ancien,
                          description: event.target.value,
                        }))
                      }
                      placeholder="Décrivez brièvement cette catégorie..."
                      className={`${CHAMP} resize-y`}
                    />
                  </div>
                </div>
              </section>

              {/* DÉLAIS */}

              <section>
                <h3 className="border-l-4 border-electric pl-3 text-sm font-bold text-gray-900">
                  Délais de traitement
                </h3>

                <p className="mt-2 text-xs leading-5 text-gray-600">
                  Indiquez les délais en heures. Laissez vide si aucune durée n'est prévue.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="categorie-relance" className={LIBELLE}>
                      Délai de relance
                    </label>

                    <div className="relative">
                      <input
                        id="categorie-relance"
                        type="number"
                        min="1"
                        step="1"
                        value={formulaire.delai_relance_heures}
                        onChange={(event) =>
                          setFormulaire((ancien) => ({
                            ...ancien,
                            delai_relance_heures: event.target.value,
                          }))
                        }
                        placeholder="Ex. 24"
                        className={`${CHAMP} pr-16`}
                      />

                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-600">
                        heures
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="categorie-escalade" className={LIBELLE}>
                      Délai d'escalade
                    </label>

                    <div className="relative">
                      <input
                        id="categorie-escalade"
                        type="number"
                        min="1"
                        step="1"
                        value={formulaire.delai_escalade_heures}
                        onChange={(event) =>
                          setFormulaire((ancien) => ({
                            ...ancien,
                            delai_escalade_heures: event.target.value,
                          }))
                        }
                        placeholder="Ex. 48"
                        className={`${CHAMP} pr-16`}
                      />

                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-600">
                        heures
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* WORKFLOW */}

              <section>
                <h3 className="border-l-4 border-electric pl-3 text-sm font-bold text-gray-900">
                  Workflow associé
                </h3>

                <p className="mt-2 text-xs leading-5 text-gray-600">
                  Choisissez le processus utilisé pour traiter les demandes de cette catégorie.
                </p>

                <div className="mt-4">
                  <label htmlFor="categorie-workflow" className={LIBELLE}>
                    Workflow
                  </label>

                  <select
                    id="categorie-workflow"
                    value={formulaire.workflow_id}
                    onChange={(event) =>
                      setFormulaire((ancien) => ({
                        ...ancien,
                        workflow_id: event.target.value,
                      }))
                    }
                    className={CHAMP}
                  >
                    <option value="">Aucun workflow associé</option>

                    {workflows
                      .filter((workflow) => workflow.actif)
                      .map((workflow) => (
                        <option key={workflow.id} value={workflow.id}>
                          {workflow.nom}
                        </option>
                      ))}
                  </select>

                  {workflows.filter((w) => w.actif).length === 0 && (
                    <p className="mt-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                      Aucun workflow actif disponible. Vous pouvez associer un workflow ultérieurement.
                    </p>
                  )}
                </div>
              </section>
            </div>

            {/* ACTIONS */}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={actionEnCours}
                onClick={() => setFormulaireOuvert(false)}
                className={BOUTON_SECONDAIRE}
              >
                Annuler
              </button>

              <button
                type="submit"
                disabled={actionEnCours}
                className={BOUTON_PRINCIPAL}
              >
                {actionEnCours
                  ? "Enregistrement..."
                  : categorieSelectionnee
                    ? "Enregistrer les modifications"
                    : "Créer la catégorie"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NOTIFICATION */}

      {notification && (
        <NotificationCentrale
          notification={notification}
          onFermer={() => setNotification(null)}
        />
      )}
    </>
  );
}
