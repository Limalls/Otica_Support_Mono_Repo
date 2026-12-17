import { ChevronLeft, ChevronRight } from 'lucide-react'
import { btnLinha } from '../lib/formatos'

export default function Paginacao({ pagina, limite, total, aoMudar }) {
  const paginas = Math.max(1, Math.ceil(total / limite))
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-carvao-suave">
        {total} {total === 1 ? 'registro' : 'registros'}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={btnLinha}
          disabled={pagina <= 1}
          onClick={() => aoMudar(pagina - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <span aria-live="polite">
          Página {pagina} de {paginas}
        </span>
        <button
          type="button"
          className={btnLinha}
          disabled={pagina >= paginas}
          onClick={() => aoMudar(pagina + 1)}
          aria-label="Próxima página"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
