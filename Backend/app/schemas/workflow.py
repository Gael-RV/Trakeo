
from pydantic import BaseModel, ConfigDict, Field, field_validator


class WorkflowCreate(BaseModel):
    """Données nécessaires à la création d'un workflow."""

    nom: str = Field(min_length=1, max_length=150)

    @field_validator("nom")
    @classmethod
    def valider_nom(cls, valeur: str) -> str:
        valeur = valeur.strip()

        if not valeur:
            raise ValueError("Le nom du workflow ne peut pas être vide.")

        return valeur


class WorkflowRead(BaseModel):
    """Données d'un workflow renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str
    actif: bool


class WorkflowUpdate(BaseModel):
    """Données modifiables d'un workflow."""

    model_config = ConfigDict(extra="forbid")

    nom: str | None = Field(default=None, min_length=1, max_length=150)
    actif: bool | None = None

    @field_validator("nom")
    @classmethod
    def valider_nom(cls, valeur: str | None) -> str | None:
        if valeur is None:
            return None

        valeur = valeur.strip()

        if not valeur:
            raise ValueError("Le nom du workflow ne peut pas être vide.")

        return valeur
