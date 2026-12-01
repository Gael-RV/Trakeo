
from sqlalchemy.orm import Session

from fastapi import HTTPException, status

from app.models.notification import Notification, TypeNotification
from app.models.utilisateur import Utilisateur


def creer_notifications_application(
    db: Session,
    utilisateurs_ids: list[int],
    demande_id: int,
    type_notification: TypeNotification,
    titre: str,
    message: str,
) -> list[Notification]:
    """
    Crée une notification interne pour chaque utilisateur actif.

    Ne fait pas de commit afin de conserver la transaction
    avec l'action qui a déclenché la notification.
    """

    # Éliminer les doublons tout en conservant l'ordre
    utilisateurs_ids = list(dict.fromkeys(utilisateurs_ids))

    if not utilisateurs_ids:
        return []

    # Récupérer uniquement les utilisateurs actifs
    utilisateurs = (
        db.query(Utilisateur)
        .filter(
            Utilisateur.id.in_(utilisateurs_ids),
            Utilisateur.actif.is_(True),
        )
        .all()
    )

    notifications = []

    for utilisateur in utilisateurs:
        notification = Notification(
            utilisateur_id=utilisateur.id,
            demande_id=demande_id,
            type=type_notification,
            titre=titre,
            message=message,
            canal="APPLICATION",
            statut_envoi="NON_APPLICABLE",
        )

        notifications.append(notification)

    if notifications:
        db.add_all(notifications)

    return notifications


def lister_notifications(
    db: Session,
    utilisateur_id: int,
    limite: int = 20,
    decalage: int = 0,
) -> list[Notification]:
    """
    Retourne les notifications de l'utilisateur connecté,
    des plus récentes aux plus anciennes.
    """

    return (
        db.query(Notification)
        .filter(Notification.utilisateur_id == utilisateur_id)
        .order_by(
            Notification.date_creation.desc(),
            Notification.id.desc(),
        )
        .offset(decalage)
        .limit(limite)
        .all()
    )


def compter_notifications_non_lues(
    db: Session,
    utilisateur_id: int,
) -> int:
    """
    Retourne le nombre de notifications non lues
    de l'utilisateur connecté.
    """

    return (
        db.query(Notification)
        .filter(
            Notification.utilisateur_id == utilisateur_id,
            Notification.est_lue.is_(False),
        )
        .count()
    )


def marquer_notification_lue(
    db: Session,
    notification_id: int,
    utilisateur_id: int,
) -> Notification:
    """
    Marque une notification comme lue.

    L'utilisateur ne peut modifier que ses propres notifications.
    """

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.utilisateur_id == utilisateur_id,
        )
        .first()
    )

    if notification is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification introuvable.",
        )

    notification.est_lue = True

    return notification


def marquer_toutes_notifications_lues(
    db: Session,
    utilisateur_id: int,
) -> int:
    """
    Marque toutes les notifications non lues
    de l'utilisateur connecté comme lues.

    Retourne le nombre de notifications modifiées.
    """

    nombre_modifie = (
        db.query(Notification)
        .filter(
            Notification.utilisateur_id == utilisateur_id,
            Notification.est_lue.is_(False),
        )
        .update(
            {"est_lue": True},
            synchronize_session=False,
        )
    )

    return nombre_modifie
