import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import Layout from './components/Layout'
import Login from './pages/Login'
import Resumo from './pages/Resumo'
import Pedidos from './pages/Pedidos'
import Consultas from './pages/Consultas'
import Produtos from './pages/Produtos'
import { apagarToken, guardarToken, lerToken } from './lib/api'

export default function App() {
  const [logado, setLogado] = useState(() => !!lerToken())
  const cache = useQueryClient()

  const sair = () => {
    apagarToken()
    cache.clear()
    setLogado(false)
  }

  useEffect(() => {
    const expirou = () => {
      cache.clear()
      setLogado(false)
      toast.info('Sua sessão expirou. Entre de novo.')
    }
    window.addEventListener('painel:sessao-expirada', expirou)
    return () => window.removeEventListener('painel:sessao-expirada', expirou)
  }, [cache])

  if (!logado) {
    return (
      <Login
        aoEntrar={(token) => {
          guardarToken(token)
          setLogado(true)
        }}
      />
    )
  }

  return (
    <Routes>
      <Route element={<Layout aoSair={sair} />}>
        <Route index element={<Resumo />} />
        <Route path="pedidos" element={<Pedidos />} />
        <Route path="consultas" element={<Consultas />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
