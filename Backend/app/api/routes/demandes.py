
from fastapi import APIRouter, Depends, status,Query
from sqlalchemy.orm import Session

from app.api.routes.dependencies import get_utilisateur_connecte
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.demande import DemandeCreate, DemandeRead,DemandeUpdate,DemandePrioriteUpdate,DemandeRefus
from app.services.demande_service import (
    creer_demande,
    lister_demandes_utilisateur,
    obtenir_demande_utilisateur,
    modifier_demande_utilisateur,
    demarrer_traitement_demande,
    annuler_demande_utilisateur,
    modifier_priorite_demande,
    changer_statut_demande,
    terminer_etape_demande,
    lister_demandes_a_traiter,
)

from app.models.demande import StatutDemande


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

    demande = creer_demande(
        db=db,
        donnees=donnees,
        utilisateur_id=utilisateur.id,
    )

    return demande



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

    demandes = lister_demandes_utilisateur(
        db=db,
        utilisateur_id=utilisateur.id,
        limite=limite,
        decalage=decalage,
        
    )

    return demandes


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
    """Retourne les demandes nécessitant l'intervention du responsable."""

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
    """Retourne le détail d'une demande de l'utilisateur connecté."""

    demande = obtenir_demande_utilisateur(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
    )

    return demande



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

    demande = modifier_demande_utilisateur(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
        donnees=donnees,
    )

    return demande



@router.patch(
    "/{demande_id}/annuler",
    response_model=DemandeRead,
)
def annuler_ma_demande(
    demande_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Annule une demande en attente appartenant à l'utilisateur connecté."""

    demande = annuler_demande_utilisateur(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
    )

    return demande



@router.patch(
    "/{demande_id}/priorite",
    response_model=DemandeRead,
)
def modifier_priorite(
    demande_id: int,
    donnees: DemandePrioriteUpdate,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Modifie la priorité d'une demande en tant que responsable de son équipe."""

    demande = modifier_priorite_demande(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
        donnees=donnees,
    )

    return demande

@router.patch("/{demande_id}/valider", response_model=DemandeRead)
def valider_demande(
    demande_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> DemandeRead:
    """Valide une demande en tant que responsable de son équipe."""

    return changer_statut_demande(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
        nouveau_statut=StatutDemande.APPROUVEE,
    )

@router.patch("/{demande_id}/refuser", response_model=DemandeRead)
def refuser_demande(
    demande_id: int,
    donnees: DemandeRefus,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
):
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
):
    """Démarre le traitement d'une demande approuvée."""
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
):
    """Termine l'étape courante d'une demande."""
    return terminer_etape_demande(
        db=db,
        demande_id=demande_id,
        utilisateur_id=utilisateur.id,
    )