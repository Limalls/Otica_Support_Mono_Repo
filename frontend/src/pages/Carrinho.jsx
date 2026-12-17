import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import OculosImagem from '../components/OculosImagem'
import { useCartStore } from '../store/useCartStore'
import { botaoPrimario, botaoContorno, moeda } from '../lib/formatos'

export default function Carrinho() {
  const items = useCartStore((s) => s.items)
  const remover = useCartStore((s) => s.removeItem)
  const mudar = useCartStore((s) => s.setQuantidade)
  const limpar = useCartStore((s) => s.clear)
  // O total aqui serve só para exibir. O total oficial do pedido vem da API.
  const total = items.reduce((soma, i) => soma + i.preco * i.quantidade, 0)

  if (items.length === 0) {
    return (
      <section className="grid md:grid-cols-2">
        <div className="flex flex-col items-start justify-center gap-4 px-4 py-16 sm:px-6 lg:px-8">
          <ShoppingBag aria-hidden="true" className="h-10 w-10" />
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Seu carrinho está vazio</h1>
          <p className="max-w-sm text-carbon-black-700">Escolha um óculos no catálogo para começar.</p>
          <Link to="/catalogo" className={botaoPrimario}>Ver catálogo</Link>
        </div>
        <div className="hidden bg-pale-slate-100 p-12 md:flex md:items-center">
          <OculosImagem forma="redondo" armacao="#121111" lente="#3b3b3b" className="w-full" />
        </div>
      </section>
    )
  }

  return (
    <div className="px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Carrinho</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <ul className="border-t-2 border-carbon-black-950">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 border-b border-carbon-black-300 py-4">
              <div className="w-24 shrink-0 bg-pale-slate-100 p-2 sm:w-32">
                <OculosImagem forma={i.forma} armacao={i.armacao} lente={i.corLente} className="w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <Link to={`/produto/${i.id}`} className="font-display text-lg font-bold hover:underline">{i.nome}</Link>
                <p className="text-sm text-carbon-black-600">{moeda(i.preco)} cada</p>
                <div className="mt-2 inline-flex items-center rounded-full border-2 border-carbon-black-950">
                  <button type="button" aria-label={`Diminuir quantidade de ${i.nome}`} onClick={() => mudar(i.id, i.quantidade - 1)} disabled={i.quantidade <= 1} className="rounded-full p-1.5 hover:bg-orange-400 disabled:opacity-40"><Minus aria-hidden="true" className="h-4 w-4" /></button>
                  <span aria-live="polite" className="w-8 text-center text-sm font-bold tabular-nums">{i.quantidade}</span>
                  <button type="button" aria-label={`Aumentar quantidade de ${i.nome}`} onClick={() => mudar(i.id, i.quantidade + 1)} disabled={i.quantidade >= i.estoque} className="rounded-full p-1.5 hover:bg-orange-400 disabled:opacity-40"><Plus aria-hidden="true" className="h-4 w-4" /></button>
                </div>
              </div>
              <p className="font-display text-lg font-bold tabular-nums">{moeda(i.preco * i.quantidade)}</p>
              <button type="button" onClick={() => { remover(i.id); toast(`${i.nome} saiu do carrinho`) }} aria-label={`Remover ${i.nome}`} className="rounded-full p-2 hover:bg-carbon-black-950 hover:text-white">
                <Trash2 aria-hidden="true" className="h-5 w-5" />
              </button>
            </li>
          ))}
        </ul>
        <aside className="h-fit border border-carbon-black-200 bg-white p-6">
          <h2 className="font-display text-2xl font-extrabold">Resumo</h2>
          <div className="mt-4 flex justify-between border-b border-carbon-black-200 pb-3"><span>Frete</span><span>Grátis</span></div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-display text-3xl font-extrabold tabular-nums">{moeda(total)}</span>
          </div>
          <Link to="/checkout" className={`${botaoPrimario} mt-5 w-full`}>Finalizar pedido</Link>
          <button type="button" onClick={limpar} className={`${botaoContorno} mt-2 w-full`}>Esvaziar carrinho</button>
        </aside>
      </div>
    </div>
  )
}
