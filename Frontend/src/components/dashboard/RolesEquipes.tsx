
import { useCallback, useEffect, useState, type FormEvent } from "react";

import {
  listerRoles,
  creerRole,
  modifierRole,
  supprimerRole,
  type Role,
} from "../../services/roles";

import {
  listerEquipes,
  creerEquipe,
  modifierEquipe,
  supprimerEquipe,
  type Equipe,
} from "../../services/equipes";

type MembreOption = {
  id: number;
  nom: string;
  prenom: string;
  role_id: number;
  equipe_id: number | null;
};

type Notification = {
  type: "succes" | "erreur" | "avertissement";
  titre: string;
  message: string;
};

type Onglet = "equipes" | "roles";

const API_URL = import.meta.env.VITE_API_URL;

async function listerMembres(jeton: string): Promise<MembreOption[]> {
  const reponse = await fetch(
    `${API_URL}/utilisateurs/?skip=0&limit=1000`,
    {
      headers: {
        Authorization: `Bearer ${jeton}`,
      },
    }
  );

  const donnees = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    throw new Error(
      typeof donnees?.detail === "string"
        ? donnees.detail
        : "Impossible de récupérer les utilisateurs."
    );
  }

  return donnees as MembreOption[];
}



function NotificationCentrale({
  notification,
  onFermer,
}: {
  notification: Notification;
  onFermer: () => void;
}) {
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

  useEffect(() => {
    const minuterie = window.setTimeout(onFermer, 4500);
    return () => window.clearTimeout(minuterie);
  }, [notification, onFermer]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/35 px-5 backdrop-blur-[3px]">
      <div
        role={notification.type === "erreur" ? "alert" : "status"}
        aria-live="assertive"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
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
            className="mt-7 w-full rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
          >
            Compris
          </button>
        </div>

        <div className="h-1 w-full bg-gray-100">
          <div className={`h-full w-full ${style.barre}`} />
        </div>
      </div>
    </div>
  );
}

export default function RolesEquipes() {
  const [ongletActif, setOngletActif] = useState<Onglet>("equipes");

  const [roles, setRoles] = useState<Role[]>([]);
  const [equipes, setEquipes] = useState<Equipe[]>([]);
  const [membres, setMembres] = useState<MembreOption[]>([]);

  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");

  const [notification, setNotification] =
    useState<Notification | null>(null);

  const [creationRoleOuverte, setCreationRoleOuverte] = useState(false);
  const [creationEquipeOuverte, setCreationEquipeOuverte] = useState(false);
  const [modificationRoleId, setModificationRoleId] =
    useState<number | null>(null);
  const [modificationEquipeId, setModificationEquipeId] =
    useState<number | null>(null);

  const [nomRole, setNomRole] = useState("");
  const [descriptionRole, setDescriptionRole] = useState("");

  const [nomEquipe, setNomEquipe] = useState("");
  const [responsableId, setResponsableId] = useState("");
  const [nomEquipeModifie, setNomEquipeModifie] = useState("");
  const [responsableIdModifie, setResponsableIdModifie] = useState("");

  const [nomRoleModifie, setNomRoleModifie] = useState("");
  const [descriptionRoleModifiee, setDescriptionRoleModifiee] =
    useState("");

  const [actionEnCours, setActionEnCours] = useState(false);

  const obtenirJeton = useCallback(() => {
    const jeton = sessionStorage.getItem("access_token");

    if (!jeton) {
      throw new Error(
        "Votre session a expiré. Veuillez vous reconnecter."
      );
    }

    if (!API_URL) {
      throw new Error("L'adresse de l'API est introuvable.");
    }

    return jeton;
  }, []);

  const chargerDonnees = useCallback(async () => {
    try {
      setChargement(true);
      setErreurChargement("");

      const jeton = obtenirJeton();

      const [donneesRoles, donneesEquipes, donneesMembres] =
        await Promise.all([
          listerRoles(jeton),
          listerEquipes(jeton),
          listerMembres(jeton),
        ]);

      setRoles(donneesRoles);
      setEquipes(donneesEquipes);
      setMembres(donneesMembres);
    } catch (erreur) {
      setErreurChargement(
        erreur instanceof Error
          ? erreur.message
          : "Impossible de charger les données."
      );
    } finally {
      setChargement(false);
    }
  }, [obtenirJeton]);

  useEffect(() => {
    chargerDonnees();
  }, [chargerDonnees]);

  const afficherNotification = (
    type: Notification["type"],
    titre: string,
    message: string
  ) => {
    setNotification({ type, titre, message });
  };

  const reinitialiserFormulaires = () => {
    setNomRole("");
    setDescriptionRole("");
    setNomEquipe("");
    setResponsableId("");
    setNomEquipeModifie("");
    setResponsableIdModifie("");
    setModificationEquipeId(null);
    setNomRoleModifie("");
    setDescriptionRoleModifiee("");
    setCreationRoleOuverte(false);
    setCreationEquipeOuverte(false);
    setModificationRoleId(null);
  };

  async function ajouterRole(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();

    if (actionEnCours) return;

    try {
      setActionEnCours(true);

      const jeton = obtenirJeton();

      await creerRole(
        {
          nom: nomRole.trim(),
          description: descriptionRole.trim() || null,
        },
        jeton
      );

      await chargerDonnees();
      reinitialiserFormulaires();

      afficherNotification(
        "succes",
        "Rôle créé",
        `Le rôle « ${nomRole.trim()} » a été ajouté.`
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Création impossible",
        erreur instanceof Error ? erreur.message : "Une erreur est survenue."
      );
    } finally {
      setActionEnCours(false);
    }
  }

  async function ajouterEquipe(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();

    if (actionEnCours) return;

    try {
      setActionEnCours(true);

      const jeton = obtenirJeton();

      await creerEquipe(
        {
          nom: nomEquipe.trim(),
          responsable_id: responsableId ? Number(responsableId) : null,
        },
        jeton
      );

      await chargerDonnees();
      reinitialiserFormulaires();

      afficherNotification(
        "succes",
        "Équipe créée",
        `L'équipe « ${nomEquipe.trim()} » a été ajoutée.`
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Création impossible",
        erreur instanceof Error ? erreur.message : "Une erreur est survenue."
      );
    } finally {
      setActionEnCours(false);
    }
  }

  function ouvrirModificationEquipe(equipe: Equipe) {
    setModificationEquipeId(equipe.id);
    setNomEquipeModifie(equipe.nom);
    setResponsableIdModifie(
      equipe.responsable_id !== null ? String(equipe.responsable_id) : ""
    );
    setCreationEquipeOuverte(false);
  }

  async function enregistrerModificationEquipe(
    evenement: FormEvent<HTMLFormElement>
  ) {
    evenement.preventDefault();

    if (modificationEquipeId === null || actionEnCours) return;

    const equipeActuelle = equipes.find(
      (equipe) => equipe.id === modificationEquipeId
    );

    if (!equipeActuelle) return;

    try {
      setActionEnCours(true);

      const jeton = obtenirJeton();

      await modifierEquipe(
        modificationEquipeId,
        {
          nom: nomEquipeModifie.trim(),
          responsable_id: responsableIdModifie
            ? Number(responsableIdModifie)
            : null,
        },
        jeton
      );

      await chargerDonnees();
      setModificationEquipeId(null);
      setNomEquipeModifie("");
      setResponsableIdModifie("");

      afficherNotification(
        "succes",
        "Équipe modifiée",
        `Les informations de l'équipe « ${nomEquipeModifie.trim()} » ont été mises à jour.`
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Modification impossible",
        erreur instanceof Error ? erreur.message : "Une erreur est survenue."
      );
    } finally {
      setActionEnCours(false);
    }
  }

  async function retirerEquipe(equipe: Equipe) {
    const nombreMembres = nombreMembresParEquipe(equipe.id);

    if (nombreMembres > 0) {
      afficherNotification(
        "avertissement",
        "Suppression impossible",
        `Cette équipe compte ${nombreMembres} membre(s). Réaffecte-les à une autre équipe avant de la supprimer.`
      );
      return;
    }

    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer l'équipe « ${equipe.nom} » ?`
    );

    if (!confirmation || actionEnCours) return;

    try {
      setActionEnCours(true);

      const jeton = obtenirJeton();
      await supprimerEquipe(equipe.id, jeton);
      await chargerDonnees();

      if (modificationEquipeId === equipe.id) {
        setModificationEquipeId(null);
      }

      afficherNotification(
        "succes",
        "Équipe supprimée",
        `L'équipe « ${equipe.nom} » a été supprimée.`
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Suppression impossible",
        erreur instanceof Error ? erreur.message : "Une erreur est survenue."
      );
    } finally {
      setActionEnCours(false);
    }
  }

  function ouvrirModification(role: Role) {
    setModificationRoleId(role.id);
    setNomRoleModifie(role.nom);
    setDescriptionRoleModifiee(role.description ?? "");
    setCreationRoleOuverte(false);
  }

  async function enregistrerModification(
    evenement: FormEvent<HTMLFormElement>
  ) {
    evenement.preventDefault();

    if (modificationRoleId === null || actionEnCours) return;

    const roleActuel = roles.find(
      (role) => role.id === modificationRoleId
    );

    if (!roleActuel) return;

    try {
      setActionEnCours(true);

      const jeton = obtenirJeton();

      await modifierRole(
        modificationRoleId,
        {
          nom:
            roleActuel.nom === "Administrateur"
              ? undefined
              : nomRoleModifie.trim(),
          description: descriptionRoleModifiee.trim() || null,
        },
        jeton
      );

      await chargerDonnees();
      setModificationRoleId(null);

      afficherNotification(
        "succes",
        "Rôle modifié",
        "Les modifications ont bien été enregistrées."
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Modification impossible",
        erreur instanceof Error ? erreur.message : "Une erreur est survenue."
      );
    } finally {
      setActionEnCours(false);
    }
  }

  async function retirerRole(role: Role) {
    if (role.nom === "Administrateur") {
      afficherNotification(
        "avertissement",
        "Action non autorisée",
        "Le rôle Administrateur ne peut pas être supprimé."
      );
      return;
    }

    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le rôle « ${role.nom} » ?`
    );

    if (!confirmation || actionEnCours) return;

    try {
      setActionEnCours(true);

      const jeton = obtenirJeton();

      await supprimerRole(role.id, jeton);
      await chargerDonnees();

      afficherNotification(
        "succes",
        "Rôle supprimé",
        `Le rôle « ${role.nom} » a été supprimé.`
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Suppression impossible",
        erreur instanceof Error ? erreur.message : "Une erreur est survenue."
      );
    } finally {
      setActionEnCours(false);
    }
  }

  const responsables = membres.filter((membre) => {
    const roleResponsable = roles.find(
      (role) => role.id === membre.role_id
    );

    return roleResponsable?.nom === "Responsable";
  });

  const nombreUtilisateursParRole = (roleId: number) =>
    membres.filter((membre) => membre.role_id === roleId).length;

  const nombreMembresParEquipe = (equipeId: number) =>
    membres.filter((membre) => membre.equipe_id === equipeId).length;

  function nomResponsable(equipe: Equipe) {
    if (!equipe.responsable_id) return "Aucun responsable";

    const responsable = membres.find(
      (membre) => membre.id === equipe.responsable_id
    );

    return responsable
      ? `${responsable.prenom} ${responsable.nom}`
      : "Responsable introuvable";
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-electric">
            Administration
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
            Rôles et équipes
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Organisez les équipes et définissez les responsabilités
            des utilisateurs.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-1.5">
          <button
            type="button"
            onClick={() => {
              setOngletActif("equipes");
              reinitialiserFormulaires();
            }}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
              ongletActif === "equipes"
                ? "bg-electric text-white shadow-sm"
                : "text-gray-600 hover:bg-mineral"
            }`}
          >
            Équipes
            <span className="ml-2 text-xs opacity-75">
              {equipes.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOngletActif("roles");
              reinitialiserFormulaires();
            }}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
              ongletActif === "roles"
                ? "bg-electric text-white shadow-sm"
                : "text-gray-600 hover:bg-mineral"
            }`}
          >
            Rôles
            <span className="ml-2 text-xs opacity-75">
              {roles.length}
            </span>
          </button>
        </div>
      </div>

      {chargement ? (
        <div className="space-y-4">
          {[1, 2, 3].map((element) => (
            <div
              key={element}
              className="h-24 animate-pulse rounded-2xl border border-gray-100 bg-white"
            />
          ))}
        </div>
      ) : erreurChargement ? (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
          <p className="font-semibold text-gray-900">
            Impossible de charger les données
          </p>

          <p className="mt-2 text-sm text-red-600">
            {erreurChargement}
          </p>

          <button
            type="button"
            onClick={chargerDonnees}
            className="mt-5 rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Réessayer
          </button>
        </div>
      ) : (
        <>
          {ongletActif === "equipes" ? (
            <section>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Les équipes
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Regroupez les utilisateurs par équipe.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCreationEquipeOuverte((ouverte) => !ouverte);
                    setModificationEquipeId(null);
                    setCreationRoleOuverte(false);
                  }}
                  className="rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {creationEquipeOuverte ? "Fermer" : "+ Créer une équipe"}
                </button>
              </div>

              {creationEquipeOuverte && (
                <form
                  onSubmit={ajouterEquipe}
                  className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
                >
                  <h3 className="font-semibold text-gray-900">
                    Nouvelle équipe
                  </h3>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-gray-700">
                        Nom de l'équipe
                      </span>
                      <input
                        required
                        maxLength={50}
                        value={nomEquipe}
                        onChange={(e) => setNomEquipe(e.target.value)}
                        placeholder="Ex. Ressources humaines"
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/10"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-gray-700">
                        Responsable
                        <span className="ml-1 font-normal text-gray-400">
                          (facultatif)
                        </span>
                      </span>
                      <select
                        value={responsableId}
                        onChange={(e) => setResponsableId(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/10"
                      >
                        <option value="">Aucun responsable</option>
                        {responsables.map((responsable) => (
                          <option
                            key={responsable.id}
                            value={responsable.id}
                          >
                            {responsable.prenom} {responsable.nom}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {responsables.length === 0 && (
                    <p className="mt-3 text-xs text-amber-600">
                      Aucun utilisateur ayant le rôle Responsable n'est
                      disponible. Tu peux créer l'équipe sans responsable.
                    </p>
                  )}

                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCreationEquipeOuverte(false)}
                      className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-mineral"
                    >
                      Annuler
                    </button>

                    <button
                      type="submit"
                      disabled={actionEnCours || !nomEquipe.trim()}
                      className="rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionEnCours ? "Création..." : "Créer l'équipe"}
                    </button>
                  </div>
                </form>
              )}

              {equipes.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mineral text-2xl text-electric">
                    ◫
                  </div>
                  <h3 className="mt-4 font-semibold text-gray-900">
                    Aucune équipe pour le moment
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Crée une première équipe pour organiser les utilisateurs.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {equipes.map((equipe) => {
                    const nombreMembres = nombreMembresParEquipe(equipe.id);
                    const modificationOuverte =
                      modificationEquipeId === equipe.id;

                    return (
                      <article
                        key={equipe.id}
                        className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-electric/40 hover:shadow-sm"
                      >
                        {modificationOuverte ? (
                          <form
                            onSubmit={enregistrerModificationEquipe}
                            className="space-y-4"
                          >
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                Modifier l'équipe
                              </h3>
                              <p className="mt-1 text-xs text-gray-500">
                                Mets à jour son nom ou son responsable.
                              </p>
                            </div>

                            <label className="block">
                              <span className="mb-2 block text-sm font-medium text-gray-700">
                                Nom de l'équipe
                              </span>
                              <input
                                required
                                maxLength={50}
                                value={nomEquipeModifie}
                                onChange={(e) => setNomEquipeModifie(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/10"
                              />
                            </label>

                            <label className="block">
                              <span className="mb-2 block text-sm font-medium text-gray-700">
                                Responsable
                              </span>
                              <select
                                value={responsableIdModifie}
                                onChange={(e) => setResponsableIdModifie(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/10"
                              >
                                <option value="">Aucun responsable</option>
                                {responsables.map((responsable) => (
                                  <option key={responsable.id} value={responsable.id}>
                                    {responsable.prenom} {responsable.nom}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                disabled={actionEnCours}
                                onClick={() => setModificationEquipeId(null)}
                                className="rounded-full px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-mineral disabled:opacity-50"
                              >
                                Annuler
                              </button>
                              <button
                                type="submit"
                                disabled={actionEnCours || !nomEquipeModifie.trim()}
                                className="rounded-full bg-electric px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {actionEnCours ? "Enregistrement..." : "Enregistrer"}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric/10 text-xl text-electric">
                                ◫
                              </div>

                              <span className="rounded-full bg-mineral px-3 py-1 text-xs font-medium text-gray-600">
                                {nombreMembres} membre(s)
                              </span>
                            </div>

                            <h3 className="mt-5 text-base font-semibold text-gray-900">
                              {equipe.nom}
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                              Responsable
                            </p>

                            <p className="mt-1 text-sm font-medium text-gray-800">
                              {nomResponsable(equipe)}
                            </p>

                            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                              <button
                                type="button"
                                disabled={actionEnCours}
                                onClick={() => ouvrirModificationEquipe(equipe)}
                                className="rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:border-electric hover:text-electric disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Modifier
                              </button>

                              <button
                                type="button"
                                disabled={actionEnCours || nombreMembres > 0}
                                onClick={() => retirerEquipe(equipe)}
                                title={
                                  nombreMembres > 0
                                    ? "Réaffecte les membres avant de supprimer cette équipe"
                                    : "Supprimer l'équipe"
                                }
                                className="rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Supprimer
                              </button>
                            </div>
                          </>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ) : (
            <section>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Les rôles
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Définissez les niveaux de responsabilité dans Trakeo.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCreationRoleOuverte((ouverte) => !ouverte);
                    setModificationRoleId(null);
                  }}
                  className="rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {creationRoleOuverte ? "Fermer" : "+ Créer un rôle"}
                </button>
              </div>

              {creationRoleOuverte && (
                <form
                  onSubmit={ajouterRole}
                  className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
                >
                  <h3 className="font-semibold text-gray-900">
                    Nouveau rôle
                  </h3>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-gray-700">
                        Nom du rôle
                      </span>
                      <input
                        required
                        maxLength={50}
                        value={nomRole}
                        onChange={(e) => setNomRole(e.target.value)}
                        placeholder="Ex. Responsable"
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/10"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-gray-700">
                        Description
                      </span>
                      <input
                        value={descriptionRole}
                        onChange={(e) => setDescriptionRole(e.target.value)}
                        placeholder="Description du rôle (facultatif)"
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/10"
                      />
                    </label>
                  </div>

                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCreationRoleOuverte(false)}
                      className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-mineral"
                    >
                      Annuler
                    </button>

                    <button
                      type="submit"
                      disabled={actionEnCours || !nomRole.trim()}
                      className="rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionEnCours ? "Création..." : "Créer le rôle"}
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,2fr)_8rem_7rem] gap-4 border-b border-gray-200 bg-mineral/60 px-6 py-3 text-xs font-semibold text-gray-600 md:grid">
                  <span>Rôle</span>
                  <span>Description</span>
                  <span>Utilisateurs</span>
                  <span className="text-right">Actions</span>
                </div>

                {roles.length === 0 ? (
                  <div className="px-6 py-14 text-center text-sm text-gray-500">
                    Aucun rôle disponible.
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {roles.map((role) => {
                      const estAdministrateur = role.nom === "Administrateur";
                      const modificationOuverte =
                        modificationRoleId === role.id;

                      return (
                        <div key={role.id} className="px-5 py-5 sm:px-6">
                          {modificationOuverte ? (
                            <form
                              onSubmit={enregistrerModification}
                              className="space-y-4"
                            >
                              <div className="grid gap-4 md:grid-cols-2">
                                <label className="block">
                                  <span className="mb-2 block text-sm font-medium text-gray-700">
                                    Nom du rôle
                                  </span>
                                  <input
                                    required
                                    maxLength={50}
                                    disabled={estAdministrateur}
                                    value={nomRoleModifie}
                                    onChange={(e) =>
                                      setNomRoleModifie(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-electric disabled:bg-mineral disabled:text-gray-500"
                                  />
                                </label>

                                <label className="block">
                                  <span className="mb-2 block text-sm font-medium text-gray-700">
                                    Description
                                  </span>
                                  <input
                                    value={descriptionRoleModifiee}
                                    onChange={(e) =>
                                      setDescriptionRoleModifiee(e.target.value)
                                    }
                                    placeholder="Description du rôle"
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-electric"
                                  />
                                </label>
                              </div>

                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setModificationRoleId(null)}
                                  className="rounded-full px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-mineral"
                                >
                                  Annuler
                                </button>

                                <button
                                  type="submit"
                                  disabled={actionEnCours}
                                  className="rounded-full bg-electric px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                  {actionEnCours
                                    ? "Enregistrement..."
                                    : "Enregistrer"}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,2fr)_8rem_7rem] md:items-center">
                              <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric/10 text-sm font-bold text-electric">
                                  {role.nom.charAt(0).toUpperCase()}
                                </span>

                                <div>
                                  <p className="font-semibold text-gray-900">
                                    {role.nom}
                                  </p>
                                  {estAdministrateur && (
                                    <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                                      Rôle protégé
                                    </span>
                                  )}
                                </div>
                              </div>

                              <p className="text-sm leading-6 text-gray-500">
                                {role.description || "Aucune description"}
                              </p>

                              <p className="text-sm font-medium text-gray-700">
                                <span className="md:hidden">Utilisateurs : </span>
                                {nombreUtilisateursParRole(role.id)}
                              </p>

                              <div className="flex items-center gap-2 md:justify-end">
                                <button
                                  type="button"
                                  onClick={() => ouvrirModification(role)}
                                  title="Modifier le rôle"
                                  className="rounded-full border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-electric hover:text-electric"
                                >
                                  Modifier
                                </button>

                                <button
                                  type="button"
                                  disabled={estAdministrateur || actionEnCours}
                                  onClick={() => retirerRole(role)}
                                  title={
                                    estAdministrateur
                                      ? "Le rôle Administrateur est protégé"
                                      : "Supprimer le rôle"
                                  }
                                  className="rounded-full border border-gray-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  Supprimer
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <p className="mt-4 text-xs leading-5 text-gray-400">
                Un rôle utilisé par un utilisateur ne peut pas être supprimé.
                Le backend vérifie cette règle avant toute suppression.
              </p>
            </section>
          )}
        </>
      )}

      {notification && (
        <NotificationCentrale
          notification={notification}
          onFermer={() => setNotification(null)}
        />
      )}
    </div>
  );
}
