
import { useCallback, useEffect, useState } from "react";

import {
  listerCategories,
  type Categorie,
} from "../../services/categories";

import {
  creerDemande,
  type DemandeCreate,
} from "../../services/demandes";

// ======================================
// STYLES
// ======================================

const CHAMP =
  "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 placeholder:text-gray-400 disabled:cursor-not-allowed disabled:bg-gray-100";

const BOUTON_PRINCIPAL =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

const BOUTON_SECONDAIRE =
  "inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50";

const LIBELLE =
  "mb-1.5 block text-sm font-semibold text-gray-800";

// ======================================
// NOTIFICATION
// ======================================

type Notification = {
  type: "succes" | "erreur";
  titre: string;
  message: string;
};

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

    const minuterieSortie = window.setTimeout(
      () => setSortie(true),
      4500,
    );

    const minuterieFermeture = window.setTimeout(
      onFermer,
      4800,
    );

    return () => {
      window.clearTimeout(minuterieSortie);
      window.clearTimeout(minuterieFermeture);
    };
  }, [notification, onFermer]);

  const succes = notification.type === "succes";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/35 p-4 backdrop-blur-[3px]">
      <div
        className={`w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300 ${
          sortie
            ? "translate-y-3 scale-95 opacity-0"
            : "translate-y-0 scale-100 opacity-100"
        }`}
      >
        <div className="p-7 text-center">
          <div
            className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
              succes
                ? "bg-green-100 text-green-600"
                : "bg-red-100 text-red-600"
            }`}
          >
            {succes ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="h-7 w-7"
              >
                <path
                  d="m5 12 4 4L19 6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-7 w-7"
              >
                <path
                  d="M12 8v4m0 4h.01M10.3 3.9 1.8 18.5A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            {notification.titre}
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            {notification.message}
          </p>

          <button
            type="button"
            onClick={onFermer}
            className="mt-6 w-full rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Compris
          </button>
        </div>

        <div className="h-1 bg-gray-100">
          <div
            className={`h-full ${
              succes ? "bg-green-500" : "bg-red-500"
            }`}
            style={{
              width: sortie ? "0%" : "100%",
              transition: "width 4.5s linear",
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ======================================
// COMPOSANT PRINCIPAL
// ======================================

export default function NouvelleDemande() {
  const [categories, setCategories] = useState<Categorie[]>([]);

  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [categorieId, setCategorieId] = useState("");
  const [dateEcheance, setDateEcheance] = useState("");

  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [erreurChargement, setErreurChargement] = useState("");

  const [notification, setNotification] =
    useState<Notification | null>(null);

  // ======================================
  // CHARGEMENT DES CATÉGORIES
  // ======================================

  const chargerCategories = useCallback(async () => {
    setChargement(true);
    setErreurChargement("");

    try {
      const donnees = await listerCategories();

      const categoriesActives = donnees.filter(
        (categorie) => categorie.actif,
      );

      setCategories(categoriesActives);
    } catch (erreur) {
      setErreurChargement(
        erreur instanceof Error
          ? erreur.message
          : "Impossible de charger les catégories.",
      );
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    chargerCategories();
  }, [chargerCategories]);

  // ======================================
  // RÉINITIALISATION
  // ======================================

  function reinitialiserFormulaire() {
    setTitre("");
    setDescription("");
    setCategorieId("");
    setDateEcheance("");
  }

  // ======================================
  // CRÉATION DE LA DEMANDE
  // ======================================

  async function soumettreFormulaire(
    evenement: React.FormEvent<HTMLFormElement>,
  ) {
    evenement.preventDefault();

    if (!titre.trim() || !description.trim() || !categorieId) {
      return;
    }

    setEnvoi(true);

    try {
      const donnees: DemandeCreate = {
        titre: titre.trim(),
        description: description.trim(),
        categorie_id: Number(categorieId),
        date_echeance: dateEcheance
          ? new Date(dateEcheance).toISOString()
          : null,
      };

      await creerDemande(donnees);

      reinitialiserFormulaire();

      setNotification({
        type: "succes",
        titre: "Demande créée avec succès",
        message:
          "Votre demande a bien été enregistrée. Vous pourrez suivre son évolution dans la rubrique Mes demandes.",
      });
    } catch (erreur) {
      setNotification({
        type: "erreur",
        titre: "Création impossible",
        message:
          erreur instanceof Error
            ? erreur.message
            : "Une erreur est survenue lors de la création de votre demande.",
      });
    } finally {
      setEnvoi(false);
    }
  }

  // ======================================
  // AFFICHAGE
  // ======================================

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">

      {/* EN-TÊTE */}

      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-500">
          <span>Espace principal</span>
          <span>/</span>
          <span className="text-blue-600">Nouvelle demande</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Nouvelle demande
        </h1>

        <p className="mt-1.5 text-sm leading-6 text-gray-500">
          Décrivez votre besoin afin de le transmettre au service concerné.
        </p>
      </div>

      {/* FORMULAIRE */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="border-b border-gray-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path
                  d="M12 5v14m-7-7h14"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Informations de la demande
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Les champs marqués d'un astérisque sont obligatoires.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={soumettreFormulaire}>

          <div className="space-y-5 p-6">

            {/* TITRE */}

            <div>
              <label htmlFor="titre" className={LIBELLE}>
                Titre de la demande <span className="text-red-500">*</span>
              </label>

              <input
                id="titre"
                type="text"
                maxLength={200}
                required
                disabled={envoi}
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Exemple : Demande de matériel informatique"
                className={CHAMP}
              />

              <p className="mt-1.5 text-right text-xs text-gray-400">
                {titre.length}/200 caractères
              </p>
            </div>

            {/* CATÉGORIE */}

            <div>
              <label htmlFor="categorie" className={LIBELLE}>
                Catégorie <span className="text-red-500">*</span>
              </label>

              {chargement ? (
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-3 text-sm text-gray-500">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                  Chargement des catégories...
                </div>
              ) : erreurChargement ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3.5">
                  <p className="text-sm text-red-700">
                    {erreurChargement}
                  </p>

                  <button
                    type="button"
                    onClick={chargerCategories}
                    className="mt-2 text-sm font-semibold text-red-700 underline"
                  >
                    Réessayer
                  </button>
                </div>
              ) : categories.length === 0 ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
                  Aucune catégorie active n'est disponible pour le moment.
                  Veuillez contacter l'administrateur.
                </div>
              ) : (
                <select
                  id="categorie"
                  required
                  disabled={envoi}
                  value={categorieId}
                  onChange={(e) => setCategorieId(e.target.value)}
                  className={CHAMP}
                >
                  <option value="">
                    Sélectionnez une catégorie
                  </option>

                  {categories.map((categorie) => (
                    <option
                      key={categorie.id}
                      value={categorie.id}
                    >
                      {categorie.nom}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* DESCRIPTION */}

            <div>
              <label htmlFor="description" className={LIBELLE}>
                Description <span className="text-red-500">*</span>
              </label>

              <textarea
                id="description"
                required
                disabled={envoi}
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez votre besoin, expliquez le contexte et précisez les informations utiles au traitement de votre demande..."
                className={`${CHAMP} resize-y`}
              />

              <p className="mt-1.5 text-xs text-gray-400">
                Fournissez suffisamment de détails pour faciliter le traitement de votre demande.
              </p>
            </div>

            {/* DATE D'ÉCHÉANCE */}

            <div>
              <label htmlFor="dateEcheance" className={LIBELLE}>
                Date d'échéance
                <span className="ml-1.5 text-xs font-normal text-gray-400">
                  (Facultatif)
                </span>
              </label>

              <input
                id="dateEcheance"
                type="datetime-local"
                disabled={envoi}
                value={dateEcheance}
                onChange={(e) => setDateEcheance(e.target.value)}
                className={CHAMP}
              />

              <p className="mt-1.5 text-xs text-gray-400">
                Indiquez la date à laquelle vous souhaitez que votre demande soit traitée.
              </p>
            </div>

          </div>

          {/* ACTIONS */}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

            <button
              type="button"
              onClick={reinitialiserFormulaire}
              disabled={envoi}
              className={BOUTON_SECONDAIRE}
            >
              Réinitialiser
            </button>

            <button
              type="submit"
              disabled={
                envoi ||
                chargement ||
                !!erreurChargement ||
                categories.length === 0
              }
              className={BOUTON_PRINCIPAL}
            >
              {envoi ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  Envoyer la demande

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4"
                  >
                    <path
                      d="M5 12h14m-7-7 7 7-7 7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>

          </div>
        </form>
      </div>

      {/* INFORMATION */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
        >
          <circle cx="12" cy="12" r="10" />
          <path
            d="M12 11v5m0-8h.01"
            strokeLinecap="round"
          />
        </svg>

        <div>
          <p className="text-sm font-semibold text-gray-800">
            À savoir
          </p>

          <p className="mt-1 text-sm leading-5 text-gray-600">
            Après l'envoi, votre demande sera enregistrée et intégrée au processus de traitement correspondant à sa catégorie. Vous pourrez consulter son évolution depuis la rubrique Mes demandes.
          </p>
        </div>
      </div>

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
