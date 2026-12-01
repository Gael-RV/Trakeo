
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "../../contexts/AuthContext";

import {
  listerDemandesATraiter,
  listerWorkflowsDisponibles,
  listerEtapesWorkflow,
  affecterWorkflowDemande,
  refuserDemande,
  demarrerTraitement,
  terminerEtape,
} from "../../services/demandes";

import type {
  Demande,
  StatutDemande,
  Workflow,
  Etape,
} from "../../services/demandes";

import NotificationCentrale from "../../components/commun/NotificationCentrale";
import type { Notification } from "../../components/commun/NotificationCentrale";

type FiltreStatut = "TOUS" | StatutDemande;

const libellesStatuts: Record<StatutDemande, string> = {
  EN_ATTENTE: "En attente",
  EN_COURS: "En cours",
  APPROUVEE: "Approuvée",
  REFUSEE: "Refusée",
  ANNULEE: "Annulée",
  CLOTUREE: "Clôturée",
};

function formaterDate(date: string | null): string {
  if (!date) return "Non définie";

  const valeur = new Date(date);

  if (Number.isNaN(valeur.getTime())) return "Date indisponible";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(valeur);
}

function obtenirLibellePriorite(priorite: number | null): string {
  switch (priorite) {
    case 1:
      return "Faible";
    case 2:
      return "Normale";
    case 3:
      return "Élevée";
    default:
      return "Non définie";
  }
}

function obtenirStylePriorite(priorite: number | null): string {
  switch (priorite) {
    case 1:
      return "text-gray-500";
    case 2:
      return "text-gray-700";
    case 3:
      return "font-semibold text-red-700";
    default:
      return "text-gray-400";
  }
}

function obtenirCouleurPointStatut(statut: StatutDemande): string {
  switch (statut) {
    case "EN_ATTENTE":
      return "bg-amber-500";
    case "APPROUVEE":
      return "bg-electric";
    case "EN_COURS":
      return "bg-gray-900";
    case "REFUSEE":
      return "bg-red-600";
    case "ANNULEE":
      return "bg-gray-400";
    case "CLOTUREE":
      return "bg-emerald-600";
    default:
      return "bg-gray-400";
  }
}

