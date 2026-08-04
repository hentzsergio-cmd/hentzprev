import type { SalarioContribuicao, TabelaCorrecao } from './types'

/** Competência de corte: salários a partir de 07/1994 (Plano Real) entram na média. */
export const COMPETENCIA_CORTE = '1994-07'

/** Teto e piso podem ser aplicados por competência; aqui usamos limites simples. */
export interface OpcoesSalarioBeneficio {
  /** Tabela de fatores de correção monetária por competência (opcional). */
  correcao?: TabelaCorrecao
  /** Competência de corte (padrão 1994-07). */
  corte?: string
}

export function competenciaValida(c: string): boolean {
  return /^\d{4}-\d{2}$/.test(c)
}

/** Carência: quantidade de competências distintas com contribuição válida. */
export function calcularCarencia(salarios: SalarioContribuicao[]): number {
  const set = new Set<string>()
  for (const s of salarios) {
    if (competenciaValida(s.competencia) && s.valor > 0) set.add(s.competencia)
  }
  return set.size
}

/**
 * Salário-de-benefício conforme EC 103/2019:
 * média aritmética simples de 100% dos salários de contribuição desde 07/1994,
 * corrigidos monetariamente. Sem descarte dos 20% menores.
 */
export function calcularSalarioBeneficio(
  salarios: SalarioContribuicao[],
  opcoes: OpcoesSalarioBeneficio = {},
): { salarioBeneficio: number; competenciasConsideradas: number } {
  const corte = opcoes.corte ?? COMPETENCIA_CORTE
  const correcao = opcoes.correcao ?? {}

  // Uma competência por linha; se houver duplicatas na mesma competência, soma.
  const porCompetencia = new Map<string, number>()
  for (const s of salarios) {
    if (!competenciaValida(s.competencia)) continue
    if (s.competencia < corte) continue
    if (s.valor <= 0) continue
    porCompetencia.set(s.competencia, (porCompetencia.get(s.competencia) ?? 0) + s.valor)
  }

  const valoresCorrigidos: number[] = []
  for (const [comp, valor] of porCompetencia) {
    const fator = correcao[comp] ?? 1
    valoresCorrigidos.push(valor * fator)
  }

  if (valoresCorrigidos.length === 0) {
    return { salarioBeneficio: 0, competenciasConsideradas: 0 }
  }

  const soma = valoresCorrigidos.reduce((a, b) => a + b, 0)
  return {
    salarioBeneficio: soma / valoresCorrigidos.length,
    competenciasConsideradas: valoresCorrigidos.length,
  }
}
