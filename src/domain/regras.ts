import type { NomeRegra, RequisitoAvaliado, ResultadoRegra, Sexo } from './types'

/** Data da promulgação da EC 103/2019. */
export const DATA_REFORMA = '2019-11-13'

/** Tempo mínimo de contribuição (anos) por sexo nas regras de transição por tempo. */
export function tempoMinimoAnos(sexo: Sexo): number {
  return sexo === 'M' ? 35 : 30
}

/** Expectativa: 60% + 2% por ano que exceder 20 (H) / 15 (M) anos de contribuição. */
export function coeficienteEC103(sexo: Sexo, anosContribuicao: number): number {
  const base = sexo === 'M' ? 20 : 15
  const excedente = Math.max(0, Math.floor(anosContribuicao) - base)
  const coef = 0.6 + 0.02 * excedente
  return Math.min(coef, 1) // limitado a 100% do salário-de-benefício
}

/**
 * Pontos exigidos na regra de transição por pontos (art. 15 EC 103/2019).
 * Homem: 96 em 2019 → 105 em 2028. Mulher: 86 em 2019 → 100 em 2033.
 */
export function pontosExigidos(ano: number, sexo: Sexo): number {
  if (sexo === 'M') {
    const p = 96 + (ano - 2019)
    return Math.min(Math.max(p, 96), 105)
  }
  const p = 86 + (ano - 2019)
  return Math.min(Math.max(p, 86), 100)
}

/**
 * Idade mínima (em anos, com fração) na regra de transição por idade progressiva
 * (art. 16 EC 103/2019). Homem: 61 (2019) → 65 (2027). Mulher: 56 → 62 (2031).
 * Sobe 6 meses (0,5 ano) por ano.
 */
export function idadeMinimaProgressiva(ano: number, sexo: Sexo): number {
  if (sexo === 'M') {
    const idade = 61 + 0.5 * (ano - 2019)
    return Math.min(Math.max(idade, 61), 65)
  }
  const idade = 56 + 0.5 * (ano - 2019)
  return Math.min(Math.max(idade, 56), 62)
}

/**
 * Fator previdenciário (usado na regra do pedágio 50%).
 * f = (Tc × a / Es) × [1 + (Id + Tc × a) / 100]
 * Tc = tempo de contribuição (anos); a = 0,31; Es = expectativa de sobrevida (anos);
 * Id = idade. Quando não elevar o benefício, aplica-se apenas se ≥ 1? Aqui retornamos o valor bruto.
 */
export function fatorPrevidenciario(
  tempoContribAnos: number,
  idadeAnos: number,
  expectativaSobrevida: number,
  aliquota = 0.31,
): number {
  if (expectativaSobrevida <= 0) return 1
  const tcA = tempoContribAnos * aliquota
  return (tcA / expectativaSobrevida) * (1 + (idadeAnos + tcA) / 100)
}

interface EntradaRegra {
  sexo: Sexo
  ano: number
  idadeAnos: number
  tempoContribAnos: number
  /** Tempo de contribuição em 13/11/2019 (anos). */
  tempoNaReformaAnos: number
  carencia: number
  salarioBeneficio: number
  /** Expectativa de sobrevida (para fator previdenciário no pedágio 50%). */
  expectativaSobrevida?: number
}

function req(nome: string, exigido: string, alcancado: string, atende: boolean): RequisitoAvaliado {
  return { nome, exigido, alcancado, atende }
}

function fmtAnos(anos: number): string {
  const a = Math.floor(anos)
  const m = Math.round((anos - a) * 12)
  return `${a}a ${m}m`
}

function montar(
  regra: NomeRegra,
  titulo: string,
  requisitos: RequisitoAvaliado[],
  coeficiente: number,
  salarioBeneficio: number,
  detalhesExtra: string[] = [],
): ResultadoRegra {
  const elegivel = requisitos.every((r) => r.atende)
  const rmi = salarioBeneficio * coeficiente
  const detalhes = requisitos.map(
    (r) => `${r.atende ? '✓' : '✗'} ${r.nome}: exige ${r.exigido}, você tem ${r.alcancado}`,
  )
  return { regra, titulo, elegivel, detalhes: [...detalhes, ...detalhesExtra], requisitos, coeficiente, rmi }
}

/** Regra permanente por idade (art. 19 EC 103/2019). */
export function regraIdadePermanente(e: EntradaRegra): ResultadoRegra {
  const idadeExigida = e.sexo === 'M' ? 65 : 62
  const carenciaExigida = 180
  const requisitos = [
    req('Idade', `${idadeExigida} anos`, fmtAnos(e.idadeAnos), e.idadeAnos >= idadeExigida),
    req('Carência', `${carenciaExigida} contribuições`, `${e.carencia}`, e.carencia >= carenciaExigida),
  ]
  const coef = coeficienteEC103(e.sexo, e.tempoContribAnos)
  return montar('idade_permanente', 'Aposentadoria por idade (regra permanente)', requisitos, coef, e.salarioBeneficio)
}

