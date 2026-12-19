
import {
  calculateVegetationHerbivoreRates,
  type VegetationHerbivoreState,
  type VegetationHerbivoreParameters,
  type VegetationHerbivoreRates
} from './vegetationHerbivore'

/**
 * Validates a state produced during numerical integration.
 */
function validateIntegrationState(
  state: VegetationHerbivoreState
): void {
  if (
    !Number.isFinite(state.vegetationBiomass) ||
    !Number.isFinite(state.herbivorePopulation) ||
    state.vegetationBiomass < 0 ||
    state.herbivorePopulation < 0
  ) {
    throw new Error(
      'Invalid integration state. Reduce the time step.'
    )
  }
}

/**
 * Produces an intermediate state using the given rates
 * and time interval.
 */
function offsetState(
  state: VegetationHerbivoreState,
  rates: VegetationHerbivoreRates,
  deltaDays: number
): VegetationHerbivoreState {
  const result = {
    vegetationBiomass:
      state.vegetationBiomass +
      rates.vegetationRate * deltaDays,

    herbivorePopulation:
      state.herbivorePopulation +
      rates.herbivoreRate * deltaDays
  }

  validateIntegrationState(result)

  return result
}

/**
 * Advances vegetation and herbivore populations using
 * one fourth-order Runge-Kutta integration step.
 *
 * deltaDays: Integration time step (days).
 *
 * Returns a new population state without mutating inputs.
 * Rejects invalid intermediate and final states.
 */
export function integrateVegetationHerbivore(
  state: VegetationHerbivoreState,
  parameters: VegetationHerbivoreParameters,
  deltaDays: number
): VegetationHerbivoreState {
  if (
    !Number.isFinite(deltaDays) ||
    deltaDays < 0
  ) {
    throw new Error(
      'Time step must be non-negative and finite'
    )
  }

  const k1 = calculateVegetationHerbivoreRates(
    state,
    parameters
  )

  if (deltaDays === 0) {
    return { ...state }
  }

  const k2 = calculateVegetationHerbivoreRates(
    offsetState(state, k1, deltaDays / 2),
    parameters
  )

  const k3 = calculateVegetationHerbivoreRates(
    offsetState(state, k2, deltaDays / 2),
    parameters
  )

  const k4 = calculateVegetationHerbivoreRates(
    offsetState(state, k3, deltaDays),
    parameters
  )

  const result: VegetationHerbivoreState = {
    vegetationBiomass:
      state.vegetationBiomass +
      (deltaDays / 6) * (
        k1.vegetationRate +
        2 * k2.vegetationRate +
        2 * k3.vegetationRate +
        k4.vegetationRate
      ),

    herbivorePopulation:
      state.herbivorePopulation +
      (deltaDays / 6) * (
        k1.herbivoreRate +
        2 * k2.herbivoreRate +
        2 * k3.herbivoreRate +
        k4.herbivoreRate
      )
  }

  validateIntegrationState(result)

  return result
}
