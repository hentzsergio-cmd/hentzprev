import { useMemo, useState } from 'react'
import { FileStack, ShieldAlert, Calculator, Scale } from 'lucide-react'
import { casoExemplo } from './data/exemplo'
import { simular } from './domain/simulacao'
import { auditar } from './domain/auditoria'
import type { CasoPrevidenciario, SalarioContribuicao } from './domain/types'
import { DocumentosTab } from './ui/DocumentosTab'
import { AuditoriaTab } from './ui/AuditoriaTab'
import { SimulacaoTab } from './ui/SimulacaoTab'
import type { ArquivoImportado } from './ui/Uploader'

type Aba = 'documentos' | 'auditoria' | 'simulacao'

const abas: { id: Aba; label: string; Icon: typeof FileStack }[] = [
  { id: 'documentos', label: 'Documentos', Icon: FileStack },
  { id: 'auditoria', label: 'Auditoria', Icon: ShieldAlert },
  { id: 'simulacao', label: 'Simulação', Icon: Calculator },
]

function mesclarSalarios(atuais: SalarioContribuicao[], novos: SalarioContribuicao[]): SalarioContribuicao[] {
  const chave = (s: SalarioContribuicao) => `${s.competencia}:${s.valor}`
  const map = new Map(atuais.map((s) => [chave(s), s]))
  for (const s of novos) map.set(chave(s), s)
  return [...map.values()].sort((a, b) => a.competencia.localeCompare(b.competencia))
}

export default function App() {
  const [caso, setCaso] = useState<CasoPrevidenciario>(casoExemplo)
  const [arquivos, setArquivos] = useState<ArquivoImportado[]>([])
  const [aba, setAba] = useState<Aba>('documentos')

  const resultado = useMemo(() => simular(caso), [caso])
  const achados = useMemo(() => auditar(caso), [caso])

  function handleImport(importados: ArquivoImportado[]) {
    setArquivos((prev) => [...prev, ...importados])
    const novosSalarios = importados.flatMap((a) => a.salarios)
    if (novosSalarios.length > 0) {
      setCaso((c) => ({ ...c, salarios: mesclarSalarios(c.salarios, novosSalarios) }))
    }
  }

  function handleLimpar() {
    setArquivos([])
    setCaso(casoExemplo)
  }

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-4 py-6">
      <header className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600">
          <Scale className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100">HentzPrev</h1>
          <p className="text-sm text-slate-400">Sistema de Auditoria Previdenciária · RGPS / INSS</p>
        </div>
      </header>

      <nav className="mb-6 flex gap-1 rounded-xl border border-slate-800 bg-slate-900/60 p-1">
        {abas.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setAba(id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              aba === id ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
            {id === 'auditoria' && achados.length > 0 && (
              <span className="rounded-full bg-rose-500/80 px-1.5 text-xs text-white">{achados.length}</span>
            )}
          </button>
        ))}
      </nav>

      <main className="flex-1">
        {aba === 'documentos' && (
          <DocumentosTab
            caso={caso}
            arquivos={arquivos}
            onImport={handleImport}
            onAtualizarSegurado={(patch) => setCaso((c) => ({ ...c, segurado: { ...c.segurado, ...patch } }))}
            onAtualizarDataSimulacao={(data) => setCaso((c) => ({ ...c, dataSimulacao: data }))}
            onLimpar={handleLimpar}
          />
        )}
        {aba === 'auditoria' && <AuditoriaTab achados={achados} />}
        {aba === 'simulacao' && <SimulacaoTab resultado={resultado} />}
      </main>

      <footer className="mt-8 border-t border-slate-800 pt-4 text-center text-xs text-slate-500">
        HentzPrev · Cálculos conforme EC 103/2019. Estimativas para conferência — não substituem análise
        jurídica/pericial oficial.
      </footer>
    </div>
  )
}
