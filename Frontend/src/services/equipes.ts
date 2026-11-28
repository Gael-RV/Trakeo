const API_URL = import.meta.env.VITE_API_URL;

export type Equipe = {
  id: number;
  nom: string;
  responsable_id: number | null;
};

export type EquipeCreate = {
  nom: string;
  responsable_id: number | null;
};

export type EquipeUpdate = {
  nom?: string;
  responsable_id?: number | null;
};

export async function listerEquipes(
  jeton: string
): Promise<Equipe[]> {
  const reponse = await fetch(`${API_URL}/equipes/`, {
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
        : "Impossible de récupérer les équipes.";

    throw new Error(message);
  }

  return resultat as Equipe[];
}

export async function creerEquipe(
  donnees: EquipeCreate,
  jeton: string
): Promise<Equipe> {
  const reponse = await fetch(`${API_URL}/equipes/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jeton}`,
    },
    body: JSON.stringify(donnees),
  });

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Impossible de créer l'équipe.";

    throw new Error(message);
  }

  return resultat as Equipe;
}

export async function modifierEquipe(
  equipeId: number,
  donnees: EquipeUpdate,
  jeton: string
): Promise<Equipe> {
  const reponse = await fetch(`${API_URL}/equipes/${equipeId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jeton}`,
    },
    body: JSON.stringify(donnees),
  });

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Impossible de modifier l'équipe.";

    throw new Error(message);
  }

  return resultat as Equipe;
}

export async function supprimerEquipe(
  equipeId: number,
  jeton: string
): Promise<void> {
  const reponse = await fetch(`${API_URL}/equipes/${equipeId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${jeton}`,
    },
  });

  const resultat = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Impossible de supprimer l'équipe.";

    throw new Error(message);
  }
}