
import { useState } from 'react'

import {
  VegetationLaboratory
} from './components/VegetationLaboratory'

import {
  VegetationHerbivoreLaboratory
} from './components/VegetationHerbivoreLaboratory'

import './App.css'

type ExperimentMode =
  | 'vegetation'
  | 'vegetation-herbivore'

function App() {
  const [mode, setMode] =
    useState<ExperimentMode>('vegetation')

  return (
    <main className="ecosim-app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-icon">🌱</span>

          <div>
            <h1>EcoSim</h1>
            <p>Interactive Ecosystem Laboratory</p>
          </div>
        </div>

        <span className="status-badge">
          Phase 3 · Interactive Experiments
        </span>
      </header>

      <section
        className="experiment-selection"
        aria-label="Experiment selection"
      >
        <label htmlFor="experimentMode">
          Experiment Type
        </label>

        <select
          id="experimentMode"
          value={mode}
          onChange={event => {
            const nextMode = event.target.value

            if (
              nextMode === 'vegetation' ||
              nextMode === 'vegetation-herbivore'
            ) {
              setMode(nextMode)
            }
          }}
        >
          <option value="vegetation">
            Vegetation Growth
          </option>

          <option value="vegetation-herbivore">
            Vegetation-Herbivore
          </option>
        </select>
      </section>

      {mode === 'vegetation' ? (
        <VegetationLaboratory />
      ) : (
        <VegetationHerbivoreLaboratory />
      )}
    </main>
  )
}

export default App
