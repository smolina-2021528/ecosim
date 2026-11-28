
/**
 * Calculates biomass after a time interval using
 * the analytical solution of the logistic growth model.
 *
 * @param biomass Current biomass (kg)
 * @param growthRate Intrinsic growth rate (1/day)
 * @param carryingCapacity Maximum sustainable biomass (kg)
 * @param deltaDays Time interval (days)
 * @returns Biomass after the interval (kg)
 */
export function logisticGrowth(
  biomass: number,
  growthRate: number,
  carryingCapacity: number,
  deltaDays: number
): number {
  if (
    !Number.isFinite(biomass) ||
    biomass < 0
  ) {
    throw new Error(
      'Biomass must be non-negative and finite'
    )
  }

  if (
    !Number.isFinite(growthRate) ||
    growthRate < 0
  ) {
    throw new Error(
      'Growth rate must be non-negative and finite'
    )
  }

  if (
    !Number.isFinite(carryingCapacity) ||
    carryingCapacity <= 0
  ) {
    throw new Error(
      'Carrying capacity must be positive and finite'
    )
  }

  if (
    !Number.isFinite(deltaDays) ||
    deltaDays < 0
  ) {
    throw new Error(
      'Time interval must be non-negative and finite'
    )
  }

  if (
    biomass === 0 ||
    growthRate === 0 ||
    deltaDays === 0
  ) {
    return biomass
  }

  const exponent = Math.exp(-growthRate * deltaDays)

  return carryingCapacity /
    (1 + (carryingCapacity / biomass - 1) * exponent)
}
