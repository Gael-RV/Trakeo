
const API_URL = import.meta.env.VITE_API_URL;

export type ConnexionDonnees = {
  email: string;
  mot_de_passe: string;
};

export type JetonResponse = {
  access_token: string;
  token_type: string;
};

export type ReinitialiserMotDePasseDonnees = {
  jeton: string;
  nouveau_mot_de_passe: string;
};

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



export type DemandeReinitialisationDonnees = {
    email: string;
  };
  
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
  