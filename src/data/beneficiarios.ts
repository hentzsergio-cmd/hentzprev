import type { CasoPrevidenciario } from '../domain/types'

const CHAVE = 'hentzprev.beneficiarios.v1'

/** Beneficiário cadastrado e persistido no navegador (localStorage). */
export interface Beneficiario {
  id: string
  /** ISO da última atualização. */
  atualizadoEm: string
  caso: CasoPrevidenciario
}

/** Caso em branco — usado ao cadastrar um novo beneficiário. */
export const casoVazio: CasoPrevidenciario = {
  segurado: { nome: '', cpf: '', nit: '', sexo: 'M', dataNascimento: '' },
  vinculos: [],
  salarios: [],
  dataSimulacao: new Date().toISOString().slice(0, 10),
}

export function novoId(): string {
  return `ben-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function listarBeneficiarios(): Beneficiario[] {
  try {
    const raw = localStorage.getItem(CHAVE)
    if (!raw) return []
    const arr = JSON.parse(raw) as Beneficiario[]
    if (!Array.isArray(arr)) return []
    return arr.sort((a, b) => a.caso.segurado.nome.localeCompare(b.caso.segurado.nome, 'pt-BR'))
  } catch {
    return []
  }
}

function persistir(lista: Beneficiario[]): void {
  localStorage.setItem(CHAVE, JSON.stringify(lista))
}

/** Cria ou atualiza um beneficiário e devolve a lista atualizada. */
export function salvarBeneficiario(id: string, caso: CasoPrevidenciario): Beneficiario[] {
  const lista = listarBeneficiarios()
  const registro: Beneficiario = { id, caso, atualizadoEm: new Date().toISOString() }
  const idx = lista.findIndex((b) => b.id === id)
  if (idx >= 0) lista[idx] = registro
  else lista.push(registro)
  persistir(lista)
  return listarBeneficiarios()
}

/** Remove um beneficiário e devolve a lista atualizada. */
export function excluirBeneficiario(id: string): Beneficiario[] {
  const lista = listarBeneficiarios().filter((b) => b.id !== id)
  persistir(lista)
  return lista
}
