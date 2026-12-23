
import { createInitialState } from '../../domain/ecosystem/ecosystemState'
import type { Species } from '../../domain/ecosystem/species'

import { runSimulation } from '../engine/SimulationRunner'
import { buildPopulationSeries } from '../../visualization/data/populationSeries'

/**
 * Configuration for a coupled vegetation-herbivore experiment.
 */
export interface VegetationHerbivoreExperimentConfig {
  initialBiomass: number
  initialHerbivorePopulation: number
  growthRate: number
  carryingCapacity: number
  consumptionRate: number
  conversionRate: number
  mortalityRate: number
  durationDays: number
}

/**
 * Illustrative ecological parameters.
 * These values are not empirically calibrated.
 */
export const DEFAULT_COUPLED_EXPERIMENT: VegetationHerbivoreExperimentConfig = {
  initialBiomass: 100,
  initialHerbivorePopulation: 80,
  growthRate: 0.2,
  carryingCapacity: 1000,
  consumptionRate: 0.001,
  conversionRate: 0.05,
  mortalityRate: 0.02,
  durationDays: 30
}

export const COUPLED_EXPERIMENT_LIMITS = {
  initialBiomass: { min: 0, max: 2000 },
  initialHerbivorePopulation: { min: 0, max: 250 },
  growthRate: { min: 0, max: 1 },
  carryingCapacity: { min: 100, max: 2000 },
  consumptionRate: { min: 0, max: 0.003 },
  conversionRate: { min: 0, max: 0.1 },
  mortalityRate: { min: 0, max: 0.5 },
  durationDays: { min: 1, max: 120 }
} as const

/**
 * Fixed RK4 integration step in days.
 */
export const COUPLED_STEP_DAYS = 1 / 32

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

/**
 * Validates the configurable experiment parameters.
 *
 * Initial herbivore counts and experiment durations
 * must be safe integers.
 *
 * Valid parameter ranges do not guarantee
 * numerical accuracy for every possible scenario.
 */
export function validateCoupledExperiment(
  config: VegetationHerbivoreExperimentConfig
): void {
  for (const key of [
    'initialBiomass',
    'initialHerbivorePopulation',
    'growthRate',
    'carryingCapacity',
    'consumptionRate',
    'conversionRate',
    'mortalityRate',
    'durationDays'
  ] as const) {
    const value = config[key]
    const limits = COUPLED_EXPERIMENT_LIMITS[key]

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

  if (!Number.isSafeInteger(config.initialHerbivorePopulation)) {
    throw new Error(
      'initialHerbivorePopulation must be an integer'
    )
  }

  if (!Number.isSafeInteger(config.durationDays)) {
    throw new Error('durationDays must be an integer')
  }
}

/**
 * Runs a deterministic vegetation-herbivore experiment.
 *
 * Vegetation is measured in kilograms.
 * Herbivores are modeled as continuous individual counts.
 * Predators remain unchanged.
 *
 * Returns the simulation history and separate population
 * time series without modifying the configuration.
 */
export function runVegetationHerbivoreExperiment(
  config: VegetationHerbivoreExperimentConfig
) {
  validateCoupledExperiment(config)

  const initialState = createInitialState(species, [
    {
      speciesId: 'grass',
      quantity: config.initialBiomass
    },
    {
      speciesId: 'rabbit',
      quantity: config.initialHerbivorePopulation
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
      carryingCapacity: config.carryingCapacity,
      herbivore: {
        speciesId: 'rabbit',
        consumptionRate: config.consumptionRate,
        conversionRate: config.conversionRate,
        mortalityRate: config.mortalityRate
      }
    },
    steps: config.durationDays / COUPLED_STEP_DAYS,
    stepDays: COUPLED_STEP_DAYS
  })

  const vegetationPoints = buildPopulationSeries(
    result.history,
    'grass'
  )

  const herbivorePoints = buildPopulationSeries(
    result.history,
    'rabbit'
  )

  return {
    ...result,
    vegetationPoints,
    herbivorePoints
  }
}
