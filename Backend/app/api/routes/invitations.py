
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.routes.dependencies import get_administrateur
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.invitation import InvitationCreate
from app.services.invitation_service import creer_invitation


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
    """Crée une invitation pour un utilisateur, côté administrateur."""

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

    return {
        "message": "Invitation créée avec succès.",
        "invitation": {
            "id": invitation.id,
            "utilisateur_id": invitation.utilisateur_id,
            "date_creation": invitation.date_creation,
            "date_expiration": invitation.date_expiration,
            "cree_par": invitation.cree_par,
        },
        "jeton": jeton,
    }
