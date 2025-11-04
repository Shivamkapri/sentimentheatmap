# Sentiment Heatmap — Feel the Pulse of India

A beautiful, interactive sentiment heatmap visualization of India showing state-wise sentiment data using **D3.js**, **React**, and **Tailwind CSS**.

![Sentiment Heatmap Preview](https://img.shields.io/badge/Made%20with-React-61DAFB?style=flat&logo=react&logoColor=white)
![D3.js](https://img.shields.io/badge/D3.js-F9A03C?style=flat&logo=d3.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

## 🎯 Features

- **Interactive Map**: Hover over any state to see its name and sentiment score
- **Color-Coded Visualization**: Red (negative) → Yellow (neutral) → Green (positive) sentiment scale
- **36 States & Union Territories**: Complete coverage of India's administrative divisions
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Easily update sentiment data and see changes instantly
- **Legally Recognized Map**: Uses proper state boundaries for India

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Shivamkapri/sentimentheatmap.git

# Navigate to project directory
cd sentimentheatmap

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to see the app.

## 📦 Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` folder.

## 🗺️ How It Works

### Data Structure

The sentiment data is stored in `src/components/IndiaHeatmap.jsx` as a fixture array:

```javascript
const SENTIMENTS_FIXTURE = [
  {"state": "Andhra Pradesh", "sentiment": 0.45},
  {"state": "Karnataka", "sentiment": 0.62},
  // ... more states
]
```

Sentiment values range from **-1 (most negative)** to **+1 (most positive)**.

### Updating Sentiment Data

To use your own sentiment data:

1. **Option A: Update the fixture array**
   - Open `src/components/IndiaHeatmap.jsx`
   - Find `SENTIMENTS_FIXTURE` constant
   - Replace with your data

2. **Option B: Connect to an API**
   - Uncomment the API fetch code in `IndiaHeatmap.jsx`
   - Update the API endpoint URL
   - The app already has CORS proxy configured in `vite.config.js`

### GeoJSON Map Data

The map uses a GeoJSON file located at `data/india_states.geojson` with 36 state polygons. 

**State name matching**: The code automatically normalizes state names (removes diacritics) to match your sentiment data with GeoJSON properties.

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **D3.js v7** - Data visualization and map rendering
- **Tailwind CSS** - Styling and responsive design
- **GeoJSON** - Geographic data format for India states

## 📁 Project Structure

```
sentiment-heatmap/
├── data/
│   └── india_states.geojson    # Map data with state boundaries
├── src/
│   ├── components/
│   │   └── IndiaHeatmap.jsx    # Main map component
│   ├── App.jsx                 # Root component
│   ├── main.jsx                # App entry point
│   └── index.css               # Global styles
├── index.html                  # HTML template
├── package.json                # Dependencies and scripts
├── vite.config.js              # Vite configuration (includes API proxy)
├── tailwind.config.cjs         # Tailwind configuration
└── postcss.config.cjs          # PostCSS configuration
```

## ⚙️ Configuration

### API Proxy (for CORS)

The app includes a dev-server proxy in `vite.config.js`:

```javascript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://13.204.162.142:8000',
        changeOrigin: true,
      }
    }
  }
})
```

This allows fetching from `/api/sentiments` without CORS issues during development.

### Changing the Color Scale

Edit the color interpolator in `IndiaHeatmap.jsx`:

```javascript
const color = d3.scaleSequential()
  .domain([domain[0], domain[1]])
  .interpolator(d3.interpolateRdYlGn)  // Change this to any D3 color scheme
```

Available D3 color schemes: `interpolateViridis`, `interpolateRdBu`, `interpolatePlasma`, etc.

## 🐛 Troubleshooting

### States showing "N/A"

- **Cause**: State names in your sentiment data don't match the GeoJSON property names
- **Solution**: Check the browser console for "Matching:" logs showing how names are matched
- The code normalizes diacritics automatically (e.g., Mahārāshtra → maharashtra)

### Map not rendering

- **Cause**: GeoJSON file is missing or corrupted
- **Solution**: Ensure `data/india_states.geojson` exists and contains valid JSON with 36 features

### CORS errors in production

- **Cause**: API doesn't allow cross-origin requests
- **Solution**: Either enable CORS on your API server or proxy requests through your backend

## 📊 Sample Sentiment Data

The app includes sample sentiment data for all Indian states:

- **Most Positive**: Goa (0.72), Kerala (0.68), Karnataka (0.62)
- **Most Negative**: Bihar (-0.15), Jammu and Kashmir (-0.08)
- **Neutral**: Jharkhand (0.05), Uttar Pradesh (0.12)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- GeoJSON data sourced from geoBoundaries
- Built as part of an internship challenge
- Inspired by data visualization best practices from D3.js community

## 📧 Contact

Created by [Shivam Kapri](https://github.com/Shivamkapri)

---

**Note**: This visualization uses a legally recognized map of India including all territories as per government guidelines.
