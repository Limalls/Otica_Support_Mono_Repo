"""campos do óculos no produto

Revision ID: 0004
Revises: 0003
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0004"
down_revision: Union[str, None] = "0003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

COLUNAS = [
    ("forma", sa.String(20)),
    ("cor_armacao", sa.String(7)),
    ("cor_lente", sa.String(7)),
    ("material", sa.String(60)),
    ("tipo_lente", sa.String(60)),
    ("largura_lente", sa.Integer()),
    ("largura_ponte", sa.Integer()),
    ("comprimento_haste", sa.Integer()),
]


def upgrade() -> None:
    for nome, tipo in COLUNAS:
        op.add_column("produtos", sa.Column(nome, tipo, nullable=True))


def downgrade() -> None:
    for nome, _ in reversed(COLUNAS):
        op.drop_column("produtos", nome)
