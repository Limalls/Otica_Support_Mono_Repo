import { useState } from 'react'
import { entrar, mensagemDeErro } from '../lib/api'
import { btnPrimario, campo } from '../lib/formatos'

export default function Login({ aoEntrar }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const { access_token } = await entrar(email.trim(), senha)
      aoEntrar(access_token)
    } catch (err) {
      setErro(
        err.response?.status === 401
          ? 'E-mail ou senha incorretos.'
          : mensagemDeErro(err),
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm rounded-lg bg-osso p-8 shadow-sm"
      >
        <h1 className="font-display text-3xl font-semibold">Ótica Support</h1>
        <p className="mt-1 text-sm text-carvao-suave">
          Entre para gerenciar a loja.
        </p>
        <label className="mt-6 block text-sm font-semibold" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${campo} mt-1`}
        />
        <label className="mt-4 block text-sm font-semibold" htmlFor="senha">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          autoComplete="current-password"
          required
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className={`${campo} mt-1`}
        />
        {erro && (
          <p role="alert" className="mt-3 text-sm font-semibold text-perigo">
            {erro}
          </p>
        )}
        <button
          type="submit"
          disabled={enviando}
          className={`${btnPrimario} mt-6 w-full`}
        >
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
