
from fastapi import HTTPException, status
from sqlalchemy import select, func, and_, or_
from sqlalchemy.orm import Session

from app.core.config import settings

from app.models.categorie import Categorie
from app.models.demande import Demande, StatutDemande
from app.models.etape import Etape
from app.models.workflow import Workflow
from app.models.equipe import Equipe
from app.models.utilisateur import Utilisateur
from app.models.role import Role
from app.models.historique_statut import HistoriqueStatut
from app.models.notification import TypeNotification

from app.services.notification_service import (
    creer_notifications_application,
)
from app.services.n8n_service import envoyer_notification_n8n

from app.schemas.demande import (
    DemandeCreate,
    DemandeUpdate,
    DemandeAffectationWorkflow,
)


def est_administrateur(db: Session, utilisateur_id: int) -> bool:
    """Vérifie si l'utilisateur possède le rôle administrateur."""

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None:
        return False

    role = db.get(Role, utilisateur.role_id)

    return (
        role is not None
        and role.nom.strip().lower() == "administrateur"
    )


def interdire_action_administrateur(
    db: Session,
    utilisateur_id: int,
) -> None:
    """Empêche l'administrateur d'effectuer les actions de workflow."""

    if est_administrateur(db, utilisateur_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="L'administrateur ne peut pas effectuer cette action.",
        )


def enrichir_demande(db: Session, demande: Demande) -> Demande:
    """Ajoute les noms et informations lisibles à une demande."""

    demandeur = db.get(Utilisateur, demande.demandeur_id)
    categorie = db.get(Categorie, demande.categorie_id)

    workflow = (
        db.get(Workflow, demande.workflow_id)
        if demande.workflow_id is not None
        else None
    )

    etape = (
        db.get(Etape, demande.etape_courante_id)
        if demande.etape_courante_id is not None
        else None
    )

    responsable = (
        db.get(Utilisateur, etape.responsable_id)
        if etape is not None and etape.responsable_id is not None
        else None
    )

    # Informations générales
    demande.demandeur_nom = (
        f"{demandeur.prenom} {demandeur.nom}"
        if demandeur is not None
        else None
    )

    demande.categorie_nom = categorie.nom if categorie else None
    demande.workflow_nom = workflow.nom if workflow else None

    # Informations sur l'étape actuelle
    demande.etape_courante_nom = etape.nom if etape else None
    demande.etape_courante_ordre = etape.ordre if etape else None

    # Calcul de la progression du workflow
    demande.nombre_etapes = 0
    demande.position_etape = None

    if workflow is not None:

        # Nombre total d'étapes du workflow
        demande.nombre_etapes = db.scalar(
            select(func.count(Etape.id)).where(
                Etape.workflow_id == workflow.id
            )
        ) or 0

        # Position réelle de l'étape actuelle
        if etape is not None:
            demande.position_etape = db.scalar(
                select(func.count(Etape.id)).where(
                    Etape.workflow_id == workflow.id,
                    Etape.ordre <= etape.ordre,
                )
            ) or 0

    # Responsable de l'étape actuelle
    demande.responsable_etape_nom = (
        f"{responsable.prenom} {responsable.nom}"
        if responsable is not None
        else None
    )

    # Motif du refus
    demande.commentaire_refus = None

    if demande.statut == StatutDemande.REFUSEE:
        demande.commentaire_refus = db.scalar(
            select(HistoriqueStatut.commentaire)
            .where(
                HistoriqueStatut.demande_id == demande.id,
                HistoriqueStatut.nouveau_statut == StatutDemande.REFUSEE,
            )
            .order_by(
                HistoriqueStatut.date_changement.desc(),
                HistoriqueStatut.id.desc(),
            )
            .limit(1)
        )

    return demande



