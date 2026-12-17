import axios from 'axios'
import { produtos as produtosMock } from '../mocks/produtos'
import { horarios as horariosMock, horariosOcupados } from '../mocks/horarios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
})

// VITE_USE_MOCKS=true usa dados de exemplo (útil para mexer no visual sem a API).
// O padrão é falar com a API de verdade.
const usarMocks = import.meta.env.VITE_USE_MOCKS === 'true'
const FUSO = import.meta.env.VITE_TIMEZONE || 'America/Fortaleza'

const esperar = (valor, ms = 300) => new Promise((resolve) => setTimeout(() => resolve(valor), ms))

// Transforma o erro da API em uma frase para mostrar ao cliente.
export function mensagemDeErro(erro, padrao = 'Algo deu errado. Tente de novo.') {
  if (!erro?.response) return 'Não foi possível falar com o servidor. Verifique sua conexão.'
  const detalhe = erro.response.data?.detail
  if (typeof detalhe === 'string') return detalhe
  if (Array.isArray(detalhe) && detalhe[0]?.msg) return `Dado inválido: ${detalhe[0].msg}`
  return padrao
}

// ---------- Produtos ----------
const CORES_CARTAO = ['#ffd166', '#ccc5d3', '#ffbf66', '#d8c3d6', '#ffe1a8', '#c3cfdc', '#c9d8b6', '#f1d9b5']

// A API devolve os nomes em snake_case e campos que podem ser nulos.
// Aqui viram o formato que as telas usam, com valores padrão para o que faltar.
export function adaptarProduto(p) {
  return {
    id: p.id,
    nome: p.nome,
    categoria: p.categoria || 'Óculos',
    descricao: p.descricao || '',
    preco: Number(p.preco),
    estoque: p.estoque,
    ativo: p.ativo,
    imagemUrl: p.imagem_url,
    forma: p.forma || 'quadrado',
    armacao: p.cor_armacao || '#121111',
    corLente: p.cor_lente || '#3b3b3b',
    material: p.material || 'Não informado',
    lente: p.tipo_lente || 'Proteção UV400',
    medidas: {
      lente: p.largura_lente ?? 54,
      ponte: p.largura_ponte ?? 18,
      haste: p.comprimento_haste ?? 140,
    },
    tile: CORES_CARTAO[(p.id - 1) % CORES_CARTAO.length],
  }
}

// GET /produtos (a API pagina; a vitrine pede tudo de uma vez, até 100 itens)
export async function listarProdutos() {
  if (usarMocks) return esperar(produtosMock.filter((p) => p.ativo))
  const { data } = await api.get('/produtos', { params: { limite: 100 } })
  return data.itens.map(adaptarProduto)
}

// GET /produtos/:id
export async function buscarProduto(id) {
  if (usarMocks) {
    const produto = produtosMock.find((p) => String(p.id) === String(id))
    if (!produto) {
      const erro = new Error('Produto não encontrado')
      erro.status = 404
      throw erro
    }
    return esperar(produto)
  }
  const { data } = await api.get(`/produtos/${id}`)
  return adaptarProduto(data)
}

// ---------- Agendamentos ----------
const horaLocal = (iso) =>
  new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: FUSO }).format(
    new Date(iso),
  )

// GET /agendamentos/horarios?data=AAAA-MM-DD -> só os horários livres
export async function listarHorarios(data) {
  if (usarMocks) {
    const ocupados = horariosOcupados(data)
    const livres = horariosMock.filter((h) => !ocupados.includes(h))
    return esperar({ todos: horariosMock, livres }, 250)
  }
  const { data: resposta } = await api.get('/agendamentos/horarios', { params: { data } })
  const livres = resposta.horarios.map(horaLocal)
  return { todos: livres, livres }
}

// POST /agendamentos. Sem fuso na data, a API entende como horário da loja.
export async function criarAgendamento({ nome, email, telefone, observacao, data, horario }) {
  if (usarMocks) return esperar({ id: Date.now() }, 500)
  const { data: resposta } = await api.post('/agendamentos', {
    nome,
    email,
    telefone: telefone || null,
    observacao: observacao || null,
    data_hora: `${data}T${horario}:00`,
  })
  return resposta
}

// ---------- Pedidos e pagamento ----------
// POST /pedidos: o total é calculado pela API, com os preços do banco.
export async function criarPedido({ cliente, itens }) {
  if (usarMocks) {
    const total = itens.reduce((s, i) => s + i.preco * i.quantidade, 0)
    return esperar({ id: Date.now() % 100000, status: 'pendente', total, itens: [], pagamentos: [] }, 500)
  }
  const { data } = await api.post('/pedidos', {
    cliente,
    itens: itens.map((i) => ({ produto_id: i.id, quantidade: i.quantidade })),
  })
  return data
}

// POST /pedidos/:id/pagamento
export async function pagarPedido(pedidoId, { metodo, cartaoToken }) {
  if (usarMocks) {
    const recusado = metodo === 'cartao' && cartaoToken === 'tok_recusado'
    return esperar(
      {
        id: 1,
        metodo,
        status: recusado ? 'recusado' : metodo === 'pix' ? 'pendente' : 'aprovado',
        pix_copia_e_cola: metodo === 'pix' ? '00020126580014BR.GOV.BCB.PIX0136exemplo' : null,
        pedido_status: recusado || metodo === 'pix' ? 'pendente' : 'pago',
      },
      700,
    )
  }
  const { data } = await api.post(`/pedidos/${pedidoId}/pagamento`, {
    metodo,
    cartao_token: metodo === 'cartao' ? cartaoToken : undefined,
  })
  return data
}
