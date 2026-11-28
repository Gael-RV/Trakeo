
from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.workflow import Workflow
from app.models.etape import Etape
from app.schemas.workflow import WorkflowCreate, WorkflowUpdate


def verifier_nom_unique(
    db: Session,
    nom: str,
    workflow_id: int | None = None,
) -> None:
    """Vérifie que le nom du workflow n'est pas déjà utilisé."""

    requete = select(Workflow).where(
        func.lower(Workflow.nom) == nom.lower()
    )

    # Exclure le workflow actuel lors d'une modification.
    if workflow_id is not None:
        requete = requete.where(Workflow.id != workflow_id)

    workflow_existant = db.scalars(requete).first()

    if workflow_existant:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Un workflow portant ce nom existe déjà.",
        )


def creer_workflow(
    db: Session,
    donnees: WorkflowCreate,
) -> Workflow:
    """Crée un workflow."""

    nom = donnees.nom.strip()

    if not nom:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Le nom du workflow est obligatoire.",
        )

    verifier_nom_unique(db, nom)

    workflow = Workflow(
        nom=nom,
        actif=True,
    )

    try:
        db.add(workflow)
        db.commit()
        db.refresh(workflow)

    except Exception:
        db.rollback()
        raise

    return workflow


def lister_workflows(db: Session) -> list[Workflow]:
    """Retourne tous les workflows."""

    requete = select(Workflow).order_by(Workflow.id)

    return list(db.scalars(requete).all())


def obtenir_workflow(
    db: Session,
    workflow_id: int,
) -> Workflow:
    """Retourne un workflow par son identifiant."""

    workflow = db.get(Workflow, workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    return workflow


def modifier_workflow(
    db: Session,
    workflow_id: int,
    donnees: WorkflowUpdate,
) -> Workflow:
    """Modifie un workflow existant."""

    workflow = obtenir_workflow(db, workflow_id)

    modifications = donnees.model_dump(exclude_unset=True)

    if not modifications:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Aucune modification fournie.",
        )

    # Vérifier le nom avant toute modification.
    if "nom" in modifications:
        nom = modifications["nom"]

        if nom is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Le nom du workflow ne peut pas être vide.",
            )

        nom = nom.strip()

        if not nom:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Le nom du workflow est obligatoire.",
            )

        verifier_nom_unique(
            db,
            nom,
            workflow_id,
        )

        modifications["nom"] = nom

    # Le champ actif ne peut pas être NULL.
    if "actif" in modifications and modifications["actif"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Le statut actif du workflow est obligatoire.",
        )

    for champ, valeur in modifications.items():
        setattr(workflow, champ, valeur)

    try:
        db.commit()
        db.refresh(workflow)

    except Exception:
        db.rollback()
        raise

    return workflow


def supprimer_workflow(
    db: Session,
    workflow_id: int,
) -> None:
    """Supprime un workflow uniquement s'il ne possède aucune étape."""

    workflow = obtenir_workflow(db, workflow_id)

    # Vérifier si le workflow possède encore des étapes.
    requete = (
        select(Etape.id)
        .where(Etape.workflow_id == workflow_id)
        .limit(1)
    )

    etape_existante = db.scalar(requete)

    if etape_existante is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de supprimer ce workflow : "
                "il possède encore des étapes. "
                "Supprimez ou réorganisez ses étapes avant de continuer."
            ),
        )

    try:
        db.delete(workflow)
        db.commit()

    except Exception:
        db.rollback()
        raise
