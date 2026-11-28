
from pydantic import BaseModel, ConfigDict, Field


class EquipeCreate(BaseModel):
    """Données nécessaires pour créer une équipe."""

    nom: str = Field(min_length=1, max_length=50)
    responsable_id: int | None = None


class EquipeUpdate(BaseModel):
    """Données permettant de modifier une équipe."""

    nom: str | None = Field(default=None, min_length=1, max_length=50)
    responsable_id: int | None = None


class EquipeRead(BaseModel):
    """Données d'une équipe renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str
    responsable_id: int | None

                                 