import type { SalarioContribuicao } from '../domain/types'

/** Converte "1.234,56" (pt-BR) em número. */
export function parseValorBR(txt: string): number {
  const limpo = txt.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.')
  const n = Number(limpo)
  return Number.isFinite(n) ? n : 0
}

/** Converte MM/AAAA em competência AAAA-MM. */
export function competenciaDeMMAAAA(mm: string, aaaa: string): string {
  return `${aaaa}-${mm.padStart(2, '0')}`
}

const RE_LINHA = /(0[1-9]|1[0-2])\/((?:19|20)\d{2})\s+(?:R\$\s*)?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/g

/**
 * Extrai salários de contribuição de um texto de CNIS.
 * Heurística: pares "MM/AAAA <valor>" (formato da Tabela de Remuneração / CNIS).
 */
export function extrairSalariosCnis(texto: string, origem = 'CNIS'): SalarioContribuicao[] {
  const out: SalarioContribuicao[] = []
  const vistos = new Set<string>()
  let m: RegExpExecArray | null
  RE_LINHA.lastIndex = 0
  while ((m = RE_LINHA.exec(texto)) !== null) {
    const competencia = competenciaDeMMAAAA(m[1], m[2])
    const valor = parseValorBR(m[3])
    const chave = `${competencia}:${valor}`
    if (vistos.has(chave)) continue
    vistos.add(chave)
    out.push({ competencia, valor, origem })
  }
  return out.sort((a, b) => a.competencia.localeCompare(b.competencia))
}

export interface ResumoImportacao {
  salarios: SalarioContribuicao[]
  competencias: number
  primeira?: string
  ultima?: string
}

export function resumirImportacao(salarios: SalarioContribuicao[]): ResumoImportacao {
  const comps = salarios.map((s) => s.competencia).sort()
  return {
    salarios,
    competencias: salarios.length,
    primeira: comps[0],
    ultima: comps[comps.length - 1],
  }
}
