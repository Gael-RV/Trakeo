
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class EvenementWebhookCreate(BaseModel):
    """Données nécessaires à la création d'un événement webhook."""

    type: str = Field(min_length=1, max_length=100)
    payload: dict[str, Any]
    statut_traitement: str = Field(
        default="EN_ATTENTE",
        min_length=1,
        max_length=50,
    )


class EvenementWebhookRead(BaseModel):
    """Données d'un événement webhook renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    type: str
    payload: dict[str, Any]
    date_emission: datetime
    statut_traitement: str
