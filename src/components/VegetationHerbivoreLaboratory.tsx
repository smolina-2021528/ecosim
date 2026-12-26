
import { useState } from 'react'

import {
  DEFAULT_COUPLED_EXPERIMENT,
  COUPLED_STEP_DAYS,
  runVegetationHerbivoreExperiment,
  type VegetationHerbivoreExperimentConfig
} from '../simulation/experiments/vegetationHerbivoreExperiment'

import {
  CoupledExperimentControls
} from './CoupledExperimentControls'

import {
  PopulationChart
} from '../visualization/components/PopulationChart'

export function VegetationHerbivoreLaboratory() {
  const [experiment, setExperiment] = useState(() => {
    const config = { ...DEFAULT_COUPLED_EXPERIMENT }

    return {
      config,
      simulation: runVegetationHerbivoreExperiment(
        config
      )
    }
  })

  const [error, setError] = useState<string | null>(
    null
  )

  const { config, simulation } = experiment

  const finalBiomass =
    simulation.vegetationPoints[
      simulation.vegetationPoints.length - 1
    ].y

  const finalHerbivores =
    simulation.herbivorePoints[
      simulation.herbivorePoints.length - 1
    ].y

  function handleRunExperiment(
    nextConfig: VegetationHerbivoreExperimentConfig
  ) {
    try {
      const appliedConfig = { ...nextConfig }

      const nextSimulation =
        runVegetationHerbivoreExperiment(
          appliedConfig
        )

      setExperiment({
        config: appliedConfig,
        simulation: nextSimulation
      })

      setError(null)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'The experiment could not be completed.'
      )
    }
  }

  return (
    <>
      <section className="experiment-intro">
        <h2>Vegetation-Herbivore Laboratory</h2>

        <p>
          Explore how vegetation availability,
          herbivore consumption, population growth,
          and mortality interact over time.
        </p>

        <p>
          Parameters are illustrative. Results
          represent mathematical model projections,
          not empirical ecological observations.
        </p>
      </section>

      <CoupledExperimentControls
        initialConfig={config}
        onRun={handleRunExperiment}
      />

      {error !== null && (
        <div
          className="experiment-error"
          role="alert"
        >
          <strong>Experiment could not be completed.</strong>

          <p>{error}</p>

          <p>
            Adjust the parameters or reset the
            experiment. The last successful
            simulation remains displayed.
          </p>
        </div>
      )}

      <section
        className="metrics-grid"
        aria-label="Simulation results"
      >
        <article className="metric-card">
          <span>Initial Biomass</span>

          <strong>
            {config.initialBiomass.toFixed(2)} kg
          </strong>
        </article>

        <article className="metric-card">
          <span>Final Biomass</span>

          <strong>
            {finalBiomass.toFixed(2)} kg
          </strong>
        </article>

        <article className="metric-card">
          <span>Initial Herbivores</span>

          <strong>
            {config.initialHerbivorePopulation}
            {' individuals'}
          </strong>
        </article>

        <article className="metric-card">
          <span>Final Herbivores</span>

          <strong>
            {finalHerbivores.toFixed(2)}
            {' individuals'}
          </strong>
        </article>

        <article className="metric-card">
          <span>Simulated Time</span>

          <strong>
            {simulation.finalState.day} days
          </strong>
        </article>

        <article className="metric-card">
          <span>Integration Steps</span>

          <strong>
            {simulation.history.length - 1}
          </strong>
        </article>
      </section>

      <div className="population-charts">
        <PopulationChart
          points={simulation.vegetationPoints}
          speciesName="Vegetation"
          unit="kg"
          carryingCapacity={config.carryingCapacity}
        />

        <PopulationChart
          points={simulation.herbivorePoints}
          speciesName="Herbivores"
          unit="individuals"
          color="#bd853c"
        />
      </div>

      <footer className="experiment-footer">
        <h3>Applied Experiment Configuration</h3>

        <p>
          Mathematical model: Modified Lotka-Volterra
          with logistic vegetation growth.
        </p>

        <p>
          Numerical method: Fourth-order Runge-Kutta
          (RK4).
        </p>

        <p>
          Integration step: {COUPLED_STEP_DAYS} days
        </p>

        <p>
          Initial biomass: {config.initialBiomass} kg
        </p>

        <p>
          Initial herbivore population:
          {' '}{config.initialHerbivorePopulation}
          {' individuals'}
        </p>

        <p>
          Growth rate: {config.growthRate.toFixed(2)}
          {' /day'}
        </p>

        <p>
          Carrying capacity:
          {' '}{config.carryingCapacity} kg
        </p>

        <p>
          Consumption rate:
          {' '}{config.consumptionRate.toFixed(4)}
          {' /individual/day'}
        </p>

        <p>
          Conversion rate:
          {' '}{config.conversionRate.toFixed(3)}
          {' individuals/kg'}
        </p>

        <p>
          Mortality rate:
          {' '}{config.mortalityRate.toFixed(2)}
          {' /day'}
        </p>

        <p>
          Herbivore populations are modeled as
          continuous quantities. Fractional results
          do not represent literal fractional animals.
        </p>

        <p>
          Predator dynamics are not included.
        </p>

        <p>
          Results generated by EcoSim SimulationRunner.
        </p>
      </footer>
    </>
  )
}
