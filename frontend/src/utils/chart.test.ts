import { describe, expect, it } from 'vitest'
import { paceAxis } from './chart'

describe('paceAxis', () => {
  it('cria marcas redondas ao redor de um único valor', () => {
    expect(paceAxis([345])).toEqual({ domain: [330, 360], ticks: [330, 345, 360] })
  })

  it('usa passo de 15 s para faixas estreitas', () => {
    const axis = paceAxis([330, 400])
    expect(axis.domain).toEqual([315, 420])
    expect(axis.ticks).toHaveLength(8)
  })

  it('usa passo de 30 s para faixas amplas', () => {
    const axis = paceAxis([300, 420])
    expect(axis.domain).toEqual([270, 450])
    expect(axis.ticks).toEqual([270, 300, 330, 360, 390, 420, 450])
  })
})
