from sqlalchemy import Integer,String,ForeignKey,DateTime
from sqlalchemy.orm import Mapped,mapped_column

from app.db.base import Base


class Equipe(Base):
    __tablename__="equipes"

    id:Mapped[int]=mapped_column(Integer , primary_key=True,autoincrement=True)
    nom:Mapped[str]=mapped_column(String(50),nullable=False,unique=True)
    responsable_id: Mapped[int | None] = mapped_column(Integer,ForeignKey("utilisateurs.id", ondelete="SET NULL"),nullable=True)