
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
  PlaybackControls
} from './PlaybackControls'

function createProps() {
  return {
    currentIndex: 0,
    currentDay: 0,
    firstDay: 0,
    lastDay: 30,
    totalSnapshots: 961,
    isPlaying: false,
    speed: 1 as const,
    onPlay: vi.fn(),
    onPause: vi.fn(),
    onRestart: vi.fn(),
    onSeek: vi.fn(),
    onSpeedChange: vi.fn()
  }
}

afterEach(cleanup)

describe('PlaybackControls', () => {
  it('renders the playback controls and timeline boundaries', () => {
    render(
      <PlaybackControls {...createProps()} />
    )

    expect(
      screen.getByRole('heading', {
        name: 'Simulation Playback'
      })
    ).toBeInTheDocument()

    const timeline = screen.getByRole(
      'slider',
      { name: /simulation timeline/i }
    )

    expect(timeline).toHaveAttribute('min', '0')
    expect(timeline).toHaveAttribute('max', '960')
    expect(timeline).toHaveAttribute('step', '1')
    expect(timeline).toHaveValue('0')

    expect(
      screen.getByRole('button', {
        name: 'Play'
      })
    ).toBeEnabled()

    expect(
      screen.getByRole('button', {
        name: 'Restart'
      })
    ).toBeEnabled()

    expect(
      screen.getByRole('button', {
        name: 'Go to End'
      })
    ).toBeEnabled()

    expect(
      screen.getByRole('combobox', {
        name: 'Playback Speed'
      })
    ).toHaveValue('1')
  })

  it('requests playback when Play is selected', async () => {
    const user = userEvent.setup()
    const props = createProps()

    render(<PlaybackControls {...props} />)

    await user.click(
      screen.getByRole('button', {
        name: 'Play'
      })
    )

    expect(props.onPlay).toHaveBeenCalledTimes(1)
    expect(props.onPause).not.toHaveBeenCalled()
  })

  it('requests a pause while playback is active', async () => {
    const user = userEvent.setup()
    const props = createProps()

    render(
      <PlaybackControls
        {...props}
        isPlaying={true}
      />
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Pause'
      })
    )

    expect(props.onPause).toHaveBeenCalledTimes(1)
    expect(props.onPlay).not.toHaveBeenCalled()
  })

  it('requests restart and final snapshot selection', async () => {
    const user = userEvent.setup()
    const props = createProps()

    render(<PlaybackControls {...props} />)

    await user.click(
      screen.getByRole('button', {
        name: 'Restart'
      })
    )

    expect(props.onRestart)
      .toHaveBeenCalledTimes(1)

    await user.click(
      screen.getByRole('button', {
        name: 'Go to End'
      })
    )

    expect(props.onSeek)
      .toHaveBeenCalledWith(960)
  })

  it('requests a specific recorded snapshot when seeking', () => {
    const props = createProps()

    render(<PlaybackControls {...props} />)

    fireEvent.change(
      screen.getByRole('slider', {
        name: /simulation timeline/i
      }),
      {
        target: { value: '320' }
      }
    )

    expect(props.onSeek)
      .toHaveBeenCalledTimes(1)

    expect(props.onSeek)
      .toHaveBeenCalledWith(320)
  })

  it('requests supported playback speeds and displays the selected day', async () => {
    const user = userEvent.setup()
    const props = createProps()

    render(
      <PlaybackControls
        {...props}
        currentIndex={320}
        currentDay={10}
        speed={2}
      />
    )

    const selector = screen.getByRole(
      'combobox',
      { name: 'Playback Speed' }
    )

    expect(selector).toHaveValue('2')

    expect(
      screen.getAllByRole('option')
        .map(option => option.textContent)
    ).toEqual(['0.5x', '1x', '2x', '4x'])

    expect(
      screen.getByRole('slider', {
        name: /simulation timeline/i
      })
    ).toHaveAttribute(
      'aria-valuetext',
      'Day 10'
    )

    expect(
      screen.getByText('10 / 30')
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'Playback rate: 4 simulated days per real second.'
      )
    ).toBeInTheDocument()

    await user.selectOptions(selector, '4')

    expect(props.onSpeedChange)
      .toHaveBeenCalledWith(4)
  })

  it('disables navigation for a single recorded state', () => {
    render(
      <PlaybackControls
        {...createProps()}
        totalSnapshots={1}
        lastDay={0}
      />
    )

    expect(
      screen.getByRole('slider', {
        name: /simulation timeline/i
      })
    ).toBeDisabled()

    for (const name of [
      'Play',
      'Restart',
      'Go to End'
    ]) {
      expect(
        screen.getByRole('button', { name })
      ).toBeDisabled()
    }
  })
})
