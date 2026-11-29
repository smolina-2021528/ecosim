
import type { EcosystemState } from '../../domain/ecosystem/ecosystemState'
import type { Species } from '../../domain/ecosystem/species'
import { logisticGrowth } from '../models/logisticGrowth'

export interface VegetationGrowthConfig {
  speciesId: string
  growthRate: number
  carryingCapacity: number
}

/**
 * Advances the ecosystem by a given number of days.
 *
 * Currently updates one vegetation population using
 * the logistic growth model.
 *
 * Animal populations remain unchanged.
 *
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

  const nextBiomass = logisticGrowth(
    currentVegetation.quantity,
    vegetation.growthRate,
    vegetation.carryingCapacity,
    deltaDays
  )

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

      return { ...population }
    }
  )

  return {
    day: state.day + deltaDays,
    populations: nextPopulations
  }
}
