import { describe, expect, it } from 'vitest'
import { filtersFromParams, filtersToParams, hasActiveFilters } from './runFilters'

describe('filtros na URL', () => {
  it('lê os filtros dos parâmetros', () => {
    const filters = filtersFromParams(new URLSearchParams('search=parque&page=2&direction=asc&locationId=1'))
    expect(filters.search).toBe('parque')
    expect(filters.page).toBe(2)
    expect(filters.direction).toBe('asc')
    expect(hasActiveFilters(filters)).toBe(true)
  })

  it('só grava na URL o que difere do padrão', () => {
    const filters = filtersFromParams(new URLSearchParams('search=parque&page=2&direction=asc&locationId=1'))
    expect(filtersToParams(filters).toString()).toBe('search=parque&locationId=1&direction=asc&page=2')
    expect(filtersToParams(filtersFromParams(new URLSearchParams(''))).toString()).toBe('')
  })

  it('corrige página inválida e ordenação desconhecida', () => {
    expect(filtersFromParams(new URLSearchParams('page=-3')).page).toBe(0)
    expect(filtersFromParams(new URLSearchParams('page=abc')).page).toBe(0)
    expect(filtersFromParams(new URLSearchParams('direction=xyz')).direction).toBe('desc')
  })

  it('não considera ordenação nem página como filtro ativo', () => {
    expect(hasActiveFilters(filtersFromParams(new URLSearchParams('direction=asc&page=3')))).toBe(false)
  })
})
