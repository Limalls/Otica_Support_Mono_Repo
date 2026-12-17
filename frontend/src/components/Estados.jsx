import { TriangleAlert } from 'lucide-react'
import { botaoContorno } from '../lib/formatos'

// Esqueleto dos cartões enquanto os produtos carregam.
export function CarregandoProdutos({ quantidade = 4 }) {
  return (
    <div
      role="status"
      aria-label="Carregando óculos"
      className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: quantidade }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse bg-pale-slate-200" />
          <div className="mt-3 h-4 w-2/3 animate-pulse bg-pale-slate-200" />
          <div className="mt-2 h-3 w-1/3 animate-pulse bg-pale-slate-100" />
        </div>
      ))}
    </div>
  )
}

export function Erro({ titulo = 'Não foi possível carregar', aoTentar }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 bg-orange-100 p-6">
      <TriangleAlert aria-hidden="true" className="h-8 w-8 text-orange-800" />
      <h2 className="font-display text-xl font-bold">{titulo}</h2>
      <p className="max-w-md text-sm text-carbon-black-800">
        Verifique sua conexão e tente de novo.
      </p>
      {aoTentar && (
        <button type="button" onClick={aoTentar} className={botaoContorno}>
          Tentar de novo
        </button>
      )}
    </div>
  )
}

export function CarregandoPagina() {
  return (
    <div role="status" aria-label="Carregando página" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="h-10 w-2/3 max-w-md animate-pulse bg-pale-slate-200" />
    </div>
  )
}