def creer_demande(
    db: Session,
    donnees: DemandeCreate,
    utilisateur_id: int,
) -> Demande:
    """Crée une demande sans lui affecter automatiquement un workflow."""

    categorie = db.get(Categorie, donnees.categorie_id)

    if categorie is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Catégorie introuvable.",
        )

    if not categorie.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette catégorie est désactivée.",
        )

    demande = Demande(
        titre=donnees.titre,
        description=donnees.description,
        priorite=None,
        date_echeance=donnees.date_echeance,
        categorie_id=categorie.id,
        demandeur_id=utilisateur_id,
        statut=StatutDemande.EN_ATTENTE,
        workflow_id=None,
        etape_courante_id=None,
    )

    responsable = None
    demandeur = None

    try:
        db.add(demande)
        db.flush()

        historique = HistoriqueStatut(
            ancien_statut=None,
            nouveau_statut=demande.statut,
            demande_id=demande.id,
            commentaire="Création de la demande.",
        )

        db.add(historique)

        # Récupération du demandeur
        demandeur = db.get(Utilisateur, demande.demandeur_id)

        # Notification du responsable de l'équipe
        if demandeur is not None and demandeur.equipe_id is not None:
            equipe = db.get(Equipe, demandeur.equipe_id)

            if (
                equipe is not None
                and equipe.responsable_id is not None
                and equipe.responsable_id != demande.demandeur_id
            ):
                responsable = db.get(
                    Utilisateur,
                    equipe.responsable_id
                )

                # Notification interne existante
                creer_notifications_application(
                    db=db,
                    utilisateurs_ids=[equipe.responsable_id],
                    demande_id=demande.id,
                    type_notification=TypeNotification.NOUVELLE_DEMANDE,
                    titre="Nouvelle demande",
                    message=(
                        f"{demande.titre} : une nouvelle demande "
                        "a été déposée par un membre de votre équipe."
                    ),
                )

        db.commit()
        db.refresh(demande)

    except Exception:
        db.rollback()
        raise

    # Envoi de la notification automatique à n8n
    # Cette partie intervient après l'enregistrement en base.
    if (
        responsable is not None
        and responsable.actif
        and responsable.email
        and demandeur is not None
    ):
        envoyer_notification_n8n({
            "destinataire": responsable.email,
            "responsable_nom": (
                f"{responsable.prenom} {responsable.nom}"
            ),
            "demandeur_nom": (
                f"{demandeur.prenom} {demandeur.nom}"
            ),
            "demande_titre": demande.titre,
            "demande_description": demande.description or "",
            "categorie": getattr(categorie, "nom", ""),
            "statut": demande.statut.value,
        })

    return enrichir_demande(db, demande)



def lister_demandes_utilisateur(
    db: Session,
    utilisateur_id: int,
    limite: int = 20,
    decalage: int = 0,
) -> list[Demande]:
    """Retourne les demandes de l'utilisateur connecté."""

    demandes = db.scalars(
        select(Demande)
        .where(Demande.demandeur_id == utilisateur_id)
        .order_by(Demande.date_creation.desc())
        .offset(decalage)
        .limit(limite)
    ).all()

    return [
        enrichir_demande(db, demande)
        for demande in demandes
    ]


def obtenir_demande_utilisateur(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
) -> Demande:
    """Retourne une demande personnelle ou toute demande pour l'administrateur."""

    requete = select(Demande).where(Demande.id == demande_id)

    # Un utilisateur ordinaire ne peut consulter que sa propre demande.
    # L'administrateur peut consulter toutes les demandes.
    if not est_administrateur(db, utilisateur_id):
        requete = requete.where(
            Demande.demandeur_id == utilisateur_id
        )

    demande = db.scalar(requete)

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    return enrichir_demande(db, demande)


def modifier_demande_utilisateur(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
    donnees: DemandeUpdate,
) -> Demande:
    """Modifie une demande encore en attente appartenant à l'utilisateur."""

    demande = db.scalar(
        select(Demande).where(
            Demande.id == demande_id,
            Demande.demandeur_id == utilisateur_id,
        )
    )

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    if demande.statut != StatutDemande.EN_ATTENTE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Cette demande ne peut plus être modifiée "
                "car son traitement a commencé."
            ),
        )

    modifications = donnees.model_dump(exclude_unset=True)

    for champ, valeur in modifications.items():
        setattr(demande, champ, valeur)

    try:
        db.commit()
        db.refresh(demande)

    except Exception:
        db.rollback()
        raise

    return enrichir_demande(db, demande)


