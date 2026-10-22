from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import (
    creer_jeton_acces,
    verifier_mot_de_passe,
    hasher_mot_de_passe,
    hasher_jeton_invitation,
)
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.schemas.auth import ConnexionRequest, JetonResponse


from datetime import datetime, timezone
from app.models.invitation import Invitation
from app.schemas.auth import ActiverCompteRequest

router = APIRouter(prefix="/auth", tags=["Authentification"])


@router.post("/login", response_model=JetonResponse)
def connexion(
    donnees: ConnexionRequest,
    db: Session = Depends(get_db),
) -> JetonResponse:
    """Authentifie un utilisateur et renvoie un jeton d'accès."""

    utilisateur = db.scalar(
        select(Utilisateur).where(
            Utilisateur.email == str(donnees.email).lower()
        )
    )

    if (
        utilisateur is None
        or utilisateur.mot_de_passe_hash is None
        or not verifier_mot_de_passe(
            donnees.mot_de_passe,
            utilisateur.mot_de_passe_hash,
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou mot de passe incorrect.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not utilisateur.actif:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ce compte est désactivé.",
        )

    jeton = creer_jeton_acces(utilisateur.id)

    return JetonResponse(access_token=jeton)




@router.post("/activer-compte")
def activer_compte(
    donnees: ActiverCompteRequest,
    db: Session = Depends(get_db),
):
    """Active un compte à partir d'une invitation valide."""

    # Calculer l'empreinte du jeton reçu.
    empreinte = hasher_jeton_invitation(donnees.jeton)

    # Verrouiller l'invitation pendant son traitement.
    invitation = db.scalar(
        select(Invitation)
        .where(Invitation.token_hash == empreinte)
        .with_for_update()
    )

    maintenant = datetime.now(timezone.utc)

    # Vérifier que l'invitation existe et reste valide.
    if (
        invitation is None
        or invitation.date_utilisation is not None
        or invitation.date_expiration <= maintenant
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invitation invalide ou expirée.",
        )

    utilisateur = db.get(Utilisateur, invitation.utilisateur_id)

    # Vérifier que le compte attend réellement son activation.
    if (
        utilisateur is None
        or utilisateur.actif
        or utilisateur.mot_de_passe_hash is not None
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette invitation ne peut pas être utilisée.",
        )

    # Préparer l'activation du compte.
    utilisateur.mot_de_passe_hash = hasher_mot_de_passe(
        donnees.mot_de_passe
    )
    utilisateur.actif = True
    invitation.date_utilisation = maintenant

    try:
        # Enregistrer l'activation et l'utilisation ensemble.
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Compte activé avec succès. Vous pouvez vous connecter."
    }
