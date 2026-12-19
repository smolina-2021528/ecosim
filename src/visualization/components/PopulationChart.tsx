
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
}

const options: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,

  animation: false,

  plugins: {
    legend: {
      display: false
    },

    tooltip: {
      callbacks: {
        title: (items) => {
          const day = items[0]?.parsed.x ?? 0
          return `Day ${day}`
        },
        label: (context) => {
          const value = context.parsed.y

          return value === null
            ? 'No data'
            : `${context.dataset.label}: ${value.toFixed(2)}`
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
        text: 'Population / biomass'
      }
    }
  }
}

export function PopulationChart({
  points,
  speciesName,
  unit,
  carryingCapacity
}: PopulationChartProps) {
  const data = {
    datasets: [
      {
        label: `${speciesName} (${unit})`,
        data: points,
        borderColor: '#3b9b68',
        backgroundColor: '#3b9b68',
        tension: 0.2,
        pointRadius: 2,
        borderWidth: 3
      }
    ]
  }

  return (
    <section className="population-chart">
      <header className="chart-header">
        <h2>{speciesName} Growth</h2>
        <p>Population dynamics over simulated time</p>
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
