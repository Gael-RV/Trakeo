from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.orm import Session

from app.api.routes.dependencies import get_utilisateur_connecte
from app.db.session import get_db

from app.models.utilisateur import Utilisateur
from app.models.demande import StatutDemande

from app.schemas.demande import (
    DemandeCreate,
    DemandeRead,
    DemandeUpdate,
    DemandeAffectationWorkflow,
    DemandeRefus,
)

from app.services.demande_service import (
    creer_demande,
    lister_demandes_utilisateur,
    obtenir_demande_utilisateur,
    modifier_demande_utilisateur,
    annuler_demande_utilisateur,
    affecter_workflow_demande,
    changer_statut_demande,
    demarrer_traitement_demande,
    terminer_etape_demande,
    lister_demandes_a_traiter,
)


router = APIRouter(
    prefix="/demandes",
    tags=["Demandes"],
)


@router.post(
    "/",
    response_model=DemandeRead,
    status_code=status.HTTP_201_CREATED,
)
def creer_demande_route(
    donnees: DemandeCreate,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Crée une demande pour l'utilisateur connecté."""

    return creer_demande(
        db=db,
        donnees=donnees,
        utilisateur_id=utilisateur.id,
    )


@router.get(
    "/",
    response_model=list[DemandeRead],
)
def lister_mes_demandes(
    limite: int = Query(default=20, ge=1, le=100),
    decalage: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> list[DemandeRead]:
    """Retourne les demandes de l'utilisateur connecté."""

    return lister_demandes_utilisateur(
        db=db,
        utilisateur_id=utilisateur.id,
        limite=limite,
        decalage=decalage,
    )


@router.get(
    "/a-traiter",
    response_model=list[DemandeRead],
)
def lister_mes_demandes_a_traiter(
    limite: int = Query(default=20, ge=1, le=100),
    decalage: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> list[DemandeRead]:
    """
    Retourne les demandes accessibles selon le rôle :
    toutes les demandes pour l'administrateur,
    les demandes de son équipe et de ses étapes pour le responsable.
    """

    return lister_demandes_a_traiter(
        db=db,
        utilisateur_id=utilisateur.id,
        limite=limite,
        decalage=decalage,
    )


@router.get(
    "/{demande_id}",
    response_model=DemandeRead,
)
def obtenir_ma_demande(
    demande_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """
    Retourne le détail d'une demande.
    L'administrateur peut consulter toutes les demandes.
    Les autres utilisateurs consultent uniquement les leurs.
    """

    return obtenir_demande_utilisateur(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
    )


@router.patch(
    "/{demande_id}",
    response_model=DemandeRead,
)
def modifier_ma_demande(
    demande_id: int,
    donnees: DemandeUpdate,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Modifie une demande encore en attente."""

    return modifier_demande_utilisateur(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
        donnees=donnees,
    )


@router.patch(
    "/{demande_id}/annuler",
    response_model=DemandeRead,
)
def annuler_ma_demande(
    demande_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Annule une demande en attente."""

    return annuler_demande_utilisateur(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
    )


@router.patch(
    "/{demande_id}/affecter-workflow",
    response_model=DemandeRead,
)
def affecter_workflow(
    demande_id: int,
    donnees: DemandeAffectationWorkflow,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """
    Affecte un workflow et une priorité à une demande.
    Action réservée au responsable de l'équipe du demandeur.
    """

    return affecter_workflow_demande(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
        donnees=donnees,
    )


@router.patch(
    "/{demande_id}/refuser",
    response_model=DemandeRead,
)
def refuser_demande(
    demande_id: int,
    donnees: DemandeRefus,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """
    Refuse une demande en attente.
    Accessible au responsable de l'équipe et à l'administrateur.
    """

    return changer_statut_demande(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
        nouveau_statut=StatutDemande.REFUSEE,
        commentaire=donnees.commentaire,
    )


@router.patch(
    "/{demande_id}/demarrer",
    response_model=DemandeRead,
)
def demarrer_traitement(
    demande_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Démarre le traitement de la première étape."""

    return demarrer_traitement_demande(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
    )


@router.patch(
    "/{demande_id}/terminer-etape",
    response_model=DemandeRead,
)
def terminer_etape(
    demande_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Termine l'étape courante et active la suivante."""

    return terminer_etape_demande(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
    )