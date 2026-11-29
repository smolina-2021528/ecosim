
# Simulation Engine

## Purpose

The Simulation Engine coordinates ecosystem state
transitions over simulated time.

Its initial implementation supports vegetation
growth using the logistic growth model.

## Inputs

- Current ecosystem state
- Species definitions
- Vegetation growth configuration
- Simulation time interval in days

## Outputs

A new EcosystemState containing:

- Updated simulation day
- Updated vegetation biomass
- Unchanged animal populations

## Design Principles

### Deterministic behavior

The same inputs produce the same outputs.

### Immutability

The original ecosystem state is not modified.

### Separation of responsibilities

The engine coordinates state updates.

Mathematical calculations are delegated to
independent models.

### Explicit time progression

Time advances only when advanceSimulation()
is called with a valid positive interval.

## Current Limitations

- Supports one vegetation population per call.
- Does not simulate herbivore growth or predation.
- Does not implement environmental events.
- Does not store simulation history.
- Does not implement real-time scheduling.
- Assumes the incoming ecosystem state has
  already passed domain validation.

## Future Development

- Multiple interacting populations
- Predator-prey mathematical models
- Numerical integration
- Simulation history and replay
- EcoGuard predictive analysis
