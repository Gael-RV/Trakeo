
from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.api.routes.dependencies import (
    get_administrateur,
    get_utilisateur_connecte,
)
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.categorie import (
    CategorieCreate,
    CategorieRead,
    CategorieUpdate,
)
from app.services.categorie_service import (
    creer_categorie,
    lister_categories,
    obtenir_categorie,
    modifier_categorie,
    supprimer_categorie,
)

router = APIRouter(
    prefix="/categories",
    tags=["Catégories"],
)


@router.post(
    "/",
    response_model=CategorieRead,
    status_code=status.HTTP_201_CREATED,
)
def creer(
    donnees: CategorieCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> CategorieRead:
    """Crée une catégorie. Réservé aux administrateurs."""

    return creer_categorie(db, donnees)


@router.get("/", response_model=list[CategorieRead])
def lister(
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> list[CategorieRead]:
    """Liste les catégories pour tous les utilisateurs connectés."""

    return lister_categories(db)


@router.get("/{categorie_id}", response_model=CategorieRead)
def obtenir(
    categorie_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> CategorieRead:
    """Consulte une catégorie pour tous les utilisateurs connectés."""

    return obtenir_categorie(db, categorie_id)


@router.patch("/{categorie_id}", response_model=CategorieRead)
def modifier(
    categorie_id: int,
    donnees: CategorieUpdate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> CategorieRead:
    """Modifie une catégorie. Réservé aux administrateurs."""

    return modifier_categorie(db, categorie_id, donnees)


@router.delete(
    "/{categorie_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def supprimer(
    categorie_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> Response:
    """Supprime une catégorie. Réservé aux administrateurs."""

    supprimer_categorie(db, categorie_id)

    return Response(status_code=status.HTTP_204_NO_CONTENT)
