from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Index, Text, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base
from app.models.enums import StatusAgendamento


class Agendamento(Base):
    __tablename__ = "agendamentos"
    __table_args__ = (
        # Um horário só pode ter um agendamento ativo (cancelados liberam o horário).
        Index(
            "uq_agendamentos_horario_ativo",
            "data_hora",
            unique=True,
            postgresql_where=text("status <> 'cancelado'"),
            sqlite_where=text("status <> 'cancelado'"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    cliente_id: Mapped[int] = mapped_column(
        ForeignKey("clientes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    data_hora: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    status: Mapped[StatusAgendamento] = mapped_column(
        Enum(
            StatusAgendamento,
            name="status_agendamento",
            values_callable=lambda e: [m.value for m in e],
        ),
        nullable=False,
        default=StatusAgendamento.AGENDADO,
    )
    observacao: Mapped[str | None] = mapped_column(Text)

    cliente: Mapped["Cliente"] = relationship(back_populates="agendamentos")  # noqa: F821
