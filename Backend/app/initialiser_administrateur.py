
import re
import unicodedata
from getpass import getpass

from email_validator import EmailNotValidError, validate_email
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.core.security import hasher_mot_de_passe
from app.db.session import SessionLocal
from app.models.role import Role
from app.models.utilisateur import Utilisateur


# Lettres Unicode, espaces, apostrophes et traits d'union.
REGEX_NOM = re.compile(
    r"[^\W\d_]+(?:[ '\u2019-][^\W\d_]+)*",
    re.UNICODE,
)


def valider_nom(valeur: str, champ: str) -> str | None:
    """Valide un nom ou un prénom et retourne sa valeur normalisée."""

    valeur = unicodedata.normalize("NFC", valeur.strip())

    if not valeur:
        print(f"Erreur : le champ {champ} est obligatoire.")
        return None

    if len(valeur) > 100:
        print(f"Erreur : le champ {champ} ne doit pas dépasser 100 caractères.")
        return None

    if REGEX_NOM.fullmatch(valeur) is None:
        print(
            f"Erreur : le champ {champ} contient des caractères "
            "non autorisés."
        )
        return None

    return valeur


def valider_email(valeur: str) -> str | None:
    """Vérifie la syntaxe et normalise l'adresse e-mail."""

    valeur = valeur.strip()

    if not valeur:
        print("Erreur : l'adresse e-mail est obligatoire.")
        return None

    if len(valeur) > 254:
        print("Erreur : l'adresse e-mail est trop longue.")
        return None

    try:
        resultat = validate_email(
            valeur,
            check_deliverability=False,
        )
        return resultat.normalized.lower()

    except EmailNotValidError:
        print("Erreur : l'adresse e-mail n'est pas valide.")
        return None


def initialiser_administrateur() -> None:
    """Crée le premier compte administrateur de Trakeo."""

    print("=== Initialisation de l'administrateur Trakeo ===")

    nom = valider_nom(input("Nom : "), "nom")
    if nom is None:
        return

    prenom = valider_nom(input("Prénom : "), "prénom")
    if prenom is None:
        return

    email = valider_email(input("Adresse e-mail : "))
    if email is None:
        return

    mot_de_passe = getpass("Mot de passe : ")
    confirmation = getpass("Confirmer le mot de passe : ")

    # Vérification de la longueur sans supprimer les espaces du mot de passe.
    if len(mot_de_passe) < 12:
        print("Erreur : utilise au moins 12 caractères.")
        return

    if len(mot_de_passe) > 128:
        print("Erreur : le mot de passe ne doit pas dépasser 128 caractères.")
        return

    if mot_de_passe != confirmation:
        print("Erreur : les mots de passe ne correspondent pas.")
        return

    # Les opérations SQL sont regroupées dans une transaction.
    with SessionLocal() as db:
        try:
            role = db.scalar(
                select(Role).where(
                    Role.nom == "Administrateur"
                )
            )

            if role is None:
                print("Erreur : le rôle Administrateur est introuvable.")
                return

            utilisateur_existant = db.scalar(
                select(Utilisateur.id).where(
                    Utilisateur.email == email
                )
            )

            if utilisateur_existant is not None:
                print("Erreur : cette adresse e-mail existe déjà.")
                return

            administrateur_existant = db.scalar(
                select(Utilisateur.id)
                .join(
                    Role,
                    Utilisateur.role_id == Role.id,
                )
                .where(Role.nom == "Administrateur")
                .limit(1)
            )

            if administrateur_existant is not None:
                print(
                    "Un administrateur existe déjà. "
                    "Initialisation refusée."
                )
                return

            administrateur = Utilisateur(
                nom=nom,
                prenom=prenom,
                email=email,
                mot_de_passe_hash=hasher_mot_de_passe(
                    mot_de_passe
                ),
                actif=True,
                role_id=role.id,
            )

            db.add(administrateur)
            db.commit()

            print("Premier administrateur créé avec succès.")

        except IntegrityError:
            db.rollback()
            print(
                "Erreur : une contrainte de la base de données "
                "a été violée."
            )

        except SQLAlchemyError:
            db.rollback()
            print(
                "Erreur : impossible d'enregistrer l'administrateur "
                "dans la base de données."
            )

        except Exception:
            db.rollback()
            print(
                "Erreur inattendue lors de l'initialisation. "
                "Vérifie la configuration et les journaux du serveur."
            )


if __name__ == "__main__":
    initialiser_administrateur()
