
// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'

import {
  act,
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

import * as coupledExperiment from
  './simulation/experiments/vegetationHerbivoreExperiment'

import type {
  PopulationPoint
} from './visualization/data/populationSeries'



vi.mock(
  './visualization/components/PopulationChart',
  () => ({
    PopulationChart: ({
      points,
      speciesName,
      unit,
      selectedIndex
    }: {
      points: PopulationPoint[]
      speciesName: string
      unit: string
      selectedIndex?: number
    }) => (
      <div
        data-testid="population-chart"
        data-species={speciesName}
        data-unit={unit}
        data-selected-index={selectedIndex}
      >
        {JSON.stringify(points)}
      </div>
    )
  })
)



afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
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



function getSpeciesChart(
  speciesName: string
): HTMLElement {
  const chart = screen
    .getAllByTestId('population-chart')
    .find(element =>
      element.getAttribute('data-species') === speciesName
    )

  if (!chart) {
    throw new Error(
      `Population chart not found: ${speciesName}`
    )
  }

  return chart
}

describe('App coupled experiment integration', () => {
  it('starts with the original vegetation experiment', () => {
    render(<App />)

    expect(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      })
    ).toHaveValue('vegetation')

    expect(
      screen.getByRole('heading', {
        name: 'Vegetation Growth Laboratory'
      })
    ).toBeInTheDocument()

    expect(
      within(
        screen.getByRole('region', {
          name: 'Ecological parameters'
        })
      ).getAllByRole('slider')
    ).toHaveLength(4)

    expect(
      within(
        screen.getByRole('region', {
          name: 'Simulation playback'
        })
      ).getAllByRole('slider')
    ).toHaveLength(1)

    expect(
      screen.getAllByTestId('population-chart')
    ).toHaveLength(1)

    expect(
      screen.queryByText('Final Herbivores')
    ).not.toBeInTheDocument()
  })

  it('displays the default coupled experiment and both population series', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    expect(
      screen.getByRole('heading', {
        name: 'Vegetation-Herbivore Laboratory'
      })
    ).toBeInTheDocument()

    expect(
      within(
        screen.getByRole('region', {
          name: 'Ecological parameters'
        })
      ).getAllByRole('slider')
    ).toHaveLength(8)

    expect(
      within(
        screen.getByRole('region', {
          name: 'Simulation playback'
        })
      ).getAllByRole('slider')
    ).toHaveLength(1)

    expect(
      within(getMetric('Initial Biomass'))
        .getByText('100.00 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Biomass'))
        .getByText('575.12 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Initial Herbivores'))
        .getByText('80 individuals')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Herbivores'))
        .getByText('74.01 individuals')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Simulated Time'))
        .getByText('30 days')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Integration Steps'))
        .getByText('960')
    ).toBeInTheDocument()

    const expected =
      coupledExperiment.runVegetationHerbivoreExperiment(
        coupledExperiment.DEFAULT_COUPLED_EXPERIMENT
      )

    const vegetationChart =
      getSpeciesChart('Vegetation')

    const herbivoreChart =
      getSpeciesChart('Herbivores')

    expect(
      screen.getAllByTestId('population-chart')
    ).toHaveLength(2)

    expect(vegetationChart).toHaveAttribute(
      'data-unit',
      'kg'
    )

    expect(herbivoreChart).toHaveAttribute(
      'data-unit',
      'individuals'
    )

    expect(vegetationChart.textContent).toBe(
      JSON.stringify(expected.vegetationPoints)
    )

    expect(herbivoreChart.textContent).toBe(
      JSON.stringify(expected.herbivorePoints)
    )
  })

  it('preserves both applied population series while editing parameters', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    const originalVegetation =
      getSpeciesChart('Vegetation').textContent

    const originalHerbivores =
      getSpeciesChart('Herbivores').textContent

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial herbivore population/i
      }),
      { target: { value: '150' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /consumption rate/i
      }),
      { target: { value: '0.002' } }
    )

    expect(
      within(getMetric('Initial Herbivores'))
        .getByText('80 individuals')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Herbivores'))
        .getByText('74.01 individuals')
    ).toBeInTheDocument()

    expect(
      getSpeciesChart('Vegetation').textContent
    ).toBe(originalVegetation)

    expect(
      getSpeciesChart('Herbivores').textContent
    ).toBe(originalHerbivores)

    expect(
      screen.getByRole('status')
    ).toBeInTheDocument()
  })

  it('updates both population series when running a modified experiment', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial biomass/i
      }),
      { target: { value: '300' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial herbivore population/i
      }),
      { target: { value: '100' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /consumption rate/i
      }),
      { target: { value: '0.002' } }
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

    const expected =
      coupledExperiment.runVegetationHerbivoreExperiment({
        ...coupledExperiment.DEFAULT_COUPLED_EXPERIMENT,
        initialBiomass: 300,
        initialHerbivorePopulation: 100,
        consumptionRate: 0.002,
        durationDays: 60
      })

    const finalBiomass =
      expected.vegetationPoints[
        expected.vegetationPoints.length - 1
      ].y

    const finalHerbivores =
      expected.herbivorePoints[
        expected.herbivorePoints.length - 1
      ].y

    expect(
      within(getMetric('Initial Biomass'))
        .getByText('300.00 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Initial Herbivores'))
        .getByText('100 individuals')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Biomass'))
        .getByText(`${finalBiomass.toFixed(2)} kg`)
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Herbivores'))
        .getByText(
          `${finalHerbivores.toFixed(2)} individuals`
        )
    ).toBeInTheDocument()

    expect(
      within(getMetric('Simulated Time'))
        .getByText('60 days')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Integration Steps'))
        .getByText('1920')
    ).toBeInTheDocument()

    expect(
      getSpeciesChart('Vegetation').textContent
    ).toBe(
      JSON.stringify(expected.vegetationPoints)
    )

    expect(
      getSpeciesChart('Herbivores').textContent
    ).toBe(
      JSON.stringify(expected.herbivorePoints)
    )

    expect(
      screen.queryByRole('status')
    ).not.toBeInTheDocument()
  })

  it('displays the coexistence equilibrium correctly', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial biomass/i
      }),
      { target: { value: '400' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial herbivore population/i
      }),
      { target: { value: '120' } }
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(
      within(getMetric('Final Biomass'))
        .getByText('400.00 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Herbivores'))
        .getByText('120.00 individuals')
    ).toBeInTheDocument()
  })

  it('restores both population series when resetting', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    const originalVegetation =
      getSpeciesChart('Vegetation').textContent

    const originalHerbivores =
      getSpeciesChart('Herbivores').textContent

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial biomass/i
      }),
      { target: { value: '400' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial herbivore population/i
      }),
      { target: { value: '120' } }
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(
      getSpeciesChart('Vegetation').textContent
    ).not.toBe(originalVegetation)

    expect(
      getSpeciesChart('Herbivores').textContent
    ).not.toBe(originalHerbivores)

    await user.click(
      screen.getByRole('button', {
        name: 'Reset'
      })
    )

    expect(
      getSpeciesChart('Vegetation').textContent
    ).toBe(originalVegetation)

    expect(
      getSpeciesChart('Herbivores').textContent
    ).toBe(originalHerbivores)

    expect(
      within(getMetric('Final Biomass'))
        .getByText('575.12 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Herbivores'))
        .getByText('74.01 individuals')
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('status')
    ).not.toBeInTheDocument()
  })

  it('restores default configurations when switching between laboratories', async () => {
    const user = userEvent.setup()

    render(<App />)

    const selector = screen.getByRole('combobox', {
      name: 'Experiment Type'
    })

    await user.selectOptions(
      selector,
      'vegetation-herbivore'
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial herbivore population/i
      }),
      { target: { value: '150' } }
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(
      within(getMetric('Initial Herbivores'))
        .getByText('150 individuals')
    ).toBeInTheDocument()

    await user.selectOptions(
      selector,
      'vegetation'
    )

    expect(
      within(
        screen.getByRole('region', {
          name: 'Ecological parameters'
        })
      ).getAllByRole('slider')
    ).toHaveLength(4)

    expect(
      within(
        screen.getByRole('region', {
          name: 'Simulation playback'
        })
      ).getAllByRole('slider')
    ).toHaveLength(1)

    expect(
      screen.getAllByTestId('population-chart')
    ).toHaveLength(1)

    expect(
      within(getMetric('Final Biomass'))
        .getByText('978.18 kg')
    ).toBeInTheDocument()

    await user.selectOptions(
      selector,
      'vegetation-herbivore'
    )

    expect(
      screen.getByRole('slider', {
        name: /initial herbivore population/i
      })
    ).toHaveValue('80')

    expect(
      within(getMetric('Final Herbivores'))
        .getByText('74.01 individuals')
    ).toBeInTheDocument()
  })

  it('preserves the last valid simulation after a failed run and recovers on reset', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    const originalVegetation =
      getSpeciesChart('Vegetation').textContent

    const originalHerbivores =
      getSpeciesChart('Herbivores').textContent

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial biomass/i
      }),
      { target: { value: '500' } }
    )

    const runSpy = vi.spyOn(
      coupledExperiment,
      'runVegetationHerbivoreExperiment'
    )

    runSpy.mockImplementationOnce(() => {
      throw new Error(
        'Invalid integration state. Reduce the time step.'
      )
    })

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(runSpy).toHaveBeenCalledTimes(1)

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent(
      'Invalid integration state. Reduce the time step.'
    )

    expect(
      within(getMetric('Initial Biomass'))
        .getByText('100.00 kg')
    ).toBeInTheDocument()

    expect(
      within(getMetric('Final Biomass'))
        .getByText('575.12 kg')
    ).toBeInTheDocument()

    expect(
      getSpeciesChart('Vegetation').textContent
    ).toBe(originalVegetation)

    expect(
      getSpeciesChart('Herbivores').textContent
    ).toBe(originalHerbivores)

    expect(
      screen.getByRole('status')
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Reset'
      })
    )

    expect(
      screen.queryByRole('alert')
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('status')
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('slider', {
        name: /initial biomass/i
      })
    ).toHaveValue('100')

    expect(
      getSpeciesChart('Vegetation').textContent
    ).toBe(originalVegetation)

    expect(
      getSpeciesChart('Herbivores').textContent
    ).toBe(originalHerbivores)
  })
})



