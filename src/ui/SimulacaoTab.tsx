import { CheckCircle2, XCircle, Trophy } from 'lucide-react'
import type { ResultadoSimulacao } from '../domain/types'
import { formatarBRL, formatarPercent, formatarDuracao } from './format'

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-semibold text-slate-100">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

export function SimulacaoTab({ resultado }: { resultado: ResultadoSimulacao }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Tempo de contribuição" value={formatarDuracao(resultado.tempoContribuicao)} />
        <StatCard label="Carência" value={`${resultado.carencia} contrib.`} hint="mínimo 180" />
        <StatCard label="Idade" value={`${resultado.idadeAnos}a ${resultado.idadeMeses}m`} />
        <StatCard
          label="Salário-de-benefício"
          value={formatarBRL(resultado.salarioBeneficio)}
          hint={`${resultado.competenciasConsideradas} competências`}
        />
      </div>

      {resultado.melhorRegra && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-600/50 bg-emerald-900/20 p-4">
          <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="font-semibold text-emerald-300">
              Melhor enquadramento: {resultado.melhorRegra.titulo}
            </p>
            <p className="text-sm text-emerald-200/80">
              RMI estimada de {formatarBRL(resultado.melhorRegra.rmi)} (coeficiente{' '}
              {formatarPercent(resultado.melhorRegra.coeficiente)}).
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {resultado.regras.map((r) => (
          <div
            key={r.regra}
            className={`rounded-xl border p-4 ${
              r.elegivel ? 'border-emerald-700/60 bg-emerald-900/10' : 'border-slate-700 bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {r.elegivel ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-slate-500" />
                )}
                <h3 className="font-semibold text-slate-100">{r.titulo}</h3>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-100">{formatarBRL(r.rmi)}</p>
                <p className="text-xs text-slate-400">coef. {formatarPercent(r.coeficiente)}</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1 text-sm text-slate-300">
              {r.detalhes.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {resultado.alertas.length > 0 && (
        <div className="rounded-xl border border-amber-600/50 bg-amber-900/15 p-4">
          <p className="mb-2 font-semibold text-amber-300">Observações</p>
          <ul className="list-inside list-disc space-y-1 text-sm text-amber-200/80">
            {resultado.alertas.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
