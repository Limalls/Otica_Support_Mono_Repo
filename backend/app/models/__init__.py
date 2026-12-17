from app.models.agendamento import Agendamento
from app.models.base import Base
from app.models.cliente import Cliente
from app.models.enums import (
    MetodoPagamento,
    StatusAgendamento,
    StatusPagamento,
    StatusPedido,
)
from app.models.pagamento import Pagamento
from app.models.pedido import ItemPedido, Pedido
from app.models.produto import Produto
from app.models.usuario import Usuario

# Importe aqui os novos models para o Alembic enxergá-los no autogenerate.

__all__ = [
    "Agendamento",
    "Base",
    "Cliente",
    "ItemPedido",
    "MetodoPagamento",
    "Pagamento",
    "Pedido",
    "Produto",
    "StatusAgendamento",
    "StatusPagamento",
    "StatusPedido",
    "Usuario",
]
