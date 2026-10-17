from pydantic import BaseModel, ConfigDict, Field


class RoleCreate(BaseModel):
    """Données  créer un rôle."""

    nom: str = Field(max_length=50)
    description: str | None = None


class RoleRead(BaseModel):
    """Données  par l'API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    nom: str
    description: str | None