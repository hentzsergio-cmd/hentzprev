import type { DuracaoTempo } from '../domain/types'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1 })

export function formatarBRL(v: number): string {
  return brl.format(Number.isFinite(v) ? v : 0)
}

export function formatarPercent(v: number): string {
  return pct.format(Number.isFinite(v) ? v : 0)
}

export function formatarDuracao(d: DuracaoTempo): string {
  return `${d.anos}a ${d.meses}m ${d.dias}d`
}

export function formatarCompetencia(c: string): string {
  const [a, m] = c.split('-')
  return `${m}/${a}`
}

export function formatarData(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('pt-BR')
}
