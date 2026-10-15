
from datetime import datetime
from enum import Enum as PythonEnum

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    func,
)
from sqlalchemy.dialects.postgresql import ENUM
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class TypeNotification(str, PythonEnum):
    NOUVELLE_DEMANDE = "NOUVELLE_DEMANDE"
    CHANGEMENT_STATUT = "CHANGEMENT_STATUT"
    RELANCE = "RELANCE"
    ESCALADE = "ESCALADE"
    CLOTURE = "CLOTURE"


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    type: Mapped[TypeNotification] = mapped_column(
        ENUM(
            TypeNotification,
            name="type_notification",
            create_type=False,
            values_callable=lambda enum_cls: [
                type_notification.value
                for type_notification in enum_cls
            ],
        ),
        nullable=False,
    )

    canal: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    date_envoi: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.current_timestamp(),
    )

    statut_envoi: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        server_default="EN_ATTENTE",
    )

    utilisateur_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "utilisateurs.id",
            name="fk_notification_utilisateur",
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    demande_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "demandes.id",
            name="fk_notification_demande",
            ondelete="CASCADE",
        ),
        nullable=False,
    )
