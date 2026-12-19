
// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'

import App from './App'

import {
  DEFAULT_EXPERIMENT,
  runVegetationExperiment
} from './simulation/experiments/vegetationExperiment'

import type {
  PopulationPoint
} from './visualization/data/populationSeries'

vi.mock(
  './visualization/components/PopulationChart',
  () => ({
    PopulationChart: ({
      points
    }: {
      points: PopulationPoint[]
    }) => (
      <div data-testid="population-chart">
        {JSON.stringify(points)}
      </div>
    )
  })
)

afterEach(cleanup)

function getMetric(name: string): HTMLElement {
  const label = screen.getAllByText(name, {
    exact: true
  }).find(element => element.closest('article'))

  const card = label?.closest('article')

  if (!card) {
    throw new Error(`Metric not found: ${name}`)
  }

  return card
}

describe('App experiment integration', () => {
  it('displays the default simulation results', () => {
    render(<App />)

    expect(
      within(getMetric('Initial Biomass'))
        .getByText('100.00 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Biomass'))
        .getByText('978.18 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Simulated Time'))
        .getByText('30 days')
    ).toBeInTheDocument()

    const simulation = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    expect(
      screen.getByTestId('population-chart').textContent
    ).toBe(JSON.stringify(simulation.points))
  })

  it('preserves simulation results while editing parameters', () => {
    render(<App />)

    const originalChart =
      screen.getByTestId('population-chart').textContent

    fireEvent.change(
      screen.getByRole('slider', {
        name: /growth rate/i
      }),
      { target: { value: '0.5' } }
    )

    expect(
      screen.getByRole('slider', {
        name: /growth rate/i
      })
    ).toHaveValue('0.5')

    expect(
      within(getMetric('Final Biomass'))
        .getByText('978.18 kg')
    ).toBeInTheDocument()

    expect(
      screen.getByTestId('population-chart').textContent
    ).toBe(originalChart)
  })

  it('updates simulation results and chart data when running an experiment', async () => {
    const user = userEvent.setup()

    render(<App />)

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial biomass/i
      }),
      { target: { value: '200' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /growth rate/i
      }),
      { target: { value: '0.5' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /simulation duration/i
      }),
      { target: { value: '60' } }
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    const expectedSimulation = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      initialBiomass: 200,
      growthRate: 0.5,
      durationDays: 60
    })

    const finalBiomass =
      expectedSimulation.points[
        expectedSimulation.points.length - 1
      ].y

    expect(
      within(getMetric('Initial Biomass'))
        .getByText('200.00 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Biomass'))
        .getByText(`${finalBiomass.toFixed(2)} kg`)
    ).toBeInTheDocument()

    expect(
      within(getMetric('Simulated Time'))
        .getByText('60 days')
    ).toBeInTheDocument()

    expect(
      screen.getByTestId('population-chart').textContent
    ).toBe(JSON.stringify(expectedSimulation.points))
  })

  it('restores the original simulation when resetting', async () => {
    const user = userEvent.setup()

    render(<App />)

    const originalChart =
      screen.getByTestId('population-chart').textContent

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial biomass/i
      }),
      { target: { value: '300' } }
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(
      within(getMetric('Initial Biomass'))
        .getByText('300.00 kg')
    ).toBeInTheDocument()

    expect(
      screen.getByTestId('population-chart').textContent
    ).not.toBe(originalChart)

    await user.click(
      screen.getByRole('button', {
        name: 'Reset'
      })
    )

    expect(
      within(getMetric('Initial Biomass'))
        .getByText('100.00 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Biomass'))
        .getByText('978.18 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Simulated Time'))
        .getByText('30 days')
    ).toBeInTheDocument()

    expect(
      screen.getByTestId('population-chart').textContent
    ).toBe(originalChart)
  })
})
