from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Etape(Base):
    __tablename__ = "etapes"

    __table_args__ = (
        CheckConstraint(
            "ordre > 0",
            name="ck_etapes_ordre_positif",
        ),
        CheckConstraint(
            "delai_max_heures IS NULL OR delai_max_heures > 0",
            name="ck_etapes_delai_positif",
        ),
        UniqueConstraint(
            "workflow_id",
            "ordre",
            name="uq_etapes_workflow_ordre",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    ordre: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    nom: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    delai_max_heures: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    workflow_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("workflows.id", ondelete="CASCADE"),
        nullable=False,
    )

    responsable_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("utilisateurs.id", ondelete="SET NULL"),
        nullable=True,
    )