
# Simulation Runner

## Purpose

SimulationRunner executes a defined number of
simulation steps and records the resulting states.

It builds upon the existing SimulationEngine
without introducing rendering or UI dependencies.

## Inputs

- Initial ecosystem state
- Registered species
- Vegetation growth configuration
- Number of steps
- Duration of each step in simulated days

## Outputs

SimulationRunResult contains:

- initialState
- finalState
- history

The history includes the initial snapshot.

For N steps, N + 1 states are recorded.

## Design Principles

### Determinism

Identical configurations produce identical results.

### State isolation

Each history entry contains an independent copy
of the ecosystem populations.

### Separation of simulated and real time

The runner is synchronous and does not depend on
timers or browser animation frames.

### Validation

The runner rejects invalid durations and step
counts, with a maximum of 10,000 steps per run.

## Current Limitations

- Only one vegetation population evolves.
- Animal populations remain unchanged.
- No pause or resume control.
- No real-time scheduling.
- No historical data compression.
- No event or warning system.
- Results remain mutable after being returned.
- Incoming species and ecosystem state are
  assumed to have passed domain validation.

## Future Development

- Real-time simulation controller
- Pause and resume functionality
- Population history charts
- Ecological event recording
- EcoGuard predictive analysis
- Scenario comparison
