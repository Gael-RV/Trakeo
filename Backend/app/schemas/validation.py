
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.validation import DecisionValidation


class ValidationCreate(BaseModel):
    """Données nécessaires à l'enregistrement d'une validation."""

    decision: DecisionValidation
    motif: str | None = None
    demande_id: int = Field(gt=0)
    valideur_id: int = Field(gt=0)


class ValidationRead(BaseModel):
    """Données d'une validation renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    decision: DecisionValidation
    motif: str | None
    date_validation: datetime
    demande_id: int
    valideur_id: int
