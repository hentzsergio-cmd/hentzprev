import type { CasoPrevidenciario, SalarioContribuicao, Vinculo } from '../domain/types'

// Gera salários mensais fictícios entre duas competências (para demonstração).
function gerarSalarios(inicio: string, fim: string, valor: number, origem: string): SalarioContribuicao[] {
  const out: SalarioContribuicao[] = []
  let [y, m] = inicio.split('-').map(Number)
  const [fy, fm] = fim.split('-').map(Number)
  while (y < fy || (y === fy && m <= fm)) {
    out.push({ competencia: `${y}-${String(m).padStart(2, '0')}`, valor, origem })
    m++
    if (m > 12) {
      m = 1
      y++
    }
  }
  return out
}

const vinculos: Vinculo[] = [
  {
    id: 'v1',
    empregador: 'Metalúrgica Exemplo Ltda',
    tipo: 'empregado',
    inicio: '1985-03-01',
    fim: '1998-12-31',
    origem: 'CTPS',
  },
  {
    id: 'v2',
    empregador: 'Comércio Exemplo ME',
    tipo: 'contribuinte_individual',
    inicio: '1999-01-01',
    fim: '2012-06-30',
    origem: 'CNIS',
  },
  {
    id: 'v3',
    empregador: 'Sérgio Hentz - Firma Individual',
    tipo: 'contribuinte_individual',
    inicio: '2012-07-01',
    fim: '2026-07-31',
    origem: 'CNPJ / Simples',
  },
]

const salarios: SalarioContribuicao[] = [
  ...gerarSalarios('1994-07', '1998-12', 900, 'CTPS/CNIS'),
  ...gerarSalarios('1999-01', '2012-06', 1800, 'CNIS'),
  ...gerarSalarios('2012-07', '2026-07', 3200, 'CNIS Projetado'),
]

/** Caso de demonstração — substituído pelos dados reais ao importar os PDFs. */
export const casoExemplo: CasoPrevidenciario = {
  segurado: {
    nome: 'Sérgio Luis Hentz (exemplo)',
    cpf: '056.192.738-30',
    nit: '113.74303.77-6',
    sexo: 'M',
    dataNascimento: '1962-05-10',
  },
  vinculos,
  salarios,
  dataSimulacao: '2026-07-31',
}
