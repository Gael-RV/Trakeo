
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.routes.dependencies import get_utilisateur_connecte
from app.db.session import get_db
from app.models.equipe import Equipe
from app.models.utilisateur import Utilisateur
from app.schemas.equipe import EquipeRead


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
