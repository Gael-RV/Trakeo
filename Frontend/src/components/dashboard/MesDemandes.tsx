import { useCallback, useEffect, useMemo, useState } from "react";

import {
  listerDemandes,
  obtenirDemande,
  annulerDemande,
  type Demande,
  type StatutDemande,
} from "../../services/demandes";

// ======================================
// STYLES ET TYPES
// ======================================

const BOUTON_SECONDAIRE =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50";

const CHAMP =
  "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";

const STATUTS: Record<
  StatutDemande,
  { label: string; style: string }
> = {
  EN_ATTENTE: {
    label: "En attente",
    style: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  EN_COURS: {
    label: "En cours",
    style: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  APPROUVEE: {
    label: "Approuvée",
    style: "bg-green-50 text-green-700 ring-green-200",
  },
  REFUSEE: {
    label: "Refusée",
    style: "bg-red-50 text-red-700 ring-red-200",
  },
  ANNULEE: {
    label: "Annulée",
    style: "bg-gray-100 text-gray-600 ring-gray-200",
  },
  CLOTUREE: {
    label: "Clôturée",
    style: "bg-purple-50 text-purple-700 ring-purple-200",
  },
};

type Notification = {
  type: "succes" | "erreur" | "avertissement";
  titre: string;
  message: string;
};

// ======================================
// FONCTIONS UTILITAIRES
// ======================================

function formaterDate(date: string | null): string {
  if (!date) return "Non définie";

  const valeur = new Date(date);

  if (Number.isNaN(valeur.getTime())) {
    return "Date invalide";
  }

  return valeur.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formaterDateHeure(date: string | null): string {
  if (!date) return "Non définie";

  const valeur = new Date(date);

  if (Number.isNaN(valeur.getTime())) {
    return "Date invalide";
  }

  return valeur.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ======================================
// BADGE DE STATUT
// ======================================

function BadgeStatut({
  statut,
}: {
  statut: StatutDemande;
}) {
  const configuration = STATUTS[statut];

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${configuration.style}`}
    >
      {configuration.label}
    </span>
  );
}

// ======================================
// NOTIFICATION CENTRALE
// Identique à Categories.tsx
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
            from {
              width: 100%;
            }
            to {
              width: 0%;
            }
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
// COMPOSANT PRINCIPAL
// ======================================

export default function MesDemandes() {
  const [demandes, setDemandes] = useState<Demande[]>([]);

  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const [erreur, setErreur] = useState("");

  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("TOUS");

  const [demandeSelectionnee, setDemandeSelectionnee] =
    useState<Demande | null>(null);

  const [demandeAAnnuler, setDemandeAAnnuler] =
    useState<Demande | null>(null);

  const [annulationEnCours, setAnnulationEnCours] =
    useState(false);

  const [notification, setNotification] =
    useState<Notification | null>(null);

  // ======================================
  // CHARGEMENT DES DEMANDES
  // ======================================

  const chargerDemandes = useCallback(async () => {
    setErreur("");

    try {
      const donnees = await listerDemandes();
      setDemandes(donnees);
    } catch (erreur) {
      setErreur(
        erreur instanceof Error
          ? erreur.message
          : "Impossible de charger vos demandes.",
      );
    } finally {
      setChargement(false);
      setActualisation(false);
    }
  }, []);

  useEffect(() => {
    chargerDemandes();
  }, [chargerDemandes]);

  // ======================================
  // ACTUALISATION
  // ======================================

  async function actualiser() {
    setActualisation(true);
    await chargerDemandes();
  }

  // ======================================
  // FILTRAGE ET RECHERCHE
  // ======================================

  const demandesFiltrees = useMemo(() => {
    return demandes.filter((demande) => {
      const correspondRecherche =
        demande.titre
          .toLowerCase()
          .includes(recherche.toLowerCase()) ||
        demande.description
          .toLowerCase()
          .includes(recherche.toLowerCase());

      const correspondStatut =
        filtreStatut === "TOUS" ||
        demande.statut === filtreStatut;

      return correspondRecherche && correspondStatut;
    });
  }, [demandes, recherche, filtreStatut]);

  // ======================================
  // CONSULTER LES DÉTAILS
  // ======================================

  async function consulterDemande(demande: Demande) {
    try {
      const details = await obtenirDemande(demande.id);
      setDemandeSelectionnee(details);
    } catch (erreur) {
      setNotification({
        type: "erreur",
        titre: "Consultation impossible",
        message:
          erreur instanceof Error
            ? erreur.message
            : "Impossible de consulter cette demande.",
      });
    }
  }

  // ======================================
  // ANNULER UNE DEMANDE
  // ======================================

  async function confirmerAnnulation() {
    if (!demandeAAnnuler) return;

    setAnnulationEnCours(true);

    try {
      const demandeModifiee = await annulerDemande(
        demandeAAnnuler.id,
      );

      setDemandes((anciennes) =>
        anciennes.map((demande) =>
          demande.id === demandeModifiee.id
            ? demandeModifiee
            : demande,
        ),
      );

      if (demandeSelectionnee?.id === demandeModifiee.id) {
        setDemandeSelectionnee(demandeModifiee);
      }

      setDemandeAAnnuler(null);

      setNotification({
        type: "succes",
        titre: "Demande annulée !",
        message: "Votre demande a été annulée avec succès.",
      });
    } catch (erreur) {
      setNotification({
        type: "erreur",
        titre: "Annulation impossible",
        message:
          erreur instanceof Error
            ? erreur.message
            : "Impossible d'annuler cette demande.",
      });
    } finally {
      setAnnulationEnCours(false);
    }
  }

  // ======================================
  // COMPTEURS
  // ======================================

  const nombreEnAttente = demandes.filter(
    (demande) => demande.statut === "EN_ATTENTE",
  ).length;

  const nombreEnCours = demandes.filter(
    (demande) => demande.statut === "EN_COURS",
  ).length;

  const nombreTerminees = demandes.filter(
    (demande) =>
      demande.statut === "APPROUVEE" ||
      demande.statut === "REFUSEE" ||
      demande.statut === "CLOTUREE",
  ).length;

  // ======================================
  // AFFICHAGE
  // ======================================

  return (
    <div className="mx-auto mb-10 w-full max-w-3xl space-y-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

      {/* EN-TÊTE : un titre, une phrase de résumé, une seule action */}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Mes demandes
          </h1>

          <p className="mt-1.5 text-sm text-gray-500">
            {chargement
              ? "Chargement en cours..."
              : demandes.length === 0
                ? "Vous n'avez aucune demande pour le moment."
                : `${nombreEnAttente} en attente, ${nombreEnCours} en cours, ${nombreTerminees} terminée(s).`}
          </p>
        </div>

        <button
          type="button"
          onClick={actualiser}
          disabled={actualisation || chargement}
          className={BOUTON_SECONDAIRE}
        >
          {actualisation ? "Actualisation..." : "Actualiser"}
        </button>
      </div>

      {/* RECHERCHE ET FILTRE */}

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher une demande..."
          aria-label="Rechercher une demande"
          className={CHAMP}
        />

        <select
          value={filtreStatut}
          onChange={(e) => setFiltreStatut(e.target.value)}
          aria-label="Filtrer par statut"
          className={`${CHAMP} sm:w-48`}
        >
          <option value="TOUS">Tous les statuts</option>
          <option value="EN_ATTENTE">En attente</option>
          <option value="EN_COURS">En cours</option>
          <option value="APPROUVEE">Approuvées</option>
          <option value="REFUSEE">Refusées</option>
          <option value="ANNULEE">Annulées</option>
          <option value="CLOTUREE">Clôturées</option>
        </select>
      </div>

      {/* LISTE */}

      {chargement ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16">
          <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-blue-600 border-t-transparent" />
          <p className="text-sm text-gray-500">
            Chargement de vos demandes...
          </p>
        </div>
      ) : erreur ? (
        <div className="py-12 text-center">
          <p className="text-sm text-red-600">{erreur}</p>
          <button
            type="button"
            onClick={actualiser}
            className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
          >
            Réessayer
          </button>
        </div>
      ) : demandesFiltrees.length === 0 ? (
        <div className="py-16 text-center">
          <h3 className="font-semibold text-gray-900">
            {demandes.length === 0
              ? "Aucune demande pour le moment"
              : "Aucun résultat"}
          </h3>

          <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
            {demandes.length === 0
              ? "Vos demandes apparaîtront ici après leur création."
              : "Essayez de modifier votre recherche ou votre filtre."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-200 border-y border-gray-200">
          {demandesFiltrees.map((demande) => (
            <li key={demande.id}>
              <button
                type="button"
                onClick={() => consulterDemande(demande)}
                className="flex w-full items-center justify-between gap-4 px-2 py-5 text-left transition hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-gray-900">
                    {demande.titre}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Créée le {formaterDate(demande.date_creation)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <BadgeStatut statut={demande.statut} />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4 text-gray-300"
                    aria-hidden="true"
                  >
                    <path
                      d="m9 6 6 6-6 6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* FENÊTRE DE DÉTAILS */}

      {demandeSelectionnee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-[2px]"
          onClick={() => setDemandeSelectionnee(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-6 pb-4">
              <div className="min-w-0">
                <h2 className="break-words text-lg font-bold text-gray-900">
                  {demandeSelectionnee.titre}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Demande #{demandeSelectionnee.id}
                </p>
              </div>

              <BadgeStatut statut={demandeSelectionnee.statut} />
            </div>

            <div className="max-h-[60vh] space-y-6 overflow-y-auto px-6 pb-6">
              <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                {demandeSelectionnee.description}
              </p>

              <dl className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-gray-500">Priorité</dt>
                  <dd className="font-medium text-gray-900">
                    {demandeSelectionnee.priorite}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-gray-500">Catégorie ID</dt>
                  <dd className="font-medium text-gray-900">
                    {demandeSelectionnee.categorie_id}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-gray-500">Étape actuelle</dt>
                  <dd className="font-medium text-gray-900">
                    {demandeSelectionnee.etape_courante_id ?? "Non définie"}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-gray-500">Date de création</dt>
                  <dd className="text-right font-medium text-gray-900">
                    {formaterDateHeure(
                      demandeSelectionnee.date_creation,
                    )}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-gray-500">Date d'échéance</dt>
                  <dd className="text-right font-medium text-gray-900">
                    {formaterDateHeure(
                      demandeSelectionnee.date_echeance,
                    )}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-gray-500">Date de clôture</dt>
                  <dd className="text-right font-medium text-gray-900">
                    {formaterDateHeure(
                      demandeSelectionnee.date_cloture,
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-between">
              {demandeSelectionnee.statut === "EN_ATTENTE" ? (
                <button
                  type="button"
                  onClick={() => setDemandeAAnnuler(demandeSelectionnee)}
                  className="rounded-lg px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Annuler la demande
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => setDemandeSelectionnee(null)}
                className={BOUTON_SECONDAIRE}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION D'ANNULATION */}

      {demandeAAnnuler && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900">
              Annuler cette demande ?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Voulez-vous vraiment annuler « {demandeAAnnuler.titre} » ?
              Cette action modifiera le statut de votre demande.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={annulationEnCours}
                onClick={() => setDemandeAAnnuler(null)}
                className={BOUTON_SECONDAIRE}
              >
                Retour
              </button>

              <button
                type="button"
                disabled={annulationEnCours}
                onClick={confirmerAnnulation}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {annulationEnCours
                  ? "Annulation..."
                  : "Confirmer l'annulation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION */}

      {notification && (
        <NotificationCentrale
          notification={notification}
          onFermer={() => setNotification(null)}
        />
      )}
    </div>
  );
}