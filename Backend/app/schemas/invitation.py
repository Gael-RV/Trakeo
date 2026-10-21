
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class InvitationCreate(BaseModel):
    """Données nécessaires pour créer une invitation."""

    utilisateur_id: int


class InvitationRead(BaseModel):
    """Données d'une invitation renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    utilisateur_id: int
    date_creation: datetime
    date_expiration: datetime
    date_utilisation: datetime | None
    cree_par: int