def annuler_demande_utilisateur(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
) -> Demande:
    """Annule une demande en attente appartenant à l'utilisateur."""

    demande = db.scalar(
        select(Demande).where(
            Demande.id == demande_id,
            Demande.demandeur_id == utilisateur_id,
        )
    )

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    if demande.statut != StatutDemande.EN_ATTENTE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Seule une demande en attente peut être annulée.",
        )

    ancien_statut = demande.statut
    demande.statut = StatutDemande.ANNULEE

    historique = HistoriqueStatut(
        ancien_statut=ancien_statut,
        nouveau_statut=demande.statut,
        demande_id=demande.id,
        commentaire="Annulation de la demande par son demandeur.",
    )

    try:
        db.add(historique)

        # Notification du responsable de l'équipe du demandeur
        demandeur = db.get(Utilisateur, demande.demandeur_id)

        if demandeur is not None and demandeur.equipe_id is not None:
            equipe = db.get(Equipe, demandeur.equipe_id)

            if (
                equipe is not None
                and equipe.responsable_id is not None
                and equipe.responsable_id != demande.demandeur_id
            ):
                creer_notifications_application(
                    db=db,
                    utilisateurs_ids=[equipe.responsable_id],
                    demande_id=demande.id,
                    type_notification=TypeNotification.CHANGEMENT_STATUT,
                    titre="Demande annulée",
                    message=(
                        f"La demande « {demande.titre} » "
                        "a été annulée par son demandeur."
                    ),
                )

        db.commit()
        db.refresh(demande)

    except Exception:
        db.rollback()
        raise

    return enrichir_demande(db, demande)


