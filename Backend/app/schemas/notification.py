
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.notification import TypeNotification


class NotificationCreate(BaseModel):
    """Données nécessaires à la création d'une notification."""

    type: TypeNotification
    canal: str = Field(min_length=1, max_length=50)
    statut_envoi: str = Field(
        default="EN_ATTENTE",
        min_length=1,
        max_length=50,
    )
    utilisateur_id: int = Field(gt=0)
    demande_id: int = Field(gt=0)


class NotificationRead(BaseModel):
    """Données d'une notification renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    type: TypeNotification
    canal: str
    date_envoi: datetime
    statut_envoi: str
    utilisateur_id: int
    demande_id: int
