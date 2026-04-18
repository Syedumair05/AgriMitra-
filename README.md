# 🌾 AgriMitra — AI-Powered Crop Market Intelligence

AgriMitra is an intelligent, multilingual agricultural market advisor that helps Indian farmers maximize crop profits through real-time mandi price analysis, smart predictions, and personalized selling recommendations.

![AgriMitra](img/hero-bg.png)

---

## ✨ Features

### 🧠 AI Market Intelligence
- **Real-time mandi prices** — Fetches and compares prices across nearby markets
- **Smart price prediction** — 7-day price forecasting using historical trends
- **Profit calculator** — Factors in transport cost, handling fees, and distance
- **Risk assessment** — Low / Medium / High risk scoring for each market

### 📊 Advanced Analytics
- **Price Trend Chart** — 30-day historical price visualization
- **Market Comparison** — Bar chart comparing net profit and transport cost across mandis
- **Profit Breakdown** — Donut chart showing cost distribution
- **What-If Analysis** — Sell today vs. sell in 7 days comparison

### 🗣️ Multilingual & Voice Support
- **3 Languages** — English, Hindi (हिन्दी), Telugu (తెలుగు)
- **Voice Input** — Speak your query using the microphone button
- **Auto-detection** — Automatically detects input language

### 🌤️ Live Weather Integration
- **Weatherstack API** — Real-time weather displayed in the navbar
- **Location-aware** — Auto-updates weather for your queried market area
- **Smart spelling correction** — Handles Indian city name variations

### 🏦 Government Schemes Engine
- **16 schemes** — 11 National + 5 Telangana-specific schemes
- **Personalized filtering** — Based on location, crop, and land size
- **Eligibility check** — ✅ Eligible / ⚠️ Partially Eligible badges
- **Step-by-step guide** — Documents required and how to apply

### 🗺️ Market Directions
- **Google Maps integration** — Embedded map showing nearby mandis
- **Driving directions** — One-click route to the best market

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3 (vanilla), JavaScript (ES6+) |
| **Charts** | Chart.js |
| **Maps** | Google Maps Embed API |
| **Weather** | Weatherstack API (Free Tier) |
| **Fonts** | Inter (Google Fonts) |
| **Design** | Glassmorphism, Dark Theme, Responsive |

---

## 📁 Project Structure

```
AgriMitra/
├── index.html                 # Main single-page application
├── css/
│   ├── index.css              # Design system & global styles
│   └── components.css         # Component-specific styles
├── js/
│   ├── app.js                 # Main application controller
│   ├── ui.js                  # UI rendering & DOM manipulation
│   ├── data-engine.js         # Market data fetching & processing
│   ├── entity-extractor.js    # NLP entity extraction from user input
│   ├── price-predictor.js     # 7-day price prediction engine
│   ├── profit-calculator.js   # Net profit calculation with costs
│   ├── risk-scorer.js         # Market risk assessment
│   ├── recommendation.js      # AI recommendation generator
│   ├── what-if.js             # What-if scenario analysis
│   ├── charts.js              # Chart.js chart rendering
│   ├── language.js            # Multilingual support & voice I/O
│   ├── weather.js             # Weatherstack API integration
│   └── schemes.js             # Government schemes engine
├── img/
│   ├── hero-bg.png            # Hero section background image
│   └── logo.png               # AgriMitra logo (transparent)
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Edge, Safari)
- A local HTTP server (for API calls)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/AgriMitra.git
   cd AgriMitra
   ```

2. **Add your Weatherstack API key**
   - Sign up at [weatherstack.com/signup/free](https://weatherstack.com/signup/free)
   - Open `js/weather.js` and replace the `API_KEY` value with your key

3. **Run a local server**
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js
   npx serve .

   # Using VS Code
   # Install "Live Server" extension and click "Go Live"
   ```

4. **Open in browser**
   ```
   http://localhost:8000
   ```

---

## 💡 Usage Examples

| Input | What Happens |
|-------|-------------|
| `50kg tomatoes` | Finds best market near you for tomatoes |
| `1000 kg mirchi in Mahbubnagar` | Location-specific mirchi market analysis |
| `गेहूं 500 किलो दिल्ली` | Hindi input — wheat analysis for Delhi |
| `100 kg rice` | Rice market comparison with profit breakdown |

---

## 📡 API Pipeline

```
User Input → Language Detection → Entity Extraction → Market Data →
Price Prediction → Profit Calculation → Risk Scoring → What-If Analysis →
Recommendation Generation → UI Rendering
```

---

## 🌍 Supported Regions

Currently optimized for Indian markets with focus on:
- **Telangana** — Hyderabad, Warangal, Karimnagar, Mahbubnagar, Khammam
- **Andhra Pradesh** — Vijayawada, Guntur, Visakhapatnam, Kurnool
- **Karnataka** — Bangalore, Mysore, Hubli, Raichur
- **Maharashtra** — Mumbai, Pune, Nagpur, Nashik
- And 12+ other Indian states

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Authors

Built with ❤️ for Indian Farmers

---

## 🙏 Acknowledgements

- [Chart.js](https://www.chartjs.org/) — Beautiful charts
- [Weatherstack](https://weatherstack.com/) — Weather data API
- [Google Fonts](https://fonts.google.com/) — Inter font family
- [AGMARKNET](https://agmarknet.gov.in/) — Market price data inspiration
