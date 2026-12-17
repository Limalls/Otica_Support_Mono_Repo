import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import { CarregandoPagina } from './components/Estados'

const Home = lazy(() => import('./pages/Home'))
const Catalogo = lazy(() => import('./pages/Catalogo'))
const Produto = lazy(() => import('./pages/Produto'))
const Carrinho = lazy(() => import('./pages/Carrinho'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Agendamento = lazy(() => import('./pages/Agendamento'))
const NaoEncontrado = lazy(() => import('./pages/NaoEncontrado'))

// Só as telas do cliente. O painel do dono fica na pasta painel/ da raiz do repositório.
export default function Rotas() {
  return (
    <Suspense fallback={<CarregandoPagina />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="produto/:id" element={<Produto />} />
          <Route path="carrinho" element={<Carrinho />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="agendamento" element={<Agendamento />} />
          <Route path="*" element={<NaoEncontrado />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
