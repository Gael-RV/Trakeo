
from datetime import datetime
from enum import Enum as PythonEnum

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import ENUM
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class DecisionValidation(str, PythonEnum):
    APPROUVEE = "approuvee"
    REFUSEE = "refusee"


class Validation(Base):
    __tablename__ = "validations"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    decision: Mapped[DecisionValidation] = mapped_column(
        ENUM(
            DecisionValidation,
            name="decision_validation",
            create_type=False,
            values_callable=lambda enum_cls: [
                decision.value for decision in enum_cls
            ],
        ),
        nullable=False,
    )

    motif: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    date_validation: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.current_timestamp(),
    )

    demande_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "demandes.id",
            name="fk_validation_demande",
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    valideur_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "utilisateurs.id",
            name="fk_validation_valideur",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )
