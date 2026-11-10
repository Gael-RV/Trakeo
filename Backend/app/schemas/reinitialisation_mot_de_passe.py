
from pydantic import BaseModel, EmailStr, Field


class DemandeReinitialisationRequest(BaseModel):
    email: EmailStr


class ReinitialiserMotDePasseRequest(BaseModel):
    jeton: str = Field(min_length=32, max_length=256)
    nouveau_mot_de_passe: str = Field(min_length=12, max_length=128)
