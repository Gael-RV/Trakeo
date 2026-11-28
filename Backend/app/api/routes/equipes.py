from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.api.routes.dependencies import (
    get_administrateur,
    get_utilisateur_connecte,
)
from app.db.session import get_db
from app.models.equipe import Equipe
from app.models.utilisateur import Utilisateur
from app.schemas.equipe import EquipeCreate, EquipeRead, EquipeUpdate


router = APIRouter(
    prefix="/equipes",
    tags=["Équipes"],
)


@router.get(
    "/",
    response_model=list[EquipeRead],
)
def lister_equipes(
    db: Session = Depends(get_db),
    utilisateur_connecte: Utilisateur = Depends(get_utilisateur_connecte),
):
    """Récupère les équipes enregistrées dans la base de données."""

    requete = select(Equipe).order_by(Equipe.id)
    equipes = db.scalars(requete).all()

    return equipes


@router.post(
    "/",
    response_model=EquipeRead,
    status_code=status.HTTP_201_CREATED,
)
def creer_equipe(
    donnees: EquipeCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Crée une nouvelle équipe. Réservé à l'administrateur."""

    nom = donnees.nom.strip()

    if not nom:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Le nom de l'équipe est obligatoire.",
        )

    requete = select(Equipe).where(Equipe.nom == nom)
    equipe_existante = db.scalars(requete).first()

    if equipe_existante:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Une équipe portant ce nom existe déjà.",
        )

    if donnees.responsable_id is not None:
        requete = select(Utilisateur).where(
            Utilisateur.id == donnees.responsable_id
        )
        responsable = db.scalars(requete).first()

        if responsable is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Le responsable indiqué n'existe pas.",
            )

    nouvelle_equipe = Equipe(
        nom=nom,
        responsable_id=donnees.responsable_id,
    )

    try:
        db.add(nouvelle_equipe)
        db.commit()
        db.refresh(nouvelle_equipe)

    except Exception:
        db.rollback()
        raise

    return nouvelle_equipe


@router.patch(
    "/{equipe_id}",
    response_model=EquipeRead,
)
def modifier_equipe(
    equipe_id: int,
    donnees: EquipeUpdate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Modifie une équipe. Réservé à l'administrateur."""

    equipe = db.get(Equipe, equipe_id)

    if equipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )

    modifications = donnees.model_dump(exclude_unset=True)

    if not modifications:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Aucune modification fournie.",
        )

    # Modifier le nom
    if "nom" in modifications:
        if modifications["nom"] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Le nom de l'équipe ne peut pas être vide.",
            )

        nom = modifications["nom"].strip()

        if not nom:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Le nom de l'équipe est obligatoire.",
            )

        requete = select(Equipe).where(
            func.lower(Equipe.nom) == nom.lower(),
            Equipe.id != equipe_id,
        )

        equipe_existante = db.scalars(requete).first()

        if equipe_existante:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Une équipe portant ce nom existe déjà.",
            )

        equipe.nom = nom

    # Modifier le responsable
    if "responsable_id" in modifications:
        responsable_id = modifications["responsable_id"]

        if responsable_id is not None:
            responsable = db.get(Utilisateur, responsable_id)

            if responsable is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Le responsable indiqué n'existe pas.",
                )

        equipe.responsable_id = responsable_id

    try:
        db.commit()
        db.refresh(equipe)

    except Exception:
        db.rollback()
        raise

    return equipe


@router.delete(
    "/{equipe_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def supprimer_equipe(
    equipe_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Supprime une équipe uniquement si elle ne possède aucun membre."""

    equipe = db.get(Equipe, equipe_id)

    if equipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Équipe introuvable.",
        )

    # Vérifier si des utilisateurs appartiennent à cette équipe
    requete = (
        select(func.count())
        .select_from(Utilisateur)
        .where(Utilisateur.equipe_id == equipe_id)
    )

    nombre_membres = db.scalar(requete)

    if nombre_membres and nombre_membres > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de supprimer cette équipe : "
                "des membres lui sont encore affectés."
            ),
        )

    try:
        db.delete(equipe)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return None