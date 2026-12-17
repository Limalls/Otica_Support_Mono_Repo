import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const moeda = (v) =>
  Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const dataHora = (iso) =>
  format(parseISO(iso), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
export const hora = (iso) => format(parseISO(iso), 'HH:mm')
export const dia = (iso) =>
  format(parseISO(iso), 'EEE, dd/MM', { locale: ptBR })
export const hojeISO = () => format(new Date(), 'yyyy-MM-dd')

export const botao =
  'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50'
export const btnPrimario = `${botao} bg-carvao text-osso hover:bg-oliva`
export const btnAmbar = `${botao} bg-ambar text-carvao hover:bg-ambar-claro`
export const btnLinha = `${botao} border border-carvao/40 hover:border-carvao hover:bg-carvao hover:text-osso`
export const btnPerigo = `${botao} border border-perigo/50 text-perigo hover:bg-perigo hover:text-osso`
export const campo =
  'w-full rounded-md border border-carvao/25 bg-white px-3 py-2.5 text-sm outline-none focus:border-carvao'

// Próximos passos permitidos (espelham as regras do back).
export const proximosPedido = {
  pendente: ['pago', 'cancelado'],
  pago: ['enviado', 'cancelado'],
  enviado: ['entregue'],
  entregue: [],
  cancelado: [],
}
export const proximosConsulta = {
  agendado: ['confirmado', 'concluido', 'cancelado'],
  confirmado: ['concluido', 'cancelado'],
  concluido: [],
  cancelado: [],
}

export const rotulo = {
  pendente: 'Pendente',
  pago: 'Pago',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
  agendado: 'Agendada',
  confirmado: 'Confirmada',
  concluido: 'Concluída',
}
// Verbos para os botões de ação
export const acao = {
  pago: 'Marcar como pago',
  enviado: 'Marcar como enviado',
  entregue: 'Marcar como entregue',
  cancelado: 'Cancelar',
  confirmado: 'Confirmar',
  concluido: 'Concluir',
}
