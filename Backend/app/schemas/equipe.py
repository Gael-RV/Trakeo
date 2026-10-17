from pydantic import BaseModel, ConfigDict, Field


class EquipeCreate(BaseModel):
    """Données nécessaires pour créer une équipe."""

    nom: str = Field(max_length=100)
    responsable_id: int | None = None


class EquipeRead(BaseModel):
    """Données d'une équipe renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str
    responsable_id: int | None