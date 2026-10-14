from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Categorie(Base):
    __tablename__ = "categories"

    __table_args__ = (
        CheckConstraint(
            "delai_relance_heures IS NULL OR delai_relance_heures > 0",
            name="ck_categories_delai_relance_positif",
        ),
        CheckConstraint(
            "delai_escalade_heures IS NULL OR delai_escalade_heures > 0",
            name="ck_categories_delai_escalade_positif",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    nom: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    delai_relance_heures: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    delai_escalade_heures: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    actif: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true",
    )

    workflow_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("workflows.id", ondelete="SET NULL"),
        nullable=True,
    )
