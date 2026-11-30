
from datetime import datetime
from enum import Enum as PythonEnum

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ENUM
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class StatutDemande(str, PythonEnum):
    EN_ATTENTE = "EN_ATTENTE"
    EN_COURS = "EN_COURS"
    APPROUVEE = "APPROUVEE"
    REFUSEE = "REFUSEE"
    ANNULEE = "ANNULEE"
    CLOTUREE = "CLOTUREE"


class Demande(Base):
    __tablename__ = "demandes"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    titre: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    statut: Mapped[StatutDemande] = mapped_column(
        ENUM(
            StatutDemande,
            name="statut_demande",
            create_type=False,
            values_callable=lambda enum_cls: [
                statut.value for statut in enum_cls
            ],
        ),
        nullable=False,
        server_default=text("'EN_ATTENTE'"),
    )

    priorite: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    date_creation: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.current_timestamp(),
    )

    date_echeance: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    date_cloture: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    demandeur_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("utilisateurs.id", ondelete="RESTRICT"),
        nullable=False,
    )

    categorie_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("categories.id", ondelete="RESTRICT"),
        nullable=False,
    )

    workflow_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("workflows.id", ondelete="RESTRICT"),
        nullable=True,
    )

    etape_courante_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("etapes.id", ondelete="SET NULL"),
        nullable=True,
    )
