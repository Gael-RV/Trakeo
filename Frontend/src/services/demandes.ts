
const API_URL = import.meta.env.VITE_API_URL;

// ======================================
// TYPES
// ======================================

export type StatutDemande =
  | "EN_ATTENTE"
  | "EN_COURS"
  | "APPROUVEE"
  | "REFUSEE"
  | "ANNULEE"
  | "CLOTUREE";

export type Demande = {
  id: number;
  titre: string;
  description: string;
  statut: StatutDemande;
  priorite: number | null;
  date_creation: string;
  date_echeance: string | null;
  date_cloture: string | null;

  demandeur_id: number;
  demandeur_nom: string | null;

  categorie_id: number;
  categorie_nom: string | null;

  workflow_id: number | null;
  workflow_nom: string | null;

  etape_courante_id: number | null;
  etape_courante_nom: string | null;
  etape_courante_ordre: number | null;

  // Progression du workflow
  position_etape: number | null;
  nombre_etapes: number;

  responsable_etape_nom: string | null;

  // Motif du refus
  commentaire_refus: string | null;
};

export type DemandeCreate = {
  titre: string;
  description: string;
  date_echeance?: string | null;
  categorie_id: number;
};

export type Workflow = {
  id: number;
  nom: string;
  actif: boolean;
};

export type Etape = {
  id: number;
  ordre: number;
  nom: string;
  delai_max_heures: number | null;
  workflow_id: number;
  responsable_id: number | null;
};

export type DemandeAffectationWorkflow = {
  workflow_id: number;
  priorite: number;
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
// DEMANDES
// ======================================

export async function listerDemandes(): Promise<Demande[]> {
  return requeteAPI<Demande[]>("/demandes/");
}

export async function obtenirDemande(
  demandeId: number,
): Promise<Demande> {
  return requeteAPI<Demande>(`/demandes/${demandeId}`);
}

export async function creerDemande(
  donnees: DemandeCreate,
): Promise<Demande> {
  return requeteAPI<Demande>("/demandes/", {
    method: "POST",
    body: JSON.stringify(donnees),
  });
}

export async function annulerDemande(
  demandeId: number,
): Promise<Demande> {
  return requeteAPI<Demande>(
    `/demandes/${demandeId}/annuler`,
    {
      method: "PATCH",
    },
  );
}

// ======================================
// WORKFLOWS ET ÉTAPES
// ======================================

export async function listerWorkflowsDisponibles(): Promise<Workflow[]> {
  return requeteAPI<Workflow[]>("/workflows/disponibles");
}

export async function listerEtapesWorkflow(
  workflowId: number,
): Promise<Etape[]> {
  return requeteAPI<Etape[]>(
    `/etapes/workflow/${workflowId}/disponibles`,
  );
}

// ======================================
// TRAITEMENT DES DEMANDES - RESPONSABLE
// ======================================

export async function listerDemandesATraiter(): Promise<Demande[]> {
  return requeteAPI<Demande[]>("/demandes/a-traiter");
}

export async function affecterWorkflowDemande(
  demandeId: number,
  donnees: DemandeAffectationWorkflow,
): Promise<Demande> {
  return requeteAPI<Demande>(
    `/demandes/${demandeId}/affecter-workflow`,
    {
      method: "PATCH",
      body: JSON.stringify(donnees),
    },
  );
}

export async function refuserDemande(
  demandeId: number,
  commentaire: string,
): Promise<Demande> {
  return requeteAPI<Demande>(
    `/demandes/${demandeId}/refuser`,
    {
      method: "PATCH",
      body: JSON.stringify({ commentaire }),
    },
  );
}

export async function demarrerTraitement(
  demandeId: number,
): Promise<Demande> {
  return requeteAPI<Demande>(
    `/demandes/${demandeId}/demarrer`,
    {
      method: "PATCH",
    },
  );
}

export async function terminerEtape(
  demandeId: number,
): Promise<Demande> {
  return requeteAPI<Demande>(
    `/demandes/${demandeId}/terminer-etape`,
    {
      method: "PATCH",
    },
  );
}