function IndicateurStatut({ statut }: { statut: StatutDemande }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium text-gray-800">
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${obtenirCouleurPointStatut(statut)}`}
      />
      {libellesStatuts[statut]}
    </span>
  );
}

const classeChamp =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-electric focus:ring-2 focus:ring-electric/15";

const classeBoutonPrincipal =
  "rounded-xl bg-electric px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-electric/90 disabled:cursor-not-allowed disabled:opacity-50";

const classeBoutonSecondaire =
  "rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50";

export default function DemandesATraiter() {
  // Utilisateur et rôle connecté
  const { utilisateur, chargement: chargementAuth } = useAuth();

  const role = utilisateur?.role?.nom.trim().toLowerCase();

  const estAdministrateur = role === "administrateur";
  const estResponsable = role === "responsable";

  const estAutorise = estAdministrateur || estResponsable;

  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [chargement, setChargement] = useState(true);

  const [notification, setNotification] = useState<Notification | null>(null);

  const afficherNotification = useCallback(
    (type: Notification["type"], titre: string, message: string) => {
      setNotification({ type, titre, message });
    },
    [],
  );

  const fermerNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] =
    useState<FiltreStatut>("TOUS");

  const [demandeSelectionnee, setDemandeSelectionnee] =
    useState<Demande | null>(null);

  const [demandeARefuser, setDemandeARefuser] =
    useState<Demande | null>(null);

  const [commentaireRefus, setCommentaireRefus] = useState("");
  const [actionEnCours, setActionEnCours] = useState(false);

  // Affectation du workflow : réservée au responsable
  const [demandeAAffecter, setDemandeAAffecter] =
    useState<Demande | null>(null);

  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [workflowSelectionne, setWorkflowSelectionne] = useState("");
  const [etapesWorkflow, setEtapesWorkflow] = useState<Etape[]>([]);
  const [prioriteSelectionnee, setPrioriteSelectionnee] = useState(2);

  const [chargementWorkflows, setChargementWorkflows] = useState(false);
  const [chargementEtapes, setChargementEtapes] = useState(false);
  const [erreurAffectation, setErreurAffectation] = useState("");

  // Chargement des demandes selon le rôle
  const actualiserDemandes = useCallback(async () => {
    if (!estAutorise) {
      setDemandes([]);
      setChargement(false);
      return;
    }

    setChargement(true);

    try {
      const resultat = await listerDemandesATraiter();
      setDemandes(resultat);
    } catch (error) {
      afficherNotification(
        "erreur",
        "Chargement impossible",
        error instanceof Error
          ? error.message
          : "Impossible de charger les demandes.",
      );
    } finally {
      setChargement(false);
    }
  }, [estAutorise, afficherNotification]);

  useEffect(() => {
    if (chargementAuth) return;

    if (!estAutorise) {
      setDemandes([]);
      setChargement(false);
      return;
    }

    void actualiserDemandes();
  }, [chargementAuth, estAutorise, actualiserDemandes]);

  // Chargement des étapes du workflow sélectionné
  useEffect(() => {
    if (!workflowSelectionne) {
      setEtapesWorkflow([]);
      return;
    }

    let actif = true;

    async function chargerEtapes() {
      setChargementEtapes(true);
      setErreurAffectation("");

      try {
        const resultat = await listerEtapesWorkflow(
          Number(workflowSelectionne),
        );

        if (actif) {
          setEtapesWorkflow(resultat);
        }
      } catch (error) {
        if (actif) {
          setEtapesWorkflow([]);

          const message =
            error instanceof Error
              ? error.message
              : "Impossible de charger les étapes de ce workflow.";

          setErreurAffectation(message);

          afficherNotification(
            "erreur",
            "Chargement des étapes impossible",
            message,
          );
        }
      } finally {
        if (actif) {
          setChargementEtapes(false);
        }
      }
    }

    void chargerEtapes();

    return () => {
      actif = false;
    };
  }, [workflowSelectionne, afficherNotification]);

  // Recherche et filtrage
  const demandesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return demandes.filter((demande) => {
      const correspondRecherche =
        !terme ||
        demande.titre.toLowerCase().includes(terme) ||
        demande.description.toLowerCase().includes(terme) ||
        String(demande.id).includes(terme) ||
        (demande.demandeur_nom ?? "").toLowerCase().includes(terme) ||
        (demande.categorie_nom ?? "").toLowerCase().includes(terme) ||
        (demande.workflow_nom ?? "").toLowerCase().includes(terme) ||
        (demande.etape_courante_nom ?? "").toLowerCase().includes(terme);

      const correspondStatut =
        filtreStatut === "TOUS" || demande.statut === filtreStatut;

      return correspondRecherche && correspondStatut;
    });
  }, [demandes, recherche, filtreStatut]);

  // Statistiques
  const nombreEnAttente = demandes.filter(
    (demande) => demande.statut === "EN_ATTENTE",
  ).length;

  const nombreApprouvees = demandes.filter(
    (demande) => demande.statut === "APPROUVEE",
  ).length;

  const nombreEnCours = demandes.filter(
    (demande) => demande.statut === "EN_COURS",
  ).length;

  const onglets: {
    valeur: FiltreStatut;
    libelle: string;
    nombre: number;
  }[] = [
    { valeur: "TOUS", libelle: "Toutes", nombre: demandes.length },
    { valeur: "EN_ATTENTE", libelle: "En attente", nombre: nombreEnAttente },
    { valeur: "APPROUVEE", libelle: "Approuvées", nombre: nombreApprouvees },
    { valeur: "EN_COURS", libelle: "En cours", nombre: nombreEnCours },
  ];

  // Exécution des actions
  async function executerAction(
    action: () => Promise<Demande>,
    message: string,
  ) {
    if (actionEnCours) return;

    setActionEnCours(true);

    try {
      await action();

      setDemandeSelectionnee(null);
      setDemandeARefuser(null);
      setCommentaireRefus("");

      afficherNotification("succes", "Opération réussie", message);

      await actualiserDemandes();
    } catch (error) {
      afficherNotification(
        "erreur",
        "Une erreur est survenue",
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant le traitement.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // Ouverture de la fenêtre d'affectation
  async function ouvrirAffectation(demande: Demande) {
    if (!estResponsable) return;

    setDemandeSelectionnee(null);
    setDemandeARefuser(null);
    setDemandeAAffecter(demande);

    setWorkflowSelectionne("");
    setEtapesWorkflow([]);
    setPrioriteSelectionnee(2);

    setErreurAffectation("");
    setChargementWorkflows(true);

    try {
      const resultat = await listerWorkflowsDisponibles();

      setWorkflows(resultat);

      if (resultat.length > 0) {
        setWorkflowSelectionne(String(resultat[0].id));
      } else {
        afficherNotification(
          "avertissement",
          "Aucun workflow disponible",
          "Aucun workflow actif n'est disponible pour le moment.",
        );
      }
    } catch (error) {
      setWorkflows([]);

      afficherNotification(
        "erreur",
        "Chargement impossible",
        error instanceof Error
          ? error.message
          : "Impossible de charger les workflows disponibles.",
      );
    } finally {
      setChargementWorkflows(false);
    }
  }

  // Confirmation de l'affectation
  async function confirmerAffectation() {
    if (
      !estResponsable ||
      !demandeAAffecter ||
      !workflowSelectionne ||
      actionEnCours
    ) {
      return;
    }

    setActionEnCours(true);
    setErreurAffectation("");

    try {
      await affecterWorkflowDemande(demandeAAffecter.id, {
        workflow_id: Number(workflowSelectionne),
        priorite: prioriteSelectionnee,
      });

      setDemandeAAffecter(null);

      afficherNotification(
        "succes",
        "Affectation réussie",
        "Le workflow et la priorité ont été affectés à la demande.",
      );

      await actualiserDemandes();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Impossible d'affecter le workflow à cette demande.";

      setErreurAffectation(message);

      afficherNotification("erreur", "Échec de l'affectation", message);
    } finally {
      setActionEnCours(false);
    }
  }

  // Confirmation du refus
  async function confirmerRefus() {
    if (
      !demandeARefuser ||
      !commentaireRefus.trim() ||
      actionEnCours
    ) {
      return;
    }

    const demandeId = demandeARefuser.id;
    const commentaire = commentaireRefus.trim();

    await executerAction(
      () => refuserDemande(demandeId, commentaire),
      "La demande a été refusée.",
    );
  }

  function ouvrirRefus(demande: Demande) {
    if (!demande || demande.statut !== "EN_ATTENTE") return;

    setDemandeSelectionnee(null);
    setDemandeARefuser(demande);
    setCommentaireRefus("");
  }

  function fermerModales() {
    if (actionEnCours) return;

    setDemandeSelectionnee(null);
    setDemandeARefuser(null);
    setDemandeAAffecter(null);
    setCommentaireRefus("");
  }

  const libelleEtape = (demande: Demande) =>
    demande.etape_courante_nom
      ? `${
          demande.etape_courante_ordre != null
            ? `${demande.etape_courante_ordre}. `
            : ""
        }${demande.etape_courante_nom}`
      : "Non définie";

  // Attendre la récupération de l'utilisateur connecté
  if (chargementAuth) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-electric" />
        <p className="mt-4 text-sm text-gray-600">
          Vérification de votre accès...
        </p>
      </div>
    );
  }

  // Accès réservé aux administrateurs et responsables
  if (!estAutorise) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="h-7 w-7"
          >
            <path d="M12 3 4 6v5c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-3Z" />
            <path d="M9 12h6" />
          </svg>
        </div>

        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Accès non autorisé
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Cette page est réservée aux administrateurs et aux responsables.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
            Demandes à traiter
          </h1>

          <p className="mt-2 max-w-xl text-base text-gray-600">
            {chargement
              ? "Chargement des demandes..."
              : nombreEnAttente > 0
                ? `${nombreEnAttente} demande${nombreEnAttente > 1 ? "s attendent" : " attend"} votre décision.`
                : "Aucune demande n'attend votre décision."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void actualiserDemandes()}
          disabled={chargement || actionEnCours}
          className={`${classeBoutonSecondaire} inline-flex items-center justify-center gap-2`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={`h-4 w-4 ${chargement ? "animate-spin" : ""}`}
          >
            <path d="M20 7v5h-5M4 17v-5h5" />
            <path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" />
          </svg>
          Actualiser
        </button>
      </div>

      {/* Liste des demandes */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-5 pt-3 lg:flex-row lg:items-end lg:justify-between">
          <div
            role="tablist"
            aria-label="Filtrer par statut"
            className="-mb-px flex flex-wrap gap-x-6"
          >
            {onglets.map((onglet) => {
              const actif = filtreStatut === onglet.valeur;

              return (
                <button
                  key={onglet.valeur}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  onClick={() => setFiltreStatut(onglet.valeur)}
                  className={`inline-flex items-center gap-2 border-b-2 pb-3 pt-2 text-sm font-semibold transition ${
                    actif
                      ? "border-electric text-gray-900"
                      : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {onglet.libelle}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      actif
                        ? "bg-electric text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {onglet.nombre}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative pb-3 lg:w-80">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="pointer-events-none absolute left-3 top-[calc(50%-6px)] h-5 w-5 -translate-y-1/2 text-gray-500"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="search"
              value={recherche}
              onChange={(evenement) => setRecherche(evenement.target.value)}
              placeholder="Rechercher une demande"
              aria-label="Rechercher une demande"
              className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-electric focus:ring-2 focus:ring-electric/15"
            />
          </div>
        </div>

        {chargement ? (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-electric" />
            <p className="mt-4 text-sm text-gray-600">
              Chargement des demandes...
            </p>
          </div>
        ) : demandesFiltrees.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-7 w-7"
              >
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <path d="M8 8h8M8 12h8M8 16h5" />
              </svg>
            </div>

            <h3 className="mt-4 text-base font-semibold text-gray-900">
              Aucune demande trouvée
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-600">
              {recherche || filtreStatut !== "TOUS"
                ? "Modifiez votre recherche ou choisissez un autre statut."
                : "Vous n'avez actuellement aucune demande à traiter."}
            </p>
          </div>
        ) : (
          <div>
            <div className="hidden grid-cols-[minmax(0,2.6fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.7fr)] gap-4 border-b border-gray-200 bg-gray-50 px-5 py-3 text-sm font-semibold text-gray-600 lg:grid">
              <span>Demande</span>
              <span>Catégorie</span>
              <span>Statut</span>
              <span>Priorité</span>
              <span className="text-right">Action</span>
            </div>

            <ul className="divide-y divide-gray-200">
              {demandesFiltrees.map((demande) => (
                <li
                  key={demande.id}
                  className="grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-gray-50 lg:grid-cols-[minmax(0,2.6fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.7fr)] lg:items-center lg:gap-4"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setDemandeSelectionnee(demande)}
                      className="block max-w-full truncate text-left text-base font-semibold text-gray-900 hover:text-electric focus:outline-none focus-visible:underline"
                    >
                      {demande.titre}
                    </button>

                    <p className="mt-1 truncate text-sm text-gray-600">
                      {demande.demandeur_nom || "Demandeur inconnu"}
                      <span className="text-gray-400"> – </span>
                      DEM-{demande.id}
                    </p>
                  </div>

                  <p className="truncate text-sm text-gray-700">
                    {demande.categorie_nom || "Non définie"}
                  </p>

                  <div>
                    <IndicateurStatut statut={demande.statut} />
                  </div>

                  <p
                    className={`text-sm ${obtenirStylePriorite(demande.priorite)}`}
                  >
                    {obtenirLibellePriorite(demande.priorite)}
                  </p>

                  {/* Actions selon le rôle */}
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {demande.statut === "EN_ATTENTE" && (
                      <>
                        <button
                          type="button"
                          disabled={actionEnCours}
                          onClick={() => ouvrirRefus(demande)}
                          className="rounded-xl px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Refuser
                        </button>

                        {estResponsable && (
                          <button
                            type="button"
                            disabled={actionEnCours}
                            onClick={() => void ouvrirAffectation(demande)}
                            className={classeBoutonPrincipal}
                          >
                            Affecter
                          </button>
                        )}
                      </>
                    )}

                    {estResponsable &&
                      demande.statut === "APPROUVEE" && (
                        <button
                          type="button"
                          disabled={actionEnCours}
                          onClick={() =>
                            void executerAction(
                              () => demarrerTraitement(demande.id),
                              "Le traitement de la demande a commencé.",
                            )
                          }
                          className={classeBoutonPrincipal}
                        >
                          Démarrer
                        </button>
                      )}

                    {estResponsable &&
                      demande.statut === "EN_COURS" && (
                        <button
                          type="button"
                          disabled={actionEnCours}
                          onClick={() =>
                            void executerAction(
                              () => terminerEtape(demande.id),
                              "L'étape a été terminée.",
                            )
                          }
                          className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Terminer l'étape
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() => setDemandeSelectionnee(demande)}
                      className={classeBoutonSecondaire}
                    >
                      Détails
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <p className="border-t border-gray-200 bg-gray-50 px-5 py-3 text-sm text-gray-600">
              {demandesFiltrees.length} demande
              {demandesFiltrees.length > 1 ? "s" : ""} affichée
              {demandesFiltrees.length > 1 ? "s" : ""}
            </p>
          </div>
        )}
      </section>

      {/* Modal des détails */}
      {demandeSelectionnee && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-gray-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(evenement) => {
            if (evenement.target === evenement.currentTarget) {
              fermerModales();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-detail-demande"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5">
              <div className="min-w-0">
                <p className="text-sm text-gray-600">
                  DEM-{demandeSelectionnee.id}
                </p>

                <h2
                  id="titre-detail-demande"
                  className="mt-1 text-xl font-semibold text-gray-900"
                >
                  {demandeSelectionnee.titre}
                </h2>

                <div className="mt-3">
                  <IndicateurStatut statut={demandeSelectionnee.statut} />
                </div>
              </div>

              <button
                type="button"
                onClick={fermerModales}
                aria-label="Fermer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Description
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {demandeSelectionnee.description || "Aucune description."}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Informations
                </h3>

                <dl className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-200 text-sm">
                  {[
                    ["Demandeur", demandeSelectionnee.demandeur_nom || "Inconnu"],
                    ["Catégorie", demandeSelectionnee.categorie_nom || "Non définie"],
                    ["Priorité", obtenirLibellePriorite(demandeSelectionnee.priorite)],
                    ["Workflow", demandeSelectionnee.workflow_nom || "Non défini"],
                    ["Étape actuelle", libelleEtape(demandeSelectionnee)],
                    ["Responsable actuel", demandeSelectionnee.responsable_etape_nom || "Non défini"],
                    ["Date de création", formaterDate(demandeSelectionnee.date_creation)],
                    ["Date d'échéance", formaterDate(demandeSelectionnee.date_echeance)],
                  ].map(([libelle, valeur]) => (
                    <div
                      key={libelle}
                      className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      <dt className="text-gray-600">{libelle}</dt>
                      <dd className="text-right font-medium text-gray-900">
                        {valeur}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-200 px-6 py-4">
              <button
                type="button"
                onClick={fermerModales}
                className={classeBoutonSecondaire}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'affectation du workflow : responsable uniquement */}
      {estResponsable && demandeAAffecter && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-gray-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(evenement) => {
            if (evenement.target === evenement.currentTarget) {
              fermerModales();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-affectation-workflow"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="border-b border-gray-200 px-6 py-5">
              <p className="text-sm text-gray-600">
                DEM-{demandeAAffecter.id} – {demandeAAffecter.titre}
              </p>

              <h2
                id="titre-affectation-workflow"
                className="mt-1 text-xl font-semibold text-gray-900"
              >
                Affecter un workflow
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                Choisissez le circuit de traitement et la priorité.
              </p>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="workflow-demande"
                  className="mb-2 block text-sm font-semibold text-gray-900"
                >
                  Workflow
                </label>

                {chargementWorkflows ? (
                  <p className="rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-600">
                    Chargement des workflows...
                  </p>
                ) : workflows.length === 0 ? (
                  <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Aucun workflow actif n'est disponible. Activez ou créez un workflow avant de continuer.
                  </p>
                ) : (
                  <select
                    id="workflow-demande"
                    value={workflowSelectionne}
                    onChange={(evenement) =>
                      setWorkflowSelectionne(evenement.target.value)
                    }
                    className={classeChamp}
                  >
                    {workflows.map((workflow) => (
                      <option key={workflow.id} value={workflow.id}>
                        {workflow.nom}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label
                  htmlFor="priorite-demande"
                  className="mb-2 block text-sm font-semibold text-gray-900"
                >
                  Priorité
                </label>

                <select
                  id="priorite-demande"
                  value={prioriteSelectionnee}
                  onChange={(evenement) =>
                    setPrioriteSelectionnee(Number(evenement.target.value))
                  }
                  className={classeChamp}
                >
                  <option value={1}>Faible</option>
                  <option value={2}>Normale</option>
                  <option value={3}>Élevée</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Étapes du workflow
                  </h3>

                  {chargementEtapes && (
                    <span className="text-sm text-gray-600">
                      Chargement...
                    </span>
                  )}
                </div>

                {!chargementEtapes &&
                workflowSelectionne &&
                etapesWorkflow.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-600">
                    Aucune étape disponible pour ce workflow.
                  </p>
                ) : (
                  <ol className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-200">
                    {etapesWorkflow.map((etape) => (
                      <li
                        key={etape.id}
                        className="flex items-start gap-3 px-4 py-3"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-electric/10 text-sm font-semibold text-electric">
                          {etape.ordre}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900">
                            {etape.nom}
                          </p>

                          <p className="mt-0.5 text-sm text-gray-600">
                            Responsable :{" "}
                            {etape.responsable_id
                              ? `#${etape.responsable_id}`
                              : "Non défini"}

                            {etape.delai_max_heures != null
                              ? ` – délai de ${etape.delai_max_heures} h`
                              : ""}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {erreurAffectation && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {erreurAffectation}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-200 px-6 py-4 sm:flex-row">
              <button
                type="button"
                onClick={fermerModales}
                disabled={actionEnCours}
                className={classeBoutonSecondaire}
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={() => void confirmerAffectation()}
                disabled={
                  chargementWorkflows ||
                  chargementEtapes ||
                  workflows.length === 0 ||
                  !workflowSelectionne ||
                  etapesWorkflow.length === 0 ||
                  actionEnCours
                }
                className={classeBoutonPrincipal}
              >
                {actionEnCours
                  ? "Affectation..."
                  : "Confirmer l'affectation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de refus */}
      {demandeARefuser && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-gray-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(evenement) => {
            if (evenement.target === evenement.currentTarget) {
              fermerModales();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-refus-demande"
            className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="border-b border-gray-200 px-6 py-5">
              <p className="text-sm text-gray-600">
                DEM-{demandeARefuser.id} – {demandeARefuser.titre}
              </p>

              <h2
                id="titre-refus-demande"
                className="mt-1 text-xl font-semibold text-gray-900"
              >
                Refuser la demande
              </h2>
            </div>

            <div className="space-y-2 p-6">
              <label
                htmlFor="commentaire-refus"
                className="block text-sm font-semibold text-gray-900"
              >
                Motif du refus
                <span className="ml-1 text-red-600">*</span>
              </label>

              <textarea
                id="commentaire-refus"
                value={commentaireRefus}
                onChange={(evenement) =>
                  setCommentaireRefus(evenement.target.value)
                }
                rows={5}
                maxLength={2000}
                placeholder="Expliquez pourquoi cette demande est refusée..."
                className={`${classeChamp} resize-y`}
              />

              <div className="flex justify-between text-sm text-gray-600">
                <span>Ce motif sera enregistré dans l'historique.</span>
                <span>{commentaireRefus.length}/2000</span>
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-200 px-6 py-4 sm:flex-row">
              <button
                type="button"
                onClick={fermerModales}
                disabled={actionEnCours}
                className={classeBoutonSecondaire}
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={() => void confirmerRefus()}
                disabled={!commentaireRefus.trim() || actionEnCours}
                className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionEnCours ? "Traitement..." : "Confirmer le refus"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification centrale */}
      {notification && (
        <NotificationCentrale
          notification={notification}
          onFermer={fermerNotification}
        />
      )}
    </div>
  );
}
