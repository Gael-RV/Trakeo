from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.demande import Demande
from app.models.historique_statut import HistoriqueStatut
from app.schemas.historique_statut import HistoriqueStatutCreate


def creer_historique_statut(
    db: Session,
    donnees: HistoriqueStatutCreate,
) -> HistoriqueStatut:
    """Enregistre un changement de statut dans l'historique."""

    demande = db.get(Demande, donnees.demande_id)

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    historique = HistoriqueStatut(**donnees.model_dump())

    try:
        db.add(historique)
        db.commit()
        db.refresh(historique)
        return historique
    except Exception:
        db.rollback()
        raise


def lister_historiques_demande(
    db: Session,
    demande_id: int,
) -> list[HistoriqueStatut]:
    """Récupère l'historique d'une demande, du plus récent au plus ancien."""

    demande = db.get(Demande, demande_id)

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    requete = (
        select(HistoriqueStatut)
        .where(HistoriqueStatut.demande_id == demande_id)
        .order_by(HistoriqueStatut.date_changement.desc())
    )

    return list(db.scalars(requete).all())