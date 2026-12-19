
# Interactive Vegetation Experiments

## Purpose

Allows users to configure and run vegetation growth
experiments through the EcoSim React interface.

## Architecture

ExperimentControls
  -> VegetationExperiment
  -> SimulationRunner
  -> PopulationSeries
  -> PopulationChart

## Configurable Parameters

- Initial vegetation biomass (kg)
- Intrinsic growth rate (1/day)
- Carrying capacity (kg)
- Simulation duration (days)

## Execution

Users modify experiment parameters through
controlled React inputs.

A new simulation is executed when the user
selects Run Experiment.

The scientific calculations remain independent
from the user interface.

## Validation

Experiment parameters are validated before
being passed to SimulationRunner.

Limits are educational interface constraints
and do not represent universal ecological laws.

## Verification

Ten unit tests validate experiment configuration,
reproducibility and mathematical behavior.

User interactions are verified manually.

## Current Limitations

- Only vegetation growth is simulated.
- Herbivores and predators remain constant.
- No real-time playback.
- No historical scenario comparison.
- No parameter persistence between sessions.
- No automated React interaction tests.
- Parameters are not calibrated to a real habitat.

## Future Development

- Automated UI interaction tests
- Experiment comparison
- Simulation playback controls
- Predator-prey interactions
- EcoGuard explanations and alerts
