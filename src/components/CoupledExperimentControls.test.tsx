
// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'

import {
  cleanup,
  fireEvent,
  render,
  screen
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'

import {
  CoupledExperimentControls
} from './CoupledExperimentControls'

import {
  COUPLED_EXPERIMENT_LIMITS,
  DEFAULT_COUPLED_EXPERIMENT
} from '../simulation/experiments/vegetationHerbivoreExperiment'

afterEach(cleanup)

const parameters = [
  {
    key: 'initialBiomass',
    name: /initial biomass/i,
    step: 10
  },
  {
    key: 'growthRate',
    name: /growth rate/i,
    step: 0.05
  },
  {
    key: 'carryingCapacity',
    name: /carrying capacity/i,
    step: 100
  },
  {
    key: 'initialHerbivorePopulation',
    name: /initial herbivore population/i,
    step: 1
  },
  {
    key: 'consumptionRate',
    name: /consumption rate/i,
    step: 0.0001
  },
  {
    key: 'conversionRate',
    name: /conversion rate/i,
    step: 0.005
  },
  {
    key: 'mortalityRate',
    name: /mortality rate/i,
    step: 0.01
  },
  {
    key: 'durationDays',
    name: /simulation duration/i,
    step: 1
  }
] as const

describe('CoupledExperimentControls', () => {
  it('renders all eight ecological parameter controls', () => {
    render(
      <CoupledExperimentControls
        initialConfig={DEFAULT_COUPLED_EXPERIMENT}
        onRun={vi.fn()}
      />
    )

    expect(
      screen.getByRole('heading', {
        name: 'Experiment Parameters'
      })
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('slider')
    ).toHaveLength(8)

    for (const parameter of parameters) {
      expect(
        screen.getByRole('slider', {
          name: parameter.name
        })
      ).toBeInTheDocument()
    }

    expect(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Reset'
      })
    ).toBeInTheDocument()
  })

  it('displays the default ecological parameters', () => {
    render(
      <CoupledExperimentControls
        initialConfig={DEFAULT_COUPLED_EXPERIMENT}
        onRun={vi.fn()}
      />
    )

    for (const parameter of parameters) {
      expect(
        screen.getByRole('slider', {
          name: parameter.name
        })
      ).toHaveValue(
        String(
          DEFAULT_COUPLED_EXPERIMENT[parameter.key]
        )
      )
    }
  })

  it('uses the experiment limits and intended slider resolution', () => {
    render(
      <CoupledExperimentControls
        initialConfig={DEFAULT_COUPLED_EXPERIMENT}
        onRun={vi.fn()}
      />
    )

    for (const parameter of parameters) {
      const slider = screen.getByRole('slider', {
        name: parameter.name
      })

      const limits =
        COUPLED_EXPERIMENT_LIMITS[parameter.key]

      expect(slider).toHaveAttribute(
        'min',
        String(limits.min)
      )

      expect(slider).toHaveAttribute(
        'max',
        String(limits.max)
      )

      expect(slider).toHaveAttribute(
        'step',
        String(parameter.step)
      )
    }
  })

  it('updates draft parameters without running the experiment', () => {
    const onRun = vi.fn()

    render(
      <CoupledExperimentControls
        initialConfig={DEFAULT_COUPLED_EXPERIMENT}
        onRun={onRun}
      />
    )

    const slider = screen.getByRole('slider', {
      name: /consumption rate/i
    })

    fireEvent.change(slider, {
      target: { value: '0.002' }
    })

    expect(slider).toHaveValue('0.002')

    expect(
      screen.getByText('0.0020 /individual/day')
    ).toBeInTheDocument()

    expect(
      screen.getByRole('status')
    ).toHaveTextContent(
      'Parameters changed. Run the experiment to update results.'
    )

    expect(onRun).not.toHaveBeenCalled()
  })

  it('submits all modified ecological parameters', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()

    render(
      <CoupledExperimentControls
        initialConfig={DEFAULT_COUPLED_EXPERIMENT}
        onRun={onRun}
      />
    )

    const nextConfig = {
      initialBiomass: 400,
      initialHerbivorePopulation: 120,
      growthRate: 0.4,
      carryingCapacity: 1500,
      consumptionRate: 0.002,
      conversionRate: 0.075,
      mortalityRate: 0.1,
      durationDays: 60
    }

    for (const parameter of parameters) {
      fireEvent.change(
        screen.getByRole('slider', {
          name: parameter.name
        }),
        {
          target: {
            value: String(nextConfig[parameter.key])
          }
        }
      )
    }

    expect(onRun).not.toHaveBeenCalled()

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(onRun).toHaveBeenCalledTimes(1)

    expect(onRun).toHaveBeenCalledWith(
      nextConfig
    )
  })

  it('clears pending feedback when the draft matches the applied configuration', () => {
    render(
      <CoupledExperimentControls
        initialConfig={DEFAULT_COUPLED_EXPERIMENT}
        onRun={vi.fn()}
      />
    )

    expect(
      screen.queryByRole('status')
    ).not.toBeInTheDocument()

    const slider = screen.getByRole('slider', {
      name: /mortality rate/i
    })

    fireEvent.change(slider, {
      target: { value: '0.1' }
    })

    expect(
      screen.getByRole('status')
    ).toBeInTheDocument()

    fireEvent.change(slider, {
      target: {
        value: String(
          DEFAULT_COUPLED_EXPERIMENT.mortalityRate
        )
      }
    })

    expect(
      screen.queryByRole('status')
    ).not.toBeInTheDocument()
  })

  it('restores all defaults and runs the default experiment', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()

    render(
      <CoupledExperimentControls
        initialConfig={{
          initialBiomass: 400,
          initialHerbivorePopulation: 120,
          growthRate: 0.4,
          carryingCapacity: 1500,
          consumptionRate: 0.002,
          conversionRate: 0.075,
          mortalityRate: 0.1,
          durationDays: 60
        }}
        onRun={onRun}
      />
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Reset'
      })
    )

    expect(onRun).toHaveBeenCalledTimes(1)

    expect(onRun).toHaveBeenCalledWith(
      DEFAULT_COUPLED_EXPERIMENT
    )

    for (const parameter of parameters) {
      expect(
        screen.getByRole('slider', {
          name: parameter.name
        })
      ).toHaveValue(
        String(
          DEFAULT_COUPLED_EXPERIMENT[parameter.key]
        )
      )
    }
  })
})
