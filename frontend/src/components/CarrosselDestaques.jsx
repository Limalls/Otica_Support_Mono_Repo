import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import OculosImagem from './OculosImagem'
import { btnCarvao, moeda } from '../lib/formatos'

// Vitrine em arco com cartão flutuante. Troca a cada 6 s; pausa com mouse, foco ou "menos movimento".
export default function CarrosselDestaques({ produtos }) {
  const [indice, setIndice] = useState(0)
  const [pausado, setPausado] = useState(false)
  const total = produtos.length

  useEffect(() => {
    const menos = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (pausado || menos || total < 2) return
    const t = setInterval(() => setIndice((i) => (i + 1) % total), 6000)
    return () => clearInterval(t)
  }, [pausado, total])

  if (total === 0) return null
  const atual = produtos[indice % total]

  return (
    <section aria-roledescription="carrossel" aria-label="Óculos em destaque"
      onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)} onBlur={() => setPausado(false)}
      className="relative mx-auto w-full max-w-md lg:ml-auto lg:mr-0">
      <div className="relative">
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] bg-areia-escura">
        <div key={atual.id} className="absolute inset-0 flex items-center justify-center px-6 pb-10 pt-16 motion-safe:animate-revelar">
          <OculosImagem forma={atual.forma} armacao={atual.armacao} lente={atual.corLente} titulo={`Ilustração do modelo ${atual.nome}`} className="w-[105%] max-w-none" />
        </div>
      </div>

      <div aria-live="polite" className="absolute -bottom-5 left-0 right-0 mx-3 flex items-center justify-between gap-3 bg-osso p-4 shadow-[0_18px_40px_-20px_rgba(29,26,22,0.45)] sm:-left-8 sm:right-8 sm:mx-0">
        <div className="min-w-0">
          <p className="truncate font-display text-xl leading-tight">{atual.nome}</p>
          <p className="text-sm font-semibold tabular-nums">{moeda(atual.preco)}</p>
        </div>
        <Link to={`/produto/${atual.id}`} className={`${btnCarvao} shrink-0 !px-5 !py-2.5`}>Comprar agora</Link>
      </div>

      </div>

      <ul className="mt-14 flex justify-center gap-2.5 sm:justify-end" aria-label="Escolher óculos em destaque">
        {produtos.map((p, i) => (
          <li key={p.id}>
            <button type="button" onClick={() => setIndice(i)} aria-label={`Ver ${p.nome}`} aria-current={i === indice}
              className="flex h-6 w-6 items-center justify-center rounded-full">
              <span className={`block shrink-0 rounded-full transition-all duration-300 ${i === indice ? 'h-2.5 w-7 bg-carvao' : 'h-2.5 w-2.5 bg-carvao/30 hover:bg-carvao/60'}`} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