def affecter_workflow_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
    donnees: DemandeAffectationWorkflow,
) -> Demande:
    """
    Affecte un workflow et une priorité à une demande.
    Seul le responsable de l'équipe du demandeur peut effectuer cette action.
    """

    # L'administrateur ne peut pas affecter de workflow.
    interdire_action_administrateur(db, utilisateur_id)

    demande = db.scalar(
        select(Demande)
        .where(Demande.id == demande_id)
        .with_for_update()
    )

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    if demande.statut != StatutDemande.EN_ATTENTE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette demande a déjà été traitée.",
        )

    if demande.demandeur_id == utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous ne pouvez pas traiter votre propre demande.",
        )

    demandeur = db.get(Utilisateur, demande.demandeur_id)

    if demandeur is None or demandeur.equipe_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="L'équipe du demandeur est introuvable.",
        )

    equipe = db.get(Equipe, demandeur.equipe_id)

    if equipe is None or equipe.responsable_id != utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas responsable de cette équipe.",
        )

    workflow = db.get(Workflow, donnees.workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    if not workflow.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce workflow est désactivé.",
        )

    premiere_etape = db.scalar(
        select(Etape)
        .where(Etape.workflow_id == workflow.id)
        .order_by(Etape.ordre.asc())
        .limit(1)
    )

    if premiere_etape is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce workflow ne contient aucune étape.",
        )

    if premiere_etape.responsable_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "La première étape n'a aucun responsable. "
                "Contactez l'administrateur."
            ),
        )

    responsable = db.get(Utilisateur, premiere_etape.responsable_id)

    if responsable is None or not responsable.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Le responsable de la première étape est introuvable "
                "ou désactivé."
            ),
        )

    ancien_statut = demande.statut

    demande.workflow_id = workflow.id
    demande.etape_courante_id = premiere_etape.id
    demande.priorite = donnees.priorite
    demande.statut = StatutDemande.APPROUVEE

    historique = HistoriqueStatut(
        ancien_statut=ancien_statut,
        nouveau_statut=demande.statut,
        demande_id=demande.id,
        commentaire=(
            f"Demande approuvée. Workflow « {workflow.nom} » affecté. "
            f"Priorité définie à {donnees.priorite}."
        ),
    )

    try:
        db.add(historique)

        # Notification destinée au demandeur
        creer_notifications_application(
            db=db,
            utilisateurs_ids=[demande.demandeur_id],
            demande_id=demande.id,
            type_notification=TypeNotification.CHANGEMENT_STATUT,
            titre="Demande approuvée",
            message=(
                f"Votre demande « {demande.titre} » a été approuvée. "
                f"Le workflow « {workflow.nom} » lui a été affecté."
            ),
        )

        # Notification destinée au responsable de la première étape
        creer_notifications_application(
            db=db,
            utilisateurs_ids=[premiere_etape.responsable_id],
            demande_id=demande.id,
            type_notification=TypeNotification.CHANGEMENT_STATUT,
            titre="Nouvelle demande à traiter",
            message=(
                f"La demande « {demande.titre} » vous attend "
                f"pour l'étape « {premiere_etape.nom} »."
            ),
        )

        db.commit()
        db.refresh(demande)

    except Exception:
           db.rollback()
           raise

    # Notification e-mail du demandeur via n8n
    if demandeur is not None and demandeur.actif and demandeur.email:
          envoyer_notification_n8n(
            {
                "destinataire": demandeur.email,
                "demandeur_nom": f"{demandeur.prenom} {demandeur.nom}",
                "demande_titre": demande.titre,
                "statut": demande.statut.value,
                "decision": "APPROUVEE",
                "workflow_nom": workflow.nom,
                "information_decision": (
                    f"Votre demande a été approuvée. "
                    f"Le workflow « {workflow.nom} » a été affecté. "
                    f"Priorité : {demande.priorite}."
                ),
            },
            webhook_url=settings.N8N_WEBHOOK_DECISION_URL,
        )
    

    # Notification e-mail du responsable de la première étape via n8n
    if responsable is not None and responsable.actif and responsable.email:
        envoyer_notification_n8n(
            {
                "destinataire": responsable.email,
                "responsable_nom": f"{responsable.prenom} {responsable.nom}",
                "demandeur_nom": f"{demandeur.prenom} {demandeur.nom}",
                "demande_titre": demande.titre,
                "statut": demande.statut.value,
                "workflow_nom": workflow.nom,
                "etape_nom": premiere_etape.nom,
                "priorite": demande.priorite,
            },
            webhook_url=settings.N8N_WEBHOOK_ETAPE_URL,
        )

    return enrichir_demande(db, demande)


