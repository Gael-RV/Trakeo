
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.routes.dependencies import (
    get_administrateur,
    get_utilisateur_connecte,
)
from app.db.session import get_db
from app.models.equipe import Equipe
from app.models.utilisateur import Utilisateur
from app.schemas.equipe import EquipeCreate, EquipeRead


router = APIRouter(
    prefix="/equipes",
    tags=["Équipes"],
)


@router.get(
    "/",
    response_model=list[EquipeRead],
)
def lister_equipes(
    db: Session = Depends(get_db),
    utilisateur_connecte: Utilisateur = Depends(get_utilisateur_connecte),
):
    """Récupère les équipes enregistrées dans la base de données."""

    requete = select(Equipe).order_by(Equipe.id)
    equipes = db.scalars(requete).all()

    return equipes


@router.post(
    "/",
    response_model=EquipeRead,
    status_code=status.HTTP_201_CREATED,
)
def creer_equipe(
    donnees: EquipeCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Crée une nouvelle équipe. Réservé à l'administrateur."""

    # Nettoyer le nom de l'équipe
    nom = donnees.nom.strip()

    if not nom:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Le nom de l'équipe est obligatoire.",
        )

    # Vérifier si le nom existe déjà
    requete = select(Equipe).where(Equipe.nom == nom)
    equipe_existante = db.scalars(requete).first()

    if equipe_existante:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Une équipe portant ce nom existe déjà.",
        )

    # Vérifier si le responsable existe
    if donnees.responsable_id is not None:
        requete = select(Utilisateur).where(
            Utilisateur.id == donnees.responsable_id
        )
        responsable = db.scalars(requete).first()

        if responsable is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Le responsable indiqué n'existe pas.",
            )

    # Créer l'équipe
    nouvelle_equipe = Equipe(
        nom=nom,
        responsable_id=donnees.responsable_id,
    )

    try:
        db.add(nouvelle_equipe)
        db.commit()
        db.refresh(nouvelle_equipe)

    except Exception:
        db.rollback()
        raise

    return nouvelle_equipe
