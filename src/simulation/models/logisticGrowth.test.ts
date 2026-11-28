
import { describe, expect, it } from 'vitest'
import { logisticGrowth } from './logisticGrowth'

describe('logisticGrowth', () => {
  it('increases biomass below carrying capacity', () => {
    const result = logisticGrowth(100, 0.2, 1000, 1)

    expect(result).toBeGreaterThan(100)
    expect(result).toBeLessThan(1000)
  })

  it('returns a known analytical result', () => {
    const result = logisticGrowth(
      50,
      Math.log(3),
      100,
      1
    )

    expect(result).toBeCloseTo(75, 10)
  })

  it('keeps biomass stable at carrying capacity', () => {
    const result = logisticGrowth(1000, 0.2, 1000, 5)

    expect(result).toBeCloseTo(1000, 10)
  })

  it('decreases biomass above carrying capacity', () => {
    const result = logisticGrowth(1200, 0.2, 1000, 1)

    expect(result).toBeLessThan(1200)
    expect(result).toBeGreaterThan(1000)
  })

  it('keeps zero biomass at zero', () => {
    expect(logisticGrowth(0, 0.2, 1000, 10)).toBe(0)
  })

  it('does not change biomass when growth rate is zero', () => {
    expect(logisticGrowth(100, 0, 1000, 10)).toBe(100)
  })

  it('does not change biomass when time is zero', () => {
    expect(logisticGrowth(100, 0.2, 1000, 0)).toBe(100)
  })

  it('produces the same result in one or two steps', () => {
    const oneStep = logisticGrowth(100, 0.2, 1000, 10)

    const firstStep = logisticGrowth(100, 0.2, 1000, 4)
    const secondStep = logisticGrowth(
      firstStep,
      0.2,
      1000,
      6
    )

    expect(secondStep).toBeCloseTo(oneStep, 9)
  })

  it('rejects negative biomass', () => {
    expect(() =>
      logisticGrowth(-10, 0.2, 1000, 1)
    ).toThrow('Biomass must be non-negative')
  })

  it('rejects invalid carrying capacity', () => {
    expect(() =>
      logisticGrowth(100, 0.2, 0, 1)
    ).toThrow('Carrying capacity must be positive')
  })

  it('rejects negative growth rates', () => {
    expect(() =>
      logisticGrowth(100, -0.2, 1000, 1)
    ).toThrow('Growth rate must be non-negative')
  })

  it('rejects negative time intervals', () => {
    expect(() =>
      logisticGrowth(100, 0.2, 1000, -1)
    ).toThrow('Time interval must be non-negative')
  })

  it('rejects non-finite inputs', () => {
    expect(() =>
      logisticGrowth(NaN, 0.2, 1000, 1)
    ).toThrow()

    expect(() =>
      logisticGrowth(100, Infinity, 1000, 1)
    ).toThrow()
  })
})
