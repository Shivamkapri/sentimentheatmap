# Sentiment Heatmap Project - Technical Write-up

**Project:** India State-wise Sentiment Visualization  
**Developer:** Shivam Kapri  
**Date:** November 2025  
**Repository:** https://github.com/Shivamkapri/sentimentheatmap

---

## Overview

This project implements an interactive sentiment heatmap of India, visualizing state-wise sentiment data through a choropleth map. The application provides an intuitive, color-coded representation of public sentiment across all 36 Indian states and union territories.

## Approach

### 1. **Technology Selection**
- **React 18** with Vite for fast development and optimal performance
- **D3.js v7** for powerful data visualization and geographic projections
- **Tailwind CSS** for responsive, utility-first styling
- **GeoJSON format** for accurate state boundary representations

### 2. **Data Integration Strategy**
- Implemented a fixture-based data model storing 33 states' sentiment values
- Created a flexible mapping system to match state names between GeoJSON properties and sentiment data
- Developed normalization functions to handle diacritics and special characters (e.g., Mahārāshtra → Maharashtra)

### 3. **Visualization Implementation**
- Used D3's `geoIdentity` projection for pre-projected coordinate systems
- Applied `d3.scaleSequential` with RdYlGn (Red-Yellow-Green) interpolator for intuitive sentiment representation
- Sentiment scale: -1 (most negative/red) to +1 (most positive/green)

### 4. **Key Technical Challenges & Solutions**

| Challenge | Solution |
|-----------|----------|
| CORS restrictions on API calls | Implemented Vite dev-server proxy configuration |
| State name mismatches between GeoJSON and data | Created Unicode normalization function removing diacritics |
| Empty/corrupted GeoJSON files | Added robust error handling with fallback to centroid-based markers |
| Projection rendering issues | Switched from geoMercator to geoIdentity for pre-projected coordinates |

## Tools & Technologies Used

- **Frontend Framework:** React 18 (functional components, hooks)
- **Build Tool:** Vite 4.x (HMR, fast refresh)
- **Visualization Library:** D3.js v7 (geo projections, scales, path generators)
- **Styling:** Tailwind CSS v3 (responsive design, utility classes)
- **Data Format:** GeoJSON (36 state polygons with MultiPolygon geometries)
- **Version Control:** Git & GitHub
- **Development Environment:** VS Code, Node.js 16+

## Key Insights

### 1. **Data Quality Matters**
The accuracy of the visualization heavily depends on:
- Correct GeoJSON structure (36 separate features, not a single country polygon)
- Proper state name matching between data sources
- Valid coordinate systems in the GeoJSON file

### 2. **User Experience Design**
- Interactive tooltips provide context without cluttering the interface
- Color scale follows intuitive conventions (red=negative, green=positive)
- Gray coloring for states without data prevents misleading interpretations

### 3. **Performance Optimization**
- Large GeoJSON files (45MB) required careful handling
- React's useEffect with cleanup prevents memory leaks
- D3's fitSize automatically optimizes projection bounds for responsive layouts

### 4. **Sentiment Distribution Findings**
From the provided data:
- **Most Positive States:** Goa (0.72), Kerala (0.68), Karnataka (0.62)
- **Most Negative States:** Bihar (-0.15), Jammu & Kashmir (-0.08)
- **Average Sentiment:** ~0.38 (moderately positive across India)
- **3 states** (Lakshadweep, Andaman & Nicobar, Dadra & Nagar Haveli) had no sentiment data

## Technical Implementation Highlights

```javascript
// State name normalization for accurate matching
const normalize = (str) => 
  str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// D3 color scale for sentiment visualization
const color = d3.scaleSequential()
  .domain([minSentiment, maxSentiment])
  .interpolator(d3.interpolateRdYlGn)

// Geographic projection for India map
const projection = d3.geoIdentity()
  .reflectY(true)
  .fitSize([width, height], geojson)
```

## Future Enhancements

1. **Real-time API Integration:** Replace fixture data with live sentiment API
2. **Time-series Visualization:** Show sentiment trends over time
3. **Drill-down Capability:** District-level sentiment within states
4. **Export Features:** Download map as PNG/SVG for reports
5. **Comparative Analysis:** Side-by-side comparison of different time periods

## Conclusion

This project successfully demonstrates the power of modern web technologies in creating interactive data visualizations. The combination of React's component architecture, D3's visualization capabilities, and Tailwind's styling efficiency resulted in a responsive, user-friendly application that effectively communicates complex sentiment data through geographic representation.

The implementation prioritized code maintainability, error handling, and user experience, making it suitable for both demonstration and production deployment scenarios.

---

**Project Status:** ✅ Complete and Deployed  
**Live Demo:** Run `npm run dev` after cloning the repository  
**Documentation:** See README.md for detailed setup instructions
