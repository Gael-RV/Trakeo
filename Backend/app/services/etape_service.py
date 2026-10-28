
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.etape import Etape
from app.models.workflow import Workflow
from app.schemas.etape import EtapeCreate,EtapeUpdate
from app.models.utilisateur import Utilisateur



def creer_etape(db: Session, donnees: EtapeCreate) -> Etape:
    """Crée une étape dans un workflow existant."""

    workflow = db.get(Workflow, donnees.workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    # Le responsable est facultatif.
    if donnees.responsable_id is not None:
        responsable = db.get(Utilisateur, donnees.responsable_id)

        if responsable is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Utilisateur responsable introuvable.",
            )

        if not responsable.actif:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Impossible d'attribuer une étape à un utilisateur désactivé.",
            )

    nouvelle_etape = Etape(**donnees.model_dump())
    db.add(nouvelle_etape)

    try:
        db.commit()
        db.refresh(nouvelle_etape)
    except Exception:
        db.rollback()
        raise

    return nouvelle_etape



def lister_etapes(db: Session, workflow_id: int) -> list[Etape]:
    """Retourne les étapes d'un workflow dans leur ordre d'exécution."""

    workflow = db.get(Workflow, workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    requete = (
        select(Etape)
        .where(Etape.workflow_id == workflow_id)
        .order_by(Etape.ordre)
    )

    return list(db.scalars(requete).all())


def obtenir_etape(db: Session, etape_id: int) -> Etape:
    """Retourne une étape à partir de son identifiant."""

    etape = db.get(Etape, etape_id)

    if etape is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Étape introuvable.",
        )

    return etape



def modifier_etape(
    db: Session,
    etape_id: int,
    donnees: EtapeUpdate,
) -> Etape:
    """Modifie les informations d'une étape existante."""

    etape = obtenir_etape(db, etape_id)
    modifications = donnees.model_dump(exclude_unset=True)

    # Vérifier le responsable uniquement si ce champ est modifié.
    if "responsable_id" in modifications:
        responsable_id = modifications["responsable_id"]

        # None permet de retirer le responsable.
        if responsable_id is not None:
            responsable = db.get(Utilisateur, responsable_id)

            if responsable is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Utilisateur responsable introuvable.",
                )

            if not responsable.actif:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Impossible d'attribuer une étape à un utilisateur désactivé.",
                )

    for champ, valeur in modifications.items():
        setattr(etape, champ, valeur)

    try:
        db.commit()
        db.refresh(etape)
    except Exception:
        db.rollback()
        raise

    return etape



def supprimer_etape(db: Session, etape_id: int) -> None:
    """Supprime une étape existante."""

    etape = obtenir_etape(db, etape_id)

    try:
        db.delete(etape)
        db.commit()
    except Exception:
        db.rollback()
        raise

