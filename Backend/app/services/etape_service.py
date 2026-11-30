from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.etape import Etape
from app.models.workflow import Workflow
from app.models.utilisateur import Utilisateur
from app.models.demande import Demande, StatutDemande
from app.schemas.etape import EtapeCreate, EtapeUpdate


def verifier_ordre_unique(
    db: Session,
    workflow_id: int,
    ordre: int,
    etape_id: int | None = None,
) -> None:
    """Vérifie que l'ordre est unique dans un workflow."""

    requete = select(Etape).where(
        Etape.workflow_id == workflow_id,
        Etape.ordre == ordre,
    )

    if etape_id is not None:
        requete = requete.where(Etape.id != etape_id)

    etape_existante = db.scalars(requete).first()

    if etape_existante:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Une étape utilise déjà cet ordre dans ce workflow.",
        )


def verifier_responsable(
    db: Session,
    responsable_id: int | None,
) -> None:
    """Vérifie l'existence et l'activité du responsable."""

    if responsable_id is None:
        return

    responsable = db.get(Utilisateur, responsable_id)

    if responsable is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur responsable introuvable.",
        )

    if not responsable.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Impossible d'attribuer une étape "
                "à un utilisateur désactivé."
            ),
        )


def verifier_workflow_non_utilise(
    db: Session,
    workflow_id: int,
) -> None:
    """Protège les étapes d'un workflow utilisé par une demande en cours."""

    requete = (
        select(Demande.id)
        .where(
            Demande.workflow_id == workflow_id,
            Demande.statut.in_([
                StatutDemande.APPROUVEE,
                StatutDemande.EN_COURS,
            ]),
        )
        .limit(1)
    )

    demande_existante = db.scalar(requete)

    if demande_existante is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de modifier les étapes : "
                "ce workflow est utilisé par une demande en cours de traitement."
            ),
        )


def creer_etape(
    db: Session,
    donnees: EtapeCreate,
) -> Etape:
    """Crée une étape dans un workflow actif et non utilisé."""

    workflow = db.get(Workflow, donnees.workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    if not workflow.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Impossible d'ajouter une étape à un workflow désactivé.",
        )

    verifier_workflow_non_utilise(db, donnees.workflow_id)
    verifier_responsable(db, donnees.responsable_id)

    verifier_ordre_unique(
        db,
        donnees.workflow_id,
        donnees.ordre,
    )

    nouvelle_etape = Etape(**donnees.model_dump())

    try:
        db.add(nouvelle_etape)
        db.commit()
        db.refresh(nouvelle_etape)

    except Exception:
        db.rollback()
        raise

    return nouvelle_etape


def lister_etapes(
    db: Session,
    workflow_id: int,
) -> list[Etape]:
    """Retourne les étapes d'un workflow dans leur ordre d'exécution."""

    workflow = db.get(Workflow, workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    requete = (
        select(Etape)
        .where(Etape.workflow_id == workflow_id)
        .order_by(Etape.ordre)
    )

    return list(db.scalars(requete).all())


def lister_etapes_workflow_actif(
    db: Session,
    workflow_id: int,
) -> list[Etape]:
    """Retourne les étapes uniquement si le workflow est actif."""

    workflow = db.get(Workflow, workflow_id)

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow introuvable.",
        )

    if not workflow.actif:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce workflow n'est pas actif.",
        )

    return lister_etapes(db, workflow_id)


def obtenir_etape(
    db: Session,
    etape_id: int,
) -> Etape:
    """Retourne une étape à partir de son identifiant."""

    etape = db.get(Etape, etape_id)

    if etape is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Étape introuvable.",
        )

    return etape


def modifier_etape(
    db: Session,
    etape_id: int,
    donnees: EtapeUpdate,
) -> Etape:
    """Modifie une étape uniquement si son workflow n'est pas utilisé."""

    etape = obtenir_etape(db, etape_id)

    modifications = donnees.model_dump(exclude_unset=True)

    if not modifications:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Aucune modification fournie.",
        )

    verifier_workflow_non_utilise(db, etape.workflow_id)

    if "responsable_id" in modifications:
        verifier_responsable(
            db,
            modifications["responsable_id"],
        )

    if "nom" in modifications:
        nom = modifications["nom"]

        if nom is None or not nom.strip():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Le nom de l'étape est obligatoire.",
            )

        modifications["nom"] = nom.strip()

    if "ordre" in modifications:
        verifier_ordre_unique(
            db,
            etape.workflow_id,
            modifications["ordre"],
            etape.id,
        )

    for champ, valeur in modifications.items():
        setattr(etape, champ, valeur)

    try:
        db.commit()
        db.refresh(etape)

    except Exception:
        db.rollback()
        raise

    return etape


def supprimer_etape(
    db: Session,
    etape_id: int,
) -> None:
    """Supprime une étape uniquement si son workflow n'est pas utilisé."""

    etape = obtenir_etape(db, etape_id)

    verifier_workflow_non_utilise(db, etape.workflow_id)

    requete = (
        select(Demande.id)
        .where(Demande.etape_courante_id == etape_id)
        .limit(1)
    )

    demande_existante = db.scalar(requete)

    if demande_existante is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de supprimer cette étape : "
                "elle est actuellement utilisée par une ou plusieurs demandes."
            ),
        )

    try:
        db.delete(etape)
        db.commit()

    except Exception:
        db.rollback()
        raise