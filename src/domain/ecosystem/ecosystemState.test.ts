
import { describe, expect, it } from 'vitest'
import { createInitialState } from './ecosystemState'
import type { Species } from './species'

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

const validPopulations = [
  { speciesId: 'grass', quantity: 500 },
  { speciesId: 'rabbit', quantity: 80 },
  { speciesId: 'fox', quantity: 12 }
]

describe('createInitialState', () => {
  it('creates a valid state at day zero', () => {
    const state = createInitialState(
      species,
      validPopulations
    )

    expect(state.day).toBe(0)
    expect(state.populations).toEqual(validPopulations)
  })

  it('rejects negative populations', () => {
    const populations = [
      ...validPopulations.slice(0, 2),
      { speciesId: 'fox', quantity: -5 }
    ]

    expect(() =>
      createInitialState(species, populations)
    ).toThrow('Population quantity must be non-negative')
  })

  it('rejects non-finite populations', () => {
    const populations = [
      { speciesId: 'grass', quantity: Infinity },
      ...validPopulations.slice(1)
    ]

    expect(() =>
      createInitialState(species, populations)
    ).toThrow('Population quantity must be non-negative')
  })

  it('rejects fractional animal counts', () => {
    const populations = [
      { speciesId: 'grass', quantity: 500 },
      { speciesId: 'rabbit', quantity: 2.5 },
      { speciesId: 'fox', quantity: 12 }
    ]

    expect(() =>
      createInitialState(species, populations)
    ).toThrow('Individual counts must be safe integers')
  })

  it('accepts zero as an initial population', () => {
    const populations = [
      { speciesId: 'grass', quantity: 500 },
      { speciesId: 'rabbit', quantity: 0 },
      { speciesId: 'fox', quantity: 0 }
    ]

    const state = createInitialState(
      species,
      populations
    )

    expect(state.populations[1].quantity).toBe(0)
  })

  it('rejects unknown species', () => {
    const populations = [
      ...validPopulations,
      { speciesId: 'wolf', quantity: 3 }
    ]

    expect(() =>
      createInitialState(species, populations)
    ).toThrow('Unknown species: wolf')
  })

  it('rejects duplicate species definitions', () => {
    expect(() =>
      createInitialState(
        [...species, species[0]],
        validPopulations
      )
    ).toThrow('Duplicate species ID: grass')
  })

  it('rejects missing populations', () => {
    expect(() =>
      createInitialState(
        species,
        validPopulations.slice(0, 2)
      )
    ).toThrow('Every species must have')
  })

  it('does not share input population objects', () => {
    const state = createInitialState(
      species,
      validPopulations
    )

    expect(state.populations[0]).not.toBe(
      validPopulations[0]
    )
  })
})
