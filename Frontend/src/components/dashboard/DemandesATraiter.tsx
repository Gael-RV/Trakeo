
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  listerDemandesATraiter,
  validerDemande,
  refuserDemande,
  demarrerTraitement,
  terminerEtape,
} from "../../services/demandes";
import type { Demande, StatutDemande } from "../../services/demandes";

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

function obtenirStyleStatut(statut: StatutDemande): string {
  switch (statut) {
    case "EN_ATTENTE":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    case "APPROUVEE":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "EN_COURS":
      return "bg-violet-50 text-violet-700 ring-violet-200";

    case "REFUSEE":
      return "bg-red-50 text-red-700 ring-red-200";

    case "ANNULEE":
      return "bg-gray-100 text-gray-600 ring-gray-200";

    case "CLOTUREE":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    default:
      return "bg-gray-100 text-gray-600 ring-gray-200";
  }
}

export default function DemandesATraiter() {
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [notification, setNotification] = useState("");

  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] =
    useState<FiltreStatut>("TOUS");

  const [demandeSelectionnee, setDemandeSelectionnee] =
    useState<Demande | null>(null);

  const [demandeARefuser, setDemandeARefuser] =
    useState<Demande | null>(null);

  const [commentaireRefus, setCommentaireRefus] = useState("");
  const [actionEnCours, setActionEnCours] = useState(false);

  const actualiserDemandes = useCallback(async () => {
    setChargement(true);
    setErreur("");

    try {
      const resultat = await listerDemandesATraiter();
      setDemandes(resultat);
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Impossible de charger les demandes.",
      );
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    void actualiserDemandes();
  }, [actualiserDemandes]);

  const demandesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return demandes.filter((demande) => {
      const correspondRecherche =
        !terme ||
        demande.titre.toLowerCase().includes(terme) ||
        demande.description.toLowerCase().includes(terme) ||
        String(demande.id).includes(terme);

      const correspondStatut =
        filtreStatut === "TOUS" ||
        demande.statut === filtreStatut;

      return correspondRecherche && correspondStatut;
    });
  }, [demandes, recherche, filtreStatut]);

  const nombreEnAttente = demandes.filter(
    (demande) => demande.statut === "EN_ATTENTE",
  ).length;

  const nombreApprouvees = demandes.filter(
    (demande) => demande.statut === "APPROUVEE",
  ).length;

  const nombreEnCours = demandes.filter(
    (demande) => demande.statut === "EN_COURS",
  ).length;

  async function executerAction(
    action: () => Promise<Demande>,
    message: string,
  ) {
    if (actionEnCours) return;

    setActionEnCours(true);
    setErreur("");
    setNotification("");

    try {
      await action();

      setDemandeSelectionnee(null);
      setDemandeARefuser(null);
      setCommentaireRefus("");

      setNotification(message);

      await actualiserDemandes();
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant le traitement.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  async function confirmerRefus() {
    if (!demandeARefuser || !commentaireRefus.trim()) {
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
    setDemandeSelectionnee(null);
    setDemandeARefuser(demande);
    setCommentaireRefus("");
    setErreur("");
  }

  function fermerModales() {
    if (actionEnCours) return;

    setDemandeSelectionnee(null);
    setDemandeARefuser(null);
    setCommentaireRefus("");
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-electric">
            Gestion des demandes
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900">
            Demandes à traiter
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Consultez et traitez les demandes qui vous sont attribuées.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void actualiserDemandes()}
          disabled={chargement || actionEnCours}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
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

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">En attente</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
          </div>

          <p className="mt-3 text-3xl font-semibold text-gray-900">
            {nombreEnAttente}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Approuvées</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </span>
          </div>

          <p className="mt-3 text-3xl font-semibold text-gray-900">
            {nombreApprouvees}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">En cours</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path d="M8 5v14l11-7-11-7Z" />
              </svg>
            </span>
          </div>

          <p className="mt-3 text-3xl font-semibold text-gray-900">
            {nombreEnCours}
          </p>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <span>{notification}</span>

          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Fermer la notification"
            className="text-emerald-700 hover:text-emerald-900"
          >
            ✕
          </button>
        </div>
      )}

      {erreur && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{erreur}</span>

          <button
            type="button"
            onClick={() => setErreur("")}
            aria-label="Fermer le message d'erreur"
            className="text-red-700 hover:text-red-900"
          >
            ✕
          </button>
        </div>
      )}

      {/* Recherche et filtres */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="search"
              value={recherche}
              onChange={(evenement) => setRecherche(evenement.target.value)}
              placeholder="Rechercher une demande..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-electric focus:ring-2 focus:ring-electric/10"
            />
          </div>

          <select
            value={filtreStatut}
            onChange={(evenement) =>
              setFiltreStatut(evenement.target.value as FiltreStatut)
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/10"
          >
            <option value="TOUS">Tous les statuts</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="APPROUVEE">Approuvées</option>
            <option value="EN_COURS">En cours</option>
          </select>
        </div>
      </div>

      {/* Liste des demandes */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Liste des demandes
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {demandesFiltrees.length} demande(s) affichée(s)
            </p>
          </div>
        </div>

        {chargement ? (
          <div className="flex flex-col items-center justify-center px-6 py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-electric" />
            <p className="mt-4 text-sm text-gray-500">
              Chargement des demandes...
            </p>
          </div>
        ) : demandesFiltrees.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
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

            <h3 className="mt-4 font-semibold text-gray-800">
              Aucune demande trouvée
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
              {recherche || filtreStatut !== "TOUS"
                ? "Aucune demande ne correspond à vos critères de recherche."
                : "Vous n'avez actuellement aucune demande à traiter."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {demandesFiltrees.map((demande) => (
              <article
                key={demande.id}
                className="p-5 transition hover:bg-gray-50/70"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-gray-400">
                        DEM-{demande.id}
                      </span>

                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${obtenirStyleStatut(demande.statut)}`}
                      >
                        {libellesStatuts[demande.statut]}
                      </span>
                    </div>

                    <h3 className="mt-2 font-semibold text-gray-900">
                      {demande.titre}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                      {demande.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                      <span>
                        Créée le {formaterDate(demande.date_creation)}
                      </span>

                      <span>
                        Demandeur : #{demande.demandeur_id}
                      </span>

                      <span>
                        Catégorie : #{demande.categorie_id}
                      </span>

                      <span>
                        Priorité : {demande.priorite}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                    <button
                      type="button"
                      onClick={() => setDemandeSelectionnee(demande)}
                      className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      Détails
                    </button>

                    {demande.statut === "EN_ATTENTE" && (
                      <>
                        <button
                          type="button"
                          disabled={actionEnCours}
                          onClick={() =>
                            void executerAction(
                              () => validerDemande(demande.id),
                              "La demande a été approuvée.",
                            )
                          }
                          className="rounded-xl bg-electric px-3.5 py-2.5 text-sm font-medium text-white transition hover:bg-electric/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Valider
                        </button>

                        <button
                          type="button"
                          disabled={actionEnCours}
                          onClick={() => ouvrirRefus(demande)}
                          className="rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Refuser
                        </button>
                      </>
                    )}

                    {demande.statut === "APPROUVEE" && (
                      <button
                        type="button"
                        disabled={actionEnCours}
                        onClick={() =>
                          void executerAction(
                            () => demarrerTraitement(demande.id),
                            "Le traitement de la demande a commencé.",
                          )
                        }
                        className="rounded-xl bg-electric px-3.5 py-2.5 text-sm font-medium text-white transition hover:bg-electric/90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Démarrer
                      </button>
                    )}

                    {demande.statut === "EN_COURS" && (
                      <button
                        type="button"
                        disabled={actionEnCours}
                        onClick={() =>
                          void executerAction(
                            () => terminerEtape(demande.id),
                            "L'étape a été terminée.",
                          )
                        }
                        className="rounded-xl bg-emerald-600 px-3.5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Terminer l'étape
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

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
            <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-medium text-gray-400">
                  DEM-{demandeSelectionnee.id}
                </p>

                <h2
                  id="titre-detail-demande"
                  className="mt-1 text-lg font-semibold text-gray-900"
                >
                  Détails de la demande
                </h2>
              </div>

              <button
                type="button"
                onClick={fermerModales}
                aria-label="Fermer"
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
              >
                ✕
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  {demandeSelectionnee.titre}
                </h3>

                <span
                  className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${obtenirStyleStatut(demandeSelectionnee.statut)}`}
                >
                  {libellesStatuts[demandeSelectionnee.statut]}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Description
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {demandeSelectionnee.description || "Aucune description."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4">
                <div>
                  <p className="text-xs text-gray-400">Demandeur</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    #{demandeSelectionnee.demandeur_id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Catégorie</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    #{demandeSelectionnee.categorie_id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Priorité</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {demandeSelectionnee.priorite}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Étape actuelle</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {demandeSelectionnee.etape_courante_id
                      ? `Étape #${demandeSelectionnee.etape_courante_id}`
                      : "Non définie"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Date de création</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formaterDate(demandeSelectionnee.date_creation)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Date d'échéance</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formaterDate(demandeSelectionnee.date_echeance)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 px-6 py-4">
              <button
                type="button"
                onClick={fermerModales}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Fermer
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
            <div className="border-b border-gray-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                  >
                    <path d="m18 6-12 12M6 6l12 12" />
                  </svg>
                </div>

                <div>
                  <h2
                    id="titre-refus-demande"
                    className="font-semibold text-gray-900"
                  >
                    Refuser la demande
                  </h2>

                  <p className="mt-0.5 text-xs text-gray-500">
                    DEM-{demandeARefuser.id}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {demandeARefuser.titre}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Veuillez expliquer pourquoi cette demande est refusée.
                </p>
              </div>

              <div>
                <label
                  htmlFor="commentaire-refus"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Motif du refus
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <textarea
                  id="commentaire-refus"
                  value={commentaireRefus}
                  onChange={(evenement) =>
                    setCommentaireRefus(evenement.target.value)
                  }
                  rows={5}
                  maxLength={2000}
                  placeholder="Expliquez les raisons du refus..."
                  className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-electric focus:ring-2 focus:ring-electric/10"
                />

                <div className="mt-1 flex justify-between text-xs text-gray-400">
                  <span>Ce motif sera enregistré dans l'historique.</span>
                  <span>{commentaireRefus.length}/2000</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-100 px-6 py-4 sm:flex-row">
              <button
                type="button"
                onClick={fermerModales}
                disabled={actionEnCours}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={() => void confirmerRefus()}
                disabled={!commentaireRefus.trim() || actionEnCours}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionEnCours ? "Traitement..." : "Confirmer le refus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
