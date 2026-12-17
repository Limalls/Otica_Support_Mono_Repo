import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { resumo } from '../lib/api'
import { hojeISO, moeda, campo, rotulo } from '../lib/formatos'
import { Carregando, Erro } from '../components/Estados'

function Bloco({ titulo, contagem, para }) {
  const itens = Object.entries(contagem.por_status)
  return (
    <section className="rounded-lg bg-osso p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-semibold">{titulo}</h2>
        <Link to={para} className="text-sm font-semibold underline">
          Ver todos
        </Link>
      </div>
      <p className="mt-2 font-display text-5xl font-semibold tabular-nums">
        {contagem.total}
      </p>
      {itens.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-carvao-suave">
          {itens.map(([status, n]) => (
            <li key={status}>
              <span className="font-semibold text-carvao">{n}</span>{' '}
              {rotulo[status]?.toLowerCase() ?? status}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-carvao-suave">
          Nada registrado neste dia.
        </p>
      )}
    </section>
  )
}

export default function Resumo() {
  const [data, setData] = useState(hojeISO())
  const q = useQuery({
    queryKey: ['resumo', data],
    queryFn: () => resumo(data),
  })

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">Resumo do dia</h1>
        <div>
          <label htmlFor="dia" className="block text-xs font-semibold">
            Dia
          </label>
          <input
            id="dia"
            type="date"
            value={data}
            onChange={(e) => e.target.value && setData(e.target.value)}
            className={`${campo} mt-1 w-auto`}
          />
        </div>
      </div>
      {q.isPending ? (
        <Carregando />
      ) : q.isError ? (
        <Erro aoTentar={q.refetch} />
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <section className="rounded-lg bg-carvao p-5 text-osso">
            <h2 className="font-display text-xl font-semibold">Faturamento</h2>
            <p className="mt-2 font-display text-5xl font-semibold tabular-nums">
              {moeda(q.data.faturamento)}
            </p>
            <p className="mt-3 text-sm text-osso/70">
              Pedidos do dia já pagos, enviados ou entregues.
            </p>
          </section>
          <Bloco titulo="Pedidos" contagem={q.data.pedidos} para="/pedidos" />
          <Bloco
            titulo="Consultas"
            contagem={q.data.consultas}
            para="/consultas"
          />
        </div>
      )}
    </>
  )
}
