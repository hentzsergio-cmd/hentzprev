import { useState } from 'react'
import { X, UserRound, Trash2, AlertTriangle } from 'lucide-react'
import type { Beneficiario } from '../data/beneficiarios'
import { formatarData } from './format'

interface Props {
  modo: 'editar' | 'excluir'
  beneficiarios: Beneficiario[]
  casoAtualId: string | null
  onSelecionar: (b: Beneficiario) => void
  onExcluir: (b: Beneficiario) => void
  onFechar: () => void
}

export function BeneficiarioModal({
  modo,
  beneficiarios,
  casoAtualId,
  onSelecionar,
  onExcluir,
  onFechar,
}: Props) {
  const [confirmarId, setConfirmarId] = useState<string | null>(null)
  const excluindo = modo === 'excluir'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-100">
            {excluindo ? 'Excluir beneficiário' : 'Editar beneficiário'}
          </h2>
          <button onClick={onFechar} className="text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-auto p-4">
          {beneficiarios.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Nenhum beneficiário cadastrado ainda. Use “Novo Beneficiário” e preencha o nome para cadastrar.
            </p>
          ) : (
            <ul className="space-y-2">
              {beneficiarios.map((b) => {
                const emConfirmacao = confirmarId === b.id
                return (
                  <li
                    key={b.id}
                    className={`rounded-lg border px-3 py-2 ${
                      b.id === casoAtualId ? 'border-sky-600 bg-sky-950/30' : 'border-slate-700 bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UserRound className="h-5 w-5 shrink-0 text-slate-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-100">
                          {b.caso.segurado.nome || '(sem nome)'}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {b.caso.segurado.cpf ? `CPF ${b.caso.segurado.cpf} · ` : ''}
                          {b.caso.vinculos.length} vínculos · {b.caso.salarios.length} comp. · atualizado{' '}
                          {formatarData(b.atualizadoEm)}
                        </p>
                      </div>
                      {excluindo ? (
                        <button
                          onClick={() => setConfirmarId(emConfirmacao ? null : b.id)}
                          className="flex items-center gap-1 rounded-md border border-rose-700 px-2 py-1 text-xs text-rose-300 hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Excluir
                        </button>
                      ) : (
                        <button
                          onClick={() => onSelecionar(b)}
                          className="rounded-md bg-sky-600 px-3 py-1 text-xs font-medium text-white hover:bg-sky-500"
                        >
                          Abrir
                        </button>
                      )}
                    </div>

                    {excluindo && emConfirmacao && (
                      <div className="mt-2 flex items-center justify-between gap-2 rounded-md bg-rose-950/40 px-3 py-2">
                        <span className="flex items-center gap-2 text-xs text-rose-200">
                          <AlertTriangle className="h-4 w-4" /> Excluir definitivamente todos os dados deste
                          beneficiário?
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setConfirmarId(null)}
                            className="rounded-md border border-slate-600 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={() => {
                              onExcluir(b)
                              setConfirmarId(null)
                            }}
                            className="rounded-md bg-rose-600 px-3 py-1 text-xs font-medium text-white hover:bg-rose-500"
                          >
                            Confirmar exclusão
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
