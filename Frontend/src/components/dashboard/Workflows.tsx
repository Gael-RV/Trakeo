
import { useCallback, useEffect, useState } from "react";

import {
  type Workflow,
  type Etape,
  type EtapeCreate,
  listerWorkflows,
  creerWorkflow,
  modifierWorkflow,
  supprimerWorkflow,
  listerEtapes,
  creerEtape,
  modifierEtape,
  supprimerEtape,
} from "../../services/workflows";

// ======================================
// TYPES
// ======================================

type Utilisateur = {
  id: number;
  nom: string;
  prenom: string;
};

type Notification = {
  type: "succes" | "erreur" | "avertissement";
  titre: string;
  message: string;
};

type FormulaireWorkflow = {
  nom: string;
};

type FormulaireEtape = {
  nom: string;
  delai_max_heures: string;
  responsable_id: string;
};

// ======================================
// CONSTANTES
// ======================================

const API_URL = import.meta.env.VITE_API_URL;

const FORMULAIRE_ETAPE_INITIAL: FormulaireEtape = {
  nom: "",
  delai_max_heures: "",
  responsable_id: "",
};

const CLASSES_CHAMP =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-electric focus:ring-2 focus:ring-electric/20";

const BOUTON_SECONDAIRE =
  "rounded-full border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50";

const BOUTON_PRINCIPAL =
  "rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-electric/20 disabled:cursor-not-allowed disabled:opacity-50";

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
// ICÔNES
// ======================================