describe('App simulation playback integration', () => {
  it('synchronizes the vegetation timeline, metrics, and chart selection', () => {
    render(<App />)

    const simulation = runVegetationExperiment(
      DEFAULT_EXPERIMENT
    )

    const chart =
      getSpeciesChart('Vegetation')

    const originalSeries = chart.textContent

    expect(chart).toHaveAttribute(
      'data-selected-index',
      '0'
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('0 days')
    ).toBeInTheDocument()

    fireEvent.change(
      screen.getByRole('slider', {
        name: /simulation timeline/i
      }),
      { target: { value: '10' } }
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('10 days')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Vegetation Biomass')
      ).getByText(
        `${simulation.points[10].y.toFixed(2)} kg`
      )
    ).toBeInTheDocument()

    expect(chart).toHaveAttribute(
      'data-selected-index',
      '10'
    )

    expect(chart.textContent)
      .toBe(originalSeries)

    expect(
      within(getMetric('Final Biomass'))
        .getByText('978.18 kg')
    ).toBeInTheDocument()
  })

  it('synchronizes both coupled populations with the same recorded state', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    const simulation =
      coupledExperiment.runVegetationHerbivoreExperiment(
        coupledExperiment.DEFAULT_COUPLED_EXPERIMENT
      )

    const vegetationChart =
      getSpeciesChart('Vegetation')

    const herbivoreChart =
      getSpeciesChart('Herbivores')

    fireEvent.change(
      screen.getByRole('slider', {
        name: /simulation timeline/i
      }),
      { target: { value: '320' } }
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('10 days')
    ).toBeInTheDocument()

    const biomass =
      simulation.vegetationPoints[320].y

    const herbivores =
      simulation.herbivorePoints[320].y

    expect(
      within(
        getMetric('Current Vegetation Biomass')
      ).getByText(
        `${biomass.toFixed(2)} kg`
      )
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Herbivore Population')
      ).getByText(
        `${herbivores.toFixed(2)} individuals`
      )
    ).toBeInTheDocument()

    expect(vegetationChart).toHaveAttribute(
      'data-selected-index',
      '320'
    )

    expect(herbivoreChart).toHaveAttribute(
      'data-selected-index',
      '320'
    )

    expect(vegetationChart.textContent).toBe(
      JSON.stringify(simulation.vegetationPoints)
    )

    expect(herbivoreChart.textContent).toBe(
      JSON.stringify(simulation.herbivorePoints)
    )

    expect(
      within(getMetric('Final Herbivores'))
        .getByText('74.01 individuals')
    ).toBeInTheDocument()
  })

  it('navigates to the final coupled state and restarts without recalculating', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    const runSpy = vi.spyOn(
      coupledExperiment,
      'runVegetationHerbivoreExperiment'
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Go to End'
      })
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('30 days')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Vegetation Biomass')
      ).getByText('575.12 kg')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Herbivore Population')
      ).getByText('74.01 individuals')
    ).toBeInTheDocument()

    expect(
      getSpeciesChart('Vegetation')
    ).toHaveAttribute(
      'data-selected-index',
      '960'
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Restart'
      })
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('0 days')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Vegetation Biomass')
      ).getByText('100.00 kg')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Herbivore Population')
      ).getByText('80.00 individuals')
    ).toBeInTheDocument()

    expect(
      getSpeciesChart('Herbivores')
    ).toHaveAttribute(
      'data-selected-index',
      '0'
    )

    expect(runSpy).not.toHaveBeenCalled()
  })

  it('preserves playback while editing and resets its position after Run and Reset', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Experiment Type'
      }),
      'vegetation-herbivore'
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Go to End'
      })
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /initial biomass/i
      }),
      { target: { value: '400' } }
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('30 days')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Vegetation Biomass')
      ).getByText('575.12 kg')
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('0 days')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Vegetation Biomass')
      ).getByText('400.00 kg')
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Play'
      })
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Go to End'
      })
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Reset'
      })
    )

    expect(
      within(getMetric('Current Simulation Day'))
        .getByText('0 days')
    ).toBeInTheDocument()

    expect(
      within(
        getMetric('Current Vegetation Biomass')
      ).getByText('100.00 kg')
    ).toBeInTheDocument()

    expect(
      getSpeciesChart('Vegetation')
    ).toHaveAttribute(
      'data-selected-index',
      '0'
    )
  })

  it('advances and pauses playback and removes timers when switching laboratories', () => {
    vi.useFakeTimers({
      toFake: [
        'setInterval',
        'clearInterval',
        'performance'
      ]
    })

    try {
      render(<App />)

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Play'
        })
      )

      act(() => {
        vi.advanceTimersByTime(1100)
      })

      expect(
        within(getMetric('Current Simulation Day'))
          .getByText('2 days')
      ).toBeInTheDocument()

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Pause'
        })
      )

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(
        within(getMetric('Current Simulation Day'))
          .getByText('2 days')
      ).toBeInTheDocument()

      expect(vi.getTimerCount()).toBe(0)

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Play'
        })
      )

      expect(vi.getTimerCount()).toBe(1)

      fireEvent.change(
        screen.getByRole('combobox', {
          name: 'Experiment Type'
        }),
        {
          target: {
            value: 'vegetation-herbivore'
          }
        }
      )

      expect(vi.getTimerCount()).toBe(0)

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(
        within(getMetric('Current Simulation Day'))
          .getByText('0 days')
      ).toBeInTheDocument()

      expect(
        getSpeciesChart('Herbivores')
      ).toHaveAttribute(
        'data-selected-index',
        '0'
      )
    } finally {
      cleanup()
      vi.useRealTimers()
    }
  })

  it('pauses playback and preserves the selected state after a failed experiment', () => {
    vi.useFakeTimers({
      toFake: [
        'setInterval',
        'clearInterval',
        'performance'
      ]
    })

    try {
      render(<App />)

      fireEvent.change(
        screen.getByRole('combobox', {
          name: 'Experiment Type'
        }),
        {
          target: {
            value: 'vegetation-herbivore'
          }
        }
      )

      fireEvent.change(
        screen.getByRole('slider', {
          name: /simulation timeline/i
        }),
        { target: { value: '320' } }
      )

      const vegetationChart =
        getSpeciesChart('Vegetation')

      const herbivoreChart =
        getSpeciesChart('Herbivores')

      const originalVegetation =
        vegetationChart.textContent

      const originalHerbivores =
        herbivoreChart.textContent

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Play'
        })
      )

      expect(vi.getTimerCount()).toBe(1)

      fireEvent.change(
        screen.getByRole('slider', {
          name: /initial biomass/i
        }),
        { target: { value: '500' } }
      )

      vi.spyOn(
        coupledExperiment,
        'runVegetationHerbivoreExperiment'
      ).mockImplementationOnce(() => {
        throw new Error(
          'Invalid integration state.'
        )
      })

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Run Experiment'
        })
      )

      expect(
        screen.getByRole('alert')
      ).toHaveTextContent(
        'Invalid integration state.'
      )

      expect(
        screen.getByRole('button', {
          name: 'Play'
        })
      ).toBeInTheDocument()

      expect(vi.getTimerCount()).toBe(0)

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(
        within(getMetric('Current Simulation Day'))
          .getByText('10 days')
      ).toBeInTheDocument()

      expect(vegetationChart).toHaveAttribute(
        'data-selected-index',
        '320'
      )

      expect(herbivoreChart).toHaveAttribute(
        'data-selected-index',
        '320'
      )

      expect(vegetationChart.textContent)
        .toBe(originalVegetation)

      expect(herbivoreChart.textContent)
        .toBe(originalHerbivores)
    } finally {
      cleanup()
      vi.useRealTimers()
    }
  })
})
