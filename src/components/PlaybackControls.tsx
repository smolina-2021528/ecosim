
import {
  BASE_PLAYBACK_RATE,
  PLAYBACK_SPEEDS,
  type PlaybackSpeed
} from '../hooks/useSimulationPlayback'

interface PlaybackControlsProps {
  currentIndex: number
  currentDay: number
  firstDay: number
  lastDay: number
  totalSnapshots: number
  isPlaying: boolean
  speed: PlaybackSpeed
  onPlay: () => void
  onPause: () => void
  onRestart: () => void
  onSeek: (index: number) => void
  onSpeedChange: (speed: PlaybackSpeed) => void
}

export function PlaybackControls({
  currentIndex,
  currentDay,
  firstDay,
  lastDay,
  totalSnapshots,
  isPlaying,
  speed,
  onPlay,
  onPause,
  onRestart,
  onSeek,
  onSpeedChange
}: PlaybackControlsProps) {
  const lastIndex = totalSnapshots - 1

  const hasMultipleSnapshots =
    totalSnapshots > 1

  return (
    <section
      className="playback-controls"
      aria-label="Simulation playback"
    >
      <header className="playback-header">
        <div>
          <h2>Simulation Playback</h2>

          <p>
            Explore previously calculated
            ecosystem states over time.
          </p>
        </div>

        <div className="playback-day">
          <span>Selected Day</span>

          <strong>
            {currentDay} / {lastDay}
          </strong>
        </div>
      </header>

      <div className="control-group">
        <label htmlFor="simulationTimeline">
          Simulation Timeline

          <strong>
            {currentIndex + 1} / {totalSnapshots}
            {' snapshots'}
          </strong>
        </label>

        <input
          id="simulationTimeline"
          type="range"
          min={0}
          max={lastIndex}
          step={1}
          value={currentIndex}
          disabled={!hasMultipleSnapshots}
          aria-valuetext={`Day ${currentDay}`}
          onChange={event =>
            onSeek(Number(event.target.value))
          }
        />

        <div className="timeline-labels">
          <span>Day {firstDay}</span>
          <span>Day {lastDay}</span>
        </div>
      </div>

      <div className="playback-toolbar">
        <div className="control-actions playback-actions">
          <button
            type="button"
            className="reset-button"
            disabled={!hasMultipleSnapshots}
            onClick={onRestart}
          >
            Restart
          </button>

          <button
            type="button"
            className="run-button"
            disabled={!hasMultipleSnapshots}
            onClick={isPlaying ? onPause : onPlay}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            className="reset-button"
            disabled={!hasMultipleSnapshots}
            onClick={() => onSeek(lastIndex)}
          >
            Go to End
          </button>
        </div>

        <div className="playback-speed">
          <label htmlFor="playbackSpeed">
            Playback Speed
          </label>

          <select
            id="playbackSpeed"
            value={speed}
            onChange={event => {
              const nextSpeed = PLAYBACK_SPEEDS.find(
                value =>
                  value === Number(event.target.value)
              )

              if (nextSpeed !== undefined) {
                onSpeedChange(nextSpeed)
              }
            }}
          >
            {PLAYBACK_SPEEDS.map(value => (
              <option key={value} value={value}>
                {value}x
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="playback-caption">
        Playback rate:
        {' '}
        {BASE_PLAYBACK_RATE * speed}
        {' simulated days per real second.'}
      </p>

      <p className="playback-caption">
        Playback does not modify the scientific
        simulation results.
      </p>
    </section>
  )
}
