
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UtilisateurCreate(BaseModel):
    """Données nécessaires pour créer un compte en attente."""

    nom: str = Field(min_length=1, max_length=100)
    prenom: str = Field(min_length=1, max_length=100)
    email: EmailStr
    role_id: int = Field(gt=0)
    equipe_id: int | None = Field(default=None, gt=0)
    photo_profil: str | None = None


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


class RoleRead(BaseModel):
    """Informations du rôle d'un utilisateur."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str
    description: str | None = None


class EquipeRead(BaseModel):
    """Informations de l'équipe d'un utilisateur."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str


class UtilisateurConnecteRead(UtilisateurRead):
    """Informations complètes de l'utilisateur connecté."""

    role: RoleRead
    equipe: EquipeRead | None = None


class UtilisateurUpdate(BaseModel):
    """Données modifiables d'un utilisateur."""

    model_config = ConfigDict(extra="forbid")

    nom: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )
    prenom: str | None = Field(
        default=None,
        min_length=1,
        max_length=100,
    )
    email: EmailStr | None = None
    role_id: int | None = Field(default=None, gt=0)
    equipe_id: int | None = Field(default=None, gt=0)
