
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import (
    creer_jeton_invitation,
    hasher_jeton_invitation,
)
from app.models.invitation import Invitation
from app.models.utilisateur import Utilisateur


DUREE_INVITATION_HEURES = 24


def creer_invitation(
    db: Session,
    utilisateur_id: int,
    administrateur_id: int,
) -> tuple[Invitation, str]:
    """Crée une invitation pour un compte qui attend son activation."""

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None:
        raise ValueError("Utilisateur introuvable.")

    if utilisateur.actif or utilisateur.mot_de_passe_hash is not None:
        raise ValueError(
            "Ce compte ne peut pas recevoir une invitation d'activation."
        )

    maintenant = datetime.now(timezone.utc)

    # Invalider les invitations précédentes encore valides.
    invitations_precedentes = db.scalars(
        select(Invitation).where(
            Invitation.utilisateur_id == utilisateur_id,
            Invitation.date_utilisation.is_(None),
            Invitation.date_expiration > maintenant,
        )
    ).all()

    for invitation_precedente in invitations_precedentes:
        if invitation_precedente.date_creation < maintenant:
            invitation_precedente.date_expiration = maintenant

    # Générer le jeton et son empreinte.
    jeton = creer_jeton_invitation()
    empreinte = hasher_jeton_invitation(jeton)

    invitation = Invitation(
        utilisateur_id=utilisateur_id,
        token_hash=empreinte,
        date_expiration=maintenant
        + timedelta(hours=DUREE_INVITATION_HEURES),
        cree_par=administrateur_id,
    )

    try:
        db.add(invitation)
        db.commit()
        db.refresh(invitation)

    except IntegrityError:
        db.rollback()
        raise ValueError(
            "Impossible de créer l'invitation avec ces informations."
        ) from None

    return invitation, jeton
