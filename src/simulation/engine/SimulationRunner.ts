
import type { EcosystemState } from '../../domain/ecosystem/ecosystemState'
import type { Species } from '../../domain/ecosystem/species'

import {
  advanceSimulation,
  type VegetationGrowthConfig
} from './SimulationEngine'

export interface SimulationRunnerConfig {
  initialState: EcosystemState
  species: Species[]
  vegetation: VegetationGrowthConfig
  steps: number
  stepDays: number
}

export interface SimulationRunResult {
  initialState: EcosystemState
  finalState: EcosystemState
  history: EcosystemState[]
}

const MAX_STEPS = 10_000

/**
 * Creates an independent copy of an ecosystem state.
 */
function cloneState(
  state: EcosystemState
): EcosystemState {
  return {
    day: state.day,
    populations: state.populations.map(
      population => ({ ...population })
    )
  }
}

/**
 * Runs a fixed number of simulation steps
 * and records the resulting ecosystem states.
 *
 * This function is synchronous and deterministic.
 */
export function runSimulation(
  config: SimulationRunnerConfig
): SimulationRunResult {
  const {
    initialState,
    species,
    vegetation,
    steps,
    stepDays
  } = config

  if (
    !Number.isSafeInteger(steps) ||
    steps < 0 ||
    steps > MAX_STEPS
  ) {
    throw new Error(
      `Steps must be an integer between 0 and ${MAX_STEPS}`
    )
  }

  if (
    !Number.isFinite(stepDays) ||
    stepDays <= 0
  ) {
    throw new Error(
      'Step duration must be positive and finite'
    )
  }

  if (
    !Number.isFinite(initialState.day) ||
    initialState.day < 0
  ) {
    throw new Error('Invalid initial simulation day')
  }

  const startingState = cloneState(initialState)

  const history: EcosystemState[] = [
    cloneState(startingState)
  ]

  let currentState = startingState

  for (let step = 0; step < steps; step++) {
    currentState = advanceSimulation(
      currentState,
      species,
      vegetation,
      stepDays
    )

    history.push(cloneState(currentState))
  }

  return {
    initialState: cloneState(startingState),
    finalState: cloneState(currentState),
    history
  }
}
