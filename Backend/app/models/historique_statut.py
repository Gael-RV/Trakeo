
from datetime import datetime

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
from app.models.demande import StatutDemande


class HistoriqueStatut(Base):
    __tablename__ = "historique_statuts"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    ancien_statut: Mapped[StatutDemande | None] = mapped_column(
        ENUM(
            StatutDemande,
            name="statut_demande",
            create_type=False,
            values_callable=lambda enum_cls: [
                statut.value for statut in enum_cls
            ],
        ),
        nullable=True,
    )

    nouveau_statut: Mapped[StatutDemande] = mapped_column(
        ENUM(
            StatutDemande,
            name="statut_demande",
            create_type=False,
            values_callable=lambda enum_cls: [
                statut.value for statut in enum_cls
            ],
        ),
        nullable=False,
    )

    date_changement: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.current_timestamp(),
    )

    commentaire: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    demande_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("demandes.id", ondelete="CASCADE"),
        nullable=False,
    )
