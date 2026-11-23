
from datetime import datetime, timezone
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.routes.dependencies import get_administrateur
from app.core.config import settings
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.invitation import InvitationCreate
from app.services.email_service import (
    ErreurEnvoiEmail,
    envoyer_email_invitation,
)
from app.services.invitation_service import creer_invitation

from app.core.security import hasher_jeton_invitation

router = APIRouter(
    prefix="/invitations",
    tags=["Invitations"],
)


@router.post("/", status_code=status.HTTP_201_CREATED)
def creer_invitation_route(
    donnees: InvitationCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Crée une invitation et envoie l'e-mail à l'utilisateur."""

    # 1. Créer l'invitation en base de données.
    try:
        invitation, jeton = creer_invitation(
            db=db,
            utilisateur_id=donnees.utilisateur_id,
            administrateur_id=administrateur.id,
        )

    except ValueError as erreur:
        message = str(erreur)

        if message == "Utilisateur introuvable.":
            code_http = status.HTTP_404_NOT_FOUND
        else:
            code_http = status.HTTP_409_CONFLICT

        raise HTTPException(
            status_code=code_http,
            detail=message,
        ) from erreur
   
        print(
        "DIAGNOSTIC CREATION :",
        hasher_jeton_invitation(jeton) == invitation.token_hash
    )
    # 2. Récupérer le compte auquel l'invitation appartient.
    utilisateur = db.get(Utilisateur, invitation.utilisateur_id)

    if utilisateur is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Impossible de retrouver le compte invité.",
        )

    # 3. Construire le lien d'activation personnel.
    lien_activation = (
        f"{settings.FRONTEND_URL.rstrip('/')}"
        f"/activer-compte?token={quote(jeton, safe='')}"
    )

    nom_complet = f"{utilisateur.prenom} {utilisateur.nom}".strip()

    # 4. Envoyer l'e-mail avec Brevo.
    try:
        envoyer_email_invitation(
            email_destinataire=utilisateur.email,
            nom_destinataire=nom_complet,
            lien_activation=lien_activation,
        )

    except ErreurEnvoiEmail as erreur:
        # L'e-mail n'a pas pu être envoyé : rendre le lien inutilisable.
        try:
            invitation.date_expiration = datetime.now(timezone.utc)
            db.commit()

        except Exception:
            db.rollback()

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=(
                "L'e-mail d'invitation n'a pas pu être envoyé. "
                "Vous pouvez réessayer."
            ),
        ) from erreur

    # 5. Retourner uniquement les informations non secrètes.
    return {
        "message": "Invitation créée et e-mail envoyé avec succès.",
        "invitation": {
            "id": invitation.id,
            "utilisateur_id": invitation.utilisateur_id,
            "date_creation": invitation.date_creation,
            "date_expiration": invitation.date_expiration,
            "cree_par": invitation.cree_par,
        },
    }
