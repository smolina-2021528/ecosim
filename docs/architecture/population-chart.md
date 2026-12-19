
# Population Chart

## Purpose

Visualizes population changes over simulated time
using historical states produced by SimulationRunner.

## Architecture

SimulationRunner
  -> EcosystemState history
  -> buildPopulationSeries()
  -> PopulationChart
  -> Chart.js

## Responsibilities

### Population Series

Transforms ecosystem history into numeric
time-series points.

Each point contains:
- x: simulated day
- y: population quantity

The transformation does not modify source data.

### Population Chart

Receives population data and displays it using
a linear time axis.

The component does not calculate ecological
dynamics or modify simulation history.

## Initial Experiment

- Vegetation biomass: 100 kg
- Growth rate: 0.2/day
- Carrying capacity: 1000 kg
- Simulation duration: 30 days
- Step duration: 1 day

## Validation

Unit tests verify:
- Population data extraction
- Preservation of original history
- Correct time-series length
- Detection of invalid history data

The visual component is currently verified
through manual browser inspection and build checks.

## Current Limitations

- Displays one vegetation population.
- Uses a predefined experiment.
- Does not support editing parameters.
- Does not update continuously in real time.
- Does not support zooming or CSV export.
- Does not display ecological warnings.
- React component interaction tests are not yet
  implemented.

## Future Development

- Interactive experiment controls
- Multiple population series
- Model parameter visualization
- Real-time simulation playback
- Historical event annotations
- EcoGuard predictive alerts
