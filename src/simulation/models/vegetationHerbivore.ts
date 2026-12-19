
export interface VegetationHerbivoreState {
  vegetationBiomass: number
  herbivorePopulation: number
}

export interface VegetationHerbivoreParameters {
  growthRate: number
  carryingCapacity: number
  consumptionRate: number
  conversionRate: number
  mortalityRate: number
}

export interface VegetationHerbivoreRates {
  vegetationRate: number
  herbivoreRate: number
}

/**
 * Calculates instantaneous rates of change for
 * vegetation and herbivore populations.
 *
 * Vegetation biomass: kg
 * Herbivore population: individuals
 *
 * Growth rate: 1/day
 * Carrying capacity: kg
 * Consumption rate: 1/(individual * day)
 * Conversion rate: individuals/kg
 * Mortality rate: 1/day
 *
 * Returns vegetation change in kg/day and
 * herbivore change in individuals/day.
 *
 * This function does not advance simulation time.
 */
export function calculateVegetationHerbivoreRates(
  state: VegetationHerbivoreState,
  parameters: VegetationHerbivoreParameters
): VegetationHerbivoreRates {
  const {
    vegetationBiomass,
    herbivorePopulation
  } = state

  const {
    growthRate,
    carryingCapacity,
    consumptionRate,
    conversionRate,
    mortalityRate
  } = parameters

  for (const [name, value] of [
    ['Vegetation biomass', vegetationBiomass],
    ['Herbivore population', herbivorePopulation],
    ['Growth rate', growthRate],
    ['Consumption rate', consumptionRate],
    ['Conversion rate', conversionRate],
    ['Mortality rate', mortalityRate]
  ] as const) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(
        `${name} must be non-negative and finite`
      )
    }
  }

  if (
    !Number.isFinite(carryingCapacity) ||
    carryingCapacity <= 0
  ) {
    throw new Error(
      'Carrying capacity must be positive and finite'
    )
  }

  const vegetationGrowth =
    growthRate *
    vegetationBiomass *
    (1 - vegetationBiomass / carryingCapacity)

  const consumption =
    consumptionRate *
    vegetationBiomass *
    herbivorePopulation

  const herbivoreGrowth =
    conversionRate * consumption

  const herbivoreMortality =
    mortalityRate * herbivorePopulation

  const vegetationRate =
    vegetationGrowth - consumption

  const herbivoreRate =
    herbivoreGrowth - herbivoreMortality

  if (
    !Number.isFinite(vegetationRate) ||
    !Number.isFinite(herbivoreRate)
  ) {
    throw new Error(
      'Calculated rates must be finite'
    )
  }

  return {
    vegetationRate,
    herbivoreRate
  }
}
