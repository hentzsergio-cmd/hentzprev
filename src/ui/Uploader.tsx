import { useRef, useState } from 'react'
import { UploadCloud, FileText, Loader2 } from 'lucide-react'
import { extrairTextoCompleto } from '../parsing/pdf'
import { extrairSalariosCnis } from '../parsing/cnis'
import type { SalarioContribuicao } from '../domain/types'

export interface ArquivoImportado {
  nome: string
  paginasTexto: string
  salarios: SalarioContribuicao[]
}

interface Props {
  onImport: (arquivos: ArquivoImportado[]) => void
}

export function Uploader({ onImport }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [processando, setProcessando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setProcessando(true)
    setErro(null)
    try {
      const importados: ArquivoImportado[] = []
      for (const file of Array.from(files)) {
        const buffer = await file.arrayBuffer()
        const texto = await extrairTextoCompleto(buffer)
        const salarios = extrairSalariosCnis(texto, file.name)
        importados.push({ nome: file.name, paginasTexto: texto, salarios })
      }
      onImport(importados)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha ao processar PDF.')
    } finally {
      setProcessando(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={processando}
        className="flex w-full flex-col items-center gap-3 rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/40 px-6 py-8 text-slate-300 transition hover:border-sky-500 hover:bg-slate-800/70 disabled:opacity-60"
      >
        {processando ? (
          <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
        ) : (
          <UploadCloud className="h-8 w-8 text-sky-400" />
        )}
        <span className="text-sm font-medium">
          {processando ? 'Processando PDFs…' : 'Clique para enviar os PDFs (CNIS, CTPS, extratos…)'}
        </span>
        <span className="flex items-center gap-1 text-xs text-slate-500">
          <FileText className="h-3 w-3" /> Vários arquivos PDF de uma vez
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {erro && <p className="mt-2 text-sm text-rose-400">{erro}</p>}
    </div>
  )
}
