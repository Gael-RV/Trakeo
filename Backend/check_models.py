from sqlalchemy import CheckConstraint, UniqueConstraint

from app.db.base import Base
import app.models


for nom_table, table in sorted(Base.metadata.tables.items()):
    print(f"\n{'=' * 50}")
    print(f"TABLE : {nom_table}")
    print(f"{'=' * 50}")

    print("\nColonnes :")

    for colonne in table.columns:
        print(
            f"  - {colonne.name} | "
            f"type={colonne.type} | "
            f"nullable={colonne.nullable} | "
            f"primary_key={colonne.primary_key}"
        )

    print("\nClés étrangères :")

    if not list(table.foreign_keys):
        print("  Aucune")
    else:
        for cle in sorted(table.foreign_keys, key=lambda fk: fk.parent.name):
            print(
                f"  - {cle.parent.name} -> {cle.target_fullname} | "
                f"ondelete={cle.ondelete}"
            )

    print("\nContraintes :")

    contraintes = [
        contrainte
        for contrainte in table.constraints
        if isinstance(contrainte, (CheckConstraint, UniqueConstraint))
    ]

    if not contraintes:
        print("  Aucune contrainte CHECK ou UNIQUE")
    else:
        for contrainte in sorted(
            contraintes,
            key=lambda element: element.name or ""
        ):
            print(
                f"  - {type(contrainte).__name__} | "
                f"nom={contrainte.name} | "
                f"détail={contrainte}"
            )