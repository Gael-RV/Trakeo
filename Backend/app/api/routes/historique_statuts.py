from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.routes.dependencies import get_administrateur
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.historique_statut import HistoriqueStatutRead
from app.services.historique_statut_service import (
    lister_historiques_demande,
)

router = APIRouter(
    prefix="/historique-statuts",
    tags=["Historique des statuts"],
)


@router.get(
    "/demande/{demande_id}",
    response_model=list[HistoriqueStatutRead],
)
def obtenir_historique_demande(
    demande_id: int,
    db: Session = Depends(get_db),
    _: Utilisateur = Depends(get_administrateur),
):
    return lister_historiques_demande(db, demande_id)