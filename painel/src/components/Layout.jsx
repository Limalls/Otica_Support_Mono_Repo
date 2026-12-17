import { NavLink, Outlet } from 'react-router-dom'
import {
  CalendarDays,
  Glasses,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
} from 'lucide-react'

const links = [
  ['/', 'Resumo', LayoutDashboard],
  ['/pedidos', 'Pedidos', ShoppingBag],
  ['/consultas', 'Consultas', CalendarDays],
  ['/produtos', 'Produtos', Glasses],
]

export default function Layout({ aoSair }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
      <aside className="bg-carvao text-osso md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        <div className="px-5 py-4 md:py-6">
          <p className="font-display text-xl font-semibold">Ótica Support</p>
          <p className="text-xs text-osso/60">Painel do dono</p>
        </div>
        <nav
          aria-label="Principal"
          className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:pb-0"
        >
          {links.map(([para, nome, Icone]) => (
            <NavLink
              key={para}
              to={para}
              end={para === '/'}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-semibold ${
                  isActive
                    ? 'bg-osso text-carvao'
                    : 'text-osso/80 hover:bg-white/10'
                }`
              }
            >
              <Icone aria-hidden="true" className="h-4 w-4" />
              {nome}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={aoSair}
          className="m-3 hidden items-center gap-2 rounded-md px-3 py-2 text-sm text-osso/80 hover:bg-white/10 md:flex"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" /> Sair
        </button>
        <button
          type="button"
          onClick={aoSair}
          aria-label="Sair"
          className="absolute right-3 top-4 rounded-md p-2 hover:bg-white/10 md:hidden"
        >
          <LogOut aria-hidden="true" className="h-5 w-5" />
        </button>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
