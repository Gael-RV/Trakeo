
from fastapi import HTTPException, status
from sqlalchemy import select,func, and_, or_
from sqlalchemy.orm import Session

from app.models.categorie import Categorie
from app.models.demande import Demande, StatutDemande
from app.models.etape import Etape
from app.models.workflow import Workflow

from app.schemas.demande import DemandeCreate, DemandeUpdate,DemandePrioriteUpdate

from app.models.equipe import Equipe
from app.models.utilisateur import Utilisateur



from app.models.historique_statut import HistoriqueStatut




def creer_demande(
    db: Session,
    donnees: DemandeCreate,
    utilisateur_id: int,
) -> Demande:
    """Crée une demande en respectant le workflow de sa catégorie."""

    # 1. Vérifier la catégorie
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

    # 2. Vérifier le workflow associé
    if categorie.workflow_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette catégorie ne possède aucun workflow.",
        )

    workflow = db.get(Workflow, categorie.workflow_id)

    if workflow is None or not workflow.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le workflow associé est introuvable ou désactivé.",
        )

    # 3. Trouver la première étape du workflow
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

    # 4. Préparer la demande
    demande = Demande(
        titre=donnees.titre,
        description=donnees.description,
        priorite=2,
        date_echeance=donnees.date_echeance,
        categorie_id=categorie.id,
        demandeur_id=utilisateur_id,
        statut=StatutDemande.EN_ATTENTE,
        etape_courante_id=premiere_etape.id,
    )

    # 5. Enregistrer dans PostgreSQL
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

        db.commit()
        db.refresh(demande)

    except Exception:
        db.rollback()
        raise
    
    return demande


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

    return list(demandes)



def obtenir_demande_utilisateur(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
) -> Demande:
    """Retourne une demande appartenant à l'utilisateur connecté."""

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

    return demande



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
            detail="Cette demande ne peut plus être modifiée car son traitement a commencé.",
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

    return demande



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
    db.add(historique)

    try:
        db.commit()
        db.refresh(demande)
    except Exception:
        db.rollback()
        raise

    return demande

def modifier_priorite_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
    donnees: DemandePrioriteUpdate,
) -> Demande:
    """Modifie la priorité si l'utilisateur est le responsable de l'équipe du demandeur."""

    demande = db.get(Demande, demande_id)

    if demande is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demande introuvable.",
        )

    demandeur = db.get(Utilisateur, demande.demandeur_id)

    if demandeur is None or demandeur.equipe_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Le demandeur n'appartient à aucune équipe.",
        )

    equipe = db.get(Equipe, demandeur.equipe_id)

    if equipe is None or equipe.responsable_id != utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le responsable de l'équipe du demandeur peut modifier la priorité.",
        )

    demande.priorite = donnees.priorite

    try:
        db.commit()
        db.refresh(demande)
    except Exception:
        db.rollback()
        raise

    return demande

def changer_statut_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
    nouveau_statut: StatutDemande,
    commentaire: str | None = None,
) -> Demande:

    if nouveau_statut not in [
        StatutDemande.APPROUVEE,
        StatutDemande.REFUSEE,
    ]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Statut non autorisé.",
        )

    demande = db.get(Demande, demande_id)

    if not demande:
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

    if not demandeur or not demandeur.equipe_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="L'équipe du demandeur est introuvable.",
        )

    equipe = db.get(Equipe, demandeur.equipe_id)

    if not equipe or equipe.responsable_id != utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas responsable de cette équipe.",
        )

    if nouveau_statut == StatutDemande.REFUSEE:
        commentaire_historique = (commentaire or "").strip()

        if not commentaire_historique:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Le motif du refus est obligatoire.",
            )
    else:
        commentaire_historique = "Validation de la demande."

    ancien_statut = demande.statut
    demande.statut = nouveau_statut

    historique = HistoriqueStatut(
        demande_id=demande.id,
        ancien_statut=ancien_statut,
        nouveau_statut=nouveau_statut,
        commentaire=commentaire_historique,
    )

    db.add(historique)
    db.commit()
    db.refresh(demande)

    return demande



def demarrer_traitement_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
) -> Demande:
    """Démarre le traitement si l'utilisateur est responsable de l'étape courante."""

    # 1. Vérifier que la demande existe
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

    # 2. La demande doit avoir été approuvée
    if demande.statut != StatutDemande.APPROUVEE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Seule une demande approuvée peut être démarrée.",
        )

    # 3. Vérifier l'étape courante
    if demande.etape_courante_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette demande ne possède aucune étape courante.",
        )

    etape = db.get(Etape, demande.etape_courante_id)

    if etape is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Étape courante introuvable.",
        )

    # 4. Vérifier le responsable assigné
    if etape.responsable_id != utilisateur_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le responsable assigné à cette étape peut démarrer le traitement.",
        )

    # 5. Vérifier que le responsable est toujours actif
    responsable = db.get(Utilisateur, utilisateur_id)

    if responsable is None or not responsable.actif:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Le responsable est introuvable ou désactivé.",
        )

    # 6. Démarrer le traitement et enregistrer l'historique
    ancien_statut = demande.statut
    demande.statut = StatutDemande.EN_COURS

    historique = HistoriqueStatut(
        ancien_statut=ancien_statut,
        nouveau_statut=demande.statut,
        demande_id=demande.id,
        commentaire="Démarrage du traitement par le responsable de l'étape.",
    )

    try:
        db.add(historique)
        db.commit()
        db.refresh(demande)
    except Exception:
        db.rollback()
        raise

    return demande




def terminer_etape_demande(
    db: Session,
    demande_id: int,
    utilisateur_id: int,
) -> Demande:
    """Termine l'étape courante et passe à la suivante ou clôture la demande."""

    # 1. Vérifier la demande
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

    if demande.statut != StatutDemande.EN_COURS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Seule une demande en cours de traitement peut avancer.",
        )

    # 2. Vérifier l'étape courante
    if demande.etape_courante_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cette demande ne possède aucune étape courante.",
        )

    etape = db.get(Etape, demande.etape_courante_id)

    if etape is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Étape courante introuvable.",
        )

    # 3. Exiger un responsable assigné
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

    # 4. Rechercher l'étape suivante dans le même workflow
    etape_suivante = db.scalar(
        select(Etape)
        .where(
            Etape.workflow_id == etape.workflow_id,
            Etape.ordre > etape.ordre,
        )
        .order_by(Etape.ordre.asc())
        .limit(1)
    )

    # 5. Avancer ou clôturer la demande
    ancien_statut = demande.statut

    if etape_suivante is not None:
        if etape_suivante.responsable_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "L'étape suivante n'a aucun responsable. "
                    "Contactez l'administrateur avant de terminer cette étape."
                ),
            )

        # Vérifier que le responsable suivant existe et que son compte est actif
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
    else:
        demande.statut = StatutDemande.CLOTUREE
        demande.date_cloture = db.scalar(
            select(func.current_timestamp())
        )
        commentaire = (
            f"Dernière étape « {etape.nom} » terminée. Demande clôturée."
        )

    historique = HistoriqueStatut(
        ancien_statut=ancien_statut,
        nouveau_statut=demande.statut,
        demande_id=demande.id,
        commentaire=commentaire,
    )

    try:
        db.add(historique)
        db.commit()
        db.refresh(demande)
    except Exception:
        db.rollback()
        raise

    return demande



def lister_demandes_a_traiter(
    db: Session,
    utilisateur_id: int,
    limite: int = 20,
    decalage: int = 0,
) -> list[Demande]:
    """Retourne les demandes sur lesquelles le responsable doit intervenir."""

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

    return list(demandes)