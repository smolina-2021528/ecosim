
import { describe, expect, it } from 'vitest'

import {
  calculateVegetationHerbivoreRates,
  type VegetationHerbivoreState,
  type VegetationHerbivoreParameters
} from './vegetationHerbivore'

const state: VegetationHerbivoreState = {
  vegetationBiomass: 500,
  herbivorePopulation: 80
}

const parameters: VegetationHerbivoreParameters = {
  growthRate: 0.2,
  carryingCapacity: 1000,
  consumptionRate: 0.001,
  conversionRate: 0.05,
  mortalityRate: 0.02
}

describe('calculateVegetationHerbivoreRates', () => {
  it('returns known reference rates', () => {
    const result = calculateVegetationHerbivoreRates(
      state,
      parameters
    )

    expect(result.vegetationRate).toBeCloseTo(10, 10)
    expect(result.herbivoreRate).toBeCloseTo(0.4, 10)
  })

  it('reduces to logistic growth without herbivores', () => {
    const result = calculateVegetationHerbivoreRates(
      {
        ...state,
        herbivorePopulation: 0
      },
      parameters
    )

    expect(result.vegetationRate).toBeCloseTo(50, 10)
    expect(result.herbivoreRate).toBe(0)
  })

  it('applies natural mortality without vegetation', () => {
    const result = calculateVegetationHerbivoreRates(
      {
        ...state,
        vegetationBiomass: 0
      },
      parameters
    )

    expect(result.vegetationRate).toBe(0)
    expect(result.herbivoreRate).toBeCloseTo(-1.6, 10)
  })

  it('disables trophic interaction when consumption is zero', () => {
    const result = calculateVegetationHerbivoreRates(
      state,
      {
        ...parameters,
        consumptionRate: 0
      }
    )

    expect(result.vegetationRate).toBeCloseTo(50, 10)
    expect(result.herbivoreRate).toBeCloseTo(-1.6, 10)
  })

  it('allows consumption without herbivore growth when conversion is zero', () => {
    const result = calculateVegetationHerbivoreRates(
      state,
      {
        ...parameters,
        conversionRate: 0
      }
    )

    expect(result.vegetationRate).toBeCloseTo(10, 10)
    expect(result.herbivoreRate).toBeCloseTo(-1.6, 10)
  })

  it('removes natural mortality when mortality rate is zero', () => {
    const result = calculateVegetationHerbivoreRates(
      state,
      {
        ...parameters,
        mortalityRate: 0
      }
    )

    expect(result.herbivoreRate).toBeCloseTo(2, 10)
  })

  it('returns zero rates for empty populations', () => {
    const result = calculateVegetationHerbivoreRates(
      {
        vegetationBiomass: 0,
        herbivorePopulation: 0
      },
      parameters
    )

    expect(result.vegetationRate).toBe(0)
    expect(result.herbivoreRate).toBe(0)
  })

  it('allows vegetation decline under high consumption pressure', () => {
    const result = calculateVegetationHerbivoreRates(
      {
        ...state,
        herbivorePopulation: 200
      },
      parameters
    )

    expect(result.vegetationRate).toBeCloseTo(-50, 10)
  })

  it('decreases vegetation above carrying capacity without herbivores', () => {
    const result = calculateVegetationHerbivoreRates(
      {
        vegetationBiomass: 1200,
        herbivorePopulation: 0
      },
      parameters
    )

    expect(result.vegetationRate).toBeCloseTo(-48, 10)
    expect(result.herbivoreRate).toBe(0)
  })

  it('returns zero rates at a coexistence equilibrium', () => {
    const result = calculateVegetationHerbivoreRates(
      {
        vegetationBiomass: 400,
        herbivorePopulation: 120
      },
      parameters
    )

    expect(result.vegetationRate).toBeCloseTo(0, 10)
    expect(result.herbivoreRate).toBeCloseTo(0, 10)
  })

  it('produces deterministic results without modifying inputs', () => {
    const inputState = Object.freeze({ ...state })
    const inputParameters = Object.freeze({ ...parameters })

    const first = calculateVegetationHerbivoreRates(
      inputState,
      inputParameters
    )

    const second = calculateVegetationHerbivoreRates(
      inputState,
      inputParameters
    )

    expect(first).toEqual(second)
    expect(inputState).toEqual(state)
    expect(inputParameters).toEqual(parameters)
  })

  it('rejects invalid population values', () => {
    const keys = [
      'vegetationBiomass',
      'herbivorePopulation'
    ] as const

    for (const key of keys) {
      for (const value of [-1, NaN, Infinity, -Infinity]) {
        expect(() =>
          calculateVegetationHerbivoreRates(
            {
              ...state,
              [key]: value
            },
            parameters
          )
        ).toThrow()
      }
    }
  })

  it('rejects invalid rate parameters', () => {
    const keys = [
      'growthRate',
      'consumptionRate',
      'conversionRate',
      'mortalityRate'
    ] as const

    for (const key of keys) {
      for (const value of [-1, NaN, Infinity, -Infinity]) {
        expect(() =>
          calculateVegetationHerbivoreRates(
            state,
            {
              ...parameters,
              [key]: value
            }
          )
        ).toThrow()
      }
    }
  })

  it('rejects invalid carrying capacity', () => {
    for (const value of [0, -1, NaN, Infinity, -Infinity]) {
      expect(() =>
        calculateVegetationHerbivoreRates(
          state,
          {
            ...parameters,
            carryingCapacity: value
          }
        )
      ).toThrow()
    }
  })

  it('rejects non-finite calculated rates', () => {
    expect(() =>
      calculateVegetationHerbivoreRates(
        {
          vegetationBiomass: Number.MAX_VALUE,
          herbivorePopulation: 80
        },
        parameters
      )
    ).toThrow('Calculated rates must be finite')
  })
})
