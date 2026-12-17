import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import OculosImagem from './OculosImagem'
import { useCartStore } from '../store/useCartStore'
import { moeda } from '../lib/formatos'

// Cartão editorial: o óculos flutua sobre papel claro, a ação rápida sobe do rodapé da imagem.
export default function ProdutoCard({ produto, className = '' }) {
  const esgotado = produto.estoque === 0
  const adicionar = useCartStore((s) => s.addItem)

  return (
    <article className={`group flex flex-col ${className}`}>
      <div className="relative overflow-hidden bg-osso">
        <Link to={`/produto/${produto.id}`} aria-label={`Ver ${produto.nome}`} className="flex aspect-[4/5] items-center justify-center p-6">
          <OculosImagem forma={produto.forma} armacao={produto.armacao} lente={produto.corLente} titulo={`Ilustração do modelo ${produto.nome}`}
            className="w-full transition-transform duration-700 ease-out group-hover:-rotate-2 group-hover:scale-110" />
        </Link>
        <span className="absolute left-3 top-3 rounded-full border border-carvao/25 bg-areia/90 px-3 py-1 text-xs font-medium text-carvao">
          {esgotado ? 'Esgotado' : produto.categoria}
        </span>
        {!esgotado && (
          <button type="button"
            onClick={() => { adicionar(produto, 1); toast.success(`${produto.nome} foi para o carrinho`) }}
            className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-carvao py-3 text-sm font-semibold text-osso transition-all duration-300 hover:bg-oliva focus-visible:translate-y-0 lg:translate-y-full lg:group-hover:translate-y-0">
            <Plus aria-hidden="true" className="h-4 w-4" /> Adicionar ao carrinho
          </button>
        )}
      </div>
      <div className="flex flex-col gap-0.5 pt-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <Link to={`/produto/${produto.id}`} className="font-display text-xl leading-tight text-carvao hover:underline">{produto.nome}</Link>
        <p className="shrink-0 text-sm font-semibold tabular-nums text-carvao">{moeda(produto.preco)}</p>
      </div>
    </article>
  )
}
