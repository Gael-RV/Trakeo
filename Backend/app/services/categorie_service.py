
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.categorie import Categorie
from app.models.workflow import Workflow
from app.schemas.categorie import CategorieCreate, CategorieUpdate


def creer_categorie(db: Session, donnees: CategorieCreate) -> Categorie:
    """Crée une catégorie après vérification du workflow associé."""

    if donnees.workflow_id is not None:
        workflow = db.get(Workflow, donnees.workflow_id)

        if workflow is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Workflow introuvable.",
            )

    categorie = Categorie(**donnees.model_dump())

    db.add(categorie)

    try:
        db.commit()
        db.refresh(categorie)
    except Exception:
        db.rollback()
        raise

    return categorie


def lister_categories(db: Session) -> list[Categorie]:
    """Retourne toutes les catégories."""

    requete = select(Categorie).order_by(Categorie.nom)
    return list(db.scalars(requete).all())


def obtenir_categorie(db: Session, categorie_id: int) -> Categorie:
    """Retourne une catégorie par son identifiant."""

    categorie = db.get(Categorie, categorie_id)

    if categorie is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Catégorie introuvable.",
        )

    return categorie


def modifier_categorie(
    db: Session,
    categorie_id: int,
    donnees: CategorieUpdate,
) -> Categorie:
    """Modifie une catégorie existante."""

    categorie = obtenir_categorie(db, categorie_id)
    modifications = donnees.model_dump(exclude_unset=True)

    if "workflow_id" in modifications and modifications["workflow_id"] is not None:
        workflow = db.get(Workflow, modifications["workflow_id"])

        if workflow is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Workflow introuvable.",
            )

    for champ, valeur in modifications.items():
        setattr(categorie, champ, valeur)

    try:
        db.commit()
        db.refresh(categorie)
    except Exception:
        db.rollback()
        raise

    return categorie


def supprimer_categorie(db: Session, categorie_id: int) -> None:
    """Supprime une catégorie existante."""

    categorie = obtenir_categorie(db, categorie_id)

    try:
        db.delete(categorie)
        db.commit()
    except Exception:
        db.rollback()
        raise
