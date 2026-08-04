import { AlertTriangle, Info, ShieldAlert, ShieldCheck } from 'lucide-react'
import type { Achado, Severidade } from '../domain/auditoria'

const estilo: Record<Severidade, { cor: string; Icon: typeof Info; label: string }> = {
  critico: { cor: 'rose', Icon: ShieldAlert, label: 'Crítico' },
  alerta: { cor: 'amber', Icon: AlertTriangle, label: 'Alerta' },
  info: { cor: 'sky', Icon: Info, label: 'Info' },
}

export function AuditoriaTab({ achados }: { achados: Achado[] }) {
  const resumo = achados.reduce(
    (acc, a) => {
      acc[a.severidade]++
      return acc
    },
    { critico: 0, alerta: 0, info: 0 } as Record<Severidade, number>,
  )

  if (achados.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-emerald-700/50 bg-emerald-900/10 p-10 text-center">
        <ShieldCheck className="h-10 w-10 text-emerald-400" />
        <p className="text-slate-200">Nenhuma inconsistência detectada nos dados atuais.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {(['critico', 'alerta', 'info'] as Severidade[]).map((sev) => {
          const { Icon, label } = estilo[sev]
          return (
            <div key={sev} className="rounded-xl border border-slate-700 bg-slate-800/50 p-4 text-center">
              <Icon className="mx-auto h-5 w-5 text-slate-300" />
              <p className="mt-1 text-2xl font-semibold text-slate-100">{resumo[sev]}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          )
        })}
      </div>

      <div className="space-y-3">
        {achados.map((a) => {
          const { Icon, label } = estilo[a.severidade]
          return (
            <div key={a.id} className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-slate-300" />
                <span className="text-xs uppercase tracking-wide text-slate-400">{label}</span>
              </div>
              <h3 className="mt-1 font-semibold text-slate-100">{a.titulo}</h3>
              <p className="mt-1 text-sm text-slate-300">{a.descricao}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
