
from pydantic import BaseModel, ConfigDict, Field


class EtapeCreate(BaseModel):
    """Données nécessaires à la création d'une étape."""

    ordre: int = Field(gt=0)
    nom: str = Field(min_length=1, max_length=150)
    delai_max_heures: int | None = Field(default=None, gt=0)
    workflow_id: int = Field(gt=0)
    responsable_id: int | None = Field(default=None, gt=0)


class EtapeRead(BaseModel):
    """Données d'une étape renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    ordre: int
    nom: str
    delai_max_heures: int | None
    workflow_id: int

    responsable_id: int | None

class EtapeUpdate(BaseModel):
    """Données modifiables d'une étape."""

    model_config = ConfigDict(extra="forbid")

    ordre: int | None = Field(default=None, gt=0)
    nom: str | None = Field(default=None, min_length=1, max_length=150)
    delai_max_heures: int | None = Field(default=None, gt=0)
    responsable_id: int | None = Field(default=None, gt=0)