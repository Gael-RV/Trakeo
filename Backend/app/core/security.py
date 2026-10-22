from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from app.core.config import settings
from jwt.exceptions import InvalidTokenError
import hashlib
import secrets


password_hash = PasswordHash.recommended()


def hasher_mot_de_passe(mot_de_passe: str) -> str:
    """Transforme un mot de passe en hash sécurisé."""
    return password_hash.hash(mot_de_passe)


def verifier_mot_de_passe(
    mot_de_passe: str,
    mot_de_passe_hash: str,
) -> bool:
    """Vérifie un mot de passe par rapport à son hash."""
    return password_hash.verify(
        mot_de_passe,
        mot_de_passe_hash,
    )


def creer_jeton_acces(utilisateur_id: int) -> str:
    """Crée un jeton JWT avec une date d'expiration."""
    date_expiration = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    donnees_jeton = {
        "sub": str(utilisateur_id),
        "exp": date_expiration,
    }

    return jwt.encode(
        donnees_jeton,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )


def verifier_jeton_acces(jeton: str) -> dict:
    """Vérifie un JWT et retourne ses informations."""
    try:
        return jwt.decode(
            jeton,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )
    except InvalidTokenError as erreur:
        raise ValueError("Jeton invalide ou expiré.") from erreur
    
def creer_jeton_invitation() -> str:
    """Génère un jeton d'invitation aléatoire et sécurisé."""
    return secrets.token_urlsafe(32)


def hasher_jeton_invitation(jeton: str) -> str:
    """Calcule l'empreinte SHA-256 d'un jeton d'invitation."""
    return hashlib.sha256(jeton.encode("utf-8")).hexdigest()