function Icone({
  nom,
  taille = "h-5 w-5",
}: {
  nom: "plus" | "arrow" | "edit" | "trash" | "check" | "clock" | "user" | "workflow";
  taille?: string;
}) {
  const chemins = {
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M12 5v14m-7-7 7 7 7-7" />,
    edit: (
      <>
        <path d="m16 4 4 4" />
        <path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="m19 6-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    workflow: (
      <>
        <rect x="3" y="3" width="6" height="6" rx="1" />
        <rect x="15" y="15" width="6" height="6" rx="1" />
        <path d="M9 6h3a3 3 0 0 1 3 3v6" />
        <path d="M12 12h3" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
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
// COMPOSANT PRINCIPAL
// ======================================

export default function Workflows() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [etapes, setEtapes] = useState<Etape[]>([]);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);

  const [workflowActif, setWorkflowActif] = useState<number | null>(null);

  const [chargement, setChargement] = useState(true);
  const [chargementEtapes, setChargementEtapes] = useState(false);

  const [notification, setNotification] =
    useState<Notification | null>(null);

  const [creationWorkflowOuverte, setCreationWorkflowOuverte] =
    useState(false);

  const [editionEtapeOuverte, setEditionEtapeOuverte] = useState(false);

  const [etapeSelectionnee, setEtapeSelectionnee] =
    useState<Etape | null>(null);

  const [formulaireWorkflow, setFormulaireWorkflow] =
    useState<FormulaireWorkflow>({ nom: "" });

  const [formulaireEtape, setFormulaireEtape] =
    useState<FormulaireEtape>(FORMULAIRE_ETAPE_INITIAL);

  const [actionEnCours, setActionEnCours] = useState(false);

  // --------------------------------------
  // NOTIFICATIONS
  // --------------------------------------

  const afficherNotification = useCallback(
    (type: Notification["type"], titre: string, message: string) => {
      setNotification({ type, titre, message });
    },
    [],
  );

  // --------------------------------------
  // ERREURS API
  // --------------------------------------

  async function lireErreurApi(reponse: Response): Promise<string> {
    const donnees: unknown = await reponse.json().catch(() => null);

    if (
      typeof donnees === "object" &&
      donnees !== null &&
      "detail" in donnees
    ) {
      const detail = donnees.detail;

      if (typeof detail === "string") return detail;

      if (Array.isArray(detail)) {
        return detail
          .map((erreur) =>
            typeof erreur === "object" &&
            erreur !== null &&
            "msg" in erreur
              ? String(erreur.msg)
              : "",
          )
          .filter(Boolean)
          .join(", ");
      }
    }

    return "Une erreur est survenue. Veuillez réessayer.";
  }

  // --------------------------------------
  // CHARGEMENT DES WORKFLOWS
  // --------------------------------------

  const chargerWorkflows = useCallback(async () => {
    try {
      setChargement(true);

      const donnees = await listerWorkflows();

      setWorkflows(donnees);

      setWorkflowActif((ancien) => {
        if (ancien && donnees.some((w) => w.id === ancien)) {
          return ancien;
        }

        return donnees[0]?.id ?? null;
      });
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Chargement impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de charger les workflows.",
      );
    } finally {
      setChargement(false);
    }
  }, [afficherNotification]);

  // --------------------------------------
  // CHARGEMENT DES UTILISATEURS
  // --------------------------------------

  const chargerUtilisateurs = useCallback(async () => {
    try {
      const token = sessionStorage.getItem("access_token");

      if (!token || !API_URL) return;

      const reponse = await fetch(
        `${API_URL.replace(/\/+$/, "")}/utilisateurs/?skip=0&limit=1000`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!reponse.ok) {
        throw new Error(await lireErreurApi(reponse));
      }

      const donnees: Utilisateur[] = await reponse.json();

      setUtilisateurs(donnees);
    } catch {
      // Le workflow reste utilisable sans attribution de responsable.
    }
  }, []);

  // --------------------------------------
  // CHARGEMENT DES ÉTAPES
  // --------------------------------------

  const chargerEtapes = useCallback(
    async (workflowId: number) => {
      try {
        setChargementEtapes(true);

        const donnees = await listerEtapes(workflowId);

        setEtapes(
          donnees.sort((a, b) => a.ordre - b.ordre),
        );
      } catch (erreur) {
        setEtapes([]);

        afficherNotification(
          "erreur",
          "Chargement des étapes impossible",
          erreur instanceof Error
            ? erreur.message
            : "Impossible de récupérer les étapes du workflow.",
        );
      } finally {
        setChargementEtapes(false);
      }
    },
    [afficherNotification],
  );

  useEffect(() => {
    chargerWorkflows();
    chargerUtilisateurs();
  }, [chargerWorkflows, chargerUtilisateurs]);

  useEffect(() => {
    if (workflowActif !== null) {
      chargerEtapes(workflowActif);
    } else {
      setEtapes([]);
    }
  }, [workflowActif, chargerEtapes]);

  const workflowSelectionne =
    workflows.find((workflow) => workflow.id === workflowActif) ?? null;

  // --------------------------------------
  // CRÉATION D'UN WORKFLOW
  // --------------------------------------

  async function creerNouveauWorkflow(event: React.FormEvent) {
    event.preventDefault();

    if (actionEnCours) return;

    const nom = formulaireWorkflow.nom.trim();

    if (!nom) {
      afficherNotification(
        "erreur",
        "Nom obligatoire",
        "Veuillez renseigner le nom du workflow.",
      );
      return;
    }

    try {
      setActionEnCours(true);

      const nouveau = await creerWorkflow({ nom });

      setWorkflows((anciens) => [...anciens, nouveau]);
      setWorkflowActif(nouveau.id);

      setFormulaireWorkflow({ nom: "" });
      setCreationWorkflowOuverte(false);

      afficherNotification(
        "succes",
        "Workflow créé avec succès !",
        `Le workflow « ${nouveau.nom} » a été créé.`,
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Création impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de créer le workflow.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // MODIFICATION DU NOM DU WORKFLOW
  // --------------------------------------

  async function renommerWorkflow() {
    if (!workflowSelectionne || actionEnCours) return;

    const nouveauNom = window.prompt(
      "Nouveau nom du workflow :",
      workflowSelectionne.nom,
    );

    if (nouveauNom === null) return;

    if (!nouveauNom.trim()) {
      afficherNotification(
        "erreur",
        "Nom invalide",
        "Le nom du workflow ne peut pas être vide.",
      );
      return;
    }

    try {
      setActionEnCours(true);

      const resultat = await modifierWorkflow(workflowSelectionne.id, {
        nom: nouveauNom.trim(),
      });

      setWorkflows((anciens) =>
        anciens.map((w) => (w.id === resultat.id ? resultat : w)),
      );

      afficherNotification(
        "succes",
        "Workflow modifié !",
        "Le nom du workflow a été mis à jour.",
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Modification impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de modifier ce workflow.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // ACTIVATION / DÉSACTIVATION
  // --------------------------------------

  async function changerEtatWorkflow() {
    if (!workflowSelectionne || actionEnCours) return;

    const nouvelEtat = !workflowSelectionne.actif;

    try {
      setActionEnCours(true);

      const resultat = await modifierWorkflow(workflowSelectionne.id, {
        actif: nouvelEtat,
      });

      setWorkflows((anciens) =>
        anciens.map((w) => (w.id === resultat.id ? resultat : w)),
      );

      afficherNotification(
        "succes",
        nouvelEtat ? "Workflow activé !" : "Workflow désactivé !",
        nouvelEtat
          ? "Le workflow est maintenant actif."
          : "Le workflow a été désactivé.",
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Opération impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de modifier l'état du workflow.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // SUPPRESSION D'UN WORKFLOW
  // --------------------------------------

  async function supprimerWorkflowActif() {
    if (!workflowSelectionne || actionEnCours) return;

    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le workflow « ${workflowSelectionne.nom} » ?`,
    );

    if (!confirmation) return;

    try {
      setActionEnCours(true);

      await supprimerWorkflow(workflowSelectionne.id);

      const nouveaux = workflows.filter(
        (w) => w.id !== workflowSelectionne.id,
      );

      setWorkflows(nouveaux);
      setWorkflowActif(nouveaux[0]?.id ?? null);

      afficherNotification(
        "succes",
        "Workflow supprimé !",
        "Le workflow a été supprimé avec succès.",
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Suppression impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de supprimer ce workflow.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // OUVERTURE DU FORMULAIRE D'ÉTAPE
  // --------------------------------------

  function ouvrirCreationEtape() {
    setEtapeSelectionnee(null);
    setFormulaireEtape(FORMULAIRE_ETAPE_INITIAL);
    setEditionEtapeOuverte(true);
  }

  function ouvrirModificationEtape(etape: Etape) {
    setEtapeSelectionnee(etape);

    setFormulaireEtape({
      nom: etape.nom,
      delai_max_heures:
        etape.delai_max_heures !== null
          ? String(etape.delai_max_heures)
          : "",
      responsable_id:
        etape.responsable_id !== null
          ? String(etape.responsable_id)
          : "",
    });

    setEditionEtapeOuverte(true);
  }

  // --------------------------------------
  // CRÉATION / MODIFICATION D'ÉTAPE
  // --------------------------------------

  async function enregistrerEtape(event: React.FormEvent) {
    event.preventDefault();

    if (!workflowSelectionne || actionEnCours) return;

    const nom = formulaireEtape.nom.trim();

    if (!nom) {
      afficherNotification(
        "erreur",
        "Nom obligatoire",
        "Veuillez renseigner le nom de cette étape.",
      );
      return;
    }

    const delai = formulaireEtape.delai_max_heures.trim()
      ? Number(formulaireEtape.delai_max_heures)
      : null;

    if (
      delai !== null &&
      (!Number.isInteger(delai) || delai <= 0)
    ) {
      afficherNotification(
        "erreur",
        "Délai invalide",
        "Le délai doit être un nombre entier supérieur à zéro.",
      );
      return;
    }

    const responsableId = formulaireEtape.responsable_id
      ? Number(formulaireEtape.responsable_id)
      : null;

    try {
      setActionEnCours(true);

      if (etapeSelectionnee) {
        await modifierEtape(etapeSelectionnee.id, {
          nom,
          delai_max_heures: delai,
          responsable_id: responsableId,
        });

        afficherNotification(
          "succes",
          "Étape modifiée !",
          `L'étape « ${nom} » a été mise à jour.`,
        );
      } else {
        const donnees: EtapeCreate = {
          nom,
          ordre:
            etapes.length > 0
              ? Math.max(...etapes.map((e) => e.ordre)) + 1
              : 1,
          workflow_id: workflowSelectionne.id,
          delai_max_heures: delai,
          responsable_id: responsableId,
        };

        await creerEtape(donnees);

        afficherNotification(
          "succes",
          "Étape ajoutée !",
          `L'étape « ${nom} » a été ajoutée au workflow.`,
        );
      }

      setEditionEtapeOuverte(false);
      setEtapeSelectionnee(null);
      setFormulaireEtape(FORMULAIRE_ETAPE_INITIAL);

      await chargerEtapes(workflowSelectionne.id);
    } catch (erreur) {
      afficherNotification(
        "erreur",
        etapeSelectionnee
          ? "Modification impossible"
          : "Création impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible d'enregistrer cette étape.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // --------------------------------------
  // SUPPRESSION D'ÉTAPE
  // --------------------------------------

  async function supprimerEtapeSelectionnee(etape: Etape) {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer l'étape « ${etape.nom} » ?`,
    );

    if (!confirmation) return;

    try {
      setActionEnCours(true);

      await supprimerEtape(etape.id);

      afficherNotification(
        "succes",
        "Étape supprimée !",
        `L'étape « ${etape.nom} » a été supprimée.`,
      );

      if (workflowActif !== null) {
        await chargerEtapes(workflowActif);
      }
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Suppression impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de supprimer cette étape.",
      );
    } finally {
      setActionEnCours(false);
    }
  }

  // ======================================
  // AFFICHAGE
  // ======================================

  return (
    <>
      <div className="space-y-6">

        {/* EN-TÊTE */}

        <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-electric">
                <Icone nom="workflow" />
                Administration
              </div>

              <h1 className="mt-2 text-2xl font-semibold text-gray-900">
                Workflows
              </h1>

              <p className="mt-1 text-sm text-muted">
                Organisez visuellement les étapes de traitement des demandes.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCreationWorkflowOuverte(true)}
              className={`flex items-center justify-center gap-2 ${BOUTON_PRINCIPAL}`}
            >
              <Icone nom="plus" taille="h-4 w-4" />
              Nouveau workflow
            </button>
          </div>
        </section>

        {/* SÉLECTION DES WORKFLOWS */}

        <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">
                Mes workflows
              </h2>
              <p className="mt-1 text-sm text-muted">
                Sélectionnez un workflow pour visualiser ses étapes.
              </p>
            </div>

            <span className="text-sm text-muted">
              {workflows.length} workflow{workflows.length > 1 ? "s" : ""}
            </span>
          </div>

          {chargement ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-gray-200 border-t-electric" />
            </div>
          ) : workflows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mineral text-gray-500">
                <Icone nom="workflow" taille="h-7 w-7" />
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                Aucun workflow créé
              </h3>

              <p className="mt-1 text-sm text-muted">
                Créez votre premier workflow pour commencer.
              </p>

              <button
                type="button"
                onClick={() => setCreationWorkflowOuverte(true)}
                className={`mt-5 ${BOUTON_PRINCIPAL}`}
              >
                Créer un workflow
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {workflows.map((workflow) => {
                const selectionne = workflowActif === workflow.id;

                return (
                  <button
                    key={workflow.id}
                    type="button"
                    onClick={() => {
                      setWorkflowActif(workflow.id);
                      setEditionEtapeOuverte(false);
                    }}
                    className={`flex min-w-0 items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                      selectionne
                        ? "border-electric bg-electric/[0.06] ring-1 ring-electric/20"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        selectionne
                          ? "bg-electric text-white"
                          : "bg-mineral text-gray-600"
                      }`}
                    >
                      <Icone nom="workflow" taille="h-4 w-4" />
                    </span>

                    <span className="min-w-0">
                      <span
                        className={`block truncate text-sm font-semibold ${
                          selectionne ? "text-electric" : "text-gray-800"
                        }`}
                      >
                        {workflow.nom}
                      </span>

                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            workflow.actif ? "bg-green-500" : "bg-gray-400"
                          }`}
                        />
                        {workflow.actif ? "Actif" : "Inactif"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* CONSTRUCTEUR VISUEL */}

        {workflowSelectionne && (
          <section className="overflow-hidden rounded-2xl bg-white shadow-sm">

            {/* BARRE DU WORKFLOW */}

            <div className="flex flex-col gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {workflowSelectionne.nom}
                  </h2>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      workflowSelectionne.actif
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {workflowSelectionne.actif ? "Actif" : "Inactif"}
                  </span>
                </div>

                <p className="mt-1 text-sm text-muted">
                  {etapes.length} étape{etapes.length > 1 ? "s" : ""} dans ce
                  parcours
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={actionEnCours}
                  onClick={renommerWorkflow}
                  className={BOUTON_SECONDAIRE}
                >
                  Renommer
                </button>

                <button
                  type="button"
                  disabled={actionEnCours}
                  onClick={changerEtatWorkflow}
                  className={BOUTON_SECONDAIRE}
                >
                  {workflowSelectionne.actif ? "Désactiver" : "Activer"}
                </button>

                <button
                  type="button"
                  disabled={actionEnCours}
                  onClick={supprimerWorkflowActif}
                  className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Supprimer
                </button>
              </div>
            </div>

            {/* ZONE VISUELLE */}

            <div className="bg-gray-50/70 px-4 py-10 sm:px-8">

              <div className="mx-auto max-w-2xl">

                {chargementEtapes ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-gray-200 border-t-electric" />
                  </div>
                ) : (
                  <>
                    {/* DÉBUT */}

                    <div className="flex justify-center">
                      <div className="rounded-full border border-green-200 bg-green-50 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-green-700">
                        Début du processus
                      </div>
                    </div>

                    {/* ÉTAPES */}

                    {etapes.map((etape, index) => {
                      const responsable = utilisateurs.find(
                        (u) => u.id === etape.responsable_id,
                      );

                      return (
                        <div key={etape.id}>

                          {/* FLÈCHE */}

                          <div className="flex justify-center py-3">
                            <Icone
                              nom="arrow"
                              taille="h-6 w-6 text-gray-400"
                            />
                          </div>

                          {/* BLOC */}

                          <div className="group relative rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-electric/50 hover:shadow-md sm:p-6">

                            <div className="flex items-start gap-4">

                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-electric/10 text-sm font-bold text-electric">
                                {String(index + 1).padStart(2, "0")}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-semibold uppercase tracking-wider text-electric">
                                    Étape {index + 1}
                                  </span>
                                </div>

                                <h3 className="mt-1 break-words text-base font-semibold text-gray-900">
                                  {etape.nom}
                                </h3>

                                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">

                                  <span className="flex items-center gap-1.5 text-xs text-muted">
                                    <Icone
                                      nom="clock"
                                      taille="h-4 w-4"
                                    />
                                    {etape.delai_max_heures !== null
                                      ? `${etape.delai_max_heures} heure${etape.delai_max_heures > 1 ? "s" : ""}`
                                      : "Aucun délai défini"}
                                  </span>

                                  <span className="flex items-center gap-1.5 text-xs text-muted">
                                    <Icone
                                      nom="user"
                                      taille="h-4 w-4"
                                    />
                                    {responsable
                                      ? `${responsable.prenom} ${responsable.nom}`
                                      : "Aucun responsable"}
                                  </span>
                                </div>
                              </div>

                              {/* ACTIONS */}

                              <div className="flex shrink-0 gap-1">
                                <button
                                  type="button"
                                  title="Modifier l'étape"
                                  disabled={actionEnCours}
                                  onClick={() =>
                                    ouvrirModificationEtape(etape)
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-electric/10 hover:text-electric disabled:opacity-50"
                                >
                                  <Icone
                                    nom="edit"
                                    taille="h-4 w-4"
                                  />
                                </button>

                                <button
                                  type="button"
                                  title="Supprimer l'étape"
                                  disabled={actionEnCours}
                                  onClick={() =>
                                    supprimerEtapeSelectionnee(etape)
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                >
                                  <Icone
                                    nom="trash"
                                    taille="h-4 w-4"
                                  />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* AJOUT D'ÉTAPE */}

                    <div className="flex flex-col items-center">
                      <div className="flex justify-center py-3">
                        <Icone
                          nom="arrow"
                          taille="h-6 w-6 text-gray-400"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={actionEnCours}
                        onClick={ouvrirCreationEtape}
                        className="group flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gray-300 bg-white px-5 py-5 text-sm font-semibold text-gray-600 transition hover:border-electric hover:bg-electric/[0.03] hover:text-electric disabled:opacity-50"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 transition group-hover:bg-electric/10">
                          <Icone nom="plus" />
                        </span>

                        Ajouter une étape
                      </button>

                      <div className="flex justify-center py-3">
                        <Icone
                          nom="arrow"
                          taille="h-6 w-6 text-gray-400"
                        />
                      </div>

                      {/* FIN */}

                      <div className="rounded-full border border-green-200 bg-green-50 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-green-700">
                        Fin du processus
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* PIED */}

            <div className="border-t border-gray-100 px-6 py-4 sm:px-8">
              <p className="text-xs leading-5 text-muted">
                Les étapes sont exécutées dans leur ordre de traitement.
                L'ajout d'une nouvelle étape la place à la fin du workflow.
              </p>
            </div>
          </section>
        )}
      </div>

      {/* ======================================
          MODALE CRÉATION WORKFLOW
      ====================================== */}

      {creationWorkflowOuverte && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5">
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setCreationWorkflowOuverte(false)}
            className="absolute inset-0 bg-gray-950/40 backdrop-blur-sm"
          />

          <form
            onSubmit={creerNouveauWorkflow}
            className="relative w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Nouveau workflow
              </h2>

              <button
                type="button"
                onClick={() => setCreationWorkflowOuverte(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-sm text-muted">
              Définissez le nom du nouveau processus.
            </p>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Nom du workflow
              </label>

              <input
                autoFocus
                required
                maxLength={150}
                value={formulaireWorkflow.nom}
                onChange={(event) =>
                  setFormulaireWorkflow({ nom: event.target.value })
                }
                placeholder="Ex. Traitement des demandes"
                className={CLASSES_CHAMP}
              />
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={actionEnCours}
                onClick={() => setCreationWorkflowOuverte(false)}
                className={BOUTON_SECONDAIRE}
              >
                Annuler
              </button>

              <button
                type="submit"
                disabled={actionEnCours}
                className={BOUTON_PRINCIPAL}
              >
                {actionEnCours ? "Création..." : "Créer le workflow"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================
          MODALE CRÉATION / MODIFICATION ÉTAPE
      ====================================== */}

      {editionEtapeOuverte && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-5">
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setEditionEtapeOuverte(false)}
            className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm"
          />

          <form
            onSubmit={enregistrerEtape}
            className="relative my-auto w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {etapeSelectionnee ? "Modifier l'étape" : "Nouvelle étape"}
              </h2>

              <button
                type="button"
                onClick={() => setEditionEtapeOuverte(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-sm text-muted">
              Configurez les informations de cette étape du processus.
            </p>

            <div className="mt-6 space-y-5">

              {/* NOM */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nom de l'étape
                </label>

                <input
                  autoFocus
                  required
                  maxLength={150}
                  value={formulaireEtape.nom}
                  onChange={(event) =>
                    setFormulaireEtape((ancien) => ({
                      ...ancien,
                      nom: event.target.value,
                    }))
                  }
                  placeholder="Ex. Vérification de la demande"
                  className={CLASSES_CHAMP}
                />
              </div>

              {/* DÉLAI */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Délai maximum (heures)
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={formulaireEtape.delai_max_heures}
                  onChange={(event) =>
                    setFormulaireEtape((ancien) => ({
                      ...ancien,
                      delai_max_heures: event.target.value,
                    }))
                  }
                  placeholder="Ex. 24"
                  className={CLASSES_CHAMP}
                />

                <p className="mt-1.5 text-xs text-muted">
                  Laissez vide si aucun délai maximum n'est défini.
                </p>
              </div>

              {/* RESPONSABLE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Responsable
                </label>

                <select
                  value={formulaireEtape.responsable_id}
                  onChange={(event) =>
                    setFormulaireEtape((ancien) => ({
                      ...ancien,
                      responsable_id: event.target.value,
                    }))
                  }
                  className={CLASSES_CHAMP}
                >
                  <option value="">Aucun responsable</option>

                  {utilisateurs.map((utilisateur) => (
                    <option key={utilisateur.id} value={utilisateur.id}>
                      {utilisateur.prenom} {utilisateur.nom}
                    </option>
                  ))}
                </select>

                {utilisateurs.length === 0 && (
                  <p className="mt-1.5 text-xs text-muted">
                    Aucun utilisateur disponible pour le moment.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={actionEnCours}
                onClick={() => setEditionEtapeOuverte(false)}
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
                  : etapeSelectionnee
                    ? "Enregistrer les modifications"
                    : "Ajouter l'étape"}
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
