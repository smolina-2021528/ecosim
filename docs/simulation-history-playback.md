
# Simulation History Playback

## Overview

EcoSim supports temporal playback of previously
calculated ecosystem states in both interactive
ecological laboratories.

Playback allows users to explore population
dynamics over simulated time without recalculating
or modifying scientific simulation results.

The simulation history remains the authoritative
source of ecosystem state.

## Architecture

The playback system consists of:

| Component | Responsibility |
|---|---|
| SimulationRunner | Generates scientific ecosystem history |
| useSimulationPlayback | Manages temporal state selection |
| PlaybackControls | Provides playback interactions |
| VegetationLaboratory | Connects vegetation history and playback |
| VegetationHerbivoreLaboratory | Connects coupled history and playback |
| PopulationChart | Displays the selected population point |

The playback system remains independent of
ecological equations and numerical integration.

## Implementation

Main source files:

- `src/hooks/useSimulationPlayback.ts`
- `src/components/PlaybackControls.tsx`

The playback hook receives a non-empty,
chronologically ordered ecosystem history.

It exposes:

- `currentIndex`
- `currentState`
- `isPlaying`
- `speed`
- `play`
- `pause`
- `restart`
- `seek`
- `setSpeed`

History references must remain stable between
renders until a new simulation replaces them.

## Time Model

The playback system distinguishes three
independent time concepts:

1. Scientific integration step.
2. Simulated ecological time.
3. Real elapsed playback time.

The default playback rate is two simulated
days per real second.

The nominal playback update interval is
100 milliseconds.

Elapsed real time is measured using
`performance.now()`.

The target simulation day advances according
to the elapsed real time, base playback rate,
and selected speed multiplier.

Playback speed does not modify the ecological
integration step or scientific simulation results.

## Playback Speeds

| Speed | Simulated days per second |
|---|---:|
| 0.5x | 1 |
| 1x | 2 |
| 2x | 4 |
| 4x | 8 |

A 30-day experiment takes approximately
15 seconds to replay at normal speed.

Actual playback duration may vary due to browser
timer scheduling and rendering performance.

## Snapshot Selection

The playback hook uses binary search to find
the latest recorded state whose simulation day
does not exceed the target simulation day.

Population quantities are not interpolated.

Playback does not generate new ecosystem states.

All original history entries remain available,
including states skipped between visual updates.

Snapshot selection has logarithmic time
complexity relative to history length.

## Supported History Resolutions

The playback system does not depend on a
specific scientific integration step.

| Experiment | Recorded interval | States over 30 days |
|---|---:|---:|
| Vegetation | 1 day | 31 |
| Vegetation-Herbivore | 0.03125 days | 961 |

Both experiments advance according to simulated
time rather than snapshot count.

Consequently, experiments with the same simulated
duration have equivalent nominal playback
durations at the same playback speed.

## Playback Controls

The interface provides:

- Play.
- Pause.
- Restart.
- Go to End.
- Timeline navigation.
- Playback speed selection.

Timeline navigation selects recorded snapshots
by index.

The timeline displays the selected simulation
day and total number of recorded states.

Navigation controls are disabled when only one
state is available.

## Playback Lifecycle

| Action | Behavior |
|---|---|
| Initial laboratory mount | Paused at the first state |
| Play | Advances through recorded states |
| Pause | Preserves the selected position |
| Restart | Returns to the initial state and pauses |
| Seek | Selects a recorded state and pauses |
| Change speed | Preserves position and changes advancement rate |
| Reach final state | Automatically stops playback |
| Play at final state | Restarts playback from the beginning |
| Edit ecological parameters | Preserves the applied simulation |
| Successful experiment execution | Loads new history and pauses at its initial state |
| Failed coupled experiment execution | Pauses and preserves the last valid history and position |
| Reset experiment | Restores the default simulation and initial position |
| Switch laboratory | Disposes of the previous playback timer |

Playback speed is preserved when a new history
replaces the current history within a laboratory.

Switching laboratories initializes a new
playback instance at its default speed.

## Timer Management

The playback hook manages browser intervals
through React effects.

Active intervals are cleaned up when:

- Playback is paused.
- Playback speed changes.
- The final state is reached.
- The simulation history changes.
- The laboratory is unmounted.

Timer callbacks verify that they still belong
to the active simulation history.

Playback does not require an additional
simulation engine or background worker.

## Current Ecosystem State

The interface exposes selected-state metrics:

- Current Simulation Day.
- Current Vegetation Biomass.
- Current Herbivore Population, when applicable.

These metrics represent the selected recorded
state rather than the final experiment result.

The original initial and final simulation
metrics remain available.

## Chart Synchronization

Population charts retain their complete
scientific time series.

The selected snapshot index is passed to
each population chart.

The selected population point is highlighted
using a distinct marker.

Both coupled population charts receive the
same selected index, while retaining independent
vertical scales and measurement units.

No additional chart dependencies are required.

## Scientific Integrity

Playback is a presentation-layer operation.

It must not:

- Execute ecological equations.
- Recalculate numerical integration.
- Modify recorded population quantities.
- Introduce interpolated scientific states.
- Round internal population values.
- Change ecological parameters.

The scientific state remains independent of
playback speed and rendering behavior.

## Automated Testing

Session 16 introduces:

- 15 playback hook tests.
- 7 playback control tests.
- 6 additional application integration tests.

The hook tests verify:

- Initial playback state.
- Elapsed-time advancement.
- Pause and resume.
- Snapshot selection and index validation.
- Restart behavior.
- Supported playback speeds.
- Speed changes during playback.
- Equivalent advancement across history resolutions.
- Selection without interpolation.
- Automatic completion and replay.
- Single-state history behavior.
- History replacement and timer cleanup.
- Scientific history immutability.

Application integration tests verify that
temporal metrics and population chart selections
remain synchronized.

Controlled simulation failures verify that the
last successful simulation and selected state
remain available.

Vitest fake timers simulate both browser
intervals and the elapsed-time clock.

## Verification Results

Session 16 local automated verification:

- Playback hook tests: 15 passed.
- Playback control tests: 7 passed.
- App integration tests: 18 passed.
- Full automated test suite: 182 passed.
- Test files: 14 passed.
- Lint: 0 warnings and 0 errors.
- Production build: successful.

All 154 tests from the previous session remain
passing.

Three existing regression tests were updated
to distinguish ecological parameter controls
from the new simulation timeline.

Accessible region labels allow these controls
to be verified independently.

No additional dependencies were introduced.

Chart rendering and browser performance require
separate manual verification.

## Current Limitations

- Playback uses previously calculated histories.
- Ecological interventions during playback are
  not supported.
- Scientific states are not interpolated.
- Browser timer scheduling can affect visual
  update timing.
- A small interval of elapsed time may be
  discarded when pausing or changing speed.
- Chart rendering performance depends on
  history length and device capabilities.
- Spatial ecosystem visualization is not
  implemented.
- Individual animal behavior is not modeled.

## Future Development

Simulation history playback establishes the
foundation for a visual ecosystem representation.

A future EcosystemView component can consume
the selected ecosystem state directly.

The habitat, population charts, and ecological
metrics should share the same selected state.

Visual representations must not introduce
independent ecological rules, population changes,
or unsupported spatial interpretations.

The next proposed development increment is a
schematic two-dimensional ecosystem habitat
representing vegetation biomass and continuous
herbivore populations through clearly identified
visual proxies.
