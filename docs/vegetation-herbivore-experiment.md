
# Vegetation-Herbivore Experiment

## Overview

The configurable vegetation-herbivore experiment
provides a high-level interface for running coupled
ecological simulations independently of the user
interface.

It reuses the existing ecological model, RK4
integrator, SimulationEngine, SimulationRunner,
and population time-series utilities.

The experiment does not introduce new ecological
equations or modify existing vegetation-only behavior.

## Implementation

Source:

`src/simulation/experiments/vegetationHerbivoreExperiment.ts`

Main exports:

- `VegetationHerbivoreExperimentConfig`
- `DEFAULT_COUPLED_EXPERIMENT`
- `COUPLED_EXPERIMENT_LIMITS`
- `COUPLED_STEP_DAYS`
- `validateCoupledExperiment`
- `runVegetationHerbivoreExperiment`

## Experiment Configuration

| Parameter | Unit | Default | Minimum | Maximum |
|---|---|---:|---:|---:|
| Initial vegetation biomass | kg | 100 | 0 | 2000 |
| Initial herbivore population | individuals | 80 | 0 | 250 |
| Vegetation growth rate | 1/day | 0.2 | 0 | 1 |
| Vegetation carrying capacity | kg | 1000 | 100 | 2000 |
| Consumption coefficient | 1/(individual * day) | 0.001 | 0 | 0.003 |
| Conversion coefficient | individuals/kg | 0.05 | 0 | 0.1 |
| Herbivore mortality rate | 1/day | 0.02 | 0 | 0.5 |
| Experiment duration | days | 30 | 1 | 120 |

All configuration values must be finite and within
their defined limits.

Initial herbivore counts and experiment durations
must be safe integers.

Initial vegetation biomass may exceed its carrying
capacity.

The default parameters and configuration limits are
illustrative and are not empirically calibrated.

## Numerical Integration

The experiment uses the existing fourth-order
Runge-Kutta integrator through SimulationEngine.

The fixed integration step is:

    stepDays = 1 / 32 = 0.03125 days

This produces 32 integration steps per simulated day.

| Duration | Integration steps | Recorded states |
|---|---:|---:|
| 1 day | 32 | 33 |
| 30 days | 960 | 961 |
| 120 days | 3840 | 3841 |

The maximum experiment duration remains below the
SimulationRunner limit of 10,000 steps.

The time step is exactly representable in binary
floating-point arithmetic, allowing exact time
coordinates for the supported durations.

The selected step provides sufficient accuracy for
the tested reference scenarios. It does not guarantee
numerical accuracy or stability for every possible
parameter combination.

Invalid numerical integration states are rejected
rather than artificially clamped.

## Experiment Output

The experiment returns:

- `initialState`
- `finalState`
- `history`
- `vegetationPoints`
- `herbivorePoints`

Both population series are extracted from the same
simulation history using `buildPopulationSeries`.

The horizontal coordinate represents simulation
time in days.

The vertical coordinate represents kilograms for
vegetation and individuals for herbivores.

The two quantities must not be interpreted as
directly interchangeable measurements.

All recorded states are retained at the integration
step resolution.

## Example

```typescript
const result = runVegetationHerbivoreExperiment({
  ...DEFAULT_COUPLED_EXPERIMENT,
  initialBiomass: 400,
  initialHerbivorePopulation: 120
})
```

This configuration represents the coexistence
equilibrium for the default ecological parameters.

## Scientific Verification

### Default Scenario

The initial vegetation growth rate is 10 kg/day.

The initial herbivore population change rate is
-1.2 individuals/day.

The default scenario is tested against independent
DOP853 numerical reference values at day 30:

- Vegetation biomass: 575.12499653 kg.
- Herbivore population: 74.00918481 individuals.

The absolute comparison tolerance is 1e-5.

### Coexistence Equilibrium

For the default ecological parameters, the positive
coexistence equilibrium is:

- Vegetation biomass: 400 kg.
- Herbivore population: 120 individuals.

The experiment verifies that both populations remain
at equilibrium throughout the simulated history,
within numerical tolerance.

### Analytical Reference Cases

The automated tests verify:

- Logistic vegetation growth without herbivores.
- Exponential herbivore decay without vegetation.
- Preservation of initially absent populations.

### Additional Verification

The test suite also verifies:

- Sensitivity to consumption, conversion, and mortality.
- Valid and invalid configuration boundaries.
- Non-finite parameter rejection.
- Fractional initial count rejection.
- Continuous herbivore population preservation.
- Population series alignment with simulation history.
- Minimum and maximum experiment durations.
- Finite, non-negative results for a challenging scenario.
- Static predator population preservation.
- Deterministic simulation results.
- Configuration immutability.
- Vegetation-only regression behavior.

## Limitations

- Ecological parameters are illustrative.
- Herbivore population evolution is continuous.
- Fractional modeled populations are not literal
  fractional animals.
- Predator populations remain static and do not
  influence vegetation or herbivore dynamics.
- The integration step is fixed.
- Numerical accuracy has not been established for
  every possible parameter combination.
- No stochastic population dynamics are implemented.
- No ecological extinction threshold is defined.

## Automated Verification

Session 14 local verification:

- Coupled experiment tests: 25 passed.
- Full automated test suite: 139 passed.
- Test files: 11 passed.
- Lint: 0 warnings and 0 errors.
- Production build: successful.

The experiment introduces no additional dependencies.

## Interactive Interface

The coupled experiment is available through the
Vegetation-Herbivore Laboratory in the React
application.

Users can configure all eight ecological parameters,
execute simulations, and visualize vegetation
biomass and herbivore population dynamics.

The interface preserves the scientific experiment
configuration, numerical integration behavior,
and original population time-series data.

See [Interactive Ecosystem Experiments](interactive-experiments.md)
for interface behavior and integration testing.