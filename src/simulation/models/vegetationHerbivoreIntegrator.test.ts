
import { describe, expect, it } from 'vitest'

import {
  integrateVegetationHerbivore
} from './vegetationHerbivoreIntegrator'

import {
  type VegetationHerbivoreState,
  type VegetationHerbivoreParameters
} from './vegetationHerbivore'

import { logisticGrowth } from './logisticGrowth'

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

describe('integrateVegetationHerbivore', () => {
  it('preserves populations when the time step is zero', () => {
    const result = integrateVegetationHerbivore(
      state,
      parameters,
      0
    )

    expect(result).toEqual(state)
    expect(result).not.toBe(state)
  })

  it('approximates analytical logistic growth without herbivores', () => {
    const initialState = {
      vegetationBiomass: 100,
      herbivorePopulation: 0
    }

    const result = integrateVegetationHerbivore(
      initialState,
      parameters,
      0.1
    )

    const expected = logisticGrowth(
      100,
      parameters.growthRate,
      parameters.carryingCapacity,
      0.1
    )

    expect(result.vegetationBiomass)
      .toBeCloseTo(expected, 5)

    expect(result.herbivorePopulation).toBe(0)
  })

  it('approximates analytical mortality without vegetation', () => {
    const result = integrateVegetationHerbivore(
      {
        vegetationBiomass: 0,
        herbivorePopulation: 80
      },
      parameters,
      1
    )

    const expected =
      80 * Math.exp(-parameters.mortalityRate)

    expect(result.vegetationBiomass).toBe(0)

    expect(result.herbivorePopulation)
      .toBeCloseTo(expected, 6)
  })

  it('preserves the coexistence equilibrium', () => {
    const equilibrium = {
      vegetationBiomass: 400,
      herbivorePopulation: 120
    }

    const result = integrateVegetationHerbivore(
      equilibrium,
      parameters,
      1
    )

    expect(result.vegetationBiomass)
      .toBeCloseTo(400, 10)

    expect(result.herbivorePopulation)
      .toBeCloseTo(120, 10)
  })

  it('preserves empty populations', () => {
    const result = integrateVegetationHerbivore(
      {
        vegetationBiomass: 0,
        herbivorePopulation: 0
      },
      parameters,
      1
    )

    expect(result).toEqual({
      vegetationBiomass: 0,
      herbivorePopulation: 0
    })
  })

  it('advances both coupled populations', () => {
    const result = integrateVegetationHerbivore(
      state,
      parameters,
      1
    )

    expect(result.vegetationBiomass)
      .toBeGreaterThan(state.vegetationBiomass)

    expect(result.herbivorePopulation)
      .toBeGreaterThan(state.herbivorePopulation)

    expect(result.vegetationBiomass)
      .toBeLessThan(parameters.carryingCapacity)
  })

  
    it('matches an independent RK4 reference for a coupled step', () => {
        const result = integrateVegetationHerbivore(
    {
      vegetationBiomass: 1,
      herbivorePopulation: 1
    },
    {
      growthRate: 0,
      carryingCapacity: 10,
      consumptionRate: 1,
      conversionRate: 1,
      mortalityRate: 0
    },
    1
  )

  expect(result.vegetationBiomass)
    .toBeCloseTo(0.2532958984375, 10)

  expect(result.herbivorePopulation)
    .toBeCloseTo(1.7467041015625, 10)
})


  it('reduces numerical error when the time step decreases', () => {
    const initialState = {
      vegetationBiomass: 100,
      herbivorePopulation: 0
    }

    const exact = logisticGrowth(
      100,
      parameters.growthRate,
      parameters.carryingCapacity,
      10
    )

    let coarse = { ...initialState }

    for (let i = 0; i < 5; i++) {
      coarse = integrateVegetationHerbivore(
        coarse,
        parameters,
        2
      )
    }

    let fine = { ...initialState }

    for (let i = 0; i < 10; i++) {
      fine = integrateVegetationHerbivore(
        fine,
        parameters,
        1
      )
    }

    const coarseError = Math.abs(
      coarse.vegetationBiomass - exact
    )

    const fineError = Math.abs(
      fine.vegetationBiomass - exact
    )

    expect(fineError).toBeLessThan(coarseError)
    expect(fineError).toBeLessThan(0.1)
  })

  it('preserves non-negative populations over repeated valid steps', () => {
    let current = { ...state }

    for (let i = 0; i < 100; i++) {
      current = integrateVegetationHerbivore(
        current,
        parameters,
        1
      )

      expect(current.vegetationBiomass)
        .toBeGreaterThanOrEqual(0)

      expect(current.herbivorePopulation)
        .toBeGreaterThanOrEqual(0)

      expect(
        Number.isFinite(current.vegetationBiomass)
      ).toBe(true)

      expect(
        Number.isFinite(current.herbivorePopulation)
      ).toBe(true)
    }
  })

  it('rejects a time step that produces negative intermediate populations', () => {
    expect(() =>
      integrateVegetationHerbivore(
        {
          vegetationBiomass: 0,
          herbivorePopulation: 80
        },
        {
          ...parameters,
          mortalityRate: 1
        },
        10
      )
    ).toThrow('Reduce the time step')
  })

  it('rejects non-finite intermediate populations', () => {
  expect(() =>
    integrateVegetationHerbivore(
      {
        vegetationBiomass: 0,
        herbivorePopulation: 80
      },
      {
        ...parameters,
        mortalityRate: 1
      },
      Number.MAX_VALUE
    )
  ).toThrow('Reduce the time step')
})

  it('rejects invalid time steps', () => {
    for (const deltaDays of [
      -1,
      NaN,
      Infinity,
      -Infinity
    ]) {
      expect(() =>
        integrateVegetationHerbivore(
          state,
          parameters,
          deltaDays
        )
      ).toThrow('Time step must be non-negative and finite')
    }
  })

  it('rejects invalid initial populations', () => {
    expect(() =>
      integrateVegetationHerbivore(
        {
          ...state,
          vegetationBiomass: -100
        },
        parameters,
        1
      )
    ).toThrow()
  })

  it('rejects invalid parameters even when the time step is zero', () => {
    expect(() =>
      integrateVegetationHerbivore(
        state,
        {
          ...parameters,
          carryingCapacity: 0
        },
        0
      )
    ).toThrow()
  })

  it('produces deterministic results without mutating inputs', () => {
    const inputState = Object.freeze({ ...state })
    const inputParameters = Object.freeze({ ...parameters })

    const first = integrateVegetationHerbivore(
      inputState,
      inputParameters,
      1
    )

    const second = integrateVegetationHerbivore(
      inputState,
      inputParameters,
      1
    )

    expect(first).toEqual(second)
    expect(first).not.toBe(inputState)
    expect(inputState).toEqual(state)
    expect(inputParameters).toEqual(parameters)
  })
})
