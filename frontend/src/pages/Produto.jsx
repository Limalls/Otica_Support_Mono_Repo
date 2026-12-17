import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Minus, Plus, ShoppingCart } from 'lucide-react'
import OculosImagem from '../components/OculosImagem'
import ProdutoCard from '../components/ProdutoCard'
import { toast } from 'sonner'
import { CarregandoProdutos, Erro } from '../components/Estados'
import { useProduto, useProdutos } from '../hooks/useApi'
import { useCartStore } from '../store/useCartStore'
import { botaoPrimario, botaoContorno, moeda } from '../lib/formatos'

export default function Produto() {
  const { id } = useParams()
  const { data: produto, isPending, isError, error, refetch } = useProduto(id)
  const { data: todos = [] } = useProdutos()
  const navegar = useNavigate()
  const adicionar = useCartStore((s) => s.addItem)
  const [quantidade, setQuantidade] = useState(1)
  const [adicionado, setAdicionado] = useState(false)

  if (isPending) {
    return (
      <div className="px-4 py-10 sm:px-6 lg:px-8">
        <CarregandoProdutos quantidade={1} />
      </div>
    )
  }

  if (isError && error?.status !== 404) {
    return (
      <div className="px-4 py-10 sm:px-6 lg:px-8">
        <Erro aoTentar={refetch} />
      </div>
    )
  }

  if (!produto) {
    return (
      <div className="flex flex-col items-start gap-3 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold">Produto não encontrado</h1>
        <p>Esse óculos não existe ou saiu do catálogo.</p>
        <Link to="/catalogo" className={botaoContorno}>Voltar ao catálogo</Link>
      </div>
    )
  }

  const esgotado = produto.estoque === 0
  const mudar = (v) => setQuantidade(Math.min(Math.max(1, v), produto.estoque))
  const comprar = () => {
    adicionar(produto, quantidade)
    setAdicionado(true)
    toast.success(`${produto.nome} foi para o carrinho`, {
      action: { label: 'Ver carrinho', onClick: () => navegar('/carrinho') },
    })
    setTimeout(() => setAdicionado(false), 2200)
  }
  const ficha = [
    ['Formato', produto.categoria],
    ['Material', produto.material],
    ['Lente', produto.lente],
    ['Largura da lente', `${produto.medidas.lente} mm`],
    ['Ponte', `${produto.medidas.ponte} mm`],
    ['Haste', `${produto.medidas.haste} mm`],
  ]
  const parecidos = todos.filter((p) => p.id !== produto.id && p.categoria === produto.categoria).slice(0, 4)

  return (
    <>
      <div className="px-4 pt-6 sm:px-6 lg:px-8">
        <Link to="/catalogo" className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Catálogo
        </Link>
      </div>
      <section className="grid gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:px-8">
        <div className="flex items-center justify-center bg-pale-slate-100 p-8 sm:p-16">
          <OculosImagem forma={produto.forma} armacao={produto.armacao} lente={produto.corLente} titulo={`Ilustração do modelo ${produto.nome}`} className="w-full max-w-xl" />
        </div>
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">{produto.nome}</h1>
            <p className="mt-3 font-display text-3xl font-bold tabular-nums">{moeda(produto.preco)}</p>
            <p className="text-sm text-carbon-black-600">ou 3x de {moeda(produto.preco / 3)} sem juros</p>
          </div>
          <p className="max-w-prose text-carbon-black-800">{produto.descricao}</p>

          {esgotado ? (
            <p className="bg-carbon-black-950 px-4 py-3 font-semibold text-white">Esgotado no momento.</p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border-2 border-carbon-black-950">
                <button type="button" aria-label="Diminuir quantidade" onClick={() => mudar(quantidade - 1)} className="rounded-full p-3 hover:bg-orange-400"><Minus aria-hidden="true" className="h-4 w-4" /></button>
                <span aria-live="polite" className="w-8 text-center font-bold tabular-nums">{quantidade}</span>
                <button type="button" aria-label="Aumentar quantidade" onClick={() => mudar(quantidade + 1)} className="rounded-full p-3 hover:bg-orange-400"><Plus aria-hidden="true" className="h-4 w-4" /></button>
              </div>
              <button type="button" onClick={comprar} className={botaoPrimario}>
                {adicionado ? <Check aria-hidden="true" className="h-4 w-4" /> : <ShoppingCart aria-hidden="true" className="h-4 w-4" />}
                {adicionado ? 'Adicionado' : 'Adicionar ao carrinho'}
              </button>
            </div>
          )}
          {!esgotado && produto.estoque <= 5 && (
            <p className="text-sm font-semibold text-orange-800">Restam só {produto.estoque} unidades.</p>
          )}

          <dl className="border-t-2 border-carbon-black-950">
            {ficha.map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-carbon-black-300 py-2.5 text-sm">
                <dt className="text-carbon-black-600">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      {parecidos.length > 0 && (
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-2xl font-extrabold">Outros modelos {produto.categoria.toLowerCase()}s</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {parecidos.map((p) => <ProdutoCard key={p.id} produto={p} />)}
          </div>
        </section>
      )}
    </>
  )
}
