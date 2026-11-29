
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
  priorite: number;
  date_creation: string;
  date_echeance: string | null;
  date_cloture: string | null;
  demandeur_id: number;
  categorie_id: number;
  etape_courante_id: number | null;
};

export type DemandeCreate = {
  titre: string;
  description: string;
  date_echeance?: string | null;
  categorie_id: number;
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

// Lister les demandes de l'utilisateur connecté
export async function listerDemandes(): Promise<Demande[]> {
  return requeteAPI<Demande[]>("/demandes/");
}

// Consulter une demande
export async function obtenirDemande(
  demandeId: number,
): Promise<Demande> {
  return requeteAPI<Demande>(`/demandes/${demandeId}`);
}

// Créer une demande
export async function creerDemande(
  donnees: DemandeCreate,
): Promise<Demande> {
  return requeteAPI<Demande>("/demandes/", {
    method: "POST",
    body: JSON.stringify(donnees),
  });
}



// Annuler une demande en attente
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
// TRAITEMENT DES DEMANDES - RESPONSABLE
// ======================================

// Lister les demandes à traiter par le responsable
export async function listerDemandesATraiter(): Promise<Demande[]> {
    return requeteAPI<Demande[]>("/demandes/a-traiter");
  }
  
  // Valider une demande
  export async function validerDemande(
    demandeId: number,
  ): Promise<Demande> {
    return requeteAPI<Demande>(
      `/demandes/${demandeId}/valider`,
      {
        method: "PATCH",
      },
    );
  }
  
  // Refuser une demande avec un motif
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
  
  // Démarrer le traitement d'une étape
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
  
  // Terminer l'étape actuelle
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
