
from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)

from app.models.demande import StatutDemande


class DemandeCreate(BaseModel):
    """Données nécessaires à la création d'une demande."""

    titre: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    date_echeance: datetime | None = None
    categorie_id: int = Field(gt=0)

    @field_validator("titre", "description")
    @classmethod
    def verifier_texte_non_vide(cls, valeur: str) -> str:
        valeur = valeur.strip()

        if not valeur:
            raise ValueError("Ce champ ne peut pas être vide.")

        return valeur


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
    """Données modifiables lors de la mise à jour d'une demande."""

    model_config = ConfigDict(extra="forbid")

    titre: str | None = Field(
        default=None,
        min_length=1,
        max_length=200,
    )
    description: str | None = Field(
        default=None,
        min_length=1,
    )
    date_echeance: datetime | None = None

    @field_validator("titre", "description")
    @classmethod
    def verifier_texte_non_vide(
        cls,
        valeur: str | None,
    ) -> str | None:
        if valeur is None:
            return valeur

        valeur = valeur.strip()

        if not valeur:
            raise ValueError("Ce champ ne peut pas être vide.")

        return valeur


class DemandePrioriteUpdate(BaseModel):
    """Nouvelle priorité définie par le responsable d'équipe."""

    priorite: int = Field(ge=1, le=3)

