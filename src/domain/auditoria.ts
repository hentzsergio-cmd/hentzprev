import type { CasoPrevidenciario, SalarioContribuicao, Vinculo } from './types'
import { parseData } from './tempo'

export type Severidade = 'critico' | 'alerta' | 'info'

export interface Achado {
  id: string
  severidade: Severidade
  titulo: string
  descricao: string
  competencia?: string
  vinculoId?: string
}

/** Gera lista AAAA-MM de competências entre início e fim (inclusive). */
export function competenciasEntre(inicioIso: string, fimIso: string): string[] {
  const out: string[] = []
  const ini = parseData(inicioIso)
  const fim = parseData(fimIso)
  let y = ini.getFullYear()
  let m = ini.getMonth()
  while (y < fim.getFullYear() || (y === fim.getFullYear() && m <= fim.getMonth())) {
    out.push(`${y}-${String(m + 1).padStart(2, '0')}`)
    m++
    if (m > 11) {
      m = 0
      y++
    }
  }
  return out
}

function indexarSalarios(salarios: SalarioContribuicao[]): Map<string, SalarioContribuicao[]> {
  const map = new Map<string, SalarioContribuicao[]>()
  for (const s of salarios) {
    const arr = map.get(s.competencia) ?? []
    arr.push(s)
    map.set(s.competencia, arr)
  }
  return map
}

/**
 * Detecta lacunas: competências dentro do período de um vínculo que não têm
 * salário de contribuição correspondente no CNIS — típico alvo de revisão.
 */
export function detectarLacunas(caso: CasoPrevidenciario): Achado[] {
  const achados: Achado[] = []
  const idx = indexarSalarios(caso.salarios)
  for (const v of caso.vinculos) {
    const fim = v.fim ?? caso.dataSimulacao
    const comps = competenciasEntre(v.inicio, fim)
    const faltantes = comps.filter((c) => !idx.has(c))
    if (faltantes.length > 0) {
      achados.push({
        id: `lacuna-${v.id}`,
        severidade: 'critico',
        titulo: `Lacuna de remuneração no vínculo "${v.empregador}"`,
        descricao: `${faltantes.length} competência(s) do vínculo sem salário de contribuição no CNIS (ex.: ${faltantes
          .slice(0, 6)
          .join(', ')}${faltantes.length > 6 ? '…' : ''}).`,
        vinculoId: v.id,
      })
    }
  }
  return achados
}

/** Sinaliza competências com indicadores de pendência do CNIS. */
export function detectarIndicadores(caso: CasoPrevidenciario): Achado[] {
  const achados: Achado[] = []
  for (const s of caso.salarios) {
    if (s.indicadores && s.indicadores.length > 0) {
      achados.push({
        id: `ind-${s.competencia}-${s.indicadores.join('_')}`,
        severidade: 'alerta',
        titulo: `Indicador de pendência em ${s.competencia}`,
        descricao: `Indicadores: ${s.indicadores.join(', ')}. Podem exigir acerto/comprovação.`,
        competencia: s.competencia,
      })
    }
  }
  return achados
}

/** Sinaliza vínculos concomitantes (sobreposição de datas). */
export function detectarConcomitancia(caso: CasoPrevidenciario): Achado[] {
  const achados: Achado[] = []
  const vs = caso.vinculos
  for (let i = 0; i < vs.length; i++) {
    for (let j = i + 1; j < vs.length; j++) {
      const a = vs[i]
      const b = vs[j]
      const aFim = parseData(a.fim ?? caso.dataSimulacao).getTime()
      const bFim = parseData(b.fim ?? caso.dataSimulacao).getTime()
      const aIni = parseData(a.inicio).getTime()
      const bIni = parseData(b.inicio).getTime()
      if (aIni <= bFim && bIni <= aFim) {
        achados.push({
          id: `conc-${a.id}-${b.id}`,
          severidade: 'info',
          titulo: 'Vínculos concomitantes',
          descricao: `"${a.empregador}" e "${b.empregador}" possuem períodos sobrepostos — tempo contado uma única vez, mas salários somados na média.`,
          vinculoId: a.id,
        })
      }
    }
  }
  return achados
}

export function auditar(caso: CasoPrevidenciario): Achado[] {
  return [
    ...detectarLacunas(caso),
    ...detectarIndicadores(caso),
    ...detectarConcomitancia(caso),
  ]
}

export function resumoSeveridade(achados: Achado[]): Record<Severidade, number> {
  return achados.reduce(
    (acc, a) => {
      acc[a.severidade]++
      return acc
    },
    { critico: 0, alerta: 0, info: 0 } as Record<Severidade, number>,
  )
}

export type { Vinculo }
