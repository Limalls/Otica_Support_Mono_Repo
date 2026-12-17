from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, PlainSerializer

# Preço sai como número no JSON (299.9) e não como string ("299.90").
PrecoSaida = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]


Forma = Literal["aviador", "redondo", "quadrado", "gatinho", "esportivo"]
CorHex = Annotated[str, Field(pattern=r"^#[0-9a-fA-F]{6}$")]
Medida = Annotated[int, Field(gt=0, le=300)]


class ProdutoBase(BaseModel):
    nome: str = Field(min_length=1, max_length=150)
    descricao: str | None = None
    preco: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    estoque: int = Field(default=0, ge=0)
    categoria: str | None = Field(default=None, max_length=80)
    imagem_url: str | None = Field(default=None, max_length=500)
    forma: Forma | None = None
    cor_armacao: CorHex | None = None
    cor_lente: CorHex | None = None
    material: str | None = Field(default=None, max_length=60)
    tipo_lente: str | None = Field(default=None, max_length=60)
    largura_lente: Medida | None = None
    largura_ponte: Medida | None = None
    comprimento_haste: Medida | None = None


class ProdutoCreate(ProdutoBase):
    pass


class ProdutoUpdate(ProdutoBase):
    # None = não altera. Permite reativar um produto desativado.
    ativo: bool | None = None


class ProdutoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nome: str
    descricao: str | None
    preco: PrecoSaida
    estoque: int
    categoria: str | None
    imagem_url: str | None
    forma: str | None
    cor_armacao: str | None
    cor_lente: str | None
    material: str | None
    tipo_lente: str | None
    largura_lente: int | None
    largura_ponte: int | None
    comprimento_haste: int | None
    ativo: bool


class ProdutoListagem(BaseModel):
    itens: list[ProdutoOut]
    total: int
    pagina: int
    limite: int
