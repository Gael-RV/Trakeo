
import json
import logging
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from app.core.config import settings

logger = logging.getLogger(__name__)


def envoyer_notification_n8n(
    donnees: dict,
    webhook_url: str | None = None
) -> None:
    """
    Transmet les données d'une notification à n8n.
    Une erreur n8n ne doit pas empêcher l'opération principale.
    """
    try:
        contenu = json.dumps(donnees).encode("utf-8")

        requete = Request(
            url=webhook_url or settings.N8N_WEBHOOK_URL,
            data=contenu,
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        with urlopen(requete, timeout=5) as reponse:
            logger.info(
                "Notification transmise à n8n. Statut HTTP : %s",
                reponse.status
            )

    except (HTTPError, URLError, TimeoutError, OSError) as erreur:
        logger.error(
            "Impossible de transmettre la notification à n8n : %s",
            erreur
        )
