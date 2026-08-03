import type { CasoPrevidenciario, ResultadoSimulacao } from './types'
import type { OpcoesSalarioBeneficio } from './salario'
import { calcularTempoContribuicao, calcularIdade } from './tempo'
import { calcularCarencia, calcularSalarioBeneficio } from './salario'
import { DATA_REFORMA, avaliarTodasRegras } from './regras'

export interface OpcoesSimulacao extends OpcoesSalarioBeneficio {
  /** Expectativa de sobrevida IBGE na data (anos) — usada no fator previdenciário. */
  expectativaSobrevida?: number
}

export function simular(caso: CasoPrevidenciario, opcoes: OpcoesSimulacao = {}): ResultadoSimulacao {
  const alertas: string[] = []

  const tc = calcularTempoContribuicao(caso.vinculos, caso.dataSimulacao)
  const tcReforma = calcularTempoContribuicao(caso.vinculos, DATA_REFORMA)
  const carencia = calcularCarencia(caso.salarios)
  const idade = calcularIdade(caso.segurado.dataNascimento, caso.dataSimulacao)
  const { salarioBeneficio, competenciasConsideradas } = calcularSalarioBeneficio(caso.salarios, opcoes)

  if (competenciasConsideradas === 0) {
    alertas.push('Nenhum salário de contribuição a partir de 07/1994 foi encontrado — o salário-de-benefício ficou zerado.')
  }
  if (!opcoes.correcao) {
    alertas.push('Sem tabela de correção monetária: salários usados em valor nominal. Carregue os índices oficiais para valores corretos.')
  }
  if (caso.vinculos.length === 0) {
    alertas.push('Nenhum vínculo informado — tempo de contribuição zerado.')
  }

  const anoSimulacao = Number(caso.dataSimulacao.slice(0, 4))
  const regras = avaliarTodasRegras({
    sexo: caso.segurado.sexo,
    ano: anoSimulacao,
    idadeAnos: idade.anos + idade.meses / 12,
    tempoContribAnos: tc.totalDias / 360,
    tempoNaReformaAnos: tcReforma.totalDias / 360,
    carencia,
    salarioBeneficio,
    expectativaSobrevida: opcoes.expectativaSobrevida,
  })

  const elegiveis = regras.filter((r) => r.elegivel)
  const melhorRegra = elegiveis.length
    ? elegiveis.reduce((melhor, r) => (r.rmi > melhor.rmi ? r : melhor))
    : undefined

  return {
    tempoContribuicao: tc,
    carencia,
    idadeAnos: idade.anos,
    idadeMeses: idade.meses,
    salarioBeneficio,
    competenciasConsideradas,
    regras,
    melhorRegra,
    alertas,
  }
}
