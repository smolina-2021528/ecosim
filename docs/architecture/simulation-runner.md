
# Simulation Runner

## Purpose

SimulationRunner executes a defined number of
simulation steps and records the resulting states.

It builds upon SimulationEngine without introducing
rendering or UI dependencies.

## Inputs

- Initial ecosystem state.
- Registered species.
- Vegetation growth configuration.
- Optional herbivore interaction configuration.
- Number of steps.
- Duration of each step in simulated days.

## Supported Simulation Modes

The runner delegates model selection to
SimulationEngine.

Supported modes include:

- Analytical vegetation-only growth.
- Coupled vegetation-herbivore RK4 integration.

No additional runner implementation is required
for the coupled model.

## Outputs

SimulationRunResult contains:

- initialState
- finalState
- history

The history includes the initial snapshot.

For N steps, N + 1 states are recorded.

Each snapshot contains all ecosystem populations.

## Design Principles

### Determinism

Identical configurations produce identical results.

### State Isolation

Each history entry contains an independent copy
of the ecosystem populations.

### Separation of Simulated and Real Time

The runner is synchronous and does not depend
on timers or browser animation frames.

### Validation

The runner rejects invalid durations and step
counts, with a maximum of 10,000 steps per run.

SimulationEngine and the mathematical models
perform additional model-specific validation.

## Time Step Handling

The stepDays configuration determines the duration
of each simulation step.

In coupled mode, stepDays is also the RK4
integration interval.

Fractional time intervals are supported.

The caller is responsible for choosing a suitable
integration interval.

Integration errors propagate to the caller rather
than returning a misleading partial simulation.

## Current Limitations

- Supports the simulation modes provided by
  SimulationEngine.
- Predator populations remain unchanged.
- No adaptive time stepping.
- No pause or resume control.
- No real-time scheduling.
- No historical data compression.
- No event or warning system.
- Returned results remain mutable.
- Incoming states are assumed to satisfy
  the relevant domain contracts.

## Testing

Fifteen unit tests verify simulation progression,
history recording, deterministic results,
fractional time intervals, coupled population
evolution, valid populations, and independent
history snapshots.

## Future Development

- Real-time simulation controller.
- Pause and resume functionality.
- Ecological event recording.
- Scenario comparison.
- EcoGuard predictive analysis.
