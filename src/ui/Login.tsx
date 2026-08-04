import { useState } from 'react'
import { Scale, LogIn, Lock } from 'lucide-react'
import { verificarCredenciais, marcarAutenticado } from '../auth'

interface Props {
  onEntrar: () => void
}

export function Login({ onEntrar }: Props) {
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(false)
  const [verificando, setVerificando] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setVerificando(true)
    setErro(false)
    const ok = await verificarCredenciais(usuario, senha)
    setVerificando(false)
    if (ok) {
      marcarAutenticado()
      onEntrar()
    } else {
      setErro(true)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-xl"
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600">
            <Scale className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-lg font-bold text-slate-100">HentzPrev</h1>
          <p className="text-xs text-slate-400">Acesso restrito — informe suas credenciais</p>
        </div>

        <label className="block text-sm">
          <span className="text-slate-400">Usuário</span>
          <input
            autoFocus
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
          />
        </label>

        <label className="block text-sm">
          <span className="text-slate-400">Senha</span>
          <input
            type="password"
            className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </label>

        {erro && (
          <p className="flex items-center gap-2 rounded-lg bg-rose-950/50 px-3 py-2 text-xs text-rose-300">
            <Lock className="h-4 w-4" /> Usuário ou senha inválidos.
          </p>
        )}

        <button
          type="submit"
          disabled={verificando}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" /> {verificando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
