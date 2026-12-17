import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-carvao text-osso/80">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-4 py-16 sm:px-8 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="font-display text-4xl font-semibold text-osso sm:text-5xl">Ótica Support</p>
          <p className="mt-4 max-w-sm leading-relaxed">
            Óculos de sol e exame de vista no mesmo lugar. Escolha o modelo e marque a consulta pelo site.
          </p>
        </div>
        <nav aria-label="Loja" className="flex flex-col gap-2.5 text-sm">
          <p className="font-display text-lg text-osso">Loja</p>
          <Link to="/catalogo" className="hover:text-ambar-claro">Catálogo</Link>
          <Link to="/carrinho" className="hover:text-ambar-claro">Carrinho</Link>
          <Link to="/agendamento" className="hover:text-ambar-claro">Agendar consulta</Link>
        </nav>
        <div className="text-sm">
          <p className="font-display text-lg text-osso">Atendimento</p>
          <p className="mt-2.5">Segunda a sábado, das 9h às 18h.</p>
        </div>
      </div>
      <p className="border-t border-osso/15 px-4 py-5 text-xs text-osso/60 sm:px-8">
        Projeto acadêmico do IFRN. Produtos e preços são exemplos.
      </p>
    </footer>
  )
}