def changer_statut_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
    nouveau_statut: StatutDemande,
    commentaire: str | None = None,
) -> Demande:
    """Permet au responsable ou à l'administrateur de refuser une demande."""

    if nouveau_statut != StatutDemande.REFUSEE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Pour approuver une demande, utilisez "
                "l'affectation d'un workflow."
            ),
        )

    demande = db.scalar(
        select(Demande)
        .where(Demande.id == demande_id)
        .with_for_update()
    )

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    if demande.statut != StatutDemande.EN_ATTENTE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette demande a déjà été traitée.",
        )

    if demande.demandeur_id == utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous ne pouvez pas traiter votre propre demande.",
        )

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    # Récupération du demandeur, quel que soit le rôle de l'acteur.
    demandeur = db.get(Utilisateur, demande.demandeur_id)

    administrateur = est_administrateur(db, utilisateur_id)

    # Le responsable conserve la vérification de son équipe.
    # L'administrateur peut refuser une demande de n'importe quelle équipe.
    if not administrateur:

        if demandeur is None or demandeur.equipe_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="L'équipe du demandeur est introuvable.",
            )

        equipe = db.get(Equipe, demandeur.equipe_id)

        if equipe is None or equipe.responsable_id != utilisateur_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Vous n'êtes pas responsable de cette équipe.",
            )

    commentaire_historique = (commentaire or "").strip()

    if not commentaire_historique:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le motif du refus est obligatoire.",
        )

    ancien_statut = demande.statut
    demande.statut = StatutDemande.REFUSEE

    historique = HistoriqueStatut(
        demande_id=demande.id,
        ancien_statut=ancien_statut,
        nouveau_statut=demande.statut,
        commentaire=commentaire_historique,
    )

    try:
        db.add(historique)

        # Notification interne du demandeur.
        creer_notifications_application(
            db=db,
            utilisateurs_ids=[demande.demandeur_id],
            demande_id=demande.id,
            type_notification=TypeNotification.CHANGEMENT_STATUT,
            titre="Demande refusée",
            message=(
                f"Votre demande « {demande.titre} » a été refusée. "
                f"Motif : {commentaire_historique}"
            ),
        )

        db.commit()
        db.refresh(demande)

    except Exception:
        db.rollback()
        raise

    # Notification e-mail du demandeur via n8n.
    if demandeur is not None and demandeur.actif and demandeur.email:
        envoyer_notification_n8n(
            {
                "destinataire": demandeur.email,
                "demandeur_nom": f"{demandeur.prenom} {demandeur.nom}",
                "demande_titre": demande.titre,
                "statut": demande.statut.value,
                "decision": "REFUSEE",
                "workflow_nom": "",
                "information_decision": (
                    f"Votre demande a été refusée. "
                    f"Motif : {commentaire_historique}"
                ),
            },
            webhook_url=settings.N8N_WEBHOOK_DECISION_URL,
        )

    return enrichir_demande(db, demande)



def demarrer_traitement_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
) -> Demande:
    """Démarre le traitement si l'utilisateur est responsable de la première étape."""

    # L'administrateur ne peut pas démarrer une étape.
    interdire_action_administrateur(db, utilisateur_id)

    demande = db.get(Demande, demande_id)

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    if demande.demandeur_id == utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous ne pouvez pas traiter votre propre demande.",
        )

    if demande.statut != StatutDemande.APPROUVEE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Seule une demande approuvée peut être démarrée.",
        )

    if demande.workflow_id is None or demande.etape_courante_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette demande ne possède pas de workflow ou d'étape.",
        )

    etape = db.get(Etape, demande.etape_courante_id)

    if etape is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Étape courante introuvable.",
        )

    if etape.workflow_id != demande.workflow_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="L'étape courante ne correspond pas au workflow affecté.",
        )

    premiere_etape_id = db.scalar(
        select(Etape.id)
        .where(Etape.workflow_id == demande.workflow_id)
        .order_by(Etape.ordre.asc())
        .limit(1)
    )

    if etape.id != premiere_etape_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Seule la première étape nécessite un démarrage explicite.",
        )

    if etape.responsable_id != utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "Seul le responsable assigné à cette étape "
                "peut démarrer le traitement."
            ),
        )

    responsable = db.get(Utilisateur, utilisateur_id)

    if responsable is None or not responsable.actif:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Le responsable est introuvable ou désactivé.",
        )

    ancien_statut = demande.statut
    demande.statut = StatutDemande.EN_COURS

    historique = HistoriqueStatut(
        ancien_statut=ancien_statut,
        nouveau_statut=demande.statut,
        demande_id=demande.id,
        commentaire=(
            "Démarrage du traitement par le responsable "
            "de la première étape."
        ),
    )

    try:
        db.add(historique)

        # Notification du demandeur
        creer_notifications_application(
            db=db,
            utilisateurs_ids=[demande.demandeur_id],
            demande_id=demande.id,
            type_notification=TypeNotification.CHANGEMENT_STATUT,
            titre="Traitement démarré",
            message=(
                f"Le traitement de votre demande « {demande.titre} » "
                "vient de commencer."
            ),
        )

        db.commit()
        db.refresh(demande)

    except Exception:
        db.rollback()
        raise

    return enrichir_demande(db, demande)


