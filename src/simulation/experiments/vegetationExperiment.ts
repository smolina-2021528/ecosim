
import { createInitialState } from '../../domain/ecosystem/ecosystemState'
import type { Species } from '../../domain/ecosystem/species'
import { runSimulation } from '../engine/SimulationRunner'
import { buildPopulationSeries } from '../../visualization/data/populationSeries'

export interface VegetationExperimentConfig {
  initialBiomass: number
  growthRate: number
  carryingCapacity: number
  durationDays: number
}

export const DEFAULT_EXPERIMENT: VegetationExperimentConfig = {
  initialBiomass: 100,
  growthRate: 0.2,
  carryingCapacity: 1000,
  durationDays: 30
}

export const EXPERIMENT_LIMITS = {
  initialBiomass: { min: 0, max: 2000 },
  growthRate: { min: 0, max: 1 },
  carryingCapacity: { min: 100, max: 2000 },
  durationDays: { min: 1, max: 120 }
} as const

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

export function validateExperiment(
  config: VegetationExperimentConfig
): void {
  for (const key of [
    'initialBiomass',
    'growthRate',
    'carryingCapacity',
    'durationDays'
  ] as const) {
    const value = config[key]
    const limits = EXPERIMENT_LIMITS[key]

    if (
      !Number.isFinite(value) ||
      value < limits.min ||
      value > limits.max
    ) {
      throw new Error(
        `${key} must be between ${limits.min} and ${limits.max}`
      )
    }
  }

  if (!Number.isSafeInteger(config.durationDays)) {
    throw new Error('durationDays must be an integer')
  }
}

export function runVegetationExperiment(
  config: VegetationExperimentConfig
) {
  validateExperiment(config)

  const initialState = createInitialState(species, [
    {
      speciesId: 'grass',
      quantity: config.initialBiomass
    },
    {
      speciesId: 'rabbit',
      quantity: 80
    },
    {
      speciesId: 'fox',
      quantity: 12
    }
  ])

  const result = runSimulation({
    initialState,
    species,
    vegetation: {
      speciesId: 'grass',
      growthRate: config.growthRate,
      carryingCapacity: config.carryingCapacity
    },
    steps: config.durationDays,
    stepDays: 1
  })

  const points = buildPopulationSeries(
    result.history,
    'grass'
  )

  return {
    ...result,
    points
  }
}
