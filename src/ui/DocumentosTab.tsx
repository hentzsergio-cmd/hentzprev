import { FileCheck2, Trash2 } from 'lucide-react'
import { Uploader, type ArquivoImportado } from './Uploader'
import type { CasoPrevidenciario } from '../domain/types'
import { formatarBRL, formatarCompetencia } from './format'

interface Props {
  caso: CasoPrevidenciario
  arquivos: ArquivoImportado[]
  onImport: (arquivos: ArquivoImportado[]) => void
  onAtualizarSegurado: (patch: Partial<CasoPrevidenciario['segurado']>) => void
  onAtualizarDataSimulacao: (data: string) => void
  onLimpar: () => void
}

export function DocumentosTab({
  caso,
  arquivos,
  onImport,
  onAtualizarSegurado,
  onAtualizarDataSimulacao,
  onLimpar,
}: Props) {
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <section className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-200">Dados do segurado</h2>
          <div className="space-y-3 text-sm">
            <label className="block">
              <span className="text-slate-400">Nome</span>
              <input
                className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
                value={caso.segurado.nome}
                onChange={(e) => onAtualizarSegurado({ nome: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Data de nascimento</span>
              <input
                type="date"
                className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
                value={caso.segurado.dataNascimento}
                onChange={(e) => onAtualizarSegurado({ dataNascimento: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="text-slate-400">Sexo</span>
              <select
                className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
                value={caso.segurado.sexo}
                onChange={(e) => onAtualizarSegurado({ sexo: e.target.value as 'M' | 'F' })}
              >
                <option value="M">Masculino</option>
                <option value="F">Feminino</option>
              </select>
            </label>
            <label className="block">
              <span className="text-slate-400">Data do requerimento (DER)</span>
              <input
                type="date"
                className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
                value={caso.dataSimulacao}
                onChange={(e) => onAtualizarDataSimulacao(e.target.value)}
              />
            </label>
          </div>
        </section>

        <Uploader onImport={onImport} />

        {arquivos.length > 0 && (
          <section className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">Arquivos ({arquivos.length})</h2>
              <button onClick={onLimpar} className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300">
                <Trash2 className="h-3 w-3" /> limpar
              </button>
            </div>
            <ul className="space-y-2 text-sm">
              {arquivos.map((a) => (
                <li key={a.nome} className="flex items-center gap-2 text-slate-300">
                  <FileCheck2 className="h-4 w-4 text-emerald-400" />
                  <span className="flex-1 truncate">{a.nome}</span>
                  <span className="text-xs text-slate-500">{a.salarios.length} comp.</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="space-y-6">
        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate-200">Vínculos ({caso.vinculos.length})</h2>
          <div className="overflow-hidden rounded-xl border border-slate-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800 text-slate-400">
                <tr>
                  <th className="px-3 py-2">Empregador</th>
                  <th className="px-3 py-2">Tipo</th>
                  <th className="px-3 py-2">Início</th>
                  <th className="px-3 py-2">Fim</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {caso.vinculos.map((v) => (
                  <tr key={v.id} className="text-slate-200">
                    <td className="px-3 py-2">{v.empregador}</td>
                    <td className="px-3 py-2 text-slate-400">{v.tipo}</td>
                    <td className="px-3 py-2">{v.inicio}</td>
                    <td className="px-3 py-2">{v.fim ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate-200">
            Salários de contribuição ({caso.salarios.length})
          </h2>
          <div className="max-h-80 overflow-auto rounded-xl border border-slate-700">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-800 text-slate-400">
                <tr>
                  <th className="px-3 py-2">Competência</th>
                  <th className="px-3 py-2">Valor</th>
                  <th className="px-3 py-2">Origem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {caso.salarios.map((s, i) => (
                  <tr key={`${s.competencia}-${i}`} className="text-slate-200">
                    <td className="px-3 py-2">{formatarCompetencia(s.competencia)}</td>
                    <td className="px-3 py-2">{formatarBRL(s.valor)}</td>
                    <td className="px-3 py-2 text-slate-400">{s.origem ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
