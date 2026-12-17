import pytest


@pytest.fixture(autouse=True)
def _logado(client, auth_headers):
    client.headers.update(auth_headers)


COMPLETO = {
    "nome": "Aviador Teste", "preco": 199.9, "estoque": 3, "categoria": "Aviador",
    "forma": "aviador", "cor_armacao": "#121111", "cor_lente": "#3b3b3b",
    "material": "Metal", "tipo_lente": "Proteção UV400",
    "largura_lente": 58, "largura_ponte": 14, "comprimento_haste": 140,
}


def test_campos_do_oculos_sao_gravados_e_devolvidos(client):
    r = client.post("/produtos", json=COMPLETO)
    assert r.status_code == 201, r.text
    corpo = client.get(f"/produtos/{r.json()['id']}").json()
    for campo, valor in COMPLETO.items():
        if campo != "preco":
            assert corpo[campo] == valor


def test_campos_sao_opcionais(client):
    corpo = client.post("/produtos", json={"nome": "Simples", "preco": 10}).json()
    assert corpo["forma"] is None and corpo["largura_lente"] is None


@pytest.mark.parametrize(
    "extra",
    [{"forma": "triangular"}, {"cor_lente": "azul"}, {"cor_armacao": "#12"}, {"largura_lente": 0}, {"comprimento_haste": 999}],
)
def test_campos_invalidos_422(client, extra):
    assert client.post("/produtos", json={**COMPLETO, **extra}).status_code == 422


def test_dono_lista_produtos_inclusive_desativados(client):
    a = client.post("/produtos", json=COMPLETO).json()
    client.post("/produtos", json={**COMPLETO, "nome": "Outro"})
    client.delete(f"/produtos/{a['id']}")
    assert client.get("/produtos").json()["total"] == 1  # vitrine: só ativos
    todos = client.get("/admin/produtos").json()
    assert todos["total"] == 2
    assert {p["ativo"] for p in todos["itens"]} == {True, False}


def test_listagem_do_dono_exige_login(client):
    client.headers.pop("Authorization")
    assert client.get("/admin/produtos").status_code == 401
