
// @vitest-environment jsdom

import {
  act,
  cleanup,
  renderHook
} from '@testing-library/react'

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'

import type {
  EcosystemState
} from '../domain/ecosystem/ecosystemState'

import {
  DEFAULT_EXPERIMENT,
  runVegetationExperiment
} from '../simulation/experiments/vegetationExperiment'

import {
  DEFAULT_COUPLED_EXPERIMENT,
  runVegetationHerbivoreExperiment
} from '../simulation/experiments/vegetationHerbivoreExperiment'

import {
  PLAYBACK_SPEEDS,
  useSimulationPlayback
} from './useSimulationPlayback'

function createHistory(
  days: number[]
): EcosystemState[] {
  return days.map(day => ({
    day,
    populations: [
      {
        speciesId: 'grass',
        quantity: 100 + day
      }
    ]
  }))
}

function advanceTime(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds)
  })
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setInterval',
      'clearInterval',
      'performance'
    ]
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('useSimulationPlayback', () => {
  it('starts paused at the first recorded state', () => {
    const history = createHistory([0, 1, 2, 3])

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    expect(result.current.currentIndex).toBe(0)

    expect(result.current.currentState)
      .toBe(history[0])

    expect(result.current.isPlaying).toBe(false)
    expect(result.current.speed).toBe(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('advances according to elapsed real time', () => {
    const history = createHistory(
      [0, 1, 2, 3, 4, 5]
    )

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.play()
    })

    advanceTime(1100)

    expect(result.current.currentIndex).toBe(2)
    expect(result.current.currentState.day).toBe(2)
    expect(result.current.isPlaying).toBe(true)
  })

  it('preserves the selected state while paused and resumes playback', () => {
    const history = createHistory(
      [0, 1, 2, 3, 4, 5, 6]
    )

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.play()
    })

    advanceTime(1100)

    act(() => {
      result.current.pause()
    })

    const pausedIndex =
      result.current.currentIndex

    advanceTime(5000)

    expect(result.current.currentIndex)
      .toBe(pausedIndex)

    expect(result.current.isPlaying).toBe(false)
    expect(vi.getTimerCount()).toBe(0)

    act(() => {
      result.current.play()
    })

    advanceTime(1100)

    expect(result.current.currentIndex).toBe(4)
    expect(result.current.isPlaying).toBe(true)
  })

  it('seeks to a recorded state and pauses playback', () => {
    const history = createHistory(
      [0, 0.25, 0.5, 0.75, 1]
    )

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.play()
    })

    act(() => {
      result.current.seek(3)
    })

    expect(result.current.currentIndex).toBe(3)

    expect(result.current.currentState)
      .toBe(history[3])

    expect(result.current.currentState.day)
      .toBe(0.75)

    expect(result.current.isPlaying).toBe(false)

    advanceTime(2000)

    expect(result.current.currentIndex).toBe(3)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('bounds seek operations to the available history', () => {
    const history = createHistory([0, 1, 2])

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.seek(100)
    })

    expect(result.current.currentIndex).toBe(2)

    act(() => {
      result.current.seek(-100)
    })

    expect(result.current.currentIndex).toBe(0)
  })

  it('rejects invalid snapshot indices', () => {
    const history = createHistory([0, 1, 2])

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    for (const index of [
      0.5,
      NaN,
      Infinity,
      -Infinity
    ]) {
      expect(() =>
        result.current.seek(index)
      ).toThrow(
        'Snapshot index must be an integer'
      )
    }

    expect(result.current.currentIndex).toBe(0)
  })

  it('restarts at the first state without playing', () => {
    const history = createHistory([0, 1, 2, 3])

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.seek(2)
    })

    act(() => {
      result.current.play()
    })

    act(() => {
      result.current.restart()
    })

    expect(result.current.currentIndex).toBe(0)
    expect(result.current.isPlaying).toBe(false)

    advanceTime(5000)

    expect(result.current.currentIndex).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('supports all four playback speeds', () => {
    const history = createHistory(
      Array.from(
        { length: 41 },
        (_, index) => index
      )
    )

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    for (const speed of PLAYBACK_SPEEDS) {
      act(() => {
        result.current.restart()
        result.current.setSpeed(speed)
      })

      expect(result.current.speed).toBe(speed)

      act(() => {
        result.current.play()
      })

      advanceTime(1100)

      const expectedDay = Math.floor(
        1.1 * 2 * speed
      )

      expect(result.current.currentState.day)
        .toBe(expectedDay)
    }
  })

  it('changes speed during playback without moving the selected state immediately', () => {
    const history = createHistory(
      Array.from(
        { length: 21 },
        (_, index) => index
      )
    )

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.play()
    })

    advanceTime(1100)

    const previousIndex =
      result.current.currentIndex

    act(() => {
      result.current.setSpeed(2)
    })

    expect(result.current.currentIndex)
      .toBe(previousIndex)

    expect(result.current.isPlaying).toBe(true)

    advanceTime(1100)

    expect(result.current.currentState.day).toBe(6)
  })

  it('uses equivalent simulated time for different history resolutions', () => {
    const vegetation = runVegetationExperiment({
      ...DEFAULT_EXPERIMENT,
      durationDays: 3
    })

    const coupled =
      runVegetationHerbivoreExperiment({
        ...DEFAULT_COUPLED_EXPERIMENT,
        durationDays: 3
      })

    const first = renderHook(() =>
      useSimulationPlayback(vegetation.history)
    )

    const second = renderHook(() =>
      useSimulationPlayback(coupled.history)
    )

    act(() => {
      first.result.current.play()
      second.result.current.play()
    })

    advanceTime(1100)

    expect(first.result.current.currentState.day)
      .toBe(2)

    expect(second.result.current.currentState.day)
      .toBeCloseTo(2.1875, 8)

    advanceTime(1000)

    expect(first.result.current.currentState.day)
      .toBe(3)

    expect(second.result.current.currentState.day)
      .toBe(3)

    expect(first.result.current.isPlaying)
      .toBe(false)

    expect(second.result.current.isPlaying)
      .toBe(false)

    expect(vi.getTimerCount()).toBe(0)
  })

  it('selects the latest recorded state without interpolating', () => {
    const history = createHistory(
      [0, 0.3, 0.7, 1.8, 4]
    )

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.play()
    })

    advanceTime(600)

    // The target day is 1.2.
    // The latest recorded state is day 0.7.
    expect(result.current.currentIndex).toBe(2)

    expect(result.current.currentState)
      .toBe(history[2])

    expect(result.current.currentState.day)
      .toBe(0.7)
  })

  it('stops at the final state and replays from the beginning', () => {
    const history = createHistory([0, 1, 2])

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.play()
    })

    advanceTime(3000)

    expect(result.current.currentIndex).toBe(2)
    expect(result.current.isPlaying).toBe(false)
    expect(vi.getTimerCount()).toBe(0)

    act(() => {
      result.current.play()
    })

    expect(result.current.currentIndex).toBe(0)
    expect(result.current.isPlaying).toBe(true)

    advanceTime(600)

    expect(result.current.currentIndex).toBe(1)
  })

  it('handles a history containing only one state', () => {
    const history = createHistory([0])

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.play()
    })

    advanceTime(5000)

    expect(result.current.currentIndex).toBe(0)
    expect(result.current.isPlaying).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('resets playback when the history changes and cleans up on unmount', () => {
    const original = createHistory(
      [0, 1, 2, 3, 4, 5]
    )

    const replacement = createHistory(
      [0, 0.5, 1]
    )

    const {
      result,
      rerender,
      unmount
    } = renderHook(
      ({ history }) =>
        useSimulationPlayback(history),
      {
        initialProps: {
          history: original
        }
      }
    )

    act(() => {
      result.current.setSpeed(2)
      result.current.play()
    })

    advanceTime(600)

    expect(result.current.currentIndex)
      .toBeGreaterThan(0)

    rerender({
      history: replacement
    })

    expect(result.current.currentIndex).toBe(0)

    expect(result.current.currentState)
      .toBe(replacement[0])

    expect(result.current.speed).toBe(2)
    expect(result.current.isPlaying).toBe(false)
    expect(vi.getTimerCount()).toBe(0)

    act(() => {
      result.current.play()
    })

    expect(vi.getTimerCount()).toBe(1)

    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })

  it('preserves the original scientific history throughout playback', () => {
    const simulation =
      runVegetationHerbivoreExperiment(
        DEFAULT_COUPLED_EXPERIMENT
      )

    const history = simulation.history

    const original = JSON.stringify(history)

    for (const state of history) {
      for (const population of state.populations) {
        Object.freeze(population)
      }

      Object.freeze(state.populations)
      Object.freeze(state)
    }

    Object.freeze(history)

    const { result } = renderHook(() =>
      useSimulationPlayback(history)
    )

    act(() => {
      result.current.seek(320)
    })

    expect(result.current.currentState)
      .toBe(history[320])

    act(() => {
      result.current.setSpeed(4)
      result.current.play()
    })

    advanceTime(3000)

    expect(result.current.currentIndex)
      .toBe(history.length - 1)

    expect(result.current.currentState)
      .toEqual(simulation.finalState)

    act(() => {
      result.current.restart()
    })

    expect(result.current.currentState)
      .toEqual(simulation.initialState)

    expect(JSON.stringify(history))
      .toBe(original)
  })
})
