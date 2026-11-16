
const API_URL = import.meta.env.VITE_API_URL;

// Données de connexion
export type ConnexionDonnees = {
  email: string;
  mot_de_passe: string;
};

// Réponse de connexion
export type JetonResponse = {
  access_token: string;
  token_type: string;
};

// Informations du rôle
export type RoleUtilisateur = {
  id: number;
  nom: string;
  description: string | null;
};

// Informations de l'équipe
export type EquipeUtilisateur = {
  id: number;
  nom: string;
};

// Informations complètes de l'utilisateur connecté
export type UtilisateurConnecte = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  actif: boolean;
  date_creation: string;
  role_id: number;
  equipe_id: number | null;
  photo_profil: string | null;
  role: RoleUtilisateur;
  equipe: EquipeUtilisateur | null;
};

// Données de réinitialisation du mot de passe
export type ReinitialiserMotDePasseDonnees = {
  jeton: string;
  nouveau_mot_de_passe: string;
};

// Connexion
export async function connecter(
  donnees: ConnexionDonnees
): Promise<JetonResponse> {
  const reponse = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(donnees),
  });

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Une erreur est survenue lors de la connexion.";

    throw new Error(message);
  }

  return resultat as JetonResponse;
}

// Récupération de l'utilisateur connecté
export async function obtenirUtilisateurConnecte(
  jeton: string
): Promise<UtilisateurConnecte> {
  const reponse = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${jeton}`,
    },
  });

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Impossible de récupérer l'utilisateur connecté.";

    throw new Error(message);
  }

  return resultat as UtilisateurConnecte;
}

// Données pour demander une réinitialisation
export type DemandeReinitialisationDonnees = {
  email: string;
};

// Demande de réinitialisation du mot de passe
export async function demanderReinitialisation(
  donnees: DemandeReinitialisationDonnees
): Promise<{ message: string }> {
  const reponse = await fetch(
    `${API_URL}/auth/mot-de-passe-oublie`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(donnees),
    }
  );

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Impossible d'envoyer le lien de réinitialisation.";

    throw new Error(message);
  }

  return resultat as { message: string };
}

// Réinitialisation du mot de passe
export async function reinitialiserMotDePasse(
  donnees: ReinitialiserMotDePasseDonnees
): Promise<{ message: string }> {
  const reponse = await fetch(
    `${API_URL}/auth/reinitialiser-mot-de-passe`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(donnees),
    }
  );

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Une erreur est survenue lors de la réinitialisation.";

    throw new Error(message);
  }

  return resultat as { message: string };
}
