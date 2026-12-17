export const Carregando = ({ texto = 'Carregando…' }) => (
  <p role="status" className="py-10 text-center text-sm text-carvao-suave">
    {texto}
  </p>
)
export const Vazio = ({ texto }) => (
  <p className="rounded-md border border-dashed border-carvao/30 py-10 text-center text-sm text-carvao-suave">
    {texto}
  </p>
)
export const Erro = ({ aoTentar }) => (
  <div role="alert" className="rounded-md bg-perigo/10 p-4 text-sm text-perigo">
    Não foi possível carregar os dados.{' '}
    {aoTentar && (
      <button
        type="button"
        onClick={aoTentar}
        className="font-semibold underline"
      >
        Tentar de novo
      </button>
    )}
  </div>
)
