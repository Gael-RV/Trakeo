
from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.categorie import Categorie
from app.models.workflow import Workflow
from app.models.demande import Demande
from app.schemas.categorie import CategorieCreate, CategorieUpdate


def verifier_nom_unique(
    db: Session,
    nom: str,
    categorie_id: int | None = None,
) -> None:
    """Vérifie que le nom de la catégorie n'existe pas déjà."""

    requete = select(Categorie).where(
        func.lower(Categorie.nom) == nom.lower()
    )

    if categorie_id is not None:
        requete = requete.where(Categorie.id != categorie_id)

    if db.scalar(requete) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Une catégorie portant ce nom existe déjà.",
        )


def verifier_workflow(db: Session, workflow_id: int | None) -> None:
    """Vérifie l'existence et l'activité du workflow associé."""

    if workflow_id is None:
        return

    workflow = db.get(Workflow, workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    if not workflow.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Impossible d'associer une catégorie à un workflow désactivé.",
        )


def creer_categorie(db: Session, donnees: CategorieCreate) -> Categorie:
    """Crée une catégorie après vérification de ses données."""

    nom = donnees.nom.strip()

    verifier_nom_unique(db, nom)
    verifier_workflow(db, donnees.workflow_id)

    categorie = Categorie(
        **donnees.model_dump(exclude={"nom"}),
        nom=nom,
    )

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

    if not modifications:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Aucune modification fournie.",
        )

    if "nom" in modifications:
        nom = modifications["nom"]

        if nom is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Le nom de la catégorie ne peut pas être null.",
            )

        nom = nom.strip()

        verifier_nom_unique(db, nom, categorie.id)
        modifications["nom"] = nom

    if "workflow_id" in modifications:
        verifier_workflow(db, modifications["workflow_id"])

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
    """Supprime une catégorie si aucune demande ne l'utilise."""

    categorie = obtenir_categorie(db, categorie_id)

    requete = select(Demande.id).where(
        Demande.categorie_id == categorie_id
    ).limit(1)

    demande_existante = db.scalar(requete)

    if demande_existante is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de supprimer cette catégorie : "
                "elle est utilisée par une ou plusieurs demandes."
            ),
        )

    try:
        db.delete(categorie)
        db.commit()
    except Exception:
        db.rollback()
        raise
