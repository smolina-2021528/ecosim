
# Vegetation-Herbivore Numerical Integration

## Purpose

Advances coupled vegetation and herbivore populations
over a specified time interval using the classical
fourth-order Runge-Kutta method (RK4).

The integrator reuses the existing vegetation-herbivore
rate model without duplicating its ecological equations.

## Numerical Method

Given a population state y, a rate function f,
and a time step h:

    k1 = f(y)
    k2 = f(y + h * k1 / 2)
    k3 = f(y + h * k2 / 2)
    k4 = f(y + h * k3)

The next state is approximated by:

    y_next = y + (h / 6) * (k1 + 2*k2 + 2*k3 + k4)

Both populations are evaluated simultaneously
at every intermediate stage.

Under appropriate regularity and stability conditions,
RK4 has a local truncation error of O(h^5) and
a global error of O(h^4).

## Measurement Units

- Vegetation biomass: kg
- Herbivore population: individuals
- Vegetation rate: kg/day
- Herbivore rate: individuals/day
- Integration time step: days

## Implementation

The integrateVegetationHerbivore function:

- Performs one RK4 integration step per call.
- Reuses calculateVegetationHerbivoreRates.
- Returns a new population state.
- Preserves input immutability.
- Produces deterministic results.
- Accepts finite, non-negative time intervals.
- Returns an independent state copy for zero time.
- Rejects negative or non-finite intermediate
  and final population states.

## Numerical Safety

RK4 does not inherently guarantee population
non-negativity or numerical stability.

Invalid integration states are rejected rather
than artificially clamped to zero.

The caller must select an appropriate time step.

A successful step does not guarantee that the
numerical error is sufficiently small.

## Mathematical Validation

The integrator is validated against:

- The analytical logistic growth solution.
- The analytical exponential mortality solution.
- A known coexistence equilibrium.
- An independently calculated coupled RK4 step.
- Error reduction when decreasing the time step.
- Repeated integration steps.

### Coupled Reference Step

Initial populations:

- Vegetation: 1 kg
- Herbivores: 1 individual

Parameters:

- Growth rate: 0
- Carrying capacity: 10 kg
- Consumption coefficient: 1
- Population conversion coefficient: 1
- Mortality rate: 0
- Time step: 1 day

Expected RK4 approximation:

- Vegetation: 0.2532958984375 kg
- Herbivores: 1.7467041015625 individuals

These values represent one numerical RK4 step,
not the exact continuous-time solution.

## Limitations

- Does not implement adaptive time stepping.
- Does not estimate local numerical error.
- Does not guarantee stability for arbitrary steps.
- Does not model discrete extinction events.
- Does not round internal population values.
- Is not yet connected to the simulation engine.
- Does not introduce new ecological mechanisms.

## Testing

Fifteen automated unit tests verify numerical
accuracy, convergence behavior, equilibrium
preservation, population validity, determinism,
input validation, and immutability.
