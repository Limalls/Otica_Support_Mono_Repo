import axios from 'axios'

const CHAVE = 'otica-painel-token'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
})

export const lerToken = () => localStorage.getItem(CHAVE)
export const guardarToken = (token) => localStorage.setItem(CHAVE, token)
export const apagarToken = () => localStorage.removeItem(CHAVE)

api.interceptors.request.use((config) => {
  const token = lerToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token vencido ou inválido: limpa e volta para o login.
api.interceptors.response.use(
  (r) => r,
  (erro) => {
    if (erro.response?.status === 401 && lerToken()) {
      apagarToken()
      window.dispatchEvent(new Event('painel:sessao-expirada'))
    }
    return Promise.reject(erro)
  },
)

export function mensagemDeErro(
  erro,
  padrao = 'Algo deu errado. Tente de novo.',
) {
  if (!erro?.response) return 'Não foi possível falar com o servidor.'
  const d = erro.response.data?.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d) && d[0]?.msg) return `Dado inválido: ${d[0].msg}`
  return padrao
}

export const entrar = (email, senha) =>
  api.post('/auth/login', { email, senha }).then((r) => r.data)
export const resumo = (data) =>
  api.get('/admin/resumo', { params: { data } }).then((r) => r.data)

const limpar = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v != null),
  )

export const listarPedidos = (params) =>
  api.get('/admin/pedidos', { params: limpar(params) }).then((r) => r.data)
export const detalharPedido = (id) =>
  api.get(`/admin/pedidos/${id}`).then((r) => r.data)
export const mudarStatusPedido = (id, status) =>
  api.patch(`/admin/pedidos/${id}/status`, { status }).then((r) => r.data)

export const listarConsultas = (params) =>
  api.get('/admin/agendamentos', { params: limpar(params) }).then((r) => r.data)
export const mudarStatusConsulta = (id, status) =>
  api.patch(`/admin/agendamentos/${id}/status`, { status }).then((r) => r.data)

export const listarProdutos = (params) =>
  api.get('/admin/produtos', { params: limpar(params) }).then((r) => r.data)
export const criarProduto = (dados) =>
  api.post('/produtos', dados).then((r) => r.data)
export const editarProduto = (id, dados) =>
  api.put(`/produtos/${id}`, dados).then((r) => r.data)
