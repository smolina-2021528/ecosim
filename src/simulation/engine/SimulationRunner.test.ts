
import { describe, expect, it } from 'vitest'
import { createInitialState } from '../../domain/ecosystem/ecosystemState'
import type { Species } from '../../domain/ecosystem/species'
import { runSimulation } from './SimulationRunner'

const species: Species[] = [
  {
    id: 'grass',
    name: 'Grass',
    trophicLevel: 'producer',
    populationUnit: 'biomass'
  },
  {
    id: 'rabbit',
    name: 'Rabbit',
    trophicLevel: 'herbivore',
    populationUnit: 'individuals'
  },
  {
    id: 'fox',
    name: 'Fox',
    trophicLevel: 'predator',
    populationUnit: 'individuals'
  }
]

const vegetation = {
  speciesId: 'grass',
  growthRate: 0.2,
  carryingCapacity: 1000
}

function createScenario() {
  return createInitialState(species, [
    { speciesId: 'grass', quantity: 100 },
    { speciesId: 'rabbit', quantity: 80 },
    { speciesId: 'fox', quantity: 12 }
  ])
}

describe('runSimulation', () => {
  it('records initial state and every step', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation,
      steps: 10,
      stepDays: 1
    })

    expect(result.history).toHaveLength(11)
    expect(result.history[0].day).toBe(0)
    expect(result.history[10].day).toBe(10)
  })

  it('returns the final simulation state', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation,
      steps: 5,
      stepDays: 1
    })

    expect(result.finalState.day).toBe(5)
    expect(result.finalState).toEqual(result.history[5])
  })

  it('supports fractional time intervals', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation,
      steps: 4,
      stepDays: 0.5
    })

    expect(result.finalState.day).toBe(2)
    expect(result.history).toHaveLength(5)
  })

  it('does not advance when steps is zero', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation,
      steps: 0,
      stepDays: 1
    })

    expect(result.history).toHaveLength(1)
    expect(result.finalState.day).toBe(0)
  })


  it('preserves the original initial state', () => {
    const original = createScenario()

    const result = runSimulation({
      initialState: original,
      species,
      vegetation,
      steps: 5,
      stepDays: 1
    })

    expect(original.day).toBe(0)
    expect(original.populations[0].quantity).toBe(100)

    expect(result.initialState).toEqual(original)
    expect(result.initialState).not.toBe(original)
  })

  it('creates independent history snapshots', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation,
      steps: 3,
      stepDays: 1
    })

    const dayZeroBiomass =
      result.history[0].populations[0].quantity

    result.history[1].populations[0].quantity = 999

    expect(
      result.history[0].populations[0].quantity
    ).toBe(dayZeroBiomass)

    expect(
      result.history[2].populations[0].quantity
    ).not.toBe(999)

    expect(
      result.finalState.populations[0].quantity
    ).not.toBe(999)
  })

  it('produces reproducible results', () => {
    const config = {
      initialState: createScenario(),
      species,
      vegetation,
      steps: 10,
      stepDays: 1
    }

    const firstRun = runSimulation(config)
    const secondRun = runSimulation(config)

    expect(firstRun.history).toEqual(secondRun.history)
  })

  it('keeps animal populations unchanged', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation,
      steps: 10,
      stepDays: 1
    })

    for (const state of result.history) {
      expect(
        state.populations.find(
          item => item.speciesId === 'rabbit'
        )?.quantity
      ).toBe(80)

      expect(
        state.populations.find(
          item => item.speciesId === 'fox'
        )?.quantity
      ).toBe(12)
    }
  })

  it('rejects invalid step counts', () => {
    for (const steps of [-1, 1.5, NaN, Infinity, 10001]) {
      expect(() =>
        runSimulation({
          initialState: createScenario(),
          species,
          vegetation,
          steps,
          stepDays: 1
        })
      ).toThrow('Steps must be an integer')
    }
  })

  it('rejects invalid step durations', () => {
    for (const stepDays of [0, -1, NaN, Infinity]) {
      expect(() =>
        runSimulation({
          initialState: createScenario(),
          species,
          vegetation,
          steps: 5,
          stepDays
        })
      ).toThrow(
        'Step duration must be positive and finite'
      )
    }
  })
})


const coupledVegetation = {
  ...vegetation,

  herbivore: {
    speciesId: 'rabbit',
    consumptionRate: 0.001,
    conversionRate: 0.05,
    mortalityRate: 0.02
  }
}

describe('runSimulation with herbivore interaction', () => {
  it('records coupled population evolution over time', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation: coupledVegetation,
      steps: 30,
      stepDays: 1
    })

    expect(result.history).toHaveLength(31)
    expect(result.finalState.day).toBe(30)

    const initialVegetation =
      result.initialState.populations.find(
        item => item.speciesId === 'grass'
      )!.quantity

    const finalVegetation =
      result.finalState.populations.find(
        item => item.speciesId === 'grass'
      )!.quantity

    const initialHerbivores =
      result.initialState.populations.find(
        item => item.speciesId === 'rabbit'
      )!.quantity

    const finalHerbivores =
      result.finalState.populations.find(
        item => item.speciesId === 'rabbit'
      )!.quantity

    expect(finalVegetation)
      .not.toBe(initialVegetation)

    expect(finalHerbivores)
      .not.toBe(initialHerbivores)

    expect(result.finalState)
      .toEqual(result.history[30])
  })

  it('preserves valid populations throughout the history', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation: coupledVegetation,
      steps: 100,
      stepDays: 1
    })

    for (const state of result.history) {
      for (const population of state.populations) {
        expect(Number.isFinite(population.quantity))
          .toBe(true)

        expect(population.quantity)
          .toBeGreaterThanOrEqual(0)
      }

      expect(
        state.populations.find(
          item => item.speciesId === 'fox'
        )?.quantity
      ).toBe(12)
    }
  })

  it('produces reproducible coupled simulations', () => {
    const config = {
      initialState: createScenario(),
      species,
      vegetation: coupledVegetation,
      steps: 30,
      stepDays: 1
    }

    const first = runSimulation(config)
    const second = runSimulation(config)

    expect(first).toEqual(second)
  })

  it('supports fractional time intervals in coupled simulations', () => {
    const result = runSimulation({
      initialState: createScenario(),
      species,
      vegetation: coupledVegetation,
      steps: 20,
      stepDays: 0.5
    })

    expect(result.finalState.day).toBe(10)
    expect(result.history).toHaveLength(21)

    expect(
      result.finalState.populations.find(
        item => item.speciesId === 'rabbit'
      )?.quantity
    ).not.toBe(80)
  })

  it('preserves independent coupled history snapshots', () => {
    const original = createScenario()

    const result = runSimulation({
      initialState: original,
      species,
      vegetation: coupledVegetation,
      steps: 3,
      stepDays: 1
    })

    const finalSnapshot =
      result.finalState.populations.map(
        item => ({ ...item })
      )

    const secondSnapshot =
      result.history[2].populations.map(
        item => ({ ...item })
      )

    result.history[1].populations[1].quantity = 999

    expect(original.populations[1].quantity)
      .toBe(80)

    expect(result.history[2].populations)
      .toEqual(secondSnapshot)

    expect(result.finalState.populations)
      .toEqual(finalSnapshot)

    expect(result.initialState).toEqual(original)
  })
})
