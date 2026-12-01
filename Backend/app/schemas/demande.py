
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
    priorite: int | None
    date_creation: datetime
    date_echeance: datetime | None
    date_cloture: datetime | None

    demandeur_id: int
    demandeur_nom: str | None = None

    categorie_id: int
    categorie_nom: str | None = None

    workflow_id: int | None
    workflow_nom: str | None = None

    etape_courante_id: int | None
    etape_courante_nom: str | None = None
    etape_courante_ordre: int | None = None

    responsable_etape_nom: str | None = None
   
    position_etape: int | None = None
    nombre_etapes: int = 0

  

    commentaire_refus: str | None = None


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


class DemandeAffectationWorkflow(BaseModel):
    """Workflow et priorité choisis par le responsable d'équipe."""

    workflow_id: int = Field(gt=0)
    priorite: int = Field(ge=1, le=3)


class DemandesATraiterRead(DemandeRead):
    """Réponse contenant les demandes à traiter par le responsable."""


class DemandeRefus(BaseModel):
    """Motif obligatoire lors du refus d'une demande."""

    commentaire: str = Field(min_length=1, max_length=2000)

    @field_validator("commentaire")
    @classmethod
    def verifier_commentaire(cls, valeur: str) -> str:
        valeur = valeur.strip()

        if not valeur:
            raise ValueError("Le motif de refus est obligatoire.")

        return valeur
