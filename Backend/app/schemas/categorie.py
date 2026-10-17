
from pydantic import BaseModel, ConfigDict, Field


class CategorieCreate(BaseModel):
    """Données nécessaires à la création d'une catégorie."""

    nom: str = Field(min_length=1, max_length=100)
    description: str | None = None
    delai_relance_heures: int | None = Field(default=None, gt=0)
    delai_escalade_heures: int | None = Field(default=None, gt=0)
    workflow_id: int | None = Field(default=None, gt=0)


class CategorieRead(BaseModel):
    """Données d'une catégorie renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str
    description: str | None
    delai_relance_heures: int | None
    delai_escalade_heures: int | None
    actif: bool
    workflow_id: int | None


class CategorieUpdate(BaseModel):
    """Données modifiables d'une catégorie."""

    model_config = ConfigDict(extra="forbid")

    nom: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None
    delai_relance_heures: int | None = Field(default=None, gt=0)
    delai_escalade_heures: int | None = Field(default=None, gt=0)
    actif: bool | None = None
    workflow_id: int | None = Field(default=None, gt=0)
