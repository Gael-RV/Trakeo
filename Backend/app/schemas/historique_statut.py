
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.demande import StatutDemande


class HistoriqueStatutCreate(BaseModel):
    """Données nécessaires à l'enregistrement d'un changement de statut."""

    ancien_statut: StatutDemande | None = None
    nouveau_statut: StatutDemande
    commentaire: str | None = None
    demande_id: int = Field(gt=0)


class HistoriqueStatutRead(BaseModel):
    """Données d'un historique renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    ancien_statut: StatutDemande | None
    nouveau_statut: StatutDemande
    date_changement: datetime
    commentaire: str | None
    demande_id: int
