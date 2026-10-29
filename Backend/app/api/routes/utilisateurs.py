
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.utilisateur import Utilisateur
from app.models.role import Role
from app.models.equipe import Equipe
from app.schemas.utilisateur import (
    UtilisateurCreate,
    UtilisateurUpdate,
    UtilisateurRead,
)
from app.api.routes.dependencies import (
    get_administrateur,
    get_utilisateur_connecte,
)


router = APIRouter(
    prefix="/utilisateurs",
    tags=["Utilisateurs"],
)


@router.get("/", response_model=list[UtilisateurRead])
def lister_utilisateurs(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    utilisateur_connecte: Utilisateur = Depends(get_utilisateur_connecte),
):
    requete = (
        select(Utilisateur)
        .order_by(Utilisateur.id)
        .offset(skip)
        .limit(limit)
    )

    utilisateurs = db.scalars(requete).all()

    return utilisateurs


@router.get("/{utilisateur_id}", response_model=UtilisateurRead)
def obtenir_utilisateur(
    utilisateur_id: int,
    db: Session = Depends(get_db),
    utilisateur_connecte: Utilisateur = Depends(get_utilisateur_connecte),
):
    requete = select(Utilisateur).where(
        Utilisateur.id == utilisateur_id
    )

    utilisateur = db.scalars(requete).first()

    if utilisateur is None:
        raise HTTPException(
            status_code=404,
            detail="Utilisateur introuvable.",
        )

    return utilisateur


@router.post("/", response_model=UtilisateurRead, status_code=201)
def creer_utilisateur(
    donnees: UtilisateurCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    email = str(donnees.email).lower()

    # Vérifier si l'adresse e-mail est déjà utilisée.
    utilisateur_existant = db.scalar(
        select(Utilisateur).where(Utilisateur.email == email)
    )

    if utilisateur_existant is not None:
        raise HTTPException(
            status_code=409,
            detail="Cette adresse e-mail est déjà utilisée.",
        )

    # Vérifier que le rôle existe.
    role = db.get(Role, donnees.role_id)

    if role is None:
        raise HTTPException(
            status_code=404,
            detail="Le rôle indiqué n'existe pas.",
        )

    # Vérifier l'équipe si elle est renseignée.
    if donnees.equipe_id is not None:
        equipe = db.get(Equipe, donnees.equipe_id)

        if equipe is None:
            raise HTTPException(
                status_code=404,
                detail="L'équipe indiquée n'existe pas.",
            )

    # Créer un compte qui attend son activation.
    utilisateur = Utilisateur(
        nom=donnees.nom,
        prenom=donnees.prenom,
        email=email,
        mot_de_passe_hash=None,
        actif=False,
        role_id=donnees.role_id,
        equipe_id=donnees.equipe_id,
        photo_profil=donnees.photo_profil,
    )

    try:
        db.add(utilisateur)
        db.commit()
        db.refresh(utilisateur)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Impossible de créer le compte avec ces informations.",
        )

    return utilisateur


@router.patch(
    "/{utilisateur_id}",
    response_model=UtilisateurRead,
)
def modifier_utilisateur(
    utilisateur_id: int,
    donnees: UtilisateurUpdate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Modifie les informations générales d'un utilisateur."""

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None:
        raise HTTPException(
            status_code=404,
            detail="Utilisateur introuvable.",
        )

    modifications = donnees.model_dump(exclude_unset=True)

    if not modifications:
        raise HTTPException(
            status_code=400,
            detail="Aucune modification fournie.",
        )

    # Empêcher les valeurs nulles pour les champs obligatoires.
    champs_obligatoires = {"nom", "prenom", "email", "role_id"}

    for champ in champs_obligatoires:
        if champ in modifications and modifications[champ] is None:
            raise HTTPException(
                status_code=422,
                detail=f"Le champ '{champ}' ne peut pas être nul.",
            )

    # Vérifier l'unicité de l'adresse e-mail.
    if "email" in modifications:
        email = str(modifications["email"]).lower()

        autre_utilisateur = db.scalar(
            select(Utilisateur).where(
                Utilisateur.email == email,
                Utilisateur.id != utilisateur_id,
            )
        )

        if autre_utilisateur is not None:
            raise HTTPException(
                status_code=409,
                detail="Cette adresse e-mail est déjà utilisée.",
            )

        modifications["email"] = email

    # Vérifier que le rôle existe.
    if "role_id" in modifications:
        role = db.get(Role, modifications["role_id"])

        if role is None:
            raise HTTPException(
                status_code=404,
                detail="Le rôle indiqué n'existe pas.",
            )

    # Vérifier l'équipe si elle est renseignée.
    if (
        "equipe_id" in modifications
        and modifications["equipe_id"] is not None
    ):
        equipe = db.get(Equipe, modifications["equipe_id"])

        if equipe is None:
            raise HTTPException(
                status_code=404,
                detail="L'équipe indiquée n'existe pas.",
            )

    # Appliquer les modifications autorisées.
    for champ, valeur in modifications.items():
        setattr(utilisateur, champ, valeur)

    try:
        db.commit()
        db.refresh(utilisateur)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Impossible de modifier cet utilisateur.",
        )

    return utilisateur


@router.patch(
    "/{utilisateur_id}/desactiver",
    response_model=UtilisateurRead,
)
def desactiver_utilisateur(
    utilisateur_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Désactive un compte sans supprimer son historique."""

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None:
        raise HTTPException(
            status_code=404,
            detail="Utilisateur introuvable.",
        )

    if not utilisateur.actif:
        raise HTTPException(
            status_code=409,
            detail="Ce compte est déjà désactivé.",
        )

    utilisateur.actif = False

    try:
        db.commit()
        db.refresh(utilisateur)
    except Exception:
        db.rollback()
        raise

    return utilisateur


@router.patch(
    "/{utilisateur_id}/reactiver",
    response_model=UtilisateurRead,
)
def reactiver_utilisateur(
    utilisateur_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    """Réactive un compte utilisateur désactivé."""

    utilisateur = db.get(Utilisateur, utilisateur_id)

    if utilisateur is None:
        raise HTTPException(
            status_code=404,
            detail="Utilisateur introuvable.",
        )

    if utilisateur.actif:
        raise HTTPException(
            status_code=409,
            detail="Ce compte est déjà actif.",
        )

    utilisateur.actif = True

    try:
        db.commit()
        db.refresh(utilisateur)

    except Exception:
        db.rollback()
        raise

    return utilisateur
