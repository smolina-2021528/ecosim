
# Logistic Growth Model

## Purpose

Models vegetation biomass growth under a constant
carrying capacity and intrinsic growth rate.

## Variables

- P: Vegetation biomass (kg)
- r: Intrinsic growth rate (1/day)
- K: Carrying capacity (kg)
- dt: Elapsed simulated time (days)

## Assumptions

- The environment remains constant.
- Carrying capacity is fixed.
- Growth rate is non-negative.
- Vegetation grows without herbivore consumption.
- There is no immigration, harvesting or disturbance.
- Biomass is represented as a continuous variable.

## Mathematical Approach

The implementation uses the analytical solution of
the continuous logistic growth differential equation.

This avoids numerical integration error in this
isolated growth model.

## Limitations

- Does not model seasonal changes.
- Does not include drought or nutrient availability.
- Does not include competition between plant species.
- Does not simulate individual plants.
- Parameters are illustrative, not calibrated to
  a specific real ecosystem.

## Validation

Unit tests verify equilibrium, growth, decline,
known analytical results and invalid inputs.
