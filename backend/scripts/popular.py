"""Cadastra os 8 óculos de exemplo (só para desenvolvimento).

Uso: python -m scripts.popular
Se já houver produtos no banco, não faz nada (use --forcar para adicionar mesmo assim).
"""
import sys
from decimal import Decimal

from sqlalchemy import func, select

from app.core.database import SessionLocal
from app.models import Produto

EXEMPLOS = [
    ("Aviador Clássico", "Aviador", "Armação de metal leve com lentes escuras que cobrem bem os olhos. Combina com rostos ovais e quadrados.", "219.90", 12, "aviador", "#121111", "#3b3b3b", "Metal", "Proteção UV400", 58, 14, 140),
    ("Redondo Retrô", "Redondo", "Formato redondo inspirado nos anos 70, com lentes em tom marrom que suavizam a luz do dia.", "189.90", 8, "redondo", "#343232", "#5b3a29", "Acetato", "Proteção UV400", 49, 21, 145),
    ("Quadrado Urbano", "Quadrado", "Armação preta de linhas retas para o dia a dia. Leve e resistente, serve para uso diário na cidade.", "169.90", 15, "quadrado", "#121111", "#1f2937", "Acetato", "Proteção UV400", 54, 18, 140),
    ("Gatinho Elegance", "Gatinho", "Formato gatinho com as pontas levemente elevadas e lentes em tom ameixa. Um clássico que não sai de moda.", "239.90", 5, "gatinho", "#332c3a", "#7a4b6e", "Acetato", "Proteção UV400", 53, 17, 140),
    ("Esportivo Polarizado", "Esportivo", "Lentes polarizadas que reduzem o reflexo do sol na água e no asfalto. Boa pedida para corrida e pesca.", "279.90", 9, "esportivo", "#ffb300", "#ff9500", "Nylon", "Polarizada", 62, 15, 125),
    ("Redondo Espelhado", "Redondo", "Armação fina de metal prateado com lentes espelhadas azuis. Visual leve e moderno.", "259.90", 0, "redondo", "#827d7d", "#4f6bd8", "Metal", "Espelhada", 50, 20, 145),
    ("Aviador Verde", "Aviador", "Versão do aviador com armação escura e lentes verdes, que mantêm as cores mais naturais.", "229.90", 6, "aviador", "#1a1919", "#3d5a3a", "Metal", "Proteção UV400", 57, 14, 140),
    ("Oversized Dourado", "Quadrado", "Armação grande em tom dourado, que cobre bastante o rosto. Para quem gosta de chamar atenção.", "299.90", 3, "quadrado", "#ffb300", "#6b4e2e", "Acetato", "Proteção UV400", 60, 16, 145),
]


def main(argv: list[str] | None = None) -> int:
    forcar = "--forcar" in (argv if argv is not None else sys.argv[1:])
    with SessionLocal() as db:
        if not forcar and (db.scalar(select(func.count()).select_from(Produto)) or 0) > 0:
            print("Já existem produtos. Nada foi feito (use --forcar para adicionar mesmo assim).")
            return 0
        for nome, cat, desc, preco, est, forma, arm, lente, mat, tipo, ll, lp, lh in EXEMPLOS:
            db.add(Produto(
                nome=nome, categoria=cat, descricao=desc, preco=Decimal(preco), estoque=est,
                forma=forma, cor_armacao=arm, cor_lente=lente, material=mat, tipo_lente=tipo,
                largura_lente=ll, largura_ponte=lp, comprimento_haste=lh,
            ))
        db.commit()
    print(f"{len(EXEMPLOS)} óculos cadastrados.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
