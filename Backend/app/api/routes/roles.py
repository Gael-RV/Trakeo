
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.role import Role
from app.schemas.role import RoleCreate, RoleRead, RoleUpdate
from app.models.utilisateur import Utilisateur
from app.api.routes.dependencies import (
    get_administrateur,
    get_utilisateur_connecte,
)


router = APIRouter(
    prefix="/roles",
    tags=["Rôles"],
)


@router.get(
    "/",
    response_model=list[RoleRead],
)
def lister_roles(
    db: Session = Depends(get_db),
    utilisateur_connecte: Utilisateur = Depends(get_utilisateur_connecte),
):
    requete = select(Role).order_by(Role.id)
    roles = db.scalars(requete).all()

    return roles


@router.get(
    "/{role_id}",
    response_model=RoleRead,
)
def obtenir_role(
    role_id: int,
    db: Session = Depends(get_db),
    utilisateur_connecte: Utilisateur = Depends(get_utilisateur_connecte),
):
    role = db.get(Role, role_id)

    if role is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rôle introuvable.",
        )

    return role


@router.post(
    "/",
    response_model=RoleRead,
    status_code=status.HTTP_201_CREATED,
)
def creer_role(
    donnees: RoleCreate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    role = Role(
        nom=donnees.nom,
        description=donnees.description,
    )

    db.add(role)

    try:
        db.commit()
        db.refresh(role)
    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Un rôle portant ce nom existe déjà.",
        )

    return role


@router.patch(
    "/{role_id}",
    response_model=RoleRead,
)
def modifier_role(
    role_id: int,
    donnees: RoleUpdate,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    role = db.get(Role, role_id)

    if role is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rôle introuvable.",
        )
    if role.nom == "Administrateur" and "nom" in donnees.model_dump( exclude_unset=True):
     raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="Le nom du rôle Administrateur ne peut pas être modifié.",
    )

    modifications = donnees.model_dump(exclude_unset=True)

    if "nom" in modifications and modifications["nom"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Le nom du rôle ne peut pas être nul.",
        )

    for champ, valeur in modifications.items():
        setattr(role, champ, valeur)

    try:
        db.commit()
        db.refresh(role)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de modifier le rôle : une contrainte "
                "de la base de données est violée."
            ),
        )

    return role


@router.delete(
    "/{role_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def supprimer_role(
    role_id: int,
    db: Session = Depends(get_db),
    administrateur: Utilisateur = Depends(get_administrateur),
):
    role = db.get(Role, role_id)

    if role is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rôle introuvable.",
        )
    if role.nom == "Administrateur":
      raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="Le rôle Administrateur ne peut pas être supprimé.",
    )
    utilisateur_associe = db.scalar(
        select(Utilisateur.id)
        .where(Utilisateur.role_id == role_id)
        .limit(1)
    )

    if utilisateur_associe is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de supprimer ce rôle : "
                "il est attribué à au moins un utilisateur."
            ),
        )

    try:
        db.delete(role)
        db.commit()

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Impossible de supprimer ce rôle : "
                "il est encore utilisé par une autre donnée."
            ),
        )
