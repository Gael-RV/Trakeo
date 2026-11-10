
import httpx
from html import escape

from app.core.config import settings


URL_API_BREVO = "https://api.brevo.com/v3/smtp/email"
DELAI_MAXIMUM_SECONDES = 10.0


class ErreurEnvoiEmail(Exception):
    """Erreur survenue pendant l'envoi d'un e-mail."""


def envoyer_email_invitation(
    email_destinataire: str,
    nom_destinataire: str,
    lien_activation: str,
) -> None:
    """Envoie un e-mail d'invitation à activer un compte Trakeo."""

    nom_securise = escape(nom_destinataire)
    lien_securise = escape(lien_activation, quote=True)

    contenu_email = f"""
    <html>
        <body>
            <h2>Bienvenue sur Trakeo, {nom_securise} !</h2>

            <p>Un administrateur a créé un compte pour vous.</p>

            <p>
                Pour choisir votre mot de passe et activer votre compte,
                cliquez sur le lien suivant :
            </p>

            <p>
                <a href="{lien_securise}">
                    Activer mon compte Trakeo
                </a>
            </p>

            <p>Ce lien expire dans 24 heures et ne peut être utilisé qu'une seule fois.</p>

            <p>Si vous n'attendiez pas cette invitation, ignorez cet e-mail.</p>

            <p>L'équipe Trakeo</p>
        </body>
    </html>
    """

    donnees_email = {
        "sender": {
            "name": settings.BREVO_SENDER_NAME,
            "email": settings.BREVO_SENDER_EMAIL,
        },
        "to": [
            {
                "email": email_destinataire,
                "name": nom_destinataire,
            }
        ],
        "subject": "Activez votre compte Trakeo",
        "htmlContent": contenu_email,
    }

    entetes = {
        "accept": "application/json",
        "api-key": settings.BREVO_API_KEY,
        "content-type": "application/json",
    }

    try:
        reponse = httpx.post(
            URL_API_BREVO,
            headers=entetes,
            json=donnees_email,
            timeout=DELAI_MAXIMUM_SECONDES,
        )

        reponse.raise_for_status()

    except httpx.HTTPStatusError as erreur:
        raise ErreurEnvoiEmail(
            "Brevo a refusé la demande d'envoi de l'e-mail."
        ) from erreur

    except httpx.RequestError as erreur:
        raise ErreurEnvoiEmail(
            "Impossible de contacter le service d'e-mail."
        ) from erreur


def envoyer_email_reinitialisation(
    email_destinataire: str,
    nom_destinataire: str,
    lien_reinitialisation: str,
) -> None:
    """Envoie un lien de réinitialisation du mot de passe."""

    nom_securise = escape(nom_destinataire)
    lien_securise = escape(lien_reinitialisation, quote=True)

    contenu_email = f"""
    <html>
        <body>
            <h2>Réinitialisation de votre mot de passe Trakeo</h2>

            <p>Bonjour {nom_securise},</p>

            <p>
                Nous avons reçu une demande de réinitialisation
                du mot de passe associé à votre compte Trakeo.
            </p>

            <p>
                Pour choisir un nouveau mot de passe,
                cliquez sur le lien suivant :
            </p>

            <p>
                <a href="{lien_securise}">
                    Réinitialiser mon mot de passe
                </a>
            </p>

            <p>
                Ce lien expire dans 30 minutes et ne peut être utilisé
                qu'une seule fois.
            </p>

            <p>
                Si vous n'avez pas demandé cette réinitialisation,
                ignorez simplement cet e-mail.
            </p>

            <p>L'équipe Trakeo</p>
        </body>
    </html>
    """

    donnees_email = {
        "sender": {
            "name": settings.BREVO_SENDER_NAME,
            "email": settings.BREVO_SENDER_EMAIL,
        },
        "to": [
            {
                "email": email_destinataire,
                "name": nom_destinataire,
            }
        ],
        "subject": "Réinitialisation de votre mot de passe Trakeo",
        "htmlContent": contenu_email,
    }

    entetes = {
        "accept": "application/json",
        "api-key": settings.BREVO_API_KEY,
        "content-type": "application/json",
    }

    try:
        reponse = httpx.post(
            URL_API_BREVO,
            headers=entetes,
            json=donnees_email,
            timeout=DELAI_MAXIMUM_SECONDES,
        )

        reponse.raise_for_status()

    except httpx.HTTPStatusError as erreur:
        raise ErreurEnvoiEmail(
            "Brevo a refusé la demande d'envoi de l'e-mail."
        ) from erreur

    except httpx.RequestError as erreur:
        raise ErreurEnvoiEmail(
            "Impossible de contacter le service d'e-mail."
        ) from erreur
