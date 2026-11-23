
import { useCallback, useEffect, useRef, useState } from "react";

import Avatar from "./Avatar";
import CreerUtilisateur, { type Formulaire } from "./CreerUtilisateur";

type Personne = {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: string;
  role_id: number;
  equipe: string;
  equipe_id: number | null;
  date_creation: string;
  photo_profil: string | null;
};

type UtilisateurApi = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  date_creation: string;
  role_id: number;
  equipe_id: number | null;
  photo_profil: string | null;
};

type RoleOption = {
  id: number;
  nom: string;
  description: string | null;
};

type EquipeOption = {
  id: number;
  nom: string;
};

type UtilisateurCreeResponse = {
  id: number;
};

type ModificationFormulaire = {
  nom: string;
  prenom: string;
  email: string;
  role_id: number;
  equipe_id: string;
};

type Notification = {
  type: "succes" | "erreur" | "avertissement";
  titre: string;
  message: string;
};

const SANS_EQUIPE = "Aucune équipe attribuée";
const API_URL = import.meta.env.VITE_API_URL;

const GRILLE_LISTE =
  "md:grid-cols-[minmax(0,2.6fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_7.5rem_4.5rem]";

const TEINTES_ROLE = [
  "bg-electric",
  "bg-electric/65",
  "bg-electric/40",
  "bg-gray-400",
  "bg-gray-300",
];

// Convertir le chemin de la photo en URL complète.
function construireUrlPhoto(photo: string | null): string | null {
  if (!photo) return null;

  const chemin = photo.trim();

  if (!chemin) return null;

  // La photo possède déjà une URL complète.
  if (/^(https?:\/\/|data:|blob:)/i.test(chemin)) {
    return chemin;
  }

  if (!API_URL) return null;

  // Ajouter l'adresse de l'API aux chemins relatifs.
  return `${API_URL.replace(/\/+$/, "")}/${chemin.replace(/^\/+/, "")}`;
}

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

      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/35 px-5 backdrop-blur-[3px]"
        role="presentation"
      >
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

function initialesDe(personne: Personne) {
  return `${personne.prenom.charAt(0)}${personne.nom.charAt(0)}`.toUpperCase();
}

async function lireErreurApi(reponse: Response): Promise<string> {
  const donnees: unknown = await reponse.json().catch(() => null);

  if (typeof donnees === "object" && donnees !== null && "detail" in donnees) {
    const detail = donnees.detail;

    if (typeof detail === "string") return detail;

    if (Array.isArray(detail)) {
      return detail
        .map((erreur) =>
          typeof erreur === "object" && erreur !== null && "msg" in erreur
            ? String(erreur.msg)
            : ""
        )
        .filter(Boolean)
        .join(", ");
    }
  }

  return "Une erreur est survenue. Veuillez réessayer.";
}

function formaterDate(date: string) {
  if (!date) return "Non renseignée";

  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formaterDateCourte(date: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Utilisateurs() {
  const [personnes, setPersonnes] = useState<Personne[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [equipes, setEquipes] = useState<EquipeOption[]>([]);

  const [recherche, setRecherche] = useState("");
  const [filtreRole, setFiltreRole] = useState("tous");

  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");

  const [notification, setNotification] =
    useState<Notification | null>(null);

  const [selection, setSelection] = useState<Personne | null>(null);
  const [detailOuvert, setDetailOuvert] = useState(false);
  const [creationOuverte, setCreationOuverte] = useState(false);
  const [modificationOuverte, setModificationOuverte] = useState(false);

  const [creationEnCours, setCreationEnCours] = useState(false);
  const [modificationEnCours, setModificationEnCours] = useState(false);
  const [actionEnCours, setActionEnCours] = useState(false);

  // Mémoriser les photos qui n'ont pas pu être chargées.
  const [photosIndisponibles, setPhotosIndisponibles] = useState<number[]>(
    []
  );

  const [formulaireModification, setFormulaireModification] =
    useState<ModificationFormulaire>({
      nom: "",
      prenom: "",
      email: "",
      role_id: 0,
      equipe_id: "",
    });

  const verrouCreation = useRef(false);

  function obtenirInformationsSession() {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
    }

    if (!API_URL) {
      throw new Error("L'adresse de l'API est introuvable.");
    }

    return {
      token,
      apiUrl: API_URL.replace(/\/$/, ""),
    };
  }

  const afficherNotification = useCallback(
    (type: Notification["type"], titre: string, message: string) => {
      setNotification({
        type,
        titre,
        message,
      });
    },
    []
  );

  // Enregistrer une photo qui ne fonctionne pas.
  function signalerPhotoIndisponible(id: number) {
    setPhotosIndisponibles((anciennes) =>
      anciennes.includes(id) ? anciennes : [...anciennes, id]
    );
  }

  const chargerDonnees = useCallback(async () => {
    try {
      setChargement(true);
      setErreurChargement("");

      const { token, apiUrl } = obtenirInformationsSession();

      const entetes = {
        Authorization: `Bearer ${token}`,
      };

      const [reponseUtilisateurs, reponseRoles, reponseEquipes] =
        await Promise.all([
          fetch(`${apiUrl}/utilisateurs/?skip=0&limit=1000`, {
            headers: entetes,
          }),
          fetch(`${apiUrl}/roles/`, { headers: entetes }),
          fetch(`${apiUrl}/equipes/`, { headers: entetes }),
        ]);

      if (!reponseUtilisateurs.ok) {
        throw new Error(await lireErreurApi(reponseUtilisateurs));
      }

      if (!reponseRoles.ok) {
        throw new Error(await lireErreurApi(reponseRoles));
      }

      if (!reponseEquipes.ok) {
        throw new Error(await lireErreurApi(reponseEquipes));
      }

      const donneesUtilisateurs: UtilisateurApi[] =
        await reponseUtilisateurs.json();

      const donneesRoles: RoleOption[] = await reponseRoles.json();
      const donneesEquipes: EquipeOption[] = await reponseEquipes.json();

      setRoles(donneesRoles);
      setEquipes(donneesEquipes);

      const utilisateursFormates: Personne[] = donneesUtilisateurs.map(
        (utilisateur) => {
          const role = donneesRoles.find(
            (element) => element.id === utilisateur.role_id
          );

          const equipe = donneesEquipes.find(
            (element) => element.id === utilisateur.equipe_id
          );

          return {
            id: utilisateur.id,
            nom: utilisateur.nom,
            prenom: utilisateur.prenom,
            email: utilisateur.email,
            role: role?.nom ?? "Rôle inconnu",
            role_id: utilisateur.role_id,
            equipe: equipe?.nom ?? SANS_EQUIPE,
            equipe_id: utilisateur.equipe_id,
            date_creation: utilisateur.date_creation,

            // Construire l'URL complète de la photo.
            photo_profil: construireUrlPhoto(utilisateur.photo_profil),
          };
        }
      );

      setPersonnes(utilisateursFormates);

      // Actualiser également l'utilisateur actuellement sélectionné.
      setSelection((ancienne) => {
        if (!ancienne) return null;

        return (
          utilisateursFormates.find(
            (personne) => personne.id === ancienne.id
          ) ?? null
        );
      });
    } catch (erreur) {
      setErreurChargement(
        erreur instanceof Error
          ? erreur.message
          : "Impossible de charger les utilisateurs."
      );
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    chargerDonnees();
  }, [chargerDonnees]);

  const terme = recherche.trim().toLowerCase();

  const resultats = personnes.filter((personne) => {
    const correspondRole =
      filtreRole === "tous" || personne.role === filtreRole;

    const correspondTexte =
      terme === "" ||
      `${personne.prenom} ${personne.nom} ${personne.email} ${personne.equipe}`
        .toLowerCase()
        .includes(terme);

    return correspondRole && correspondTexte;
  });

  const filtreActif = filtreRole !== "tous" || terme !== "";

  function teinteDuRole(nomRole: string) {
    const index = roles.findIndex((role) => role.nom === nomRole);

    return index < 0
      ? "bg-gray-300"
      : TEINTES_ROLE[index % TEINTES_ROLE.length];
  }

  function ouvrirDetail(personne: Personne) {
    setNotification(null);
    setSelection(personne);
    setDetailOuvert(true);
    setModificationOuverte(false);
  }

  function fermerDetail() {
    setDetailOuvert(false);
    setModificationOuverte(false);
  }

  useEffect(() => {
    if (!detailOuvert) return;

    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") {
        fermerDetail();
      }
    }

    document.addEventListener("keydown", surTouche);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = "";
    };
  }, [detailOuvert]);

  const fermerCreation = useCallback(() => {
    if (verrouCreation.current) return;

    setCreationOuverte(false);
  }, []);

  function ouvrirCreation() {
    setNotification(null);
    setCreationOuverte(true);
  }

  async function creerUtilisateur(valeurs: Formulaire) {
    if (verrouCreation.current) return;

    verrouCreation.current = true;
    setCreationEnCours(true);

    let utilisateurCree = false;

    try {
      const { token, apiUrl } = obtenirInformationsSession();

      const roleSelectionne = roles.find(
        (role) => role.nom === valeurs.role
      );

      if (!roleSelectionne) {
        throw new Error("Le rôle sélectionné est introuvable.");
      }

      const equipeSelectionnee = equipes.find(
        (equipe) => equipe.nom === valeurs.equipe
      );

      if (valeurs.equipe && !equipeSelectionnee) {
        throw new Error("L'équipe sélectionnée est introuvable.");
      }

      const entetes = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const reponseUtilisateur = await fetch(`${apiUrl}/utilisateurs/`, {
        method: "POST",
        headers: entetes,
        body: JSON.stringify({
          nom: valeurs.nom,
          prenom: valeurs.prenom,
          email: valeurs.email.trim().toLowerCase(),
          role_id: roleSelectionne.id,
          equipe_id: equipeSelectionnee?.id ?? null,
        }),
      });

      if (!reponseUtilisateur.ok) {
        throw new Error(await lireErreurApi(reponseUtilisateur));
      }

      const donneesUtilisateur: UtilisateurCreeResponse =
        await reponseUtilisateur.json();

      if (!donneesUtilisateur.id) {
        throw new Error("L'identifiant du nouvel utilisateur est introuvable.");
      }

      utilisateurCree = true;

      const reponseInvitation = await fetch(`${apiUrl}/invitations/`, {
        method: "POST",
        headers: entetes,
        body: JSON.stringify({
          utilisateur_id: donneesUtilisateur.id,
        }),
      });

      if (!reponseInvitation.ok) {
        throw new Error(
          `Le compte a été créé, mais l'invitation n'a pas été envoyée : ${await lireErreurApi(reponseInvitation)}`
        );
      }

      await chargerDonnees();

      setRecherche("");
      setFiltreRole("tous");
      setCreationOuverte(false);

      afficherNotification(
        "succes",
        "Utilisateur créé avec succès !",
        `Le compte de ${valeurs.prenom} ${valeurs.nom} a été créé. L'invitation a été envoyée à ${valeurs.email}.`
      );
    } catch (erreur) {
      const message =
        erreur instanceof Error
          ? erreur.message
          : "Une erreur inattendue est survenue.";

      if (utilisateurCree) {
        await chargerDonnees();
        setCreationOuverte(false);

        afficherNotification(
          "avertissement",
          "Compte créé, invitation non envoyée",
          message
        );
      } else {
        setCreationOuverte(false);

        afficherNotification(
          "erreur",
          "Création impossible",
          message
        );
      }
    } finally {
      verrouCreation.current = false;
      setCreationEnCours(false);
    }
  }

  function ouvrirModification() {
    if (!selection) return;

    setFormulaireModification({
      nom: selection.nom,
      prenom: selection.prenom,
      email: selection.email,
      role_id: selection.role_id,
      equipe_id:
        selection.equipe_id !== null
          ? String(selection.equipe_id)
          : "",
    });

    setModificationOuverte(true);
  }

  async function modifierUtilisateur() {
    if (!selection || modificationEnCours) return;

    setModificationEnCours(true);

    try {
      const { token, apiUrl } = obtenirInformationsSession();

      const reponse = await fetch(
        `${apiUrl}/utilisateurs/${selection.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nom: formulaireModification.nom.trim(),
            prenom: formulaireModification.prenom.trim(),
            email: formulaireModification.email.trim().toLowerCase(),
            role_id: formulaireModification.role_id,
            equipe_id: formulaireModification.equipe_id
              ? Number(formulaireModification.equipe_id)
              : null,
          }),
        }
      );

      if (!reponse.ok) {
        throw new Error(await lireErreurApi(reponse));
      }

      await chargerDonnees();

      const role = roles.find(
        (element) => element.id === formulaireModification.role_id
      );

      const equipe = equipes.find(
        (element) =>
          element.id === Number(formulaireModification.equipe_id)
      );

      setSelection((ancienne) =>
        ancienne
          ? {
              ...ancienne,
              nom: formulaireModification.nom.trim(),
              prenom: formulaireModification.prenom.trim(),
              email: formulaireModification.email.trim().toLowerCase(),
              role_id: formulaireModification.role_id,
              role: role?.nom ?? "Rôle inconnu",
              equipe_id: formulaireModification.equipe_id
                ? Number(formulaireModification.equipe_id)
                : null,
              equipe: equipe?.nom ?? SANS_EQUIPE,
            }
          : null
      );

      setModificationOuverte(false);

      afficherNotification(
        "succes",
        "Modification enregistrée !",
        "Les informations de l'utilisateur ont été mises à jour avec succès."
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Modification impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible de modifier cet utilisateur."
      );
    } finally {
      setModificationEnCours(false);
    }
  }

  async function effectuerAction(
    action: "desactiver" | "reactiver"
  ) {
    if (!selection || actionEnCours) return;

    const confirmation =
      action === "desactiver"
        ? `Voulez-vous vraiment désactiver le compte de ${selection.prenom} ${selection.nom} ?`
        : `Voulez-vous vraiment réactiver le compte de ${selection.prenom} ${selection.nom} ?`;

    if (!window.confirm(confirmation)) return;

    setActionEnCours(true);

    try {
      const { token, apiUrl } = obtenirInformationsSession();

      const reponse = await fetch(
        `${apiUrl}/utilisateurs/${selection.id}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!reponse.ok) {
        throw new Error(await lireErreurApi(reponse));
      }

      await chargerDonnees();

      fermerDetail();

      afficherNotification(
        "succes",
        action === "desactiver"
          ? "Compte désactivé !"
          : "Compte réactivé !",
        action === "desactiver"
          ? "Le compte a été désactivé avec succès."
          : "Le compte a été réactivé avec succès."
      );
    } catch (erreur) {
      afficherNotification(
        "erreur",
        "Opération impossible",
        erreur instanceof Error
          ? erreur.message
          : "Impossible d'effectuer cette opération."
      );
    } finally {
      setActionEnCours(false);
    }
  }

  return (
    <>
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-gray-900">
              Utilisateurs
            </h1>
            <p className="text-muted">
              Consultez et gérez les comptes de votre organisation.
            </p>
          </div>

          <button
            type="button"
            onClick={ouvrirCreation}
            className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-electric px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-px hover:shadow-lg hover:shadow-electric/30 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Créer un utilisateur
          </button>
        </div>

        {erreurChargement && (
          <div className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{erreurChargement}</p>
            <button
              type="button"
              onClick={chargerDonnees}
              className="mt-2 font-semibold underline"
            >
              Réessayer
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block sm:w-96">
            <span className="sr-only">Rechercher dans les utilisateurs</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={recherche}
              onChange={(event) => setRecherche(event.target.value)}
              placeholder="Nom, e-mail ou équipe..."
              autoComplete="off"
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-muted hover:border-gray-300 focus:border-electric focus:ring-2 focus:ring-electric/20"
            />
          </label>

          <p className="text-sm text-muted" aria-live="polite">
            {chargement
              ? "Chargement des utilisateurs..."
              : filtreActif
                ? `${resultats.length} résultat${resultats.length > 1 ? "s" : ""} sur ${personnes.length}`
                : `${resultats.length} utilisateur${resultats.length > 1 ? "s" : ""}`}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filtrer par rôle"
          className="mt-4 flex gap-7 overflow-x-auto border-b border-gray-200"
        >
          {[
            { cle: "tous", libelle: "Tous", nombre: personnes.length },
            ...roles.map((role) => ({
              cle: role.nom,
              libelle: role.nom,
              nombre: personnes.filter(
                (personne) => personne.role_id === role.id
              ).length,
            })),
          ].map((option) => {
            const actif = filtreRole === option.cle;

            return (
              <button
                key={option.cle}
                type="button"
                role="tab"
                aria-selected={actif}
                onClick={() => setFiltreRole(option.cle)}
                className={`relative flex shrink-0 cursor-pointer items-center gap-2 pb-3 pt-2 text-sm transition-colors focus-visible:outline-none focus-visible:text-electric ${
                  actif
                    ? "font-semibold text-electric"
                    : "font-medium text-gray-600 hover:text-gray-900"
                }`}
              >
                {option.libelle}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    actif
                      ? "bg-electric/10 text-electric"
                      : "bg-mineral text-gray-600"
                  }`}
                >
                  {option.nombre}
                </span>
                <span
                  className={`absolute inset-x-0 -bottom-px h-0.5 bg-electric transition-opacity ${
                    actif ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-gray-200">
          <div
            className={`hidden items-center gap-4 border-b border-gray-200 bg-mineral/60 px-6 py-3 text-xs font-semibold text-gray-600 md:grid ${GRILLE_LISTE}`}
          >
            <span>Utilisateur</span>
            <span>Rôle</span>
            <span>Équipe</span>
            <span>Créé le</span>
            <span className="text-right">Détail</span>
          </div>

          {chargement ? (
            <ul aria-hidden="true" className="divide-y divide-gray-200">
              {Array.from({ length: 6 }).map((_, index) => (
                <li
                  key={index}
                  className="flex animate-pulse items-center gap-4 px-6 py-5"
                >
                  <span className="h-11 w-11 rounded-full bg-gray-100" />
                  <span className="flex-1 space-y-2">
                    <span className="block h-3.5 w-44 rounded-full bg-gray-100" />
                    <span className="block h-3 w-60 max-w-full rounded-full bg-gray-100" />
                  </span>
                </li>
              ))}
            </ul>
          ) : resultats.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-semibold text-gray-900">
                {filtreActif
                  ? "Aucun utilisateur ne correspond à votre recherche."
                  : "Aucun utilisateur pour le moment."}
              </p>
              <p className="mt-1 text-sm text-muted">
                {filtreActif
                  ? "Vérifiez l'orthographe ou retirez un filtre."
                  : "Créez un premier compte pour commencer."}
              </p>

              {filtreActif ? (
                <button
                  type="button"
                  onClick={() => {
                    setRecherche("");
                    setFiltreRole("tous");
                  }}
                  className="mt-5 cursor-pointer rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Effacer les filtres
                </button>
              ) : (
                <button
                  type="button"
                  onClick={ouvrirCreation}
                  className="mt-5 cursor-pointer rounded-full bg-electric px-5 py-2 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-electric/20"
                >
                  Créer un utilisateur
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {resultats.map((personne) => (
                <li key={personne.id}>
                  <button
                    type="button"
                    onClick={() => ouvrirDetail(personne)}
                    title="Voir le détail"
                    className={`group relative grid w-full cursor-pointer items-center gap-x-4 gap-y-2 px-6 py-4 text-left transition-colors before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:scale-y-0 before:bg-electric before:transition-transform before:duration-150 hover:bg-electric/[0.04] hover:before:scale-y-100 focus-visible:bg-electric/[0.04] focus-visible:outline-none focus-visible:before:scale-y-100 motion-reduce:before:transition-none ${GRILLE_LISTE}`}
                  >
                    <span className="flex min-w-0 items-center gap-4">
                      <Avatar
                        key={`${personne.id}-${personne.photo_profil ?? "sans-photo"}`}
                        source={
                          photosIndisponibles.includes(personne.id)
                            ? null
                            : personne.photo_profil
                        }
                        initiales={initialesDe(personne)}
                        alt={`Photo de ${personne.prenom} ${personne.nom}`}
                        taille="h-11 w-11"
                        texte="text-sm"
                        onError={() =>
                          signalerPhotoIndisponible(personne.id)
                        }
                      />

                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-gray-900">
                          {personne.prenom} {personne.nom}
                        </span>
                        <span className="block truncate text-sm text-gray-600">
                          {personne.email}
                        </span>
                      </span>
                    </span>

                    <span className="pl-[3.75rem] md:pl-0">
                      <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-sm font-medium text-gray-800">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${teinteDuRole(personne.role)}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{personne.role}</span>
                      </span>
                    </span>

                    <span
                      className={`truncate pl-[3.75rem] text-sm md:pl-0 ${
                        personne.equipe === SANS_EQUIPE
                          ? "text-muted"
                          : "font-medium text-gray-800"
                      }`}
                    >
                      {personne.equipe}
                    </span>

                    <span className="hidden text-sm tabular-nums text-gray-600 md:block">
                      {formaterDateCourte(personne.date_creation)}
                    </span>

                    <span className="hidden items-center justify-end gap-1 text-sm font-medium text-electric md:flex">
                      Voir
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                      >
                        <path d="m9 6 6 6-6 6" />
                      </svg>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div
        aria-hidden={!detailOuvert}
        className={`fixed inset-0 z-50 flex items-center justify-center p-6 transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
          detailOuvert ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fermer la fenêtre"
          onClick={fermerDetail}
          className="absolute inset-0 cursor-default bg-gray-900/40 backdrop-blur-sm"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titre-detail-utilisateur"
          className="relative max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-8 shadow-xl"
        >
          <button
            type="button"
            onClick={fermerDetail}
            aria-label="Fermer"
            className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-gray-100 hover:text-gray-900 active:scale-95"
          >
            ✕
          </button>

          {selection && (
            <>
              <div className="flex items-center gap-4">
                <Avatar
                  key={`${selection.id}-${selection.photo_profil ?? "sans-photo"}`}
                  source={
                    photosIndisponibles.includes(selection.id)
                      ? null
                      : selection.photo_profil
                  }
                  initiales={initialesDe(selection)}
                  alt={`Photo de ${selection.prenom} ${selection.nom}`}
                  taille="h-20 w-20"
                  texte="text-xl"
                  onError={() =>
                    signalerPhotoIndisponible(selection.id)
                  }
                />

                <div className="min-w-0">
                  <h2
                    id="titre-detail-utilisateur"
                    className="text-2xl font-semibold text-gray-900"
                  >
                    {selection.prenom} {selection.nom}
                  </h2>
                  <p className="mt-1 truncate text-muted">
                    {selection.email}
                  </p>
                </div>
              </div>

              {modificationOuverte ? (
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <h3 className="mb-5 text-sm font-semibold text-gray-900">
                    Modifier les informations
                  </h3>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      modifierUtilisateur();
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Prénom
                      </label>
                      <input
                        required
                        maxLength={100}
                        value={formulaireModification.prenom}
                        onChange={(event) =>
                          setFormulaireModification((ancien) => ({
                            ...ancien,
                            prenom: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-mineral px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-electric/30"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Nom
                      </label>
                      <input
                        required
                        maxLength={100}
                        value={formulaireModification.nom}
                        onChange={(event) =>
                          setFormulaireModification((ancien) => ({
                            ...ancien,
                            nom: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-mineral px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-electric/30"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Adresse e-mail
                      </label>
                      <input
                        required
                        type="email"
                        value={formulaireModification.email}
                        onChange={(event) =>
                          setFormulaireModification((ancien) => ({
                            ...ancien,
                            email: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-mineral px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-electric/30"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Rôle
                      </label>
                      <select
                        required
                        value={formulaireModification.role_id}
                        onChange={(event) =>
                          setFormulaireModification((ancien) => ({
                            ...ancien,
                            role_id: Number(event.target.value),
                          }))
                        }
                        className="w-full rounded-xl bg-mineral px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-electric/30"
                      >
                        <option value={0} disabled>
                          Sélectionner un rôle
                        </option>
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.nom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Équipe
                      </label>
                      <select
                        value={formulaireModification.equipe_id}
                        onChange={(event) =>
                          setFormulaireModification((ancien) => ({
                            ...ancien,
                            equipe_id: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl bg-mineral px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-electric/30"
                      >
                        <option value="">Aucune équipe</option>
                        {equipes.map((equipe) => (
                          <option key={equipe.id} value={equipe.id}>
                            {equipe.nom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row">
                      <button
                        type="button"
                        disabled={modificationEnCours}
                        onClick={() => setModificationOuverte(false)}
                        className="flex-1 rounded-full border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                      >
                        Annuler
                      </button>

                      <button
                        type="submit"
                        disabled={modificationEnCours}
                        className="flex-1 rounded-full bg-electric px-5 py-3 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-electric/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {modificationEnCours
                          ? "Enregistrement..."
                          : "Enregistrer"}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <>
                  <div className="mt-8 border-t border-gray-100 pt-6">
                    <h3 className="mb-4 text-sm font-semibold text-gray-900">
                      Informations du compte
                    </h3>

                    <div className="space-y-4 text-sm">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted">Identifiant</span>
                        <span className="font-medium text-gray-800">
                          {selection.id}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted">E-mail</span>
                        <span className="break-all text-right font-medium text-gray-800">
                          {selection.email}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted">Rôle</span>
                        <span className="rounded-full bg-electric/10 px-3 py-1 font-medium text-electric">
                          {selection.role}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted">Équipe</span>
                        <span className="text-right font-medium text-gray-800">
                          {selection.equipe}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-muted">Date de création</span>
                        <span className="text-right font-medium text-gray-800">
                          {formaterDate(selection.date_creation)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-gray-100 pt-6">
                    <h3 className="mb-4 text-sm font-semibold text-gray-900">
                      Actions
                    </h3>

                    <div className="flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={ouvrirModification}
                        className="w-full rounded-full bg-electric px-5 py-3 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-electric/20"
                      >
                        Modifier les informations
                      </button>

                      <button
                        type="button"
                        disabled={actionEnCours}
                        onClick={() => effectuerAction("desactiver")}
                        className="w-full rounded-full border border-red-200 px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Désactiver le compte
                      </button>

                      <button
                        type="button"
                        disabled={actionEnCours}
                        onClick={() => effectuerAction("reactiver")}
                        className="w-full rounded-full border border-green-200 px-5 py-3 text-sm font-medium text-green-700 transition hover:bg-green-50 disabled:opacity-50"
                      >
                        Réactiver le compte
                      </button>

                      {actionEnCours && (
                        <p className="text-center text-xs text-muted">
                          Opération en cours...
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <CreerUtilisateur
        ouvert={creationOuverte}
        onFermer={fermerCreation}
        onCreer={creerUtilisateur}
        emailsExistants={personnes.map((personne) => personne.email)}
        roles={roles.map((role) => ({
          nom: role.nom,
          description: role.description ?? "",
        }))}
        equipes={equipes.map((equipe) => equipe.nom)}
        creationEnCours={creationEnCours}
        erreurCreation=""
      />

      {notification && (
        <NotificationCentrale
          notification={notification}
          onFermer={() => setNotification(null)}
        />
      )}
    </>
  );
}
