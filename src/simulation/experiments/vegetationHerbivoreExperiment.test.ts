
import { describe, expect, it } from 'vitest'

import {
  COUPLED_EXPERIMENT_LIMITS,
  COUPLED_STEP_DAYS,
  DEFAULT_COUPLED_EXPERIMENT,
  runVegetationHerbivoreExperiment,
  validateCoupledExperiment
} from './vegetationHerbivoreExperiment'

import {
  DEFAULT_EXPERIMENT,
  runVegetationExperiment
} from './vegetationExperiment'

describe('VegetationHerbivoreExperiment', () => {
  it('runs the default coupled experiment', () => {
    const result = runVegetationHerbivoreExperiment(
      DEFAULT_COUPLED_EXPERIMENT
    )

    expect(result.initialState.day).toBe(0)
    expect(result.finalState.day).toBe(30)
    expect(result.history).toHaveLength(961)
    expect(result.vegetationPoints).toHaveLength(961)
    expect(result.herbivorePoints).toHaveLength(961)
  })

  it('matches independent numerical reference values', () => {
    const result = runVegetationHerbivoreExperiment(
      DEFAULT_COUPLED_EXPERIMENT
    )

    // Independent DOP853 reference solution.
    // Relative and absolute solver tolerances: 1e-12.
    const expectedBiomass = 575.12499653
    const expectedHerbivores = 74.00918481
    const tolerance = 1e-5

    const finalVegetation =
      result.vegetationPoints[
        result.vegetationPoints.length - 1
      ].y

    const finalHerbivores =
      result.herbivorePoints[
        result.herbivorePoints.length - 1
      ].y

    expect(
      Math.abs(finalVegetation - expectedBiomass)
    ).toBeLessThan(tolerance)

    expect(
      Math.abs(finalHerbivores - expectedHerbivores)
    ).toBeLessThan(tolerance)
  })

  it('uses the configured initial populations', () => {
    const result = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      initialBiomass: 350,
      initialHerbivorePopulation: 45
    })

    expect(result.vegetationPoints[0]).toEqual({
      x: 0,
      y: 350
    })

    expect(result.herbivorePoints[0]).toEqual({
      x: 0,
      y: 45
    })
  })

  it('initially increases vegetation and decreases herbivores', () => {
    const result = runVegetationHerbivoreExperiment(
      DEFAULT_COUPLED_EXPERIMENT
    )

    expect(result.vegetationPoints[1].y)
      .toBeGreaterThan(result.vegetationPoints[0].y)

    expect(result.herbivorePoints[1].y)
      .toBeLessThan(result.herbivorePoints[0].y)
  })

  it('responds to different consumption rates', () => {
    const lower = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      consumptionRate: 0.0005,
      durationDays: 1
    })

    const higher = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      consumptionRate: 0.002,
      durationDays: 1
    })

    expect(higher.vegetationPoints[32].y)
      .toBeLessThan(lower.vegetationPoints[32].y)

    expect(higher.herbivorePoints[32].y)
      .toBeGreaterThan(lower.herbivorePoints[32].y)
  })

  it('responds to different conversion rates', () => {
    const lower = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      conversionRate: 0.01,
      durationDays: 1
    })

    const higher = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      conversionRate: 0.1,
      durationDays: 1
    })

    expect(higher.herbivorePoints[32].y)
      .toBeGreaterThan(lower.herbivorePoints[32].y)
  })

  it('responds to different mortality rates', () => {
    const lower = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      mortalityRate: 0.01,
      durationDays: 1
    })

    const higher = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      mortalityRate: 0.2,
      durationDays: 1
    })

    expect(higher.herbivorePoints[32].y)
      .toBeLessThan(lower.herbivorePoints[32].y)
  })

  it('preserves the coexistence equilibrium', () => {
    const result = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      initialBiomass: 400,
      initialHerbivorePopulation: 120
    })

    for (const point of result.vegetationPoints) {
      expect(point.y).toBeCloseTo(400, 8)
    }

    for (const point of result.herbivorePoints) {
      expect(point.y).toBeCloseTo(120, 8)
    }
  })

  it('matches analytical logistic growth without herbivores', () => {
    const config = {
      ...DEFAULT_COUPLED_EXPERIMENT,
      initialHerbivorePopulation: 0
    }

    const result = runVegetationHerbivoreExperiment(
      config
    )

    const expectedBiomass =
      config.carryingCapacity /
      (
        1 +
        (
          config.carryingCapacity /
          config.initialBiomass - 1
        ) *
        Math.exp(
          -config.growthRate * config.durationDays
        )
      )

    const finalVegetation =
      result.vegetationPoints[
        result.vegetationPoints.length - 1
      ].y

    expect(
      Math.abs(finalVegetation - expectedBiomass)
    ).toBeLessThan(1e-5)

    expect(
      result.herbivorePoints.every(
        point => point.y === 0
      )
    ).toBe(true)
  })

  it('matches analytical herbivore decay without vegetation', () => {
    const config = {
      ...DEFAULT_COUPLED_EXPERIMENT,
      initialBiomass: 0
    }

    const result = runVegetationHerbivoreExperiment(
      config
    )

    const expectedHerbivores =
      config.initialHerbivorePopulation *
      Math.exp(
        -config.mortalityRate * config.durationDays
      )

    const finalHerbivores =
      result.herbivorePoints[
        result.herbivorePoints.length - 1
      ].y

    expect(
      Math.abs(finalHerbivores - expectedHerbivores)
    ).toBeLessThan(1e-5)

    expect(
      result.vegetationPoints.every(
        point => point.y === 0
      )
    ).toBe(true)
  })

  it('keeps both populations at zero when initially absent', () => {
    const result = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      initialBiomass: 0,
      initialHerbivorePopulation: 0
    })

    expect(
      result.vegetationPoints.every(
        point => point.y === 0
      )
    ).toBe(true)

    expect(
      result.herbivorePoints.every(
        point => point.y === 0
      )
    ).toBe(true)
  })

  it('preserves fractional herbivore populations', () => {
    const result = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      durationDays: 1
    })

    const population =
      result.herbivorePoints[32].y

    expect(population).toBeGreaterThan(0)
    expect(Number.isInteger(population)).toBe(false)
  })

  it('preserves the static predator population', () => {
    const result = runVegetationHerbivoreExperiment(
      DEFAULT_COUPLED_EXPERIMENT
    )

    for (const state of result.history) {
      const predator = state.populations.find(
        population => population.speciesId === 'fox'
      )

      expect(predator?.quantity).toBe(12)
    }
  })

  it('aligns both population series with the simulation history', () => {
    const result = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      durationDays: 2
    })

    result.history.forEach((state, index) => {
      const vegetation = state.populations.find(
        population => population.speciesId === 'grass'
      )

      const herbivore = state.populations.find(
        population => population.speciesId === 'rabbit'
      )

      expect(state.day).toBe(
        index * COUPLED_STEP_DAYS
      )

      expect(result.vegetationPoints[index]).toEqual({
        x: state.day,
        y: vegetation?.quantity
      })

      expect(result.herbivorePoints[index]).toEqual({
        x: state.day,
        y: herbivore?.quantity
      })
    })

    expect(result.history[0])
      .toEqual(result.initialState)

    expect(result.history[result.history.length - 1])
      .toEqual(result.finalState)
  })

  it('supports the minimum experiment duration', () => {
    const result = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      durationDays: 1
    })

    expect(result.finalState.day).toBe(1)
    expect(result.history).toHaveLength(33)
  })

  it('supports the maximum experiment duration', () => {
    const result = runVegetationHerbivoreExperiment({
      ...DEFAULT_COUPLED_EXPERIMENT,
      durationDays: 120
    })

    expect(result.finalState.day).toBe(120)
    expect(result.history).toHaveLength(3841)
  })

  it('handles a challenging configuration within the limits', () => {
    const result = runVegetationHerbivoreExperiment({
      initialBiomass: 2000,
      initialHerbivorePopulation: 250,
      growthRate: 1,
      carryingCapacity: 100,
      consumptionRate: 0.003,
      conversionRate: 0.1,
      mortalityRate: 0.5,
      durationDays: 120
    })

    expect(result.finalState.day).toBe(120)

    expect(
      result.vegetationPoints[1].y
    ).toBeLessThan(2000)

    for (const point of [
      ...result.vegetationPoints,
      ...result.herbivorePoints
    ]) {
      expect(Number.isFinite(point.y)).toBe(true)
      expect(point.y).toBeGreaterThanOrEqual(0)
    }
  })

  it('accepts parameter boundaries', () => {
    for (const key of Object.keys(
      COUPLED_EXPERIMENT_LIMITS
    ) as Array<keyof typeof COUPLED_EXPERIMENT_LIMITS>) {
      const limits = COUPLED_EXPERIMENT_LIMITS[key]

      expect(() =>
        validateCoupledExperiment({
          ...DEFAULT_COUPLED_EXPERIMENT,
          [key]: limits.min
        })
      ).not.toThrow()

      expect(() =>
        validateCoupledExperiment({
          ...DEFAULT_COUPLED_EXPERIMENT,
          [key]: limits.max
        })
      ).not.toThrow()
    }
  })

  it('rejects parameters outside their allowed ranges', () => {
    for (const key of Object.keys(
      COUPLED_EXPERIMENT_LIMITS
    ) as Array<keyof typeof COUPLED_EXPERIMENT_LIMITS>) {
      const limits = COUPLED_EXPERIMENT_LIMITS[key]

      expect(() =>
        validateCoupledExperiment({
          ...DEFAULT_COUPLED_EXPERIMENT,
          [key]: limits.min - 1
        })
      ).toThrow(`${key} must be between`)

      expect(() =>
        validateCoupledExperiment({
          ...DEFAULT_COUPLED_EXPERIMENT,
          [key]: limits.max + 1
        })
      ).toThrow(`${key} must be between`)
    }
  })

  it('rejects non-finite parameter values', () => {
    for (const key of Object.keys(
      COUPLED_EXPERIMENT_LIMITS
    ) as Array<keyof typeof COUPLED_EXPERIMENT_LIMITS>) {
      for (const value of [NaN, Infinity, -Infinity]) {
        expect(() =>
          validateCoupledExperiment({
            ...DEFAULT_COUPLED_EXPERIMENT,
            [key]: value
          })
        ).toThrow(`${key} must be between`)
      }
    }
  })

  it('rejects fractional initial herbivore counts', () => {
    expect(() =>
      runVegetationHerbivoreExperiment({
        ...DEFAULT_COUPLED_EXPERIMENT,
        initialHerbivorePopulation: 80.5
      })
    ).toThrow(
      'initialHerbivorePopulation must be an integer'
    )
  })

  it('rejects fractional experiment durations', () => {
    expect(() =>
      runVegetationHerbivoreExperiment({
        ...DEFAULT_COUPLED_EXPERIMENT,
        durationDays: 10.5
      })
    ).toThrow('durationDays must be an integer')
  })

  it('does not modify the experiment configuration', () => {
    const config = Object.freeze({
      ...DEFAULT_COUPLED_EXPERIMENT
    })

    const original = { ...config }

    runVegetationHerbivoreExperiment(config)

    expect(config).toEqual(original)
  })

  it('produces deterministic results', () => {
    const first = runVegetationHerbivoreExperiment(
      DEFAULT_COUPLED_EXPERIMENT
    )

    const second = runVegetationHerbivoreExperiment(
      DEFAULT_COUPLED_EXPERIMENT
    )

    expect(first).toEqual(second)
  })

  it('preserves the original vegetation experiment behavior', () => {
    const before = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    runVegetationHerbivoreExperiment(
      DEFAULT_COUPLED_EXPERIMENT
    )

    const after = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    expect(after).toEqual(before)
    expect(after.history).toHaveLength(31)
    expect(after.points[30].y)
      .toBeCloseTo(978.18, 1)
  })
})
