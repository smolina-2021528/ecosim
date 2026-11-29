
import { describe, expect, it } from 'vitest'
import { advanceSimulation } from './SimulationEngine'
import { createInitialState } from '../../domain/ecosystem/ecosystemState'
import type { Species } from '../../domain/ecosystem/species'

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

function initialState() {
  return createInitialState(species, [
    { speciesId: 'grass', quantity: 100 },
    { speciesId: 'rabbit', quantity: 80 },
    { speciesId: 'fox', quantity: 12 }
  ])
}

function quantity(
  state: ReturnType<typeof initialState>,
  speciesId: string
): number {
  const population = state.populations.find(
    item => item.speciesId === speciesId
  )

  if (!population) {
    throw new Error('Population missing in test')
  }

  return population.quantity
}

describe('advanceSimulation', () => {
  it('advances the simulation by one day', () => {
    const result = advanceSimulation(
      initialState(), species, vegetation, 1
    )

    expect(result.day).toBe(1)
  })

  it('increases vegetation biomass', () => {
    const result = advanceSimulation(
      initialState(), species, vegetation, 1
    )

    expect(quantity(result, 'grass')).toBeGreaterThan(100)
    expect(quantity(result, 'grass')).toBeLessThan(1000)
  })

  it('keeps animal populations unchanged', () => {
    const result = advanceSimulation(
      initialState(), species, vegetation, 1
    )

    expect(quantity(result, 'rabbit')).toBe(80)
    expect(quantity(result, 'fox')).toBe(12)
  })

  it('does not modify the original state', () => {
    const original = initialState()

    const result = advanceSimulation(
      original, species, vegetation, 1
    )

    expect(original.day).toBe(0)
    expect(quantity(original, 'grass')).toBe(100)
    expect(result).not.toBe(original)
    expect(result.populations).not.toBe(original.populations)

    result.populations[1].quantity = 50

    expect(quantity(original, 'rabbit')).toBe(80)
  })

  it('produces equivalent results with multiple steps', () => {
    const original = initialState()

    const oneStep = advanceSimulation(
      original, species, vegetation, 2
    )

    const dayOne = advanceSimulation(
      original, species, vegetation, 1
    )

    const dayTwo = advanceSimulation(
      dayOne, species, vegetation, 1
    )

    expect(dayTwo.day).toBe(2)
    expect(quantity(dayTwo, 'grass')).toBeCloseTo(
      quantity(oneStep, 'grass'), 9
    )
  })

  it('rejects invalid time steps', () => {
    for (const delta of [0, -1, NaN, Infinity]) {
      expect(() =>
        advanceSimulation(
          initialState(), species, vegetation, delta
        )
      ).toThrow('Time step must be positive and finite')
    }
  })

  it('rejects an unknown vegetation species', () => {
    expect(() =>
      advanceSimulation(
        initialState(),
        species,
        { ...vegetation, speciesId: 'unknown' },
        1
      )
    ).toThrow('Vegetation species not found')
  })

  it('rejects an animal as vegetation', () => {
    expect(() =>
      advanceSimulation(
        initialState(),
        species,
        { ...vegetation, speciesId: 'rabbit' },
        1
      )
    ).toThrow('Growth model requires a biomass producer')
  })

  it('rejects missing vegetation population', () => {
    const state = initialState()

    const incompleteState = {
      ...state,
      populations: state.populations.filter(
        item => item.speciesId !== 'grass'
      )
    }

    expect(() =>
      advanceSimulation(
        incompleteState, species, vegetation, 1
      )
    ).toThrow('Vegetation population not found')
  })

  it('rejects invalid growth parameters', () => {
    expect(() =>
      advanceSimulation(
        initialState(),
        species,
        { ...vegetation, carryingCapacity: 0 },
        1
      )
    ).toThrow('Carrying capacity must be positive')
  })
})
