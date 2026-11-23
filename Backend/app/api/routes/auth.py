
import logging
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    creer_jeton_acces,
    creer_jeton_invitation,
    hasher_jeton_invitation,
    hasher_mot_de_passe,
    verifier_mot_de_passe,
)
from app.db.session import get_db
from app.models.invitation import Invitation
from app.schemas.reinitialisation_mot_de_passe import (
    DemandeReinitialisationRequest,
    ReinitialiserMotDePasseRequest,
)
from app.models.utilisateur import Utilisateur
from app.models.reinitialisation_mot_de_passe import (
    ReinitialisationMotDePasse,
)
from app.schemas.auth import (
    ActiverCompteRequest,
    ConnexionRequest,
    JetonResponse,
)

from app.services.email_service import (
    ErreurEnvoiEmail,
    envoyer_email_reinitialisation,
)

from app.api.routes.dependencies import get_utilisateur_connecte
from app.schemas.utilisateur import UtilisateurConnecteRead

from app.models.role import Role
from app.models.equipe import Equipe
logger = logging.getLogger(__name__)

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

    empreinte = hasher_jeton_invitation(donnees.jeton)

    invitation = db.scalar(
        select(Invitation)
        .where(Invitation.token_hash == empreinte)
        .with_for_update()
    )

    maintenant = datetime.now(timezone.utc)
    if invitation is None:
      print("DIAGNOSTIC ACTIVATION : invitation introuvable")
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Invitation invalide ou expirée.",
    )

    if invitation.date_utilisation is not None:
      print("DIAGNOSTIC ACTIVATION : invitation déjà utilisée")
      raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Invitation invalide ou expirée.",
    )

    if invitation.date_expiration <= maintenant:
       print("DIAGNOSTIC ACTIVATION : invitation expirée")
       raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Invitation invalide ou expirée.",
    )

    utilisateur = db.get(Utilisateur, invitation.utilisateur_id)

    if (
        utilisateur is None
        or utilisateur.actif
        or utilisateur.mot_de_passe_hash is not None
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette invitation ne peut pas être utilisée.",
        )

    utilisateur.mot_de_passe_hash = hasher_mot_de_passe(
        donnees.mot_de_passe
    )
    utilisateur.actif = True
    invitation.date_utilisation = maintenant

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {
        "message": "Compte activé avec succès. Vous pouvez vous connecter."
    }


@router.post("/mot-de-passe-oublie")
def demander_reinitialisation(
    donnees: DemandeReinitialisationRequest,
    db: Session = Depends(get_db),
):
    """Envoie un lien de réinitialisation si le compte existe."""

    message = (
        "Si cette adresse correspond à un compte Trakeo, "
        "un lien de réinitialisation vous sera envoyé."
    )

    email = str(donnees.email).strip().lower()

    utilisateur = db.scalar(
        select(Utilisateur).where(Utilisateur.email == email)
    )

    # Ne pas révéler si une adresse possède un compte Trakeo.
    if (
        utilisateur is None
        or not utilisateur.actif
        or utilisateur.mot_de_passe_hash is None
    ):
        return {"message": message}

    maintenant = datetime.now(timezone.utc)

    # Invalider les anciennes demandes de cet utilisateur.
    db.execute(
        delete(ReinitialisationMotDePasse).where(
            ReinitialisationMotDePasse.utilisateur_id == utilisateur.id
        )
    )

    # Générer un nouveau jeton sécurisé.
    jeton = creer_jeton_invitation()
    empreinte = hasher_jeton_invitation(jeton)

    reinitialisation = ReinitialisationMotDePasse(
        utilisateur_id=utilisateur.id,
        token_hash=empreinte,
        date_expiration=maintenant + timedelta(minutes=30),
    )

    db.add(reinitialisation)

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    # Construire le lien envoyé par e-mail.
    lien = (
        f"{settings.FRONTEND_URL.rstrip('/')}"
        f"/reinitialiser-mot-de-passe?jeton={jeton}"
    )

    try:
        envoyer_email_reinitialisation(
            email_destinataire=utilisateur.email,
            nom_destinataire=f"{utilisateur.prenom} {utilisateur.nom}",
            lien_reinitialisation=lien,
        )

    except ErreurEnvoiEmail:
        logger.exception(
            "Échec de l'envoi du lien de réinitialisation."
        )

        # Supprimer le jeton si l'e-mail n'a pas pu être envoyé.
        try:
            db.execute(
                delete(ReinitialisationMotDePasse).where(
                    ReinitialisationMotDePasse.token_hash == empreinte
                )
            )
            db.commit()
        except Exception:
            db.rollback()
            logger.exception(
                "Impossible de supprimer le jeton non envoyé."
            )

    return {"message": message}




@router.post("/reinitialiser-mot-de-passe")
def reinitialiser_mot_de_passe(
    donnees: ReinitialiserMotDePasseRequest,
    db: Session = Depends(get_db),
):
    """Modifie le mot de passe à partir d'un jeton valide."""

    empreinte = hasher_jeton_invitation(donnees.jeton)

    reinitialisation = db.scalar(
        select(ReinitialisationMotDePasse)
        .where(ReinitialisationMotDePasse.token_hash == empreinte)
        .with_for_update()
    )

    maintenant = datetime.now(timezone.utc)

    if (
        reinitialisation is None
        or reinitialisation.date_utilisation is not None
        or reinitialisation.date_expiration <= maintenant
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Lien de réinitialisation invalide ou expiré.",
        )

    utilisateur = db.get(
        Utilisateur,
        reinitialisation.utilisateur_id,
    )

    if utilisateur is None or not utilisateur.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce compte ne peut pas être réinitialisé.",
        )

    utilisateur.mot_de_passe_hash = hasher_mot_de_passe(
        donnees.nouveau_mot_de_passe
    )

    reinitialisation.date_utilisation = maintenant

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {
        "message": "Mot de passe modifié avec succès. Vous pouvez vous connecter."
    }




@router.get("/me", response_model=UtilisateurConnecteRead)
def obtenir_utilisateur_connecte(
    db: Session = Depends(get_db),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
):
    role = db.get(Role, utilisateur.role_id)

    if role is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Le rôle de cet utilisateur est introuvable.",
        )

    equipe = None

    if utilisateur.equipe_id is not None:
        equipe = db.get(Equipe, utilisateur.equipe_id)

    return {
        "id": utilisateur.id,
        "nom": utilisateur.nom,
        "prenom": utilisateur.prenom,
        "email": utilisateur.email,
        "actif": utilisateur.actif,
        "date_creation": utilisateur.date_creation,
        "role_id": utilisateur.role_id,
        "equipe_id": utilisateur.equipe_id,
        "photo_profil": utilisateur.photo_profil,
        "role": role,
        "equipe": equipe,
    }
