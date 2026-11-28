
const API_URL = import.meta.env.VITE_API_URL;

// ======================================
// TYPES
// ======================================

export type Categorie = {
  id: number;
  nom: string;
  description: string | null;
  delai_relance_heures: number | null;
  delai_escalade_heures: number | null;
  actif: boolean;
  workflow_id: number | null;
};

export type CategorieCreate = {
  nom: string;
  description?: string | null;
  delai_relance_heures?: number | null;
  delai_escalade_heures?: number | null;
  workflow_id?: number | null;
};

export type CategorieUpdate = {
  nom?: string;
  description?: string | null;
  delai_relance_heures?: number | null;
  delai_escalade_heures?: number | null;
  workflow_id?: number | null;
  actif?: boolean;
};

// ======================================
// AUTHENTIFICATION
// ======================================

function obtenirEntetes(): HeadersInit {
  const token = sessionStorage.getItem("access_token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ======================================
// REQUÊTES API
// ======================================

async function requeteAPI<T>(
  chemin: string,
  options: RequestInit = {},
): Promise<T> {
  const reponse = await fetch(`${API_URL}${chemin}`, {
    ...options,
    headers: {
      ...obtenirEntetes(),
      ...options.headers,
    },
  });

  if (!reponse.ok) {
    let message = "Une erreur est survenue.";

    try {
      const erreur = await reponse.json();

      if (typeof erreur.detail === "string") {
        message = erreur.detail;
      } else if (Array.isArray(erreur.detail)) {
        message = erreur.detail
          .map((item: { msg?: string }) => item.msg || "")
          .filter(Boolean)
          .join(", ");
      }
    } catch {
      // La réponse ne contient pas de JSON exploitable.
    }

    throw new Error(message);
  }

  if (reponse.status === 204) {
    return undefined as T;
  }

  return reponse.json() as Promise<T>;
}

// ======================================
// CATÉGORIES
// ======================================

// Lister les catégories
export async function listerCategories(): Promise<Categorie[]> {
  return requeteAPI<Categorie[]>("/categories/");
}

// Consulter une catégorie
export async function obtenirCategorie(
  categorieId: number,
): Promise<Categorie> {
  return requeteAPI<Categorie>(`/categories/${categorieId}`);
}

// Créer une catégorie
export async function creerCategorie(
  donnees: CategorieCreate,
): Promise<Categorie> {
  return requeteAPI<Categorie>("/categories/", {
    method: "POST",
    body: JSON.stringify(donnees),
  });
}

// Modifier une catégorie
export async function modifierCategorie(
  categorieId: number,
  donnees: CategorieUpdate,
): Promise<Categorie> {
  return requeteAPI<Categorie>(`/categories/${categorieId}`, {
    method: "PATCH",
    body: JSON.stringify(donnees),
  });
}

// Supprimer une catégorie
export async function supprimerCategorie(
  categorieId: number,
): Promise<void> {
  return requeteAPI<void>(`/categories/${categorieId}`, {
    method: "DELETE",
  });
}
