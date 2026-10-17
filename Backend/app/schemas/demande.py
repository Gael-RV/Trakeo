
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.demande import StatutDemande


class DemandeCreate(BaseModel):
    """Données nécessaires à la création d'une demande."""

    titre: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    priorite: int
    date_echeance: datetime | None = None
    demandeur_id: int = Field(gt=0)
    categorie_id: int = Field(gt=0)
    etape_courante_id: int | None = Field(default=None, gt=0)


class DemandeRead(BaseModel):
    """Données d'une demande renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    titre: str
    description: str
    statut: StatutDemande
    priorite: int
    date_creation: datetime
    date_echeance: datetime | None
    date_cloture: datetime | None
    demandeur_id: int
    categorie_id: int
    etape_courante_id: int | None


class DemandeUpdate(BaseModel):
    """Données modifiables d'une demande."""

    model_config = ConfigDict(extra="forbid")

    titre: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, min_length=1)
    priorite: int | None = None
    statut: StatutDemande | None = None
    date_echeance: datetime | None = None
    date_cloture: datetime | None = None
    categorie_id: int | None = Field(default=None, gt=0)
    etape_courante_id: int | None = Field(default=None, gt=0)
