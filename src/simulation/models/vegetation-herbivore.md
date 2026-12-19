
# Vegetation-Herbivore Interaction Model

## Purpose

Models the instantaneous rates of change of vegetation
biomass and herbivore populations using a modified
Lotka-Volterra system with logistic vegetation growth.

## Variables and Parameters

| Symbol | Description | Unit |
| ------ | ----------- | ---- |
| V | Vegetation biomass | kg |
| H | Herbivore population | individuals |
| r | Intrinsic vegetation growth rate | 1/day |
| K | Vegetation carrying capacity | kg |
| a | Consumption coefficient | 1/(individual * day) |
| e | Population conversion coefficient | individuals/kg |
| m | Herbivore mortality rate | 1/day |

## Mathematical Model

Vegetation rate:

    dV/dt = r * V * (1 - V/K) - a * V * H

Herbivore rate:

    dH/dt = e * a * V * H - m * H

Vegetation grows logistically and decreases through
herbivore consumption.

Herbivore population growth depends on vegetation
consumption and decreases through natural mortality.

## Assumptions

- Populations are continuous variables.
- Parameters remain constant over time.
- Vegetation consumption follows a mass-action interaction.
- Herbivore population growth is proportional to consumption.
- Mortality is proportional to herbivore population.
- The environment is spatially homogeneous.
- There is no immigration or emigration.

## Reference Scenario

Parameters:

- V = 500 kg
- H = 80 individuals
- r = 0.2
- K = 1000 kg
- a = 0.001
- e = 0.05
- m = 0.02

Expected instantaneous rates:

- Vegetation: 10 kg/day
- Herbivores: 0.4 individuals/day

## Coexistence Equilibrium

For positive interaction parameters, an interior
equilibrium may exist at:

    V* = m / (e * a)

    H* = (r / a) * (1 - V*/K)

A positive coexistence equilibrium requires
0 < V* < K and positive r, a, e, and m.

For the reference parameters:

- V* = 400 kg
- H* = 120 individuals

Both instantaneous rates are zero at this equilibrium.
Equilibrium existence does not establish its stability.

## Implementation

The calculateVegetationHerbivoreRates function:

- Accepts population state and model parameters.
- Validates finite and non-negative inputs.
- Requires a strictly positive carrying capacity.
- Rejects non-finite calculated rates.
- Returns deterministic instantaneous rates.
- Does not mutate its inputs.
- Does not advance simulation time.

## Limitations

- Does not include feeding saturation.
- Does not model individual animals.
- Does not include predators.
- Does not include seasonal or spatial variation.
- Does not model extinction as a discrete event.
- Does not yet provide numerical time integration.
- Parameters are illustrative and are not calibrated
  to a specific real ecosystem.

## Validation

Fifteen unit tests verify:

- Known mathematical reference rates.
- Logistic growth without herbivores.
- Natural mortality without vegetation.
- Zero consumption, conversion, and mortality.
- Empty populations.
- Vegetation decline.
- Coexistence equilibrium.
- Determinism and input immutability.
- Invalid inputs and non-finite calculated rates.
