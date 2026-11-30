from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.api.routes.dependencies import (
    get_administrateur,
    get_administrateur_ou_responsable,
)
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.workflow import (
    WorkflowCreate,
    WorkflowRead,
    WorkflowUpdate,
)
from app.services.workflow_service import (
    creer_workflow,
    lister_workflows,
    lister_workflows_actifs,
    obtenir_workflow,
    modifier_workflow,
    supprimer_workflow,
)

router = APIRouter(
    prefix="/workflows",
    tags=["Workflows"],
)


@router.post(
    "/",
    response_model=WorkflowRead,
    status_code=status.HTTP_201_CREATED,
)
def creer(
    donnees: WorkflowCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> WorkflowRead:
    """Crée un workflow. Réservé aux administrateurs."""

    return creer_workflow(db, donnees)


@router.get("/", response_model=list[WorkflowRead])
def lister(
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> list[WorkflowRead]:
    """Liste tous les workflows. Réservé aux administrateurs."""

    return lister_workflows(db)


@router.get(
    "/disponibles",
    response_model=list[WorkflowRead],
)
def lister_disponibles(
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_administrateur_ou_responsable),
) -> list[WorkflowRead]:
    """Liste les workflows actifs pour leur affectation aux demandes."""

    return lister_workflows_actifs(db)


@router.get("/{workflow_id}", response_model=WorkflowRead)
def obtenir(
    workflow_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> WorkflowRead:
    """Récupère un workflow. Réservé aux administrateurs."""

    return obtenir_workflow(db, workflow_id)


@router.patch("/{workflow_id}", response_model=WorkflowRead)
def modifier(
    workflow_id: int,
    donnees: WorkflowUpdate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> WorkflowRead:
    """Modifie un workflow. Réservé aux administrateurs."""

    return modifier_workflow(db, workflow_id, donnees)


@router.delete(
    "/{workflow_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def supprimer(
    workflow_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
) -> Response:
    """Supprime un workflow. Réservé aux administrateurs."""

    supprimer_workflow(db, workflow_id)

    return Response(status_code=status.HTTP_204_NO_CONTENT)