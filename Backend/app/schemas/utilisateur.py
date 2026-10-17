
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UtilisateurCreate(BaseModel):
    """Données nécessaires à la création d'un utilisateur."""

    nom: str = Field(min_length=1, max_length=100)
    prenom: str = Field(min_length=1, max_length=100)
    email: EmailStr
    mot_de_passe: str = Field(min_length=8)
    role_id: int
    equipe_id: int | None = None


class UtilisateurRead(BaseModel):
    """Données d'un utilisateur renvoyées par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str
    prenom: str
    email: EmailStr
    actif: bool
    date_creation: datetime
    role_id: int
    equipe_id: int | None
    photo_profil: str | None = None


class UtilisateurUpdate(BaseModel):
    """Données modifiables d'un utilisateur."""

    model_config = ConfigDict(extra="forbid")

    nom: str | None = Field(default=None, min_length=1, max_length=100)
    prenom: str | None = Field(default=None, min_length=1, max_length=100)
    email: EmailStr | None = None
    role_id: int | None = None
    equipe_id: int | None = None
    actif: bool | None = None
