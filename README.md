# EcoSim

**Interactive Ecosystem Simulation & Learning Platform**

EcoSim is an open-source educational project focused on simulating ecological interactions through mathematical models and interactive visualizations.

The project aims to make ecosystem dynamics understandable to students, enthusiasts, and technically experienced users.

## Project Vision

EcoSim seeks to balance three core principles:

- **Scientific foundation:** Ecological behaviors based on documented mathematical models and explicit assumptions.
- **Educational accessibility:** Understandable explanations of population changes and ecological interactions.
- **Interactive experimentation:** The ability to modify environmental conditions and observe their consequences.

## Initial Scope

The first version will focus on a simplified ecosystem with three trophic levels:

1. Producers (vegetation)
2. Primary consumers (herbivores)
3. Secondary consumers (predators)

Population dynamics will be modeled using an extended predator-prey system inspired by Lotka–Volterra equations.

## Planned Features

- Interactive 2D ecosystem visualization
- Population dynamics and historical charts
- Configurable ecological parameters
- Predictive alerts and causal explanations through EcoGuard
- Scenario experimentation and comparison
- Educational explanations of ecological phenomena

## Development Approach

EcoSim is being developed incrementally, with small, documented changes and automated tests.

The simulation engine will remain independent from the user interface to support future extensions and scientific validation.

## Technology Stack (Planned)

- TypeScript
- React
- Vite
- Phaser
- Chart.js
- Vitest

## Current Status

**Phase 3 — Interactive Ecosystem Experiments.**

Implemented capabilities:

- Ecosystem domain models and population validation.
- Deterministic logistic vegetation growth.
- Vegetation-herbivore interaction rate model.
- Fourth-order Runge-Kutta numerical integration.
- Coupled vegetation-herbivore simulation engine.
- Backward-compatible vegetation-only simulations.
- Simulation runner with coupled population history.
- Population time-series visualization.
- Interactive vegetation experiment controls.
- Automated domain, simulation, and React interaction tests.
- Configurable vegetation-herbivore experiments.
- Coupled vegetation and herbivore population time series.

The simulation engine supports both vegetation-only
and coupled vegetation-herbivore simulations.

The current interactive interface exposes only
the vegetation growth experiment.

Configurable vegetation-herbivore experiments are
available through the simulation experiment layer.

The coupled experiment provides validated ecological
parameters, fixed-step RK4 simulation, and separate
vegetation and herbivore population time series.

Configurable vegetation-herbivore experiments are
available through the simulation experiment layer.

The coupled experiment provides validated ecological
parameters, fixed-step RK4 simulation, and separate
vegetation and herbivore population time series.

Coupled experiment controls and herbivore
visualization are planned for future development.

See [Vegetation-Herbivore Experiment](docs/vegetation-herbivore-experiment.md)
for configuration, numerical integration, scientific
verification, and current limitations.

Predator population dynamics are not yet implemented.

## Testing

EcoSim uses Vitest, React Testing Library, and jsdom
to verify scientific logic and user interactions.

The automated test suite covers:

- Ecosystem domain validation.
- Mathematical model behavior.
- Deterministic simulation progression.
- Experiment configuration and validation.
- Population time-series generation.
- React experiment controls.
- Integration between user interactions and simulation results.

React interaction tests use jsdom only where required.
The chart component is mocked during integration tests
to isolate simulation behavior from canvas rendering.

Visual rendering and chart interactions require
manual browser verification.

### Verification Commands

- `npm run test` — Run all automated tests.
- `npm run lint` — Check code quality.
- `npm run build` — Validate types and production compilation.
- `npm run dev` — Start the local development server.


## License

MIT License.