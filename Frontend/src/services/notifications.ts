
const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export type Notification = {
  id: number;
  type: string;
  titre: string;
  message: string;
  canal: string;
  est_lue: boolean;
  date_creation: string;
  statut_envoi: string;
  utilisateur_id: number;
  demande_id: number;
};

function obtenirEntetes() {
  const jeton = sessionStorage.getItem("access_token");

  if (!jeton) {
    throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
  }

  return {
    Authorization: `Bearer ${jeton}`,
  };
}

async function verifierReponse(reponse: Response) {
  const donnees = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    throw new Error(
      typeof donnees?.detail === "string"
        ? donnees.detail
        : "Une erreur est survenue lors de la gestion des notifications."
    );
  }

  return donnees;
}

// Récupérer les notifications
export async function listerNotifications(): Promise<Notification[]> {
  const reponse = await fetch(
    `${API_URL}/notifications/?limite=20&decalage=0`,
    {
      headers: obtenirEntetes(),
    }
  );

  return verifierReponse(reponse);
}

// Récupérer le nombre de notifications non lues
export async function compterNotificationsNonLues(): Promise<number> {
  const reponse = await fetch(
    `${API_URL}/notifications/non-lues/count`,
    {
      headers: obtenirEntetes(),
    }
  );

  const donnees = await verifierReponse(reponse);

  return donnees.nombre;
}

// Marquer toutes les notifications comme lues
export async function marquerToutesNotificationsLues(): Promise<void> {
  const reponse = await fetch(`${API_URL}/notifications/lire-tout`, {
    method: "PATCH",
    headers: obtenirEntetes(),
  });

  await verifierReponse(reponse);
}
