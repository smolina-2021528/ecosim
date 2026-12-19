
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

import { ExperimentControls } from './ExperimentControls'

import {
  DEFAULT_EXPERIMENT
} from '../simulation/experiments/vegetationExperiment'

afterEach(cleanup)

describe('ExperimentControls', () => {
  it('renders the experiment controls', () => {
    render(
      <ExperimentControls
        initialConfig={DEFAULT_EXPERIMENT}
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
    ).toHaveLength(4)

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

  it('displays the default experiment parameters', () => {
    render(
      <ExperimentControls
        initialConfig={DEFAULT_EXPERIMENT}
        onRun={vi.fn()}
      />
    )

    expect(
      screen.getByRole('slider', {
        name: /initial biomass/i
      })
    ).toHaveValue(
      String(DEFAULT_EXPERIMENT.initialBiomass)
    )

    expect(
      screen.getByRole('slider', {
        name: /growth rate/i
      })
    ).toHaveValue(
      String(DEFAULT_EXPERIMENT.growthRate)
    )

    expect(
      screen.getByRole('slider', {
        name: /carrying capacity/i
      })
    ).toHaveValue(
      String(DEFAULT_EXPERIMENT.carryingCapacity)
    )

    expect(
      screen.getByRole('slider', {
        name: /simulation duration/i
      })
    ).toHaveValue(
      String(DEFAULT_EXPERIMENT.durationDays)
    )
  })

  it('updates draft parameters without running the experiment', () => {
    const onRun = vi.fn()

    render(
      <ExperimentControls
        initialConfig={DEFAULT_EXPERIMENT}
        onRun={onRun}
      />
    )

    const slider = screen.getByRole('slider', {
      name: /growth rate/i
    })

    fireEvent.change(slider, {
      target: { value: '0.5' }
    })

    expect(slider).toHaveValue('0.5')

    expect(
      screen.getByText('0.50 /day')
    ).toBeInTheDocument()

    expect(onRun).not.toHaveBeenCalled()
  })

  it('submits all modified parameters when running an experiment', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()

    render(
      <ExperimentControls
        initialConfig={DEFAULT_EXPERIMENT}
        onRun={onRun}
      />
    )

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
        name: /carrying capacity/i
      }),
      { target: { value: '1500' } }
    )

    fireEvent.change(
      screen.getByRole('slider', {
        name: /simulation duration/i
      }),
      { target: { value: '60' } }
    )

    expect(onRun).not.toHaveBeenCalled()

    await user.click(
      screen.getByRole('button', {
        name: 'Run Experiment'
      })
    )

    expect(onRun).toHaveBeenCalledTimes(1)

    expect(onRun).toHaveBeenCalledWith({
      initialBiomass: 200,
      growthRate: 0.5,
      carryingCapacity: 1500,
      durationDays: 60
    })
  })

  it('restores default parameters and runs the default experiment', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()

    render(
      <ExperimentControls
        initialConfig={{
          initialBiomass: 200,
          growthRate: 0.5,
          carryingCapacity: 1500,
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
      DEFAULT_EXPERIMENT
    )

    expect(
      screen.getByRole('slider', {
        name: /initial biomass/i
      })
    ).toHaveValue('100')

    expect(
      screen.getByRole('slider', {
        name: /growth rate/i
      })
    ).toHaveValue('0.2')

    expect(
      screen.getByRole('slider', {
        name: /carrying capacity/i
      })
    ).toHaveValue('1000')

    expect(
      screen.getByRole('slider', {
        name: /simulation duration/i
      })
    ).toHaveValue('30')
  })
})