def terminer_etape_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
) -> Demande:
    """Termine l'étape courante et passe à la suivante ou clôture la demande."""

    # L'administrateur ne peut pas terminer une étape.
    interdire_action_administrateur(db, utilisateur_id)

    demande = db.scalar(
        select(Demande)
        .where(Demande.id == demande_id)
        .with_for_update()
    )

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    if demande.demandeur_id == utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous ne pouvez pas traiter votre propre demande.",
        )

    if demande.statut != StatutDemande.EN_COURS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Seule une demande en cours de traitement peut avancer.",
        )

    if demande.workflow_id is None or demande.etape_courante_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette demande ne possède pas de workflow ou d'étape courante.",
        )

    etape = db.get(Etape, demande.etape_courante_id)

    if etape is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Étape courante introuvable.",
        )

    if etape.workflow_id != demande.workflow_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="L'étape courante ne correspond pas au workflow affecté.",
        )

    if etape.responsable_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette étape n'a aucun responsable. Contactez l'administrateur.",
        )

    if etape.responsable_id != utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le responsable assigné à cette étape peut la terminer.",
        )

    responsable = db.get(Utilisateur, utilisateur_id)

    if responsable is None or not responsable.actif:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Le responsable est introuvable ou désactivé.",
        )

    # Recherche de la prochaine étape selon son ordre,
    # et non selon son identifiant.
    etape_suivante = db.scalar(
        select(Etape)
        .where(
            Etape.workflow_id == demande.workflow_id,
            Etape.ordre > etape.ordre,
        )
        .order_by(Etape.ordre.asc())
        .limit(1)
    )

    ancien_statut = demande.statut

    if etape_suivante is not None:

        if etape_suivante.responsable_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "L'étape suivante n'a aucun responsable. "
                    "Contactez l'administrateur."
                ),
            )

        responsable_suivant = db.get(
            Utilisateur,
            etape_suivante.responsable_id,
        )

        if responsable_suivant is None or not responsable_suivant.actif:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Le responsable de l'étape suivante est introuvable "
                    "ou désactivé. Contactez l'administrateur."
                ),
            )

        demande.etape_courante_id = etape_suivante.id

        commentaire = (
            f"Étape « {etape.nom} » terminée. "
            f"Passage à l'étape « {etape_suivante.nom} »."
        )

        # Le statut reste EN_COURS.
        # Le responsable suivant peut terminer directement son étape.

    else:
        demande.statut = StatutDemande.CLOTUREE
        demande.date_cloture = db.scalar(
            select(func.current_timestamp())
        )

        commentaire = (
            f"Dernière étape « {etape.nom} » terminée. "
            "Demande clôturée."
        )

    historique = HistoriqueStatut(
        ancien_statut=ancien_statut,
        nouveau_statut=demande.statut,
        demande_id=demande.id,
        commentaire=commentaire,
    )

    try:
        db.add(historique)

        if etape_suivante is not None:

            # Notification du demandeur
            creer_notifications_application(
                db=db,
                utilisateurs_ids=[demande.demandeur_id],
                demande_id=demande.id,
                type_notification=TypeNotification.CHANGEMENT_STATUT,
                titre="Nouvelle étape du traitement",
                message=(
                    f"L'étape « {etape.nom} » de votre demande "
                    f"« {demande.titre} » est terminée. "
                    f"La demande passe maintenant à l'étape "
                    f"« {etape_suivante.nom} »."
                ),
            )

            # Notification du responsable de la prochaine étape
            creer_notifications_application(
                db=db,
                utilisateurs_ids=[etape_suivante.responsable_id],
                demande_id=demande.id,
                type_notification=TypeNotification.CHANGEMENT_STATUT,
                titre="Demande à traiter",
                message=(
                    f"Une nouvelle demande « {demande.titre} » "
                    f"vous a été confiée pour l'étape "
                    f"« {etape_suivante.nom} »."
                ),
            )

        else:

            # Notification du demandeur à la clôture
            creer_notifications_application(
                db=db,
                utilisateurs_ids=[demande.demandeur_id],
                demande_id=demande.id,
                type_notification=TypeNotification.CLOTURE,
                titre="Demande clôturée",
                message=(
                    f"Votre demande « {demande.titre} » "
                    "a été entièrement traitée et clôturée."
                ),
            )

        db.commit()
        db.refresh(demande)

    except Exception:
        db.rollback()
        raise

    # Notification e-mail du responsable de l'étape suivante via n8n
    if etape_suivante is not None:

        demandeur = db.get(Utilisateur, demande.demandeur_id)
        workflow = db.get(Workflow, demande.workflow_id)

        if (
            responsable_suivant is not None
            and responsable_suivant.actif
            and responsable_suivant.email
            and demandeur is not None
            and workflow is not None
        ):
            envoyer_notification_n8n(
                {
                    "destinataire": responsable_suivant.email,
                    "responsable_nom": (
                        f"{responsable_suivant.prenom} "
                        f"{responsable_suivant.nom}"
                    ),
                    "demandeur_nom": (
                        f"{demandeur.prenom} {demandeur.nom}"
                    ),
                    "demande_titre": demande.titre,
                    "statut": demande.statut.value,
                    "workflow_nom": workflow.nom,
                    "etape_nom": etape_suivante.nom,
                    "priorite": demande.priorite,
                },
                webhook_url=settings.N8N_WEBHOOK_ETAPE_URL,
            )

        # Notification e-mail du demandeur lorsque la demande est clôturée
    if etape_suivante is None:

        demandeur = db.get(Utilisateur, demande.demandeur_id)
        workflow = db.get(Workflow, demande.workflow_id)

        if (
            demandeur is not None
            and demandeur.actif
            and demandeur.email
            and workflow is not None
        ):
            envoyer_notification_n8n(
                {
                    "destinataire": demandeur.email,
                    "demandeur_nom": (
                        f"{demandeur.prenom} {demandeur.nom}"
                    ),
                    "demande_titre": demande.titre,
                    "statut": demande.statut.value,
                    "decision": "CLOTUREE",
                    "workflow_nom": workflow.nom,
                    "information_decision": (
                        f"Votre demande « {demande.titre} » "
                        "a été entièrement traitée et clôturée."
                    ),
                },
                webhook_url=settings.N8N_WEBHOOK_DECISION_URL,
            )

    return enrichir_demande(db, demande)


