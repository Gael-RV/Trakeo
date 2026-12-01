
from datetime import datetime
from enum import Enum as PythonEnum

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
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
                notification.value for notification in enum_cls
            ],
        ),
        nullable=False,
    )

    titre: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    canal: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    est_lue: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false",
    )

    date_creation: Mapped[datetime] = mapped_column(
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
        index=True,
    )

    demande_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "demandes.id",
            name="fk_notification_demande",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )
