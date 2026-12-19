
import { describe, expect, it } from 'vitest'

import {
  DEFAULT_EXPERIMENT,
  runVegetationExperiment,
  validateExperiment
} from './vegetationExperiment'

describe('VegetationExperiment', () => {
  it('runs the default experiment', () => {
    const result = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    expect(result.finalState.day).toBe(30)
    expect(result.history).toHaveLength(31)
    expect(result.points).toHaveLength(31)
  })

  it('returns the expected logistic result', () => {
    const result = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    expect(
      result.points[30].y
    ).toBeCloseTo(978.18, 1)
  })

  it('responds to a different growth rate', () => {
    const slower = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      growthRate: 0.1
    })

    const faster = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      growthRate: 0.4
    })

    expect(
      faster.points[30].y
    ).toBeGreaterThan(slower.points[30].y)
  })

  it('responds to a different carrying capacity', () => {
    const lower = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      carryingCapacity: 500
    })

    const higher = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      carryingCapacity: 1500
    })

    expect(
      higher.points[30].y
    ).toBeGreaterThan(lower.points[30].y)
  })

  it('allows initial biomass above carrying capacity', () => {
    const result = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      initialBiomass: 1500,
      carryingCapacity: 1000
    })

    expect(result.points[1].y).toBeLessThan(1500)
    expect(result.points[1].y).toBeGreaterThan(1000)
  })

  it('keeps zero biomass at zero', () => {
    const result = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      initialBiomass: 0
    })

    expect(
      result.points.every(point => point.y === 0)
    ).toBe(true)
  })

  it('rejects invalid parameter ranges', () => {
    expect(() =>
      validateExperiment({
        ...DEFAULT_EXPERIMENT,
        growthRate: -0.1
      })
    ).toThrow('growthRate must be between')

    expect(() =>
      validateExperiment({
        ...DEFAULT_EXPERIMENT,
        carryingCapacity: 0
      })
    ).toThrow('carryingCapacity must be between')
  })

  it('rejects fractional simulation durations', () => {
    expect(() =>
      runVegetationExperiment({
        ...DEFAULT_EXPERIMENT,
        durationDays: 4.5
      })
    ).toThrow('durationDays must be an integer')
  })

  it('does not modify the experiment configuration', () => {
    const config = { ...DEFAULT_EXPERIMENT }
    const original = { ...config }

    runVegetationExperiment(config)

    expect(config).toEqual(original)
  })

  it('produces reproducible results', () => {
    const first = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    const second = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    expect(first.points).toEqual(second.points)
  })
})
