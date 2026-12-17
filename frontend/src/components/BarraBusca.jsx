import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'

const sugestoes = ['Tente "lente espelhada"']

// atalho:   ativa a tecla "/" para focar a busca (só na versão da tela grande)
// autoFoco: foca o campo assim que aparece (usado quando abre pela lupa no celular)
// aoFechar: chamado depois de buscar ou de apertar Esc (fecha a busca do celular)
// className: controla a largura (a versão do celular ocupa a linha toda)
export default function BarraBusca({
  atalho = false,
  autoFoco = false,
  aoFechar,
  className = 'max-w-sm focus-within:max-w-xl',
}) {
  const [valor, setValor] = useState('')
  const [indice, setIndice] = useState(0)
  const [focado, setFocado] = useState(false)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  // Troca a sugestão a cada 3 segundos, exceto para quem pediu menos movimento
  useEffect(() => {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduzir) return
    const id = setInterval(() => setIndice((i) => (i + 1) % sugestoes.length), 3000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (autoFoco) inputRef.current?.focus()
  }, [autoFoco])

  // Atalho: apertar "/" em qualquer lugar da página foca a busca
  useEffect(() => {
    if (!atalho) return
    const aoDigitar = (evento) => {
      const alvo = evento.target
      const emCampo =
        alvo instanceof HTMLElement &&
        (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName))
      // Se a busca está escondida (celular), não faz nada
      const visivel = inputRef.current && inputRef.current.offsetParent !== null
      if (evento.key === '/' && !emCampo && visivel && !evento.metaKey && !evento.ctrlKey) {
        evento.preventDefault()
        inputRef.current.focus()
      }
    }
    document.addEventListener('keydown', aoDigitar)
    return () => document.removeEventListener('keydown', aoDigitar)
  }, [atalho])

  const buscar = (evento) => {
    evento.preventDefault()
    const termo = valor.trim()
    if (!termo) {
      inputRef.current?.focus()
      return
    }
    navigate(`/catalogo?busca=${encodeURIComponent(termo)}`)
    inputRef.current?.blur()
    aoFechar?.()
  }

  const limpar = () => {
    setValor('')
    inputRef.current?.focus()
  }

  const aoApertarTecla = (evento) => {
    if (evento.key === 'Escape') {
      setValor('')
      inputRef.current?.blur()
      aoFechar?.()
    }
  }

  return (
    <form
      role="search"
      onSubmit={buscar}
      className={`group relative w-full transition-[max-width] duration-500 ease-out ${className}`}
    >
      <div className="relative flex items-center rounded-full bg-osso ring-1 ring-carvao/20 transition-shadow group-focus-within:ring-2 group-focus-within:ring-ambar">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 h-4 w-4 text-carvao/60 transition-all duration-300 group-focus-within:scale-110 group-focus-within:text-carvao"
        />

        <input
          ref={inputRef}
          type="text"
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
          onFocus={() => setFocado(true)}
          onBlur={() => setFocado(false)}
          onKeyDown={aoApertarTecla}
          aria-label="Buscar óculos"
          autoComplete="off"
          className="w-full rounded-full bg-transparent py-2.5 pl-11 pr-14 text-sm text-carvao outline-none"
        />

        {/* Sugestão que troca sozinha enquanto o campo está vazio */}
        {valor === '' && (
          <span
            key={indice}
            aria-hidden="true"
            className="pointer-events-none absolute left-11 right-14 truncate text-sm text-carvao/60 motion-safe:animate-sobe"
          >
            {sugestoes[indice]}
          </span>
        )}

        {valor !== '' ? (
          <button
            type="button"
            onClick={limpar}
            aria-label="Limpar busca"
            className="absolute right-3 rounded-full p-1 text-carvao/60 transition-colors hover:text-carvao focus-visible:outline-2 focus-visible:outline-ghost-white-700"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : (
          !focado && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-4 hidden rounded border border-carvao/30 px-1.5 text-xs text-carvao/60 md:inline"
            >
              /
            </kbd>
          )
        )}
      </div>
    </form>
  )
}
