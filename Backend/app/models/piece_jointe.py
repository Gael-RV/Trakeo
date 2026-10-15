
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class PieceJointe(Base):
    __tablename__ = "pieces_jointes"

    __table_args__ = (
        CheckConstraint(
            "taille >= 0",
            name="chk_piece_jointe_taille",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    nom_fichier: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    chemin: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    type_mime: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    taille: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
    )

    date_ajout: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.current_timestamp(),
    )

    demande_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "demandes.id",
            name="fk_piece_jointe_demande",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
