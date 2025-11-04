import React, { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'

// GeoJSON URL (fallback to local `/data/india_states.geojson` if remote fails)
const GEOJSON_URL = 'https://raw.githubusercontent.com/geohacker/india/master/state/india_states.geojson'

// Strict fixture: use this sentiment data exactly as requested
const SENTIMENTS_FIXTURE = [{"state":"Andhra Pradesh","sentiment":0.45},{"state":"Arunachal Pradesh","sentiment":0.32},{"state":"Assam","sentiment":0.28},{"state":"Bihar","sentiment":-0.15},{"state":"Chhattisgarh","sentiment":0.18},{"state":"Goa","sentiment":0.72},{"state":"Gujarat","sentiment":0.58},{"state":"Haryana","sentiment":0.41},{"state":"Himachal Pradesh","sentiment":0.55},{"state":"Jharkhand","sentiment":0.05},{"state":"Karnataka","sentiment":0.62},{"state":"Kerala","sentiment":0.68},{"state":"Madhya Pradesh","sentiment":0.22},{"state":"Maharashtra","sentiment":0.54},{"state":"Manipur","sentiment":0.15},{"state":"Meghalaya","sentiment":0.38},{"state":"Mizoram","sentiment":0.42},{"state":"Nagaland","sentiment":0.25},{"state":"Odisha","sentiment":0.31},{"state":"Punjab","sentiment":0.36},{"state":"Rajasthan","sentiment":0.44},{"state":"Sikkim","sentiment":0.49},{"state":"Tamil Nadu","sentiment":0.51},{"state":"Telangana","sentiment":0.47},{"state":"Tripura","sentiment":0.29},{"state":"Uttar Pradesh","sentiment":0.12},{"state":"Uttarakhand","sentiment":0.52},{"state":"West Bengal","sentiment":0.34},{"state":"Delhi","sentiment":0.39},{"state":"Jammu and Kashmir","sentiment":-0.08},{"state":"Ladakh","sentiment":0.33},{"state":"Puducherry","sentiment":0.56},{"state":"Chandigarh","sentiment":0.48}]

// Approximate centroids (longitude, latitude) for states/UTs — used when a full GeoJSON is not available.
// These are approximate and used only for visual placement of markers.
const STATE_CENTROIDS = {
  'andhra pradesh': [79.74, 15.91],
  'arunachal pradesh': [94.62, 28.22],
  'assam': [92.90, 26.24],
  'bihar': [85.13, 25.61],
  'chhattisgarh': [81.59, 21.51],
  'goa': [74.02, 15.40],
  'gujarat': [71.19, 22.30],
  'haryana': [76.95, 29.07],
  'himachal pradesh': [76.84, 31.10],
  'jharkhand': [85.33, 23.80],
  'karnataka': [76.5, 15.3],
  'kerala': [76.27, 10.78],
  'madhya pradesh': [78.96, 23.73],
  'maharashtra': [75.71, 19.75],
  'manipur': [93.94, 24.82],
  'meghalaya': [91.88, 25.57],
  'mizoram': [92.82, 23.16],
  'nagaland': [94.12, 26.02],
  'odisha': [85.98, 20.95],
  'punjab': [75.34, 30.90],
  'rajasthan': [73.58, 26.91],
  'sikkim': [88.44, 27.53],
  'tamil nadu': [78.69, 11.13],
  'telangana': [79.47, 18.12],
  'tripura': [91.28, 23.83],
  'uttar pradesh': [80.95, 26.85],
  'uttarakhand': [79.34, 30.07],
  'west bengal': [87.87, 23.68],
  'delhi': [77.20, 28.61],
  'jammu and kashmir': [74.5, 34.0],
  'ladakh': [77.5833, 34.4167],
  'puducherry': [79.81, 11.93],
  'chandigarh': [76.78, 30.74]
}

export default function IndiaHeatmap() {
  const svgRef = useRef(null)
  const tooltipRef = useRef(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [legendRange, setLegendRange] = useState([0, 1])

  useEffect(() => {
    let mounted = true
    // prevent duplicate load() calls in React Strict Mode during development
    const started = { value: false }

    async function load() {
      if (started.value) return
      started.value = true
      try {
        setLoading(true)
        // Try only the local file (skip remote URLs to avoid 404 noise)
        let india = null
        try {
          const resp = await fetch('/data/india_states.geojson')
          if (resp.ok) {
            india = await resp.json()
          }
        } catch (err) {
          console.warn('Local GeoJSON not available, will use marker fallback', err)
        }

        // Use the provided fixture (strictly) to build the sentiment map
        const sentimentMap = new Map()
        SENTIMENTS_FIXTURE.forEach(item => {
          const key = (item.state || item.name || '').trim()
          const val = Number(item.sentiment ?? item.score ?? item.value)
          if (key) sentimentMap.set(key.toLowerCase(), isFinite(val) ? val : null)
        })

        // Determine domain from sentiment fixture values
        const numericValues = Array.from(sentimentMap.values()).filter(v => v !== null && !isNaN(v))
        const vmin = numericValues.length ? d3.min(numericValues) : -1
        const vmax = numericValues.length ? d3.max(numericValues) : 1
        setLegendRange([vmin, vmax])

        // Draw map (if geojson has features). If not, fall back to marker-based mock rendering using centroids.
        if (india && Array.isArray(india.features) && india.features.length > 0) {
          drawMap(india, sentimentMap, [vmin, vmax])
        } else {
          drawMockPoints(sentimentMap, [vmin, vmax])
        }

        if (mounted) setLoading(false)
      } catch (err) {
        console.error(err)
        if (mounted) {
          // make the error message friendlier when it's a JSON/fetch issue
          let msg = ''
          if (err instanceof SyntaxError) msg = 'Received malformed JSON from a remote source.'
          else if (err && typeof err.message === 'string' && err.message.includes('Failed to fetch')) {
            msg = 'Failed to fetch. This may be caused by a CORS restriction on the API. In development you can use the Vite dev-server proxy or enable CORS on the API server.'
          } else msg = String(err.message ?? err)
          setError(msg)
          setLoading(false)
        }
      }
    }

    load()
    return () => { mounted = false }
  }, [])

  function drawMap(geojson, sentimentMap, domain) {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const container = svg.node().parentNode
    const width = container.clientWidth
    const height = Math.max(500, Math.round(width * 0.6))
    svg.attr('viewBox', `0 0 ${width} ${height}`)

    console.log('Drawing map with', geojson.features.length, 'features')
    console.log('First feature type:', geojson.features[0].geometry.type)
    console.log('Has coordinates:', !!geojson.features[0].geometry.coordinates)
    console.log('Sample coords:', geojson.features[0].geometry.coordinates[0][0].slice(0, 2))

    // Try geoIdentity for pre-projected coordinates
    const projection = d3.geoIdentity().reflectY(true).fitSize([width, height], geojson)
    const path = d3.geoPath().projection(projection)

    const color = d3.scaleSequential()
      .domain([domain[0], domain[1]])
      .interpolator(d3.interpolateRdYlGn)

    const g = svg.append('g')

    // Helper to normalize state names (remove accents/diacritics)
    const normalize = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

    const paths = g.selectAll('path')
      .data(geojson.features)
      .join('path')
      .attr('d', d => {
        const pathStr = path(d)
        console.log('Path for', d.properties.shapeName, ':', pathStr ? pathStr.substring(0, 50) + '...' : 'NULL')
        return pathStr
      })
      .attr('stroke', '#333333')
      .attr('stroke-width', 1)
      .attr('fill', d => {
        const rawName = d.properties.shapeName || d.properties.NAME_1 || d.properties.st_nm || d.properties.name || d.properties.State || ''
        const name = normalize(rawName)
        const val = sentimentMap.get(name)
        return (val === null || val === undefined || isNaN(val)) ? '#eee' : color(val)
      })
      .on('mouseenter', (event, d) => {
        const tooltip = d3.select(tooltipRef.current)
        const rawName = d.properties.shapeName || d.properties.NAME_1 || d.properties.st_nm || d.properties.name || d.properties.State || ''
        const name = normalize(rawName)
        const val = sentimentMap.get(name)
        tooltip.style('display', 'block')
          .html(`<strong>${rawName}</strong><br/>Sentiment: ${isFinite(val) ? val : 'N/A'}`)
        positionTooltip(event)
      })
      .on('mousemove', (event) => positionTooltip(event))
      .on('mouseleave', () => d3.select(tooltipRef.current).style('display', 'none'))

    // Legend
    const legendWidth = 300
    const legendHeight = 10
    const defs = svg.append('defs')
    const gradientId = 'legend-gradient'
    const lg = defs.append('linearGradient').attr('id', gradientId).attr('x1', '0%').attr('x2', '100%').attr('y1', '0%').attr('y2', '0%')

    // sample gradient stops
    for (let i = 0; i <= 100; i += 10) {
      lg.append('stop').attr('offset', `${i}%`).attr('stop-color', d3.interpolateRdYlGn(i / 100))
    }

    const lx = 20
    const ly = height - 60
    const legendG = svg.append('g').attr('transform', `translate(${lx}, ${ly})`)

    legendG.append('rect')
      .attr('width', legendWidth)
      .attr('height', legendHeight)
      .style('fill', `url(#${gradientId})`)
      .attr('rx', 3).attr('ry', 3)

    // ticks
    const tickScale = d3.scaleLinear().domain(domain).range([0, legendWidth])
    const ticks = tickScale.ticks(5)

    legendG.selectAll('text')
      .data(ticks)
      .join('text')
      .attr('x', d => tickScale(d))
      .attr('y', legendHeight + 16)
      .attr('fill', '#333')
      .attr('font-size', 12)
      .attr('text-anchor', 'middle')
      .text(d => d)
  }

  function drawMockPoints(sentimentMap, domain) {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const container = svg.node().parentNode
    const width = container.clientWidth
    const height = Math.max(500, Math.round(width * 0.6))
    svg.attr('viewBox', `0 0 ${width} ${height}`)

    // projection roughly centered on India
    const projection = d3.geoMercator().center([82.8, 22.0]).scale(width * 1.6).translate([width / 2, height / 2])

    const color = d3.scaleSequential()
      .domain([domain[0], domain[1]])
      .interpolator(d3.interpolateRdYlGn)

    const g = svg.append('g')

    // draw circles for each state in the sentimentMap using centroids
    const points = []
    sentimentMap.forEach((val, key) => {
      const coords = STATE_CENTROIDS[key]
      if (coords) points.push({ key, val, coords })
    })

    g.selectAll('circle')
      .data(points)
      .join('circle')
      .attr('cx', d => projection(d.coords)[0])
      .attr('cy', d => projection(d.coords)[1])
      .attr('r', 10)
      .attr('fill', d => (d.val === null || d.val === undefined || isNaN(d.val)) ? '#eee' : color(d.val))
      .attr('stroke', '#fff')
      .attr('stroke-width', 0.8)
      .on('mouseenter', (event, d) => {
        const tooltip = d3.select(tooltipRef.current)
        tooltip.style('display', 'block')
          .html(`<strong>${d.key}</strong><br/>Sentiment: ${isFinite(d.val) ? d.val : 'N/A'}`)
        positionTooltip(event)
      })
      .on('mousemove', (event) => positionTooltip(event))
      .on('mouseleave', () => d3.select(tooltipRef.current).style('display', 'none'))

    // add legend (reuse code from drawMap)
    const legendWidth = 300
    const legendHeight = 10
    const defs = svg.append('defs')
    const gradientId = 'legend-gradient-mock'
    const lg = defs.append('linearGradient').attr('id', gradientId).attr('x1', '0%').attr('x2', '100%').attr('y1', '0%').attr('y2', '0%')
    for (let i = 0; i <= 100; i += 10) {
      lg.append('stop').attr('offset', `${i}%`).attr('stop-color', d3.interpolateRdYlGn(i / 100))
    }

    const lx = 20
    const ly = height - 60
    const legendG = svg.append('g').attr('transform', `translate(${lx}, ${ly})`)

    legendG.append('rect')
      .attr('width', legendWidth)
      .attr('height', legendHeight)
      .style('fill', `url(#${gradientId})`)
      .attr('rx', 3).attr('ry', 3)

    const tickScale = d3.scaleLinear().domain(domain).range([0, legendWidth])
    const ticks = tickScale.ticks(5)
    legendG.selectAll('text')
      .data(ticks)
      .join('text')
      .attr('x', d => tickScale(d))
      .attr('y', legendHeight + 16)
      .attr('fill', '#333')
      .attr('font-size', 12)
      .attr('text-anchor', 'middle')
      .text(d => d)
  }

  function positionTooltip(event) {
    const tt = d3.select(tooltipRef.current)
    const [x, y] = d3.pointer(event)
    tt.style('left', `${x + 20}px`).style('top', `${y + 20}px`)
  }

  return (
    <div className="relative">
      {loading && <div className="p-6 text-gray-500">Loading map and sentiments...</div>}
      {error && <div className="p-4 text-red-600">Error: {error}</div>}

      <div className="w-full">
        <svg ref={svgRef} className="w-full h-auto block" aria-label="India sentiment heatmap"></svg>

        <div ref={tooltipRef} className="pointer-events-none absolute z-50 p-2 bg-white border rounded shadow text-sm" style={{display:'none'}}></div>

        <div className="mt-4 text-sm text-gray-600">Legend range: {legendRange[0]} — {legendRange[1]}</div>
        <div className="mt-2 text-xs text-gray-500">If a state shows "N/A", there was no sentiment value returned for that state from the API.</div>
      </div>
    </div>
  )
}
