
import type { EcosystemState } from '../../domain/ecosystem/ecosystemState'
import type { Species } from '../../domain/ecosystem/species'

import { logisticGrowth } from '../models/logisticGrowth'

import {
  integrateVegetationHerbivore
} from '../models/vegetationHerbivoreIntegrator'

export interface HerbivoreInteractionConfig {
  speciesId: string
  consumptionRate: number
  conversionRate: number
  mortalityRate: number
}

export interface VegetationGrowthConfig {
  speciesId: string
  growthRate: number
  carryingCapacity: number
  herbivore?: HerbivoreInteractionConfig
}

/**
 * Advances the ecosystem by a given number of days.
 *
 * Without herbivore configuration, vegetation follows
 * the analytical logistic growth model.
 *
 * With herbivore configuration, both populations
 * evolve together using one RK4 integration step.
 *
 * Other populations remain unchanged.
 * The original state is never modified.
 */
export function advanceSimulation(
  state: EcosystemState,
  species: Species[],
  vegetation: VegetationGrowthConfig,
  deltaDays: number
): EcosystemState {
  if (
    !Number.isFinite(state.day) ||
    state.day < 0
  ) {
    throw new Error('Invalid simulation day')
  }

  if (
    !Number.isFinite(deltaDays) ||
    deltaDays <= 0 ||
    !Number.isFinite(state.day + deltaDays)
  ) {
    throw new Error(
      'Time step must be positive and finite'
    )
  }

  const vegetationSpecies = species.find(
    item => item.id === vegetation.speciesId
  )

  if (!vegetationSpecies) {
    throw new Error('Vegetation species not found')
  }

  if (
    vegetationSpecies.trophicLevel !== 'producer' ||
    vegetationSpecies.populationUnit !== 'biomass'
  ) {
    throw new Error(
      'Growth model requires a biomass producer'
    )
  }

  const currentVegetation = state.populations.find(
    item => item.speciesId === vegetation.speciesId
  )

  if (!currentVegetation) {
    throw new Error(
      'Vegetation population not found'
    )
  }

  let nextBiomass: number
  let nextHerbivorePopulation: number | undefined

  const herbivore = vegetation.herbivore

  if (herbivore) {
    const herbivoreSpecies = species.find(
      item => item.id === herbivore.speciesId
    )

    if (!herbivoreSpecies) {
      throw new Error('Herbivore species not found')
    }

    if (
      herbivoreSpecies.trophicLevel !== 'herbivore' ||
      herbivoreSpecies.populationUnit !== 'individuals'
    ) {
      throw new Error(
        'Interaction model requires a herbivore measured in individuals'
      )
    }

    const currentHerbivore = state.populations.find(
      item => item.speciesId === herbivore.speciesId
    )

    if (!currentHerbivore) {
      throw new Error(
        'Herbivore population not found'
      )
    }

    const result = integrateVegetationHerbivore(
      {
        vegetationBiomass: currentVegetation.quantity,
        herbivorePopulation: currentHerbivore.quantity
      },
      {
        growthRate: vegetation.growthRate,
        carryingCapacity: vegetation.carryingCapacity,
        consumptionRate: herbivore.consumptionRate,
        conversionRate: herbivore.conversionRate,
        mortalityRate: herbivore.mortalityRate
      },
      deltaDays
    )

    nextBiomass = result.vegetationBiomass
    nextHerbivorePopulation = result.herbivorePopulation
  } else {
    nextBiomass = logisticGrowth(
      currentVegetation.quantity,
      vegetation.growthRate,
      vegetation.carryingCapacity,
      deltaDays
    )
  }

  if (!Number.isFinite(nextBiomass)) {
    throw new Error(
      'Growth calculation produced a non-finite result'
    )
  }

  const nextPopulations = state.populations.map(
    population => {
      if (
        population.speciesId === vegetation.speciesId
      ) {
        return {
          ...population,
          quantity: nextBiomass
        }
      }

      if (
        herbivore &&
        population.speciesId === herbivore.speciesId &&
        nextHerbivorePopulation !== undefined
      ) {
        return {
          ...population,
          quantity: nextHerbivorePopulation
        }
      }

      return { ...population }
    }
  )

  return {
    day: state.day + deltaDays,
    populations: nextPopulations
  }
}
