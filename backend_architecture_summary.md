# ⚙️ AgriMitra Backend Architecture Summary

The AgriMitra "backend" currently operates entirely in the browser via native JavaScript modules (`app.js` and standalone engines), creating a highly localized, zero-latency autonomous application.

Here is a summary of the pipelines and active data structures ready to perfectly bind to a frontend prompt.

---

## 1. 📥 Input Handling (`app.js` & `entity-extractor.js`)

**Input Sources:**
- Text Input
- Native Voice Recognition (`LanguageModule` / Web Speech API)

**Processing Pipeline:**
1. **Language Detection & Translation (`language.js`)**: Identifies if the user is typing/speaking in English, Hindi, or Telugu. Falls back to English for system commands.
2. **Entity Extraction (`entity-extractor.js`)**:
   - Parses the input string for 4 core variables: `Crop`, `Quantity (kg)`, `Location`, and `Time`.
   - **Infinite Location Geocoding**: If a location string (like a village name) is not hardcoded, the system securely calls the OpenStreetMap Nominatim API, extracts exact GPS Lat/Lng, and dynamically maps the village to the framework.
   - **Dynamic Crop Generator**: If an unknown term (e.g., "dragonfruit") is passed, it isolates the term, bypasses the hardcoded database, and dynamically injects it into the global state as a new crop with a randomized baseline price, MSP, and volatility metric.

**Output:**
- A strict JSON payload representing user intent.
- *Failsafe:* If `crop` or `location` are missing, it throws a localized `clarificationNeeded` flag to prompt the user (e.g., "Where are you located?").

---

## 2. 🧠 Simulated Database (`data-engine.js`)

The core repository of market behavior. 

**Stored Entities:**
- **`CROPS`**: A dynamic JSON of crops including traits like `basePrice`, `msp`, `variety`, `volatility`, `season`, and `category`.
- **`MARKETS`**: 15+ hardcoded Tier 1 and Tier 2 cities, plus any dynamically geocoded villages injected via API.
- **Environmental Generators**: Generates weather data (temp, rainfall, humidity) and demand signals (festivals, wedding seasons) based on the current calendar month.

**AGMARKNET Compliance Engine:**
- `getMandiPrices()` loops through all markets and outputs a complex time-series price format:
  ```json
  {
      "price": 25.00,
      "prices3Days": [25.00, 24.50, 26.10], // T, T-1, T-2
      "arrivalMt": 115 
  }
  ```

---

## 3. 💸 Feasibility & Predictive Engines

**A. Logistics (`profit-calculator.js`)**
Calculates the spatial transport costs between the user's location and available markets purely via Haversine distance tracking. It deducts `15 rupees per ton per km` + `2% handling cost` to arrive at a definitive **Net Profit**.

**B. Predictive Pricing (`price-predictor.js`)**
Runs a localized 30-day random walk formula with mean reversion based on the crop's `volatility` index to map out historical price swings and outputs a 1-to-7 day moving average forecast (rising, falling, or stable).

**C. Risk Scoring (`risk-scorer.js`)**
Fuses market volatility, price trends, extreme weather impacts, and shelf-life constraints into a unified `Risk Level (Low, Medium, High)` with an explicit string explanation (e.g., *“High volatility due to short shelf-life and heavy rainfall.”*)

---

## 4. 🏆 Final Orchestration (`recommendation.js`)

This module unifies the engines into an LLM-like recommendation block. 

It passes the frontend a final `result` object packed with:
1. **`bestMarket`**: The city that guarantees maximum absolute net profit.
2. **`topMarkets`**: An array of the closest mandis (starting at 0km distance) rigidly sorted by Distance to feed the AGMARKNET and Logistics tables.
3. **`recommendation`**: A strict conversational string proving its own logic (e.g., *"Even though local options save transport costs, selling in XYZ yields higher profit..."*).
4. **`whatIf`**: Two explicit scenarios analyzing "Sell Now vs Tomorrow" and "Local vs Distant".

### ➡️ How to prompt the Frontend
If you are writing a frontend UI/UX prompt, you simply need to state: *"The backend will return a state object containing `topMarkets` (Array), `bestMarket` (Object), `recommendation` (String text), `historicalPrices` (Array for Chart.js), and `risk.level` (Enum). Design a responsive glassmorphic dashboard that maps to these variables."*
