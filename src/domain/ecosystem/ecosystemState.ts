
import type { Population } from './population'
import type { Species } from './species'

export interface EcosystemState {
  day: number
  populations: Population[]
}

export function createInitialState(
  species: Species[],
  populations: Population[]
): EcosystemState {
  const speciesIds = new Set<string>()

  for (const item of species) {
    if (!item.id.trim()) {
      throw new Error('Species ID cannot be empty')
    }

    if (speciesIds.has(item.id)) {
      throw new Error(
        `Duplicate species ID: ${item.id}`
      )
    }

    if (
      item.trophicLevel === 'producer' &&
      item.populationUnit !== 'biomass'
    ) {
      throw new Error(
        'Producers must use biomass'
      )
    }

    if (
      item.trophicLevel !== 'producer' &&
      item.populationUnit !== 'individuals'
    ) {
      throw new Error(
        'Animals must use individuals'
      )
    }

    speciesIds.add(item.id)
  }

  const populationIds = new Set<string>()

  for (const population of populations) {
    if (!speciesIds.has(population.speciesId)) {
      throw new Error(
        `Unknown species: ${population.speciesId}`
      )
    }

    if (populationIds.has(population.speciesId)) {
      throw new Error(
        `Duplicate population: ${population.speciesId}`
      )
    }

    if (
      !Number.isFinite(population.quantity) ||
      population.quantity < 0
    ) {
      throw new Error(
        'Population quantity must be non-negative and finite'
      )
    }

    const definition = species.find(
      item => item.id === population.speciesId
    )!

    if (
      definition.populationUnit === 'individuals' &&
      !Number.isSafeInteger(population.quantity)
    ) {
      throw new Error(
        'Individual counts must be safe integers'
      )
    }

    populationIds.add(population.speciesId)
  }

  if (populationIds.size !== speciesIds.size) {
    throw new Error(
      'Every species must have an initial population'
    )
  }

  return {
    day: 0,
    populations: populations.map(
      population => ({ ...population })
    )
  }
}
