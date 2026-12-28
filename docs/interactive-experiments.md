
# Interactive Ecosystem Experiments

## Overview

EcoSim provides two interactive ecological laboratories
through its React interface:

- Vegetation Growth Laboratory.
- Vegetation-Herbivore Laboratory.

Both laboratories consume the existing scientific
experiment layer without duplicating ecological
equations or numerical integration logic.

The interface allows users to configure ecological
parameters, execute deterministic simulations,
inspect population dynamics, and restore default
experiment configurations.

## Component Architecture

| Component | Responsibility |
|---|---|
| App | Application shell and experiment selection |
| VegetationLaboratory | Vegetation experiment execution and results |
| VegetationHerbivoreLaboratory | Coupled experiment execution and results |
| ExperimentControls | Vegetation parameter controls |
| CoupledExperimentControls | Coupled ecological parameter controls |
| PopulationChart | Population time-series visualization |

Each laboratory maintains its own local state.

The scientific simulation layer remains independent
of React and Chart.js.

## Experiment Selection

The application starts with the vegetation growth
laboratory to preserve existing behavior.

Users can select either experiment through a native
HTML selection control.

Switching laboratories unmounts the previous
laboratory and initializes the selected laboratory
with its default configuration.

Scenario persistence is not currently implemented.

## Configurable Parameters

The vegetation laboratory exposes four parameters.

The vegetation-herbivore laboratory exposes eight:

| Parameter | Unit | Slider step |
|---|---|---:|
| Initial biomass | kg | 10 |
| Growth rate | 1/day | 0.05 |
| Carrying capacity | kg | 100 |
| Initial herbivore population | individuals | 1 |
| Consumption coefficient | 1/(individual * day) | 0.0001 |
| Conversion coefficient | individuals/kg | 0.005 |
| Mortality rate | 1/day | 0.01 |
| Simulation duration | days | 1 |

Parameter defaults and limits are imported from the
scientific experiment layer.

Slider increments represent interface resolution,
not additional mathematical model restrictions.

## Draft and Applied Configuration

The interface distinguishes between draft parameters
and the configuration used to generate the currently
displayed simulation results.

Editing a parameter does not automatically execute
the experiment.

Run Experiment executes the simulation with the
current draft configuration.

Reset restores the default configuration and runs
the corresponding experiment.

The coupled laboratory displays pending-change
feedback when the draft configuration differs
from the applied configuration.

The applied configuration and simulation results
are updated together after successful execution.

## Numerical Error Handling

The coupled laboratory catches errors produced
during experiment execution.

When execution fails:

- An accessible error message is displayed.
- The last successful simulation remains visible.
- The previous applied configuration is preserved.
- Users can adjust parameters or reset the experiment.

The interface does not clamp invalid populations,
replace invalid results with zero, or bypass
scientific validation.

## Population Visualization

The PopulationChart component supports both
vegetation and herbivore time series.

Vegetation is measured in kilograms.

Herbivore populations are measured in individuals
and evolve as continuous modeled quantities.

The coupled laboratory renders two independent
charts with separate vertical measurement scales
and a shared simulated time interval.

Chart colors distinguish the two populations,
while explicit labels and units provide additional
identification.

Curves use linear segments between recorded
simulation states instead of spline smoothing.

Point markers are hidden for dense time series
without removing simulation data.

Tooltips provide the recorded simulation time,
population value, and measurement unit.

Numerical values are rounded only for presentation.

## Scientific Interpretation

The ecological parameter defaults are illustrative
and are not empirically calibrated.

Simulation results are mathematical model
projections, not field observations or validated
real-world predictions.

Fractional herbivore population values represent
continuous modeled quantities rather than literal
fractional animals.

Predator dynamics are not currently implemented.

## Automated Testing

React interaction tests use Vitest, React Testing
Library, User Event, and jsdom.

Session 15 introduces:

- Seven coupled experiment control tests.
- Eight coupled laboratory integration tests.

The integration tests verify:

- Default experiment selection.
- Both population time series.
- Draft and applied configuration separation.
- Experiment execution and reset.
- Coexistence equilibrium presentation.
- Laboratory switching behavior.
- Numerical error handling and recovery.
- Preservation of the last successful simulation.

Chart rendering is mocked during React integration
tests to isolate scientific data and interface
behavior from canvas rendering.

The scientific experiment remains real during
integration testing, except when a controlled
failure is introduced to verify error recovery.

## Verification Results

Session 15 local verification:

- Automated tests: 154 passed.
- Test files: 12 passed.
- CoupledExperimentControls tests: 7 passed.
- App integration tests: 12 passed.
- Lint: 0 warnings and 0 errors.
- Production build: successful.
- Manual browser verification: completed.

No additional dependencies were introduced.

## Simulation History Playback

Both interactive laboratories support playback
of previously calculated ecosystem histories.

Users can play, pause, restart, navigate recorded
states, and configure playback speed.

Selected-state metrics and population chart
markers are synchronized with the active
simulation history.

Playback remains independent of the ecological
model and numerical integration process.

See [Simulation History Playback](simulation-history-playback.md)
for implementation details, temporal behavior,
scientific integrity, and automated verification.

## Current Limitations

- Experiments execute synchronously.
- Simulation results are displayed after execution.
- No spatial habitat or individual-based simulation
  is available.
- Experiment configurations are not persisted
  when switching laboratories.
- Ecological parameters remain illustrative.

## Future Development

EcoSim will progressively evolve from a scientific
experiment interface into a visual ecosystem
simulation environment.

The next planned increment is a schematic visual
ecosystem habitat driven by the existing
simulation history playback system.

Future visual habitats should consume the same
scientific simulation history as charts and metrics.

Playback speed, rendering frame rate, and visual
representation must not modify scientific
simulation results.

Spatial behavior, individual animal movement,
terrain, and environmental processes must not
be presented as modeled phenomena until the
corresponding scientific models exist.

The simulation engine remains the authoritative
source of ecosystem state.
