
const API_URL = import.meta.env.VITE_API_URL;

export type Workflow = {
  id: number;
  nom: string;
  actif: boolean;
};

export type WorkflowCreate = {
  nom: string;
};

export type WorkflowUpdate = {
  nom?: string;
  actif?: boolean;
};

export type Etape = {
  id: number;
  ordre: number;
  nom: string;
  delai_max_heures: number | null;
  workflow_id: number;
  responsable_id: number | null;
};

export type EtapeCreate = {
  ordre: number;
  nom: string;
  delai_max_heures?: number | null;
  workflow_id: number;
  responsable_id?: number | null;
};

export type EtapeUpdate = {
  ordre?: number;
  nom?: string;
  delai_max_heures?: number | null;
  responsable_id?: number | null;
};

// Récupération des informations d'authentification
function obtenirEntetes(): HeadersInit {
  const token = sessionStorage.getItem("access_token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Gestion commune des réponses de l'API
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
      message = erreur.detail || message;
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
// WORKFLOWS
// ======================================

export async function listerWorkflows(): Promise<Workflow[]> {
  return requeteAPI<Workflow[]>("/workflows/");
}

export async function obtenirWorkflow(
  workflowId: number,
): Promise<Workflow> {
  return requeteAPI<Workflow>(`/workflows/${workflowId}`);
}

export async function creerWorkflow(
  donnees: WorkflowCreate,
): Promise<Workflow> {
  return requeteAPI<Workflow>("/workflows/", {
    method: "POST",
    body: JSON.stringify(donnees),
  });
}

export async function modifierWorkflow(
  workflowId: number,
  donnees: WorkflowUpdate,
): Promise<Workflow> {
  return requeteAPI<Workflow>(`/workflows/${workflowId}`, {
    method: "PATCH",
    body: JSON.stringify(donnees),
  });
}

export async function supprimerWorkflow(
  workflowId: number,
): Promise<void> {
  return requeteAPI<void>(`/workflows/${workflowId}`, {
    method: "DELETE",
  });
}

// ======================================
// ÉTAPES
// ======================================

export async function listerEtapes(
  workflowId: number,
): Promise<Etape[]> {
  return requeteAPI<Etape[]>(
    `/etapes/workflow/${workflowId}`,
  );
}

export async function obtenirEtape(
  etapeId: number,
): Promise<Etape> {
  return requeteAPI<Etape>(`/etapes/${etapeId}`);
}

export async function creerEtape(
  donnees: EtapeCreate,
): Promise<Etape> {
  return requeteAPI<Etape>("/etapes/", {
    method: "POST",
    body: JSON.stringify(donnees),
  });
}

export async function modifierEtape(
  etapeId: number,
  donnees: EtapeUpdate,
): Promise<Etape> {
  return requeteAPI<Etape>(`/etapes/${etapeId}`, {
    method: "PATCH",
    body: JSON.stringify(donnees),
  });
}

export async function supprimerEtape(
  etapeId: number,
): Promise<void> {
  return requeteAPI<void>(`/etapes/${etapeId}`, {
    method: "DELETE",
  });
}
