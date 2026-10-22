from pydantic import BaseModel, EmailStr, Field


class ConnexionRequest(BaseModel):
    """Données nécessaires pour se connecter."""
    email: EmailStr
    mot_de_passe: str = Field(min_length=1)


class JetonResponse(BaseModel):
    """Jeton d'accès renvoyé après une connexion réussie."""
    access_token: str
    token_type: str = "bearer"


class ActiverCompteRequest(BaseModel):
    """Données nécessaires pour activer un compte."""

    jeton: str = Field(min_length=32, max_length=256)
    mot_de_passe: str = Field(min_length=12, max_length=128)