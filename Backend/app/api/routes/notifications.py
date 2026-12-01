
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.notification import NotificationRead
from app.api.routes.dependencies import get_utilisateur_connecte

from app.services.notification_service import (
    lister_notifications,
    compter_notifications_non_lues,
    marquer_notification_lue,
    marquer_toutes_notifications_lues,
)


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)


@router.get("/", response_model=list[NotificationRead])
def obtenir_notifications(
    limite: int = Query(default=20, ge=1, le=100),
    decalage: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
):
    """Récupérer les notifications de l'utilisateur connecté."""

    return lister_notifications(
        db=db,
        utilisateur_id=utilisateur.id,
        limite=limite,
        decalage=decalage,
    )


@router.get("/non-lues/count")
def obtenir_nombre_notifications_non_lues(
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
):
    """Compter les notifications non lues."""

    nombre = compter_notifications_non_lues(
        db=db,
        utilisateur_id=utilisateur.id,
    )

    return {"nombre": nombre}


@router.patch(
    "/{notification_id}/lire",
    response_model=NotificationRead,
)
def lire_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
):
    """Marquer une notification comme lue."""

    notification = marquer_notification_lue(
        db=db,
        notification_id=notification_id,
        utilisateur_id=utilisateur.id,
    )

    db.commit()
    db.refresh(notification)

    return notification


@router.patch("/lire-tout")
def lire_toutes_notifications(
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
):
    """Marquer toutes les notifications comme lues."""

    nombre = marquer_toutes_notifications_lues(
        db=db,
        utilisateur_id=utilisateur.id,
    )

    db.commit()

    return {
        "message": "Toutes les notifications ont été marquées comme lues.",
        "nombre_modifie": nombre,
    }
