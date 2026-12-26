
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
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
}

export function PopulationChart({
  points,
  speciesName,
  unit,
  carryingCapacity,
  color = '#3b9b68'
}: PopulationChartProps) {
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

  const data = {
    datasets: [
      {
        label: `${speciesName} (${unit})`,
        data: points,
        borderColor: color,
        backgroundColor: color,
        tension: 0,
        pointRadius: points.length > 120 ? 0 : 2,
        pointHoverRadius: 4,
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
      </div>
    </section>
  )
}
