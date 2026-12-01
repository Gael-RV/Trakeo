
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.notification import TypeNotification


class NotificationRead(BaseModel):
    """Données d'une notification renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    type: TypeNotification
    titre: str
    message: str
    canal: str
    est_lue: bool
    date_creation: datetime
    statut_envoi: str
    utilisateur_id: int
    demande_id: int


class NotificationLectureUpdate(BaseModel):
    """Modification de l'état de lecture d'une notification."""

    est_lue: bool
