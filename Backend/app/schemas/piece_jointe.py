
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PieceJointeCreate(BaseModel):
    """Données nécessaires à l'enregistrement d'une pièce jointe."""

    nom_fichier: str = Field(min_length=1, max_length=255)
    chemin: str = Field(min_length=1)
    type_mime: str = Field(min_length=1, max_length=150)
    taille: int = Field(ge=0)
    demande_id: int = Field(gt=0)


class PieceJointeRead(BaseModel):
    """Données d'une pièce jointe renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom_fichier: str
    chemin: str
    type_mime: str
    taille: int
    date_ajout: datetime
    demande_id: int
