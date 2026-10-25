
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.workflow import Workflow
from app.schemas.workflow import WorkflowCreate, WorkflowUpdate


def creer_workflow(db: Session, donnees: WorkflowCreate) -> Workflow:
    """Crée un workflow."""

    workflow = Workflow(**donnees.model_dump())

    db.add(workflow)

    try:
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


def obtenir_workflow(db: Session, workflow_id: int) -> Workflow:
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

    for champ, valeur in modifications.items():
        setattr(workflow, champ, valeur)

    try:
        db.commit()
        db.refresh(workflow)
    except Exception:
        db.rollback()
        raise

    return workflow


def supprimer_workflow(db: Session, workflow_id: int) -> None:
    """Supprime un workflow existant."""

    workflow = obtenir_workflow(db, workflow_id)

    try:
        db.delete(workflow)
        db.commit()
    except Exception:
        db.rollback()
        raise
