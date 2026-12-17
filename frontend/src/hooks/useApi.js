import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  buscarProduto,
  criarAgendamento,
  criarPedido,
  listarHorarios,
  listarProdutos,
  pagarPedido,
} from '../services/api'

export const useProdutos = () => useQuery({ queryKey: ['produtos'], queryFn: listarProdutos })

export const useProduto = (id) =>
  useQuery({ queryKey: ['produto', id], queryFn: () => buscarProduto(id), retry: false })

export const useHorarios = (data) =>
  useQuery({ queryKey: ['horarios', data], queryFn: () => listarHorarios(data), enabled: !!data })

// Depois de marcar, a lista de horários daquele dia precisa ser buscada de novo.
export const useCriarAgendamento = () => {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: criarAgendamento,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['horarios'] }),
  })
}

// O pedido baixa o estoque, então o catálogo também precisa ser atualizado.
export const useCriarPedido = () => {
  const cache = useQueryClient()
  return useMutation({
    mutationFn: criarPedido,
    onSuccess: () => {
      cache.invalidateQueries({ queryKey: ['produtos'] })
      cache.invalidateQueries({ queryKey: ['produto'] })
    },
  })
}

export const usePagarPedido = () =>
  useMutation({ mutationFn: ({ pedidoId, ...pagamento }) => pagarPedido(pedidoId, pagamento) })
