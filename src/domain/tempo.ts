import type { DuracaoTempo, Vinculo } from './types'

/**
 * Utilidades de tempo no padrão previdenciário brasileiro.
 * Convenção: mês = 30 dias, ano = 360 dias (padrão adotado pelo INSS para
 * conversão de tempo de contribuição em anos/meses/dias).
 */

export function parseData(iso: string): Date {
  // Interpreta AAAA-MM-DD como data local (evita deslocamento de fuso).
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, (m ?? 1) - 1, d ?? 1)
}

/** Diferença em dias corridos entre duas datas (inclusiva do dia inicial e final). */
export function diasEntre(inicio: Date, fim: Date): number {
  const ms = fim.getTime() - inicio.getTime()
  return Math.floor(ms / 86_400_000) + 1
}

/** Converte um total de dias (base 360) em anos/meses/dias. */
export function diasParaDuracao(totalDias: number): DuracaoTempo {
  const anos = Math.floor(totalDias / 360)
  const restoAnos = totalDias - anos * 360
  const meses = Math.floor(restoAnos / 30)
  const dias = restoAnos - meses * 30
  return {
    anos,
    meses,
    dias,
    totalDias,
    totalMeses: totalDias / 30,
  }
}

interface Periodo {
  inicio: number // timestamp
  fim: number // timestamp
}

/**
 * Une períodos sobrepostos (concomitância) para não contar o mesmo dia duas vezes.
 * Retorna a soma de dias corridos dos períodos unificados.
 */
export function diasCorridosSemSobreposicao(vinculos: Vinculo[], dataLimite: string): number {
  const limite = parseData(dataLimite).getTime()
  const periodos: Periodo[] = vinculos
    .map((v) => {
      const inicio = parseData(v.inicio).getTime()
      const fimBruto = v.fim ? parseData(v.fim).getTime() : limite
      const fim = Math.min(fimBruto, limite)
      return { inicio, fim }
    })
    .filter((p) => p.fim >= p.inicio)
    .sort((a, b) => a.inicio - b.inicio)

  if (periodos.length === 0) return 0

  const unidos: Periodo[] = [{ ...periodos[0] }]
  for (let i = 1; i < periodos.length; i++) {
    const atual = periodos[i]
    const ultimo = unidos[unidos.length - 1]
    // sobreposição ou adjacência (1 dia)
    if (atual.inicio <= ultimo.fim + 86_400_000) {
      ultimo.fim = Math.max(ultimo.fim, atual.fim)
    } else {
      unidos.push({ ...atual })
    }
  }

  return unidos.reduce((acc, p) => {
    const dias = Math.floor((p.fim - p.inicio) / 86_400_000) + 1
    return acc + dias
  }, 0)
}

/**
 * Tempo de contribuição total (em duração), a partir dos vínculos,
 * eliminando períodos concomitantes e convertendo dias corridos para base 360.
 */
export function calcularTempoContribuicao(vinculos: Vinculo[], dataLimite: string): DuracaoTempo {
  const diasCorridos = diasCorridosSemSobreposicao(vinculos, dataLimite)
  // Converte dias corridos (base ~365,25) para o padrão 360 preservando a proporção
  // real: 1 ano civil ≈ 365,25 dias. Aqui usamos a conversão direta de dias
  // corridos e depois exprimimos em anos/meses/dias de 360, que é a forma como
  // o tempo aparece nas certidões (anos, meses e dias).
  const totalDias360 = Math.round((diasCorridos / 365.25) * 360)
  return diasParaDuracao(totalDias360)
}

/** Idade em anos e meses completos numa data de referência. */
export function calcularIdade(dataNascimento: string, dataRef: string): { anos: number; meses: number } {
  const nasc = parseData(dataNascimento)
  const ref = parseData(dataRef)
  if (Number.isNaN(nasc.getTime()) || Number.isNaN(ref.getTime())) return { anos: 0, meses: 0 }
  let anos = ref.getFullYear() - nasc.getFullYear()
  let meses = ref.getMonth() - nasc.getMonth()
  if (ref.getDate() < nasc.getDate()) meses -= 1
  if (meses < 0) {
    anos -= 1
    meses += 12
  }
  return { anos, meses }
}

/** Idade decimal (anos com fração), útil para comparar regra de pontos. */
export function idadeDecimal(dataNascimento: string, dataRef: string): number {
  const { anos, meses } = calcularIdade(dataNascimento, dataRef)
  return anos + meses / 12
}