def lister_demandes_a_traiter(
    db: Session,
    utilisateur_id: int,
    limite: int = 20,
    decalage: int = 0,
) -> list[Demande]:
    """Retourne les demandes accessibles à l'utilisateur selon son rôle."""

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    # L'administrateur consulte toutes les demandes.
    if est_administrateur(db, utilisateur_id):

        demandes = db.scalars(
            select(Demande)
            .order_by(Demande.date_creation.desc())
            .offset(decalage)
            .limit(limite)
        ).all()

    else:
        # Le responsable conserve son filtrage par équipe et par étape.
        demandes = db.scalars(
            select(Demande)
            .join(
                Utilisateur,
                Utilisateur.id == Demande.demandeur_id,
            )
            .outerjoin(
                Equipe,
                Equipe.id == Utilisateur.equipe_id,
            )
            .outerjoin(
                Etape,
                Etape.id == Demande.etape_courante_id,
            )
            .where(
                Demande.demandeur_id != utilisateur_id,
                or_(
                    and_(
                        Demande.statut == StatutDemande.EN_ATTENTE,
                        Equipe.responsable_id == utilisateur_id,
                    ),
                    and_(
                        Demande.statut.in_([
                            StatutDemande.APPROUVEE,
                            StatutDemande.EN_COURS,
                        ]),
                        Etape.responsable_id == utilisateur_id,
                    ),
                ),
            )
            .order_by(Demande.date_creation.desc())
            .offset(decalage)
            .limit(limite)
        ).all()

    return [
        enrichir_demande(db, demande)
        for demande in demandes
    ]
