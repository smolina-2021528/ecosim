
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  type ChartData,
  type ChartOptions
} from 'chart.js'

import { Line } from 'react-chartjs-2'

import type {
  PopulationPoint
} from '../data/populationSeries'

// Register only the Chart.js elements we need.
ChartJS.register(
  LinearScale,
  PointElement,
  LineElement,
  Tooltip
)

interface PopulationChartProps {
  points: PopulationPoint[]
  speciesName: string
  unit: string
  carryingCapacity?: number
  color?: string
  selectedIndex?: number
}

export function PopulationChart({
  points,
  speciesName,
  unit,
  carryingCapacity,
  color = '#3b9b68',
  selectedIndex
}: PopulationChartProps) {
  const selectedPoint =
    selectedIndex !== undefined
      ? points[selectedIndex]
      : undefined

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,

    animation: false,

    interaction: {
      mode: 'nearest',
      intersect: false
    },

    plugins: {
      legend: {
        display: false
      },

      tooltip: {
        callbacks: {
          title: items => {
            const day = items[0]?.parsed.x ?? 0

            return `Day ${day}`
          },

          label: context => {
            const value = context.parsed.y

            return value === null
              ? 'No data'
              : `${speciesName}: ${value.toFixed(2)} ${unit}`
          }
        }
      }
    },

    scales: {
      x: {
        type: 'linear',

        title: {
          display: true,
          text: 'Simulated days'
        }
      },

      y: {
        type: 'linear',
        beginAtZero: true,

        title: {
          display: true,
          text: `${speciesName} (${unit})`
        }
      }
    }
  }

  const data: ChartData<
    'line',
    PopulationPoint[]
  > = {
    datasets: [
      {
        label: `${speciesName} (${unit})`,
        data: points,

        borderColor: color,
        backgroundColor: color,

        tension: 0,

        pointRadius: context =>
          context.dataIndex === selectedIndex
            ? 6
            : points.length > 120
              ? 0
              : 2,

        pointBackgroundColor: context =>
          context.dataIndex === selectedIndex
            ? '#173d2a'
            : color,

        pointBorderColor: context =>
          context.dataIndex === selectedIndex
            ? '#ffffff'
            : color,

        pointBorderWidth: context =>
          context.dataIndex === selectedIndex
            ? 2
            : 1,

        pointHoverRadius: context =>
          context.dataIndex === selectedIndex
            ? 7
            : 4,

        borderWidth: 3
      }
    ]
  }

  return (
    <section className="population-chart">
      <header className="chart-header">
        <h2>{speciesName} Dynamics</h2>

        <p>
          Population dynamics over simulated time
        </p>
      </header>

      <div className="chart-canvas">
        <Line data={data} options={options} />
      </div>

      <div className="chart-details">
        <span>Measurement: {unit}</span>

        {carryingCapacity !== undefined && (
          <span>
            Carrying capacity: {carryingCapacity} {unit}
          </span>
        )}

        {selectedPoint !== undefined && (
          <span className="chart-selected-point">
            Selected day: {selectedPoint.x}
            {' · '}
            {selectedPoint.y.toFixed(2)} {unit}
          </span>
        )}
      </div>
    </section>
  )
}
