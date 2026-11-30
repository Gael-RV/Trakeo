from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.security import verifier_jeton_acces
from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.models.role import Role

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_utilisateur_connecte(
    jeton: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> Utilisateur:
    """Vérifie le JWT et retourne l'utilisateur connecté."""

    try:
        donnees_jeton = verifier_jeton_acces(jeton)
        utilisateur_id = int(donnees_jeton["sub"])
    except (ValueError, KeyError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Jeton invalide ou expiré.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None or not utilisateur.actif:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Utilisateur introuvable ou compte désactivé.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return utilisateur


def get_administrateur(
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
    db: Session = Depends(get_db),
) -> Utilisateur:
    """Vérifie que l'utilisateur connecté est administrateur."""

    role = db.get(Role, utilisateur.role_id)

    if role is None or role.nom.strip().lower() != "administrateur":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès réservé aux administrateurs.",
        )

    return utilisateur


def get_administrateur_ou_responsable(
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
    db: Session = Depends(get_db),
) -> Utilisateur:
    """Autorise les administrateurs et les responsables."""

    role = db.get(Role, utilisateur.role_id)

    if role is None or role.nom.strip().lower() not in (
        "administrateur",
        "responsable",
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès réservé aux administrateurs et aux responsables.",
        )

    return utilisateur