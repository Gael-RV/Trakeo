
from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.api.routes.dependencies import get_administrateur
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.etape import EtapeCreate, EtapeRead, EtapeUpdate
from app.services.etape_service import (
    creer_etape,
    lister_etapes,
    obtenir_etape,
    modifier_etape,
    supprimer_etape,
)

router = APIRouter(
    prefix="/etapes",
    tags=["Étapes"],
)


@router.post(
    "/",
    response_model=EtapeRead,
    status_code=status.HTTP_201_CREATED,
)
def creer(
    donnees: EtapeCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> EtapeRead:
    """Crée une étape. Réservé aux administrateurs."""

    return creer_etape(db, donnees)


@router.get(
    "/workflow/{workflow_id}",
    response_model=list[EtapeRead],
)
def lister(
    workflow_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> list[EtapeRead]:
    """Liste les étapes d'un workflow."""

    return lister_etapes(db, workflow_id)


@router.get(
    "/{etape_id}",
    response_model=EtapeRead,
)
def obtenir(
    etape_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> EtapeRead:
    """Récupère une étape par son identifiant."""

    return obtenir_etape(db, etape_id)


@router.patch(
    "/{etape_id}",
    response_model=EtapeRead,
)
def modifier(
    etape_id: int,
    donnees: EtapeUpdate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> EtapeRead:
    """Modifie une étape. Réservé aux administrateurs."""

    return modifier_etape(db, etape_id, donnees)


@router.delete(
    "/{etape_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def supprimer(
    etape_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> Response:
    """Supprime une étape. Réservé aux administrateurs."""

    supprimer_etape(db, etape_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
