import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX, X } from 'lucide-react'
import ProdutoCard from '../components/ProdutoCard'
import { CarregandoProdutos, Erro } from '../components/Estados'
import { useProdutos } from '../hooks/useApi'
import { botaoContorno } from '../lib/formatos'

const semAcento = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function Catalogo() {
  const { data: produtos = [], isPending, isError, refetch } = useProdutos()
  const categorias = useMemo(() => [...new Set(produtos.map((p) => p.categoria))], [produtos])
  const [params, setParams] = useSearchParams()
  const busca = params.get('busca') ?? ''
  const categoria = params.get('categoria') ?? 'Todos'
  const ordem = params.get('ordem') ?? 'padrao'

  const atualizar = (chave, valor, padrao) => {
    const novos = new URLSearchParams(params)
    if (!valor || valor === padrao) novos.delete(chave)
    else novos.set(chave, valor)
    setParams(novos)
  }

  const lista = useMemo(() => {
    const termo = semAcento(busca.trim())
    const f = produtos.filter((p) => {
      if (!p.ativo) return false
      if (categoria !== 'Todos' && p.categoria !== categoria) return false
      if (!termo) return true
      return semAcento(`${p.nome} ${p.categoria} ${p.descricao}`).includes(termo)
    })
    if (ordem === 'menor') return [...f].sort((a, b) => a.preco - b.preco)
    if (ordem === 'maior') return [...f].sort((a, b) => b.preco - a.preco)
    return f
  }, [produtos, busca, categoria, ordem])

  const chip = (ativo) =>
    `rounded-full border-2 border-carbon-black-950 px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ghost-white-700 ${
      ativo ? 'bg-carbon-black-950 text-white' : 'bg-transparent text-carbon-black-950 hover:bg-orange-400'
    }`

  return (
    <>
      <header className="border-b border-carbon-black-200 bg-white px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-7xl">Catálogo</h1>
        <p className="mt-2 text-lg">
          {busca ? `Resultados para “${busca}”` : 'Modelos para todo tipo de rosto. Escolha o seu.'}
        </p>
      </header>

      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 max-w-full">
          <div className="flex flex-wrap gap-2 min-w-0" role="group" aria-label="Filtrar por formato">
            {['Todos', ...categorias].map((c) => (
              <button key={c} type="button" aria-pressed={categoria === c} onClick={() => atualizar('categoria', c, 'Todos')} className={chip(categoria === c)}>
                {c}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            Ordenar
            <select value={ordem} onChange={(e) => atualizar('ordem', e.target.value, 'padrao')} className="rounded-md border border-carbon-black-300 bg-white px-3 py-2 text-sm font-normal">
              <option value="padrao">Destaques</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
            </select>
          </label>
        </div>

        {busca && (
          <button type="button" onClick={() => atualizar('busca', '')} className="mb-6 inline-flex items-center gap-2 rounded-full bg-carbon-black-950 px-4 py-1.5 text-sm font-semibold text-white">
            Busca: {busca} <X aria-hidden="true" className="h-4 w-4" />
            <span className="sr-only">Limpar busca</span>
          </button>
        )}

        {isPending ? (
          <CarregandoProdutos quantidade={8} />
        ) : isError ? (
          <Erro aoTentar={refetch} />
        ) : lista.length === 0 ? (
          <div className="flex flex-col items-start gap-3 bg-pale-slate-200 p-8">
            <SearchX aria-hidden="true" className="h-10 w-10" />
            <h2 className="font-display text-2xl font-bold">Nenhum óculos encontrado</h2>
            <p>Tente outro nome ou limpe os filtros.</p>
            <button type="button" onClick={() => setParams({})} className={botaoContorno}>Limpar filtros</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {lista.map((p) => <ProdutoCard key={p.id} produto={p} />)}
          </div>
        )}
      </div>
    </>
  )
}
