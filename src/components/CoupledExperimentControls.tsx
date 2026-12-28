
import { useState } from 'react'

import {
  COUPLED_EXPERIMENT_LIMITS,
  DEFAULT_COUPLED_EXPERIMENT,
  type VegetationHerbivoreExperimentConfig
} from '../simulation/experiments/vegetationHerbivoreExperiment'

interface CoupledExperimentControlsProps {
  initialConfig: VegetationHerbivoreExperimentConfig
  onRun: (
    config: VegetationHerbivoreExperimentConfig
  ) => void
}

interface ParameterControl {
  key: keyof VegetationHerbivoreExperimentConfig
  label: string
  unit: string
  step: number
  decimals: number
}

const controls: ParameterControl[] = [
  {
    key: 'initialBiomass',
    label: 'Initial Biomass',
    unit: 'kg',
    step: 10,
    decimals: 0
  },
  {
    key: 'growthRate',
    label: 'Growth Rate',
    unit: '/day',
    step: 0.05,
    decimals: 2
  },
  {
    key: 'carryingCapacity',
    label: 'Carrying Capacity',
    unit: 'kg',
    step: 100,
    decimals: 0
  },
  {
    key: 'initialHerbivorePopulation',
    label: 'Initial Herbivore Population',
    unit: 'individuals',
    step: 1,
    decimals: 0
  },
  {
    key: 'consumptionRate',
    label: 'Consumption Rate',
    unit: '/individual/day',
    step: 0.0001,
    decimals: 4
  },
  {
    key: 'conversionRate',
    label: 'Conversion Rate',
    unit: 'individuals/kg',
    step: 0.005,
    decimals: 3
  },
  {
    key: 'mortalityRate',
    label: 'Mortality Rate',
    unit: '/day',
    step: 0.01,
    decimals: 2
  },
  {
    key: 'durationDays',
    label: 'Simulation Duration',
    unit: 'days',
    step: 1,
    decimals: 0
  }
]

export function CoupledExperimentControls({
  initialConfig,
  onRun
}: CoupledExperimentControlsProps) {
  const [draft, setDraft] =
    useState<VegetationHerbivoreExperimentConfig>(
      { ...initialConfig }
    )

  function updateParameter(
    key: keyof VegetationHerbivoreExperimentConfig,
    value: number
  ) {
    setDraft(previous => ({
      ...previous,
      [key]: value
    }))
  }

  function resetExperiment() {
    const defaults = { ...DEFAULT_COUPLED_EXPERIMENT }

    setDraft(defaults)
    onRun(defaults)
  }

  const hasChanges = controls.some(
    control =>
      draft[control.key] !== initialConfig[control.key]
  )

  return (
    <section
      className="experiment-controls"
      aria-label="Ecological parameters"
    >
      <h2>Experiment Parameters</h2>

      <p>
        Adjust vegetation growth and herbivore
        interaction parameters, then run a new
        simulation.
      </p>

      {controls.map(control => {
        const limits =
          COUPLED_EXPERIMENT_LIMITS[control.key]

        const value = draft[control.key]

        return (
          <div
            className="control-group"
            key={control.key}
          >
            <label htmlFor={control.key}>
              {control.label}

              <strong>
                {value.toFixed(control.decimals)}
                {' '}
                {control.unit}
              </strong>
            </label>

            <input
              id={control.key}
              type="range"
              min={limits.min}
              max={limits.max}
              step={control.step}
              value={value}
              onChange={event =>
                updateParameter(
                  control.key,
                  Number(event.target.value)
                )
              }
            />
          </div>
        )
      })}

      <div className="control-actions">
        <button
          type="button"
          className="run-button"
          onClick={() => onRun({ ...draft })}
        >
          Run Experiment
        </button>

        <button
          type="button"
          className="reset-button"
          onClick={resetExperiment}
        >
          Reset
        </button>
      </div>

      {hasChanges && (
        <p
          className="experiment-pending"
          role="status"
        >
          Parameters changed. Run the experiment
          to update results.
        </p>
      )}
    </section>
  )
}
