
import { useState } from 'react'

import {
  DEFAULT_EXPERIMENT,
  EXPERIMENT_LIMITS,
  type VegetationExperimentConfig
} from '../simulation/experiments/vegetationExperiment'

interface ExperimentControlsProps {
  initialConfig: VegetationExperimentConfig
  onRun: (config: VegetationExperimentConfig) => void
}

export function ExperimentControls({
  initialConfig,
  onRun
}: ExperimentControlsProps) {
  const [draft, setDraft] = useState<VegetationExperimentConfig>(
    { ...initialConfig }
  )

  function updateParameter(
    key: keyof VegetationExperimentConfig,
    value: number
  ) {
    setDraft(previous => ({
      ...previous,
      [key]: value
    }))
  }

  function resetExperiment() {
    const defaults = { ...DEFAULT_EXPERIMENT }

    setDraft(defaults)
    onRun(defaults)
  }

  return (
    <section
        className="experiment-controls"
        aria-label="Ecological parameters"
      >
      <h2>Experiment Parameters</h2>

      <p>
        Adjust the ecological conditions and run
        a new simulation.
      </p>

      <div className="control-group">
        <label htmlFor="initialBiomass">
          Initial Biomass
          <strong>{draft.initialBiomass} kg</strong>
        </label>

        <input
          id="initialBiomass"
          type="range"
          min={EXPERIMENT_LIMITS.initialBiomass.min}
          max={EXPERIMENT_LIMITS.initialBiomass.max}
          step={10}
          value={draft.initialBiomass}
          onChange={event =>
            updateParameter(
              'initialBiomass',
              Number(event.target.value)
            )
          }
        />
      </div>

      <div className="control-group">
        <label htmlFor="growthRate">
          Growth Rate
          <strong>{draft.growthRate.toFixed(2)} /day</strong>
        </label>

        <input
          id="growthRate"
          type="range"
          min={EXPERIMENT_LIMITS.growthRate.min}
          max={EXPERIMENT_LIMITS.growthRate.max}
          step={0.05}
          value={draft.growthRate}
          onChange={event =>
            updateParameter(
              'growthRate',
              Number(event.target.value)
            )
          }
        />
      </div>

      <div className="control-group">
        <label htmlFor="carryingCapacity">
          Carrying Capacity
          <strong>{draft.carryingCapacity} kg</strong>
        </label>

        <input
          id="carryingCapacity"
          type="range"
          min={EXPERIMENT_LIMITS.carryingCapacity.min}
          max={EXPERIMENT_LIMITS.carryingCapacity.max}
          step={100}
          value={draft.carryingCapacity}
          onChange={event =>
            updateParameter(
              'carryingCapacity',
              Number(event.target.value)
            )
          }
        />
      </div>

      <div className="control-group">
        <label htmlFor="durationDays">
          Simulation Duration
          <strong>{draft.durationDays} days</strong>
        </label>

        <input
          id="durationDays"
          type="range"
          min={EXPERIMENT_LIMITS.durationDays.min}
          max={EXPERIMENT_LIMITS.durationDays.max}
          step={1}
          value={draft.durationDays}
          onChange={event =>
            updateParameter(
              'durationDays',
              Number(event.target.value)
            )
          }
        />
      </div>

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
    </section>
  )
}
