
const API_URL = import.meta.env.VITE_API_URL;

export type Role = {
  id: number;
  nom: string;
  description: string | null;
};

export type RoleCreate = {
  nom: string;
  description: string | null;
};

export type RoleUpdate = {
  nom?: string | null;
  description?: string | null;
};

export async function listerRoles(
  jeton: string
): Promise<Role[]> {
  const reponse = await fetch(`${API_URL}/roles/`, {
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
        : "Impossible de récupérer les rôles.";

    throw new Error(message);
  }

  return resultat as Role[];
}

export async function creerRole(
  donnees: RoleCreate,
  jeton: string
): Promise<Role> {
  const reponse = await fetch(`${API_URL}/roles/`, {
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
        : "Impossible de créer le rôle.";

    throw new Error(message);
  }

  return resultat as Role;
}

export async function modifierRole(
  roleId: number,
  donnees: RoleUpdate,
  jeton: string
): Promise<Role> {
  const reponse = await fetch(`${API_URL}/roles/${roleId}`, {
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
        : "Impossible de modifier le rôle.";

    throw new Error(message);
  }

  return resultat as Role;
}

export async function supprimerRole(
  roleId: number,
  jeton: string
): Promise<void> {
  const reponse = await fetch(`${API_URL}/roles/${roleId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${jeton}`,
    },
  });

  if (!reponse.ok) {
    const resultat = await reponse.json().catch(() => null);

    const message =
      typeof resultat?.detail === "string"
        ? resultat.detail
        : "Impossible de supprimer le rôle.";

    throw new Error(message);
  }
}