/** Transição por pontos (art. 15). */
export function regraPontos(e: EntradaRegra): ResultadoRegra {
  const tcMin = tempoMinimoAnos(e.sexo)
  const pontos = e.idadeAnos + e.tempoContribAnos
  const pontosNec = pontosExigidos(e.ano, e.sexo)
  const requisitos = [
    req('Tempo de contribuição', `${tcMin} anos`, fmtAnos(e.tempoContribAnos), e.tempoContribAnos >= tcMin),
    req('Pontos (idade + tempo)', `${pontosNec} pontos`, pontos.toFixed(1), pontos >= pontosNec),
  ]
  const coef = coeficienteEC103(e.sexo, e.tempoContribAnos)
  return montar('transicao_pontos', 'Transição por pontos', requisitos, coef, e.salarioBeneficio)
}

/** Transição por idade mínima progressiva (art. 16). */
export function regraIdadeProgressiva(e: EntradaRegra): ResultadoRegra {
  const tcMin = tempoMinimoAnos(e.sexo)
  const idadeNec = idadeMinimaProgressiva(e.ano, e.sexo)
  const requisitos = [
    req('Tempo de contribuição', `${tcMin} anos`, fmtAnos(e.tempoContribAnos), e.tempoContribAnos >= tcMin),
    req('Idade mínima', fmtAnos(idadeNec), fmtAnos(e.idadeAnos), e.idadeAnos >= idadeNec),
  ]
  const coef = coeficienteEC103(e.sexo, e.tempoContribAnos)
  return montar('transicao_idade_progressiva', 'Transição por idade mínima progressiva', requisitos, coef, e.salarioBeneficio)
}

/** Transição pedágio 50% (art. 17) — para quem faltava ≤ 2 anos em 13/11/2019. */
export function regraPedagio50(e: EntradaRegra): ResultadoRegra {
  const tcMin = tempoMinimoAnos(e.sexo)
  const faltavaNaReforma = tcMin - e.tempoNaReformaAnos
  const acessivel = faltavaNaReforma > 0 && faltavaNaReforma <= 2
  const tempoExigido = tcMin + Math.max(0, faltavaNaReforma) * 0.5
  const requisitos = [
    req('Faltava ≤ 2 anos em 13/11/2019', '≤ 2 anos', acessivel ? `${faltavaNaReforma.toFixed(2)} anos` : `${faltavaNaReforma.toFixed(2)} anos`, acessivel),
    req('Tempo + pedágio 50%', fmtAnos(tempoExigido), fmtAnos(e.tempoContribAnos), e.tempoContribAnos >= tempoExigido),
  ]
  const es = e.expectativaSobrevida ?? 0
  const fator = fatorPrevidenciario(e.tempoContribAnos, e.idadeAnos, es)
  const coef = es > 0 ? fator : 1
  const extra =
    es > 0
      ? [`Fator previdenciário estimado: ${fator.toFixed(4)} (Es=${es} anos)`]
      : ['⚠ Informe a expectativa de sobrevida (IBGE) para aplicar o fator previdenciário; usando 1,0.']
  return montar('transicao_pedagio_50', 'Transição pedágio 50%', requisitos, coef, e.salarioBeneficio, extra)
}

/** Transição pedágio 100% (art. 20) — idade mínima + pedágio de 100% do que faltava. */
export function regraPedagio100(e: EntradaRegra): ResultadoRegra {
  const tcMin = tempoMinimoAnos(e.sexo)
  const idadeMin = e.sexo === 'M' ? 60 : 57
  const faltavaNaReforma = Math.max(0, tcMin - e.tempoNaReformaAnos)
  const tempoExigido = tcMin + faltavaNaReforma // pedágio de 100%
  const requisitos = [
    req('Idade mínima', `${idadeMin} anos`, fmtAnos(e.idadeAnos), e.idadeAnos >= idadeMin),
    req('Tempo + pedágio 100%', fmtAnos(tempoExigido), fmtAnos(e.tempoContribAnos), e.tempoContribAnos >= tempoExigido),
  ]
  // Pedágio 100% concede 100% do salário-de-benefício.
  return montar('transicao_pedagio_100', 'Transição pedágio 100%', requisitos, 1, e.salarioBeneficio)
}

export function avaliarTodasRegras(e: EntradaRegra): ResultadoRegra[] {
  return [
    regraPedagio100(e),
    regraPedagio50(e),
    regraPontos(e),
    regraIdadeProgressiva(e),
    regraIdadePermanente(e),
  ]
}
