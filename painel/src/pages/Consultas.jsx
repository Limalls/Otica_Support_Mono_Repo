import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  listarConsultas,
  mensagemDeErro,
  mudarStatusConsulta,
} from '../lib/api'
import {
  acao,
  btnLinha,
  btnPerigo,
  btnPrimario,
  campo,
  dia,
  hora,
  proximosConsulta,
  rotulo,
} from '../lib/formatos'
import { Carregando, Erro, Vazio } from '../components/Estados'
import Paginacao from '../components/Paginacao'
import Selo from '../components/Selo'

const LIMITE = 15

export default function Consultas() {
  const cache = useQueryClient()
  const [pagina, setPagina] = useState(1)
  const [status, setStatus] = useState('')
  const [data, setData] = useState('')
  const params = { pagina, limite: LIMITE, status, data }
  const q = useQuery({
    queryKey: ['consultas', params],
    queryFn: () => listarConsultas(params),
    placeholderData: (a) => a,
  })
  const mudar = useMutation({
    mutationFn: ({ id, status: s }) => mudarStatusConsulta(id, s),
    onSuccess: (c) => {
      cache.invalidateQueries({ queryKey: ['consultas'] })
      cache.invalidateQueries({ queryKey: ['resumo'] })
      toast.success(
        `Consulta de ${c.cliente.nome}: ${rotulo[c.status].toLowerCase()}`,
      )
    },
    onError: (e) => toast.error(mensagemDeErro(e)),
  })

  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Consultas</h1>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="c-status" className="block text-xs font-semibold">
            Situação
          </label>
          <select
            id="c-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPagina(1)
            }}
            className={`${campo} mt-1 w-auto`}
          >
            <option value="">Todas</option>
            {Object.keys(proximosConsulta).map((s) => (
              <option key={s} value={s}>
                {rotulo[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="c-dia" className="block text-xs font-semibold">
            Dia
          </label>
          <input
            id="c-dia"
            type="date"
            value={data}
            onChange={(e) => {
              setData(e.target.value)
              setPagina(1)
            }}
            className={`${campo} mt-1 w-auto`}
          />
        </div>
        {(status || data) && (
          <button
            type="button"
            className={btnLinha}
            onClick={() => {
              setStatus('')
              setData('')
              setPagina(1)
            }}
          >
            Limpar filtros
          </button>
        )}
      </div>

      <div className="mt-6">
        {q.isPending ? (
          <Carregando />
        ) : q.isError ? (
          <Erro aoTentar={q.refetch} />
        ) : q.data.itens.length === 0 ? (
          <Vazio texto="Nenhuma consulta encontrada com esses filtros." />
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg bg-osso">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-carvao/20 text-xs text-carvao-suave">
                  <tr>
                    <th className="p-3">Dia</th>
                    <th className="p-3">Hora</th>
                    <th className="p-3">Cliente</th>
                    <th className="p-3">Contato</th>
                    <th className="p-3">Situação</th>
                    <th className="p-3">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.itens.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-carvao/10 align-top last:border-0"
                    >
                      <td className="p-3 whitespace-nowrap capitalize">
                        {dia(c.data_hora)}
                      </td>
                      <td className="p-3 font-semibold tabular-nums">
                        {hora(c.data_hora)}
                      </td>
                      <td className="p-3">
                        {c.cliente.nome}
                        {c.observacao && (
                          <p className="mt-0.5 max-w-xs text-xs text-carvao-suave">
                            “{c.observacao}”
                          </p>
                        )}
                      </td>
                      <td className="p-3">
                        {c.cliente.email}
                        {c.cliente.telefone && (
                          <>
                            <br />
                            {c.cliente.telefone}
                          </>
                        )}
                      </td>
                      <td className="p-3">
                        <Selo status={c.status} />
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {proximosConsulta[c.status].map((s) => (
                            <button
                              key={s}
                              type="button"
                              disabled={mudar.isPending}
                              className={`${s === 'cancelado' ? btnPerigo : s === 'concluido' ? btnPrimario : btnLinha} !px-3 !py-1.5 !text-xs`}
                              onClick={() => {
                                if (
                                  s === 'cancelado' &&
                                  !window.confirm(
                                    `Cancelar a consulta de ${c.cliente.nome}? O horário volta a ficar livre.`,
                                  )
                                )
                                  return
                                mudar.mutate({ id: c.id, status: s })
                              }}
                            >
                              {acao[s]}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacao
              pagina={pagina}
              limite={LIMITE}
              total={q.data.total}
              aoMudar={setPagina}
            />
          </>
        )}
      </div>
    </>
  )
}
