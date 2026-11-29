
import type { EcosystemState } from '../../domain/ecosystem/ecosystemState'

export interface PopulationPoint {
  x: number
  y: number
}

/**
 * Extracts the population evolution of one species
 * from the simulation history.
 *
 * Does not modify the historical states.
 */
export function buildPopulationSeries(
  history: readonly EcosystemState[],
  speciesId: string
): PopulationPoint[] {
  if (!speciesId.trim()) {
    throw new Error('Species ID cannot be empty')
  }

  let previousDay = -Infinity

  return history.map((state) => {
    if (
      !Number.isFinite(state.day) ||
      state.day < 0 ||
      state.day <= previousDay
    ) {
      throw new Error(
        'History days must be finite and strictly increasing'
      )
    }

    previousDay = state.day

    const population = state.populations.find(
      (item) => item.speciesId === speciesId
    )

    if (!population) {
      throw new Error(
        `Population not found for species: ${speciesId}`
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

    return {
      x: state.day,
      y: population.quantity
    }
  })
}
