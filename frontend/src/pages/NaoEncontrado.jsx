import { Link } from 'react-router-dom'
import { botaoPrimario } from '../lib/formatos'

export default function NaoEncontrado() {
  return (
    <section className="flex flex-col items-start gap-4 px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-5xl font-extrabold sm:text-7xl">Página não encontrada</h1>
      <p className="max-w-md text-lg text-carbon-black-700">
        O endereço pode ter mudado ou estar digitado errado.
      </p>
      <Link to="/" className={botaoPrimario}>Voltar ao início</Link>
    </section>
  )
}
