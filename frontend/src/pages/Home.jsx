import { Link } from 'react-router-dom'
import { CalendarCheck, ShieldCheck, Truck } from 'lucide-react'
import CarrosselDestaques from '../components/CarrosselDestaques'
import OculosImagem from '../components/OculosImagem'
import ProdutoCard from '../components/ProdutoCard'
import { CarregandoProdutos, Erro } from '../components/Estados'
import { useProdutos } from '../hooks/useApi'
import { btnAmbar, btnCarvao, btnLinha } from '../lib/formatos'

const ordemVitrine = [3, 5, 1, 4, 2]
const ordemGrade = [5, 1, 4, 3]
const estilos = ['Aviador', 'Redondo', 'Quadrado', 'Gatinho', 'Esportivo']

const diferenciais = [
  { icone: ShieldCheck, titulo: 'Proteção UV400', texto: 'Todas as lentes bloqueiam os raios UVA e UVB.' },
  { icone: CalendarCheck, titulo: 'Exame sem fila', texto: 'Escolha o horário pelo site e chegue na hora.' },
  { icone: Truck, titulo: 'Frete grátis', texto: 'Em todos os pedidos do protótipo.' },
]

const passos = [
  'Escolha o dia e o horário livre.',
  'Informe nome, telefone e e-mail.',
  'Venha à ótica na hora marcada.',
]

export default function Home() {
  const { data: produtos = [], isPending, isError, refetch } = useProdutos()
  const pegar = (ids) => ids.map((id) => produtos.find((p) => p.id === id)).filter(Boolean)
  const vitrine = pegar(ordemVitrine)
  const grade = pegar(ordemGrade)

  return (
    <>
      {/* Hero assimétrico: texto à esquerda, vitrine em arco à direita */}
      <section className="mx-auto grid w-full max-w-[90rem] items-center gap-16 px-4 pb-24 pt-12 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:pb-32 lg:pt-20">
        <div>
          <h1 className="max-w-[12ch] font-display text-[3.4rem] font-medium leading-[0.96] tracking-tight text-carvao sm:text-7xl lg:text-[6.2rem]">
            Veja o mundo com mais estilo.
          </h1>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-carvao/80">
            Compre óculos de sol com proteção UV e marque o seu exame de vista, tudo no mesmo lugar.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/catalogo" className={btnCarvao}>Ver coleção</Link>
            <Link to="/agendamento" className={btnLinha}>Agendar exame</Link>
          </div>
        </div>
        <CarrosselDestaques produtos={vitrine} />
      </section>

      {/* Destaques: segunda e quarta coluna deslocadas para quebrar a régua */}
      <section className="mx-auto w-full max-w-[90rem] px-4 pb-24 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Destaques da coleção</h2>
          <Link to="/catalogo" className="border-b border-carvao pb-0.5 text-sm font-semibold hover:border-ambar hover:text-oliva">
            Ver todos os modelos
          </Link>
        </div>
        {isPending && <CarregandoProdutos quantidade={4} />}
        {isError && <Erro aoTentar={refetch} />}
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {grade.map((p, i) => (
            <ProdutoCard key={p.id} produto={p} className={i % 2 === 1 ? 'lg:mt-14' : ''} />
          ))}
        </div>
      </section>

      <section aria-label="Diferenciais" className="border-y border-carvao/20">
        <ul className="mx-auto grid max-w-[90rem] divide-carvao/20 sm:grid-cols-3 sm:divide-x">
          {diferenciais.map(({ icone: Icone, titulo, texto }) => (
            <li key={titulo} className="flex items-start gap-4 px-4 py-8 sm:px-8">
              <Icone aria-hidden="true" strokeWidth={1.25} className="h-9 w-9 shrink-0 text-oliva" />
              <div>
                <p className="font-display text-xl">{titulo}</p>
                <p className="mt-1 max-w-[26ch] text-sm leading-relaxed text-carvao/75">{texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Índice editorial de formatos */}
      <section className="mx-auto w-full max-w-[90rem] px-4 py-24 sm:px-8">
        <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Qual é o seu estilo?</h2>
        <ul className="mt-10 border-t border-carvao/30">
          {estilos.map((nome) => {
            const modelo = produtos.find((p) => p.categoria === nome)
            return (
              <li key={nome} className="border-b border-carvao/30">
                <Link to={`/catalogo?categoria=${nome}`} className="group flex items-center justify-between gap-6 py-4 transition-colors hover:bg-areia-escura/60 sm:px-2">
                  <span className="font-display text-4xl font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-3 sm:text-6xl">
                    {nome}
                  </span>
                  {modelo && (
                    <OculosImagem forma={modelo.forma} armacao={modelo.armacao} lente={modelo.corLente}
                      className="w-24 shrink-0 opacity-70 transition-all duration-500 group-hover:-rotate-3 group-hover:scale-110 group-hover:opacity-100 sm:w-44" />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Serviço: bloco oliva escuro separa o exame da vitrine */}
      <section className="bg-oliva text-osso">
        <div className="mx-auto grid max-w-[90rem] gap-14 px-4 py-24 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col items-start gap-6">
            <h2 className="font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Seu exame em 3 passos</h2>
            <p className="max-w-xs text-osso/80">Atendimento de segunda a sábado, das 9h às 18h.</p>
            <Link to="/agendamento" className={btnAmbar}>Garantir meu horário</Link>
          </div>
          <ol className="border-t border-osso/25">
            {passos.map((texto, i) => (
              <li key={texto} className="flex items-baseline gap-6 border-b border-osso/25 py-6 sm:gap-10">
                <span aria-hidden="true" className="font-display text-6xl leading-none text-ambar-claro sm:text-8xl">{i + 1}</span>
                <p className="font-display text-2xl leading-snug sm:text-3xl">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
