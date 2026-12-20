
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


const coupledVegetation = {
  ...vegetation,

  herbivore: {
    speciesId: 'rabbit',
    consumptionRate: 0.001,
    conversionRate: 0.05,
    mortalityRate: 0.02
  }
}

describe('advanceSimulation with herbivore interaction', () => {
  it('advances both vegetation and herbivore populations', () => {
    const result = advanceSimulation(
      initialState(),
      species,
      coupledVegetation,
      1
    )

    expect(result.day).toBe(1)

    expect(quantity(result, 'grass'))
      .toBeGreaterThan(100)

    expect(quantity(result, 'rabbit'))
      .toBeLessThan(80)
  })

  it('preserves the coexistence equilibrium', () => {
    const equilibrium = createInitialState(
      species,
      [
        { speciesId: 'grass', quantity: 400 },
        { speciesId: 'rabbit', quantity: 120 },
        { speciesId: 'fox', quantity: 12 }
      ]
    )

    const result = advanceSimulation(
      equilibrium,
      species,
      coupledVegetation,
      1
    )

    expect(quantity(result, 'grass'))
      .toBeCloseTo(400, 10)

    expect(quantity(result, 'rabbit'))
      .toBeCloseTo(120, 10)
  })

  it('matches the verified coupled RK4 reference step', () => {
    const referenceState = createInitialState(
      species,
      [
        { speciesId: 'grass', quantity: 1 },
        { speciesId: 'rabbit', quantity: 1 },
        { speciesId: 'fox', quantity: 12 }
      ]
    )

    const result = advanceSimulation(
      referenceState,
      species,
      {
        speciesId: 'grass',
        growthRate: 0,
        carryingCapacity: 10,

        herbivore: {
          speciesId: 'rabbit',
          consumptionRate: 1,
          conversionRate: 1,
          mortalityRate: 0
        }
      },
      1
    )

    expect(quantity(result, 'grass'))
      .toBeCloseTo(0.2532958984375, 10)

    expect(quantity(result, 'rabbit'))
      .toBeCloseTo(1.7467041015625, 10)
  })

  it('preserves fractional herbivore populations', () => {
    const result = advanceSimulation(
      initialState(),
      species,
      coupledVegetation,
      1
    )

    const herbivores = quantity(result, 'rabbit')

    expect(Number.isInteger(herbivores)).toBe(false)
    expect(herbivores).toBeGreaterThan(0)
  })

  it('keeps predator populations unchanged', () => {
    const result = advanceSimulation(
      initialState(),
      species,
      coupledVegetation,
      1
    )

    expect(quantity(result, 'fox')).toBe(12)
  })

  it('does not modify the original ecosystem state', () => {
    const original = initialState()
    const snapshot = initialState()

    const result = advanceSimulation(
      original,
      species,
      coupledVegetation,
      1
    )

    expect(original).toEqual(snapshot)

    expect(result).not.toBe(original)

    expect(result.populations)
      .not.toBe(original.populations)

    result.populations[1].quantity = 50

    expect(quantity(original, 'rabbit')).toBe(80)
  })

  it('rejects an unknown herbivore species', () => {
    expect(() =>
      advanceSimulation(
        initialState(),
        species,
        {
          ...coupledVegetation,

          herbivore: {
            ...coupledVegetation.herbivore,
            speciesId: 'unknown'
          }
        },
        1
      )
    ).toThrow('Herbivore species not found')
  })

  it('rejects a predator as the configured herbivore', () => {
    expect(() =>
      advanceSimulation(
        initialState(),
        species,
        {
          ...coupledVegetation,

          herbivore: {
            ...coupledVegetation.herbivore,
            speciesId: 'fox'
          }
        },
        1
      )
    ).toThrow(
      'Interaction model requires a herbivore'
    )
  })

  it('rejects incompatible herbivore population units', () => {
    const invalidSpecies: Species[] = species.map(
      item =>
        item.id === 'rabbit'
          ? { ...item, populationUnit: 'biomass' }
          : item
    )

    expect(() =>
      advanceSimulation(
        initialState(),
        invalidSpecies,
        coupledVegetation,
        1
      )
    ).toThrow(
      'Interaction model requires a herbivore measured in individuals'
    )
  })

  it('rejects a missing herbivore population', () => {
    const original = initialState()

    const incompleteState = {
      ...original,

      populations: original.populations.filter(
        item => item.speciesId !== 'rabbit'
      )
    }

    expect(() =>
      advanceSimulation(
        incompleteState,
        species,
        coupledVegetation,
        1
      )
    ).toThrow('Herbivore population not found')
  })

  it('rejects invalid interaction parameters', () => {
    expect(() =>
      advanceSimulation(
        initialState(),
        species,
        {
          ...coupledVegetation,

          herbivore: {
            ...coupledVegetation.herbivore,
            consumptionRate: -1
          }
        },
        1
      )
    ).toThrow(
      'Consumption rate must be non-negative and finite'
    )
  })

  it('rejects invalid numerical integration states', () => {
    const original = initialState()

    expect(() =>
      advanceSimulation(
        original,
        species,
        {
          ...coupledVegetation,

          herbivore: {
            ...coupledVegetation.herbivore,
            mortalityRate: 10
          }
        },
        10
      )
    ).toThrow('Reduce the time step')

    expect(original).toEqual(initialState())
  })
})
