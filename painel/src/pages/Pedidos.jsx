import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { X } from 'lucide-react'
import {
  detalharPedido,
  listarPedidos,
  mensagemDeErro,
  mudarStatusPedido,
} from '../lib/api'
import {
  acao,
  btnLinha,
  btnPerigo,
  btnPrimario,
  campo,
  dataHora,
  moeda,
  proximosPedido,
  rotulo,
} from '../lib/formatos'
import { Carregando, Erro, Vazio } from '../components/Estados'
import Paginacao from '../components/Paginacao'
import Selo from '../components/Selo'

const LIMITE = 15

function Detalhe({ id, aoFechar }) {
  const cache = useQueryClient()
  const q = useQuery({
    queryKey: ['pedido', id],
    queryFn: () => detalharPedido(id),
  })
  const mudar = useMutation({
    mutationFn: (status) => mudarStatusPedido(id, status),
    onSuccess: (novo) => {
      cache.setQueryData(['pedido', id], novo)
      cache.invalidateQueries({ queryKey: ['pedidos'] })
      cache.invalidateQueries({ queryKey: ['resumo'] })
      toast.success(`Pedido #${id}: ${rotulo[novo.status].toLowerCase()}`)
    },
    onError: (e) => toast.error(mensagemDeErro(e)),
  })
  const p = q.data

  return (
    <aside
      aria-label={`Pedido ${id}`}
      className="rounded-lg bg-osso p-5 lg:sticky lg:top-8 lg:h-fit"
    >
      <div className="flex items-start justify-between">
        <h2 className="font-display text-2xl font-semibold">Pedido #{id}</h2>
        <button
          type="button"
          onClick={aoFechar}
          aria-label="Fechar detalhes"
          className="rounded p-1 hover:bg-carvao/10"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      {q.isPending ? (
        <Carregando />
      ) : q.isError ? (
        <Erro aoTentar={q.refetch} />
      ) : (
        <>
          <p className="mt-1 text-sm text-carvao-suave">
            {dataHora(p.criado_em)}
          </p>
          <div className="mt-2">
            <Selo status={p.status} />
          </div>
          <h3 className="mt-5 text-sm font-semibold">Cliente</h3>
          <p className="text-sm">
            {p.cliente.nome}
            <br />
            {p.cliente.email}
            {p.cliente.telefone && (
              <>
                <br />
                {p.cliente.telefone}
              </>
            )}
          </p>
          <h3 className="mt-5 text-sm font-semibold">Itens</h3>
          <ul className="divide-y divide-carvao/10 text-sm">
            {p.itens.map((i) => (
              <li
                key={i.produto_id}
                className="flex justify-between gap-3 py-1.5"
              >
                <span>
                  {i.quantidade}× {i.nome}
                </span>
                <span className="tabular-nums">{moeda(i.subtotal)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between border-t border-carvao/30 pt-2 font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{moeda(p.total)}</span>
          </p>
          {p.pagamentos.length > 0 && (
            <>
              <h3 className="mt-5 text-sm font-semibold">Pagamentos</h3>
              <ul className="text-sm">
                {p.pagamentos.map((g) => (
                  <li key={g.id}>
                    {g.metodo === 'pix' ? 'Pix' : 'Cartão'} · {g.status} ·{' '}
                    {moeda(g.valor)}
                  </li>
                ))}
              </ul>
            </>
          )}
          {proximosPedido[p.status].length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {proximosPedido[p.status].map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={mudar.isPending}
                  className={s === 'cancelado' ? btnPerigo : btnPrimario}
                  onClick={() => {
                    if (
                      s === 'cancelado' &&
                      !window.confirm(
                        `Cancelar o pedido #${id}? O estoque volta para a loja.`,
                      )
                    )
                      return
                    mudar.mutate(s)
                  }}
                >
                  {acao[s]}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </aside>
  )
}

export default function Pedidos() {
  const [pagina, setPagina] = useState(1)
  const [status, setStatus] = useState('')
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [aberto, setAberto] = useState(null)
  const params = {
    pagina,
    limite: LIMITE,
    status,
    data_inicio: inicio,
    data_fim: fim,
  }
  const q = useQuery({
    queryKey: ['pedidos', params],
    queryFn: () => listarPedidos(params),
    placeholderData: (a) => a,
  })
  const filtrar = (set) => (e) => {
    set(e.target.value)
    setPagina(1)
  }

  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Pedidos</h1>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="f-status" className="block text-xs font-semibold">
            Situação
          </label>
          <select
            id="f-status"
            value={status}
            onChange={filtrar(setStatus)}
            className={`${campo} mt-1 w-auto`}
          >
            <option value="">Todas</option>
            {Object.keys(proximosPedido).map((s) => (
              <option key={s} value={s}>
                {rotulo[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-ini" className="block text-xs font-semibold">
            De
          </label>
          <input
            id="f-ini"
            type="date"
            value={inicio}
            onChange={filtrar(setInicio)}
            className={`${campo} mt-1 w-auto`}
          />
        </div>
        <div>
          <label htmlFor="f-fim" className="block text-xs font-semibold">
            Até
          </label>
          <input
            id="f-fim"
            type="date"
            value={fim}
            onChange={filtrar(setFim)}
            className={`${campo} mt-1 w-auto`}
          />
        </div>
        {(status || inicio || fim) && (
          <button
            type="button"
            className={btnLinha}
            onClick={() => {
              setStatus('')
              setInicio('')
              setFim('')
              setPagina(1)
            }}
          >
            Limpar filtros
          </button>
        )}
      </div>

      <div
        className={`mt-6 grid gap-6 ${aberto ? 'lg:grid-cols-[1fr_22rem]' : ''}`}
      >
        <div className="min-w-0">
          {q.isPending ? (
            <Carregando />
          ) : q.isError ? (
            <Erro aoTentar={q.refetch} />
          ) : q.data.itens.length === 0 ? (
            <Vazio texto="Nenhum pedido encontrado com esses filtros." />
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg bg-osso">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-carvao/20 text-xs text-carvao-suave">
                    <tr>
                      <th className="p-3">Pedido</th>
                      <th className="p-3">Cliente</th>
                      <th className="p-3">Data</th>
                      <th className="p-3 text-right">Total</th>
                      <th className="p-3">Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.itens.map((p) => (
                      <tr
                        key={p.id}
                        className={`border-b border-carvao/10 last:border-0 hover:bg-areia/60 ${aberto === p.id ? 'bg-areia' : ''}`}
                      >
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setAberto(p.id)}
                            className="font-semibold underline"
                          >
                            #{p.id}
                          </button>
                        </td>
                        <td className="p-3">{p.cliente.nome}</td>
                        <td className="p-3 whitespace-nowrap">
                          {dataHora(p.criado_em)}
                        </td>
                        <td className="p-3 text-right tabular-nums">
                          {moeda(p.total)}
                        </td>
                        <td className="p-3">
                          <Selo status={p.status} />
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
        {aberto && (
          <Detalhe key={aberto} id={aberto} aoFechar={() => setAberto(null)} />
        )}
      </div>
    </>
  )
}
