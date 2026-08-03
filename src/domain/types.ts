// Domínio previdenciário — HentzPrev
// Tipos de dados para auditoria e simulação de aposentadoria (RGPS / INSS)

export type Sexo = 'M' | 'F'

/** Competência no formato AAAA-MM (ex.: "1995-07"). */
export type Competencia = string

export type TipoVinculo =
  | 'empregado'
  | 'contribuinte_individual'
  | 'facultativo'
  | 'domestico'
  | 'avulso'
  | 'segurado_especial'
  | 'outro'

/** Um salário de contribuição de uma competência específica (linha do CNIS). */
export interface SalarioContribuicao {
  competencia: Competencia
  /** Valor original informado no CNIS. */
  valor: number
  /** Origem do dado (qual documento/vínculo). */
  origem?: string
  /** Indicador do CNIS (ex.: "PREC-MENOR-MIN", "EXT-EXTEMP"). */
  indicadores?: string[]
}

/** Vínculo trabalhista/previdenciário (empregos, contribuições individuais, etc.). */
export interface Vinculo {
  id: string
  empregador: string
  tipo: TipoVinculo
  /** Data de início (AAAA-MM-DD). */
  inicio: string
  /** Data de fim (AAAA-MM-DD) ou undefined se em aberto. */
  fim?: string
  origem?: string
  observacoes?: string
}

/** Dados do segurado. */
export interface Segurado {
  nome: string
  cpf?: string
  nit?: string
  sexo: Sexo
  /** Data de nascimento (AAAA-MM-DD). */
  dataNascimento: string
}

/** Conjunto completo de dados de um caso previdenciário. */
export interface CasoPrevidenciario {
  segurado: Segurado
  vinculos: Vinculo[]
  salarios: SalarioContribuicao[]
  /** Data de entrada do requerimento / data da simulação (AAAA-MM-DD). */
  dataSimulacao: string
}

export interface DuracaoTempo {
  anos: number
  meses: number
  dias: number
  /** Total em dias (base 30 dias/mês, 360 dias/ano — padrão previdenciário). */
  totalDias: number
  /** Total em meses fracionário. */
  totalMeses: number
}

/** Fator de correção monetária de salários de contribuição, por competência. */
export type TabelaCorrecao = Record<Competencia, number>

export type NomeRegra =
  | 'idade_permanente'
  | 'transicao_pontos'
  | 'transicao_idade_progressiva'
  | 'transicao_pedagio_50'
  | 'transicao_pedagio_100'

export interface ResultadoRegra {
  regra: NomeRegra
  titulo: string
  elegivel: boolean
  /** Descrição textual dos requisitos e do que falta. */
  detalhes: string[]
  /** Requisitos avaliados (nome → { exigido, alcancado, atende }). */
  requisitos: RequisitoAvaliado[]
  /** Coeficiente aplicado sobre o salário-de-benefício (0..1+). */
  coeficiente: number
  /** Renda mensal inicial estimada (SB × coeficiente). */
  rmi: number
}

export interface RequisitoAvaliado {
  nome: string
  exigido: string
  alcancado: string
  atende: boolean
}

export interface ResultadoSimulacao {
  tempoContribuicao: DuracaoTempo
  carencia: number
  idadeAnos: number
  idadeMeses: number
  salarioBeneficio: number
  /** Média dos salários de contribuição corrigidos usados no SB. */
  competenciasConsideradas: number
  regras: ResultadoRegra[]
  /** Melhor regra elegível (maior RMI), se houver. */
  melhorRegra?: ResultadoRegra
  alertas: string[]
}
