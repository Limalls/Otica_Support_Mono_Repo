import { rotulo } from '../lib/formatos'

const cores = {
  pendente: 'bg-ambar/20 text-[#7a4d00]',
  agendado: 'bg-ambar/20 text-[#7a4d00]',
  pago: 'bg-oliva/15 text-oliva',
  confirmado: 'bg-oliva/15 text-oliva',
  enviado: 'bg-sky-100 text-sky-900',
  entregue: 'bg-ok/15 text-ok',
  concluido: 'bg-ok/15 text-ok',
  cancelado: 'bg-perigo/10 text-perigo',
}

export default function Selo({ status }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${cores[status] ?? 'bg-carvao/10'}`}
    >
      {rotulo[status] ?? status}
    </span>
  )
}
