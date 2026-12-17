import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useCartStore } from '../store/useCartStore'
import { btnCarvao } from '../lib/formatos'
import BarraBusca from './BarraBusca'

const links = [
  { to: '/', label: 'Início', end: true },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/carrinho', label: 'Carrinho' },
]

const linkClass = ({ isActive }) =>
  `relative py-1 text-[0.95rem] font-medium transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:bg-carvao after:transition-transform after:duration-300 ${
    isActive ? 'text-carvao after:scale-x-100' : 'text-carvao/65 after:scale-x-0 hover:text-carvao hover:after:scale-x-100'
  }`

const iconeBtn =
  'rounded-full p-2 text-carvao transition-colors hover:bg-areia-escura'

export default function Navbar() {
  const [aberto, setAberto] = useState(false)
  const [buscaAberta, setBuscaAberta] = useState(false)
  const quantidade = useCartStore((s) => s.items.reduce((t, i) => t + i.quantidade, 0))
  const fechar = () => setAberto(false)

  useEffect(() => {
    if (!aberto) return
    const aoApertar = (e) => e.key === 'Escape' && setAberto(false)
    document.addEventListener('keydown', aoApertar)
    return () => document.removeEventListener('keydown', aoApertar)
  }, [aberto])

  return (
    <header className="sticky top-0 z-50 border-b border-carvao/15 bg-areia">
      <div className="relative mx-auto flex w-full max-w-[90rem] items-center gap-4 px-4 py-3.5 sm:px-8 lg:gap-10">
        <Link to="/" onClick={fechar} className="shrink-0 font-display text-xl font-semibold tracking-tight text-carvao min-[360px]:text-2xl sm:text-[1.7rem]">
          Ótica Support
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-7 lg:flex">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              {label}
              {to === '/carrinho' && quantidade > 0 && (
                <span key={quantidade} className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ambar px-1 text-xs font-bold text-carvao motion-safe:animate-pop">
                  {quantidade}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden flex-1 justify-end md:flex">
          <BarraBusca atalho className="max-w-xs focus-within:max-w-md" />
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button type="button" onClick={() => setBuscaAberta(true)} aria-label="Abrir busca" className={`${iconeBtn} md:hidden`}>
            <Search aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <Link to="/carrinho" aria-label={quantidade ? `Carrinho com ${quantidade} itens` : 'Carrinho vazio'} className={`${iconeBtn} relative lg:hidden`}>
            <ShoppingBag aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
            {quantidade > 0 && (
              <span aria-hidden="true" className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-ambar px-1 text-[0.65rem] font-bold text-carvao">
                {quantidade}
              </span>
            )}
          </Link>
          <Link to="/agendamento" className={`${btnCarvao} ml-2 max-lg:hidden !py-2.5`}>
            Agendar exame
          </Link>
          <button type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} aria-controls="menu-mobile" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} className={`${iconeBtn} lg:hidden`}>
            {aberto ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>

        {buscaAberta && (
          <div className="absolute inset-0 z-10 flex items-center gap-2 bg-areia px-4 sm:px-8 md:hidden motion-safe:animate-abre">
            <BarraBusca autoFoco aoFechar={() => setBuscaAberta(false)} className="max-w-none" />
            <button type="button" onClick={() => setBuscaAberta(false)} aria-label="Fechar busca" className={iconeBtn}>
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      <div className={`fixed inset-0 z-50 lg:hidden ${aberto ? '' : 'pointer-events-none'}`} aria-hidden={!aberto}>
        <button type="button" tabIndex={aberto ? 0 : -1} aria-label="Fechar menu" onClick={fechar} className={`absolute inset-0 bg-carvao/50 transition-opacity duration-300 ${aberto ? 'opacity-100' : 'opacity-0'}`} />
        <nav id="menu-mobile" aria-label="Menu" className={`absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col gap-1 bg-areia p-5 transition-transform duration-300 ease-out ${aberto ? 'translate-x-0' : 'translate-x-full'}`}>
          <button type="button" onClick={fechar} tabIndex={aberto ? 0 : -1} aria-label="Fechar menu" className={`${iconeBtn} self-end`}>
            <X aria-hidden="true" className="h-6 w-6" />
          </button>
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} onClick={fechar} tabIndex={aberto ? 0 : -1}
              className={({ isActive }) => `border-b border-carvao/15 py-4 font-display text-3xl ${isActive ? 'text-carvao' : 'text-carvao/65'}`}>
              {label}
            </NavLink>
          ))}
          <Link to="/agendamento" onClick={fechar} tabIndex={aberto ? 0 : -1} className={`${btnCarvao} mt-6`}>
            Agendar exame
          </Link>
        </nav>
      </div>
    </header>
  )
}
