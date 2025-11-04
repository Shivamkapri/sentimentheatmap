import React from 'react'
import IndiaHeatmap from './components/IndiaHeatmap'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-semibold">Sentiment Heatmap — Feel the Pulse of India</h1>
          <p className="text-sm text-gray-600 mt-1">State-wise sentiment visualized using D3, React and Tailwind.</p>
        </header>

        <section className="bg-white shadow rounded p-4">
          <IndiaHeatmap />
        </section>

        <footer className="mt-6 text-xs text-gray-500">
          Data source: <code>http://13.204.162.142:8000/api/sentiments</code>
        </footer>
      </div>
    </div>
  )
}
