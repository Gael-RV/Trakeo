
const API_URL = import.meta.env.VITE_API_URL;

export type Utilisateur = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  actif: boolean;
  date_creation: string;
  role_id: number;
  equipe_id: number | null;
  photo_profil: string | null;
};

export async function modifierPhotoProfil(
  utilisateurId: number,
  fichier: File,
  jeton: string
): Promise<Utilisateur> {
  const donnees = new FormData();

  donnees.append("fichier", fichier);

  const reponse = await fetch(
    `${API_URL}/utilisateurs/${utilisateurId}/photo`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jeton}`,
      },
      body: donnees,
    }
  );

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Impossible de modifier la photo de profil.";

    throw new Error(message);
  }

  return resultat as Utilisateur;
}


export async function listerUtilisateurs(
  jeton: string
): Promise<Utilisateur[]> {
  const reponse = await fetch(`${API_URL}/utilisateurs/`, {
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
        : "Impossible de récupérer les utilisateurs.";

    throw new Error(message);
  }

  return resultat as Utilisateur[];
}
