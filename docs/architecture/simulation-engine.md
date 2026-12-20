# Simulation Engine

## Purpose

The Simulation Engine coordinates deterministic
ecosystem state transitions over simulated time.

It supports analytical vegetation growth and coupled
vegetation-herbivore population dynamics.

## Inputs

- Current ecosystem state.
- Species definitions.
- Vegetation growth configuration.
- Optional herbivore interaction configuration.
- Simulation time interval in days.

## Simulation Modes

### Vegetation-Only Mode

When no herbivore configuration is provided,
vegetation evolves using the analytical solution
of the logistic growth model.

Animal populations remain unchanged.

This preserves compatibility with existing
vegetation experiments.

### Coupled Vegetation-Herbivore Mode

When a herbivore interaction is configured,
vegetation and herbivore populations evolve
simultaneously using the RK4 integrator.

The engine delegates mathematical calculations
to the existing ecological rate model and
numerical integrator.

Predator populations remain unchanged.

## Outputs

A new EcosystemState containing:

- Updated simulation day.
- Updated vegetation biomass.
- Updated herbivore population in coupled mode.
- Independent copies of all population objects.
- Unchanged quantities for unrelated populations.

## Population Representation

Vegetation biomass is measured in kilograms.

Animal populations are measured in individuals.

Initial animal counts must be safe integers
when created through createInitialState.

Evolved herbivore populations are represented
as continuous numerical quantities.

Fractional values represent the continuous
mathematical model rather than physical
counts of individual animals.

Internal population values are not rounded.

## Design Principles

### Deterministic Behavior

Identical inputs produce identical outputs.

### Immutability

The original ecosystem state is never modified.

### Separation of Responsibilities

The engine coordinates population state updates.

Ecological equations and numerical integration
remain independent of the engine.

### Backward Compatibility

Existing vegetation-only configurations remain
valid without modification.

### Explicit Time Progression

Time advances only when advanceSimulation is
called with a valid positive interval.

## Validation

The engine validates:

- Simulation day and time interval.
- Configured species existence.
- Compatible trophic levels.
- Compatible population measurement units.
- Required population availability.

Model-specific parameter validation is delegated
to the mathematical models.

Invalid RK4 intermediate or final states
are rejected by the numerical integrator.

## Numerical Safety

In coupled mode, each engine call performs
one RK4 integration step.

The caller must select an appropriate time step.

Non-negative results do not guarantee
sufficient numerical accuracy.

Invalid numerical states are rejected rather
than artificially clamped to zero.

## Current Limitations

- Supports one producer and one optional herbivore.
- Does not simulate predator population dynamics.
- Does not implement adaptive integration.
- Does not estimate numerical error automatically.
- Does not implement environmental events.
- Does not store simulation history.
- Does not implement real-time scheduling.
- Assumes incoming ecosystem states satisfy
  the relevant domain contracts.

## Testing

Twenty-two unit tests verify existing vegetation
behavior, coupled population evolution, equilibrium,
numerical reference values, species validation,
fractional populations, immutability, and invalid
integration state rejection.
