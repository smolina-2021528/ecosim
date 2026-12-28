# EcoSim

**Interactive Ecosystem Simulation & Learning Platform**

EcoSim is an open-source educational project focused on simulating ecological interactions through mathematical models and interactive visualizations.

The project aims to make ecosystem dynamics understandable to students, enthusiasts, and technically experienced users.

## Project Vision

EcoSim seeks to balance three core principles:

- **Scientific foundation:** Ecological behaviors based on documented mathematical models and explicit assumptions.
- **Educational accessibility:** Understandable explanations of population changes and ecological interactions.
- **Interactive experimentation:** The ability to modify environmental conditions and observe their consequences.
EcoSim aims to evolve into a visual ecosystem
simulation environment where users observe
ecological changes over simulated time.

The ecosystem habitat will become the central
interactive experience, supported by scientific
analytics, contextual controls, and educational
explanations.

Visual representations must remain consistent with
the underlying scientific simulation state.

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
- Configurable vegetation-herbivore experiments.
- Independent vegetation and herbivore time series.
- Interactive experiment selection.
- Vegetation and herbivore parameter controls.
- Draft and applied experiment configuration.
- Population charts with explicit measurement units.
- Numerical error handling and simulation recovery.
- Responsive experiment interface.
- Automated domain, simulation, and React tests.
- Simulation history playback in both laboratories.
- Play, Pause, Restart, and timeline navigation.
- Configurable playback speeds.
- Selected ecosystem state metrics.
- Synchronized population chart markers.
- Playback-independent scientific simulation results.
- Automated temporal behavior and timer cleanup tests.

The interactive interface supports both vegetation
growth and coupled vegetation-herbivore experiments.

Users can modify ecological parameters, execute
deterministic simulations, inspect population
dynamics, and restore default configurations.

The scientific simulation layer remains independent
of the user interface.

See [Vegetation-Herbivore Experiment](docs/vegetation-herbivore-experiment.md)
for scientific configuration, numerical integration,
verification, and model limitations.

See [Interactive Ecosystem Experiments](docs/interactive-experiments.md)
for interface architecture, interaction behavior,
visualization, and React testing.

Simulation history playback allows users to
explore previously calculated ecosystem states
without modifying scientific simulation results.

Both interactive laboratories provide temporal
navigation, configurable playback speeds,
selected-state metrics, and synchronized
population chart markers.

See [Simulation History Playback](docs/simulation-history-playback.md)
for temporal architecture, playback behavior,
scientific integrity, and testing.

The next planned increment is a schematic 2D
ecosystem visualization driven by the selected
scientific ecosystem state.

Predator dynamics and spatial ecological models
are not yet implemented.

Predator dynamics and spatial ecosystem
visualization are not yet implemented.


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
- Simulation history playback.
- Temporal state selection and synchronization.
- Playback speed and timer lifecycle management.
- Scientific history immutability.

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