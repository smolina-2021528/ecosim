
import { useEffect, useState } from 'react'

import type {
  EcosystemState
} from '../domain/ecosystem/ecosystemState'

export const PLAYBACK_SPEEDS = [
  0.5,
  1,
  2,
  4
] as const

export type PlaybackSpeed =
  (typeof PLAYBACK_SPEEDS)[number]

export const BASE_PLAYBACK_RATE = 2
export const PLAYBACK_INTERVAL_MS = 100

interface PlaybackState {
  history: readonly EcosystemState[]
  targetDay: number
  isPlaying: boolean
  speed: PlaybackSpeed
}

/**
 * Finds the latest recorded state at or before
 * the requested simulation day.
 *
 * The history must be non-empty and ordered by day.
 */
function findSnapshotIndex(
  history: readonly EcosystemState[],
  targetDay: number
): number {
  let low = 0
  let high = history.length - 1

  while (low < high) {
    const middle = Math.ceil((low + high) / 2)

    if (history[middle].day <= targetDay) {
      low = middle
    } else {
      high = middle - 1
    }
  }

  return low
}

/**
 * Replays previously calculated ecosystem states.
 *
 * Playback uses elapsed real time and never
 * modifies or recalculates the scientific history.
 */
export function useSimulationPlayback(
  history: readonly EcosystemState[]
) {
  if (history.length === 0) {
    throw new Error(
      'Simulation history must not be empty'
    )
  }

  const firstDay = history[0].day

  const lastIndex = history.length - 1
  const lastDay = history[lastIndex].day

  const [playback, setPlayback] =
    useState<PlaybackState>(() => ({
      history,
      targetDay: firstDay,
      isPlaying: false,
      speed: 1
    }))

  // Reset the playback position when a new
  // simulation history replaces the previous one.
  let activePlayback = playback

  if (playback.history !== history) {
    activePlayback = {
      history,
      targetDay: firstDay,
      isPlaying: false,
      speed: playback.speed
    }

    setPlayback(activePlayback)
  }

  const {
    targetDay,
    isPlaying,
    speed
  } = activePlayback

  const currentIndex = findSnapshotIndex(
    history,
    targetDay
  )

  const currentState = history[currentIndex]

  useEffect(() => {
    if (!isPlaying) {
      return
    }

    let previousTime = performance.now()

    const timer = window.setInterval(() => {
      const currentTime = performance.now()

      const elapsedSeconds = Math.max(
        0,
        (currentTime - previousTime) / 1000
      )

      previousTime = currentTime

      setPlayback(previous => {
        if (
          previous.history !== history ||
          !previous.isPlaying ||
          previous.speed !== speed
        ) {
          return previous
        }

        const nextDay = Math.min(
          lastDay,
          previous.targetDay +
            elapsedSeconds *
            BASE_PLAYBACK_RATE *
            speed
        )

        return {
          ...previous,
          targetDay: nextDay,
          isPlaying: nextDay < lastDay
        }
      })
    }, PLAYBACK_INTERVAL_MS)

    return () => {
      window.clearInterval(timer)
    }
  }, [history, isPlaying, speed, lastDay])

  function play() {
    if (lastDay === firstDay) {
      return
    }

    setPlayback(previous => ({
      ...previous,
      targetDay:
        previous.targetDay >= lastDay
          ? firstDay
          : previous.targetDay,
      isPlaying: true
    }))
  }

  function pause() {
    setPlayback(previous => ({
      ...previous,
      isPlaying: false
    }))
  }

  function restart() {
    setPlayback(previous => ({
      ...previous,
      targetDay: firstDay,
      isPlaying: false
    }))
  }

  function seek(index: number) {
    if (!Number.isSafeInteger(index)) {
      throw new Error(
        'Snapshot index must be an integer'
      )
    }

    const boundedIndex = Math.max(
      0,
      Math.min(index, lastIndex)
    )

    setPlayback(previous => ({
      ...previous,
      targetDay: history[boundedIndex].day,
      isPlaying: false
    }))
  }

  function setSpeed(nextSpeed: PlaybackSpeed) {
    if (!PLAYBACK_SPEEDS.includes(nextSpeed)) {
      throw new Error(
        'Unsupported playback speed'
      )
    }

    setPlayback(previous => ({
      ...previous,
      speed: nextSpeed
    }))
  }

  return {
    currentIndex,
    currentState,
    isPlaying,
    speed,
    play,
    pause,
    restart,
    seek,
    setSpeed
  }
}
