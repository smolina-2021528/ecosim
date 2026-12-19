
import { describe, expect, it } from 'vitest'
import { buildPopulationSeries } from './populationSeries'
import { createInitialState } from '../../domain/ecosystem/ecosystemState'
import { runSimulation } from '../../simulation/engine/SimulationRunner'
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

function createHistory() {
  const initialState = createInitialState(species, [
    { speciesId: 'grass', quantity: 100 },
    { speciesId: 'rabbit', quantity: 80 },
    { speciesId: 'fox', quantity: 12 }
  ])

  return runSimulation({
    initialState,
    species,
    vegetation: {
      speciesId: 'grass',
      growthRate: 0.2,
      carryingCapacity: 1000
    },
    steps: 10,
    stepDays: 1
  }).history
}

describe('buildPopulationSeries', () => {
  it('extracts all simulated days', () => {
    const points = buildPopulationSeries(
      createHistory(),
      'grass'
    )

    expect(points).toHaveLength(11)
    expect(points[0]).toEqual({ x: 0, y: 100 })
    expect(points[10].x).toBe(10)
  })

  it('uses actual simulation values', () => {
    const history = createHistory()
    const points = buildPopulationSeries(
      history,
      'grass'
    )

    expect(points[5].y).toBe(
      history[5].populations[0].quantity
    )

    expect(points[10].y).toBeGreaterThan(points[0].y)
  })

  it('preserves the original history', () => {
    const history = createHistory()
    const original = structuredClone(history)

    buildPopulationSeries(history, 'grass')

    expect(history).toEqual(original)
  })

  it('rejects missing species', () => {
    expect(() =>
      buildPopulationSeries(createHistory(), 'wolf')
    ).toThrow('Population not found for species: wolf')
  })

  it('rejects non-increasing time values', () => {
    const history = createHistory()
    history[1].day = history[0].day

    expect(() =>
      buildPopulationSeries(history, 'grass')
    ).toThrow('History days must be finite and strictly increasing')
  })

  it('rejects invalid population values', () => {
    const history = createHistory()
    history[2].populations[0].quantity = Infinity

    expect(() =>
      buildPopulationSeries(history, 'grass')
    ).toThrow('Population quantity must be non-negative')
  })
})
