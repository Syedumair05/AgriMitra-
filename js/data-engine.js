/**
 * AgriMitra — Simulated Market Data Engine
 * Generates realistic Indian agricultural market data
 */

const DataEngine = (() => {
  // ---- Crop Database ----
  const CROPS = {
    tomato: {
      name: 'Tomato', nameHi: 'टमाटर', nameTe: 'టమాట',
      basePrice: 25, msp: 18, variety: 'Hybrid', unit: 'kg', season: 'rabi',
      volatility: 0.35, shelfLife: 'short',
      category: 'vegetable'
    },
    onion: {
      name: 'Onion', nameHi: 'प्याज', nameTe: 'ఉల్లిపాయ',
      basePrice: 20, msp: 15, variety: 'Nasik Red', unit: 'kg', season: 'kharif',
      volatility: 0.30, shelfLife: 'medium',
      category: 'vegetable'
    },
    potato: {
      name: 'Potato', nameHi: 'आलू', nameTe: 'బంగాళాదుంప',
      basePrice: 18, msp: 14, variety: 'Jyoti', unit: 'kg', season: 'rabi',
      volatility: 0.15, shelfLife: 'long',
      category: 'vegetable'
    },
    rice: {
      name: 'Rice', nameHi: 'चावल', nameTe: 'బియ్యం',
      basePrice: 35, msp: 26, variety: 'Sona Masuri', unit: 'kg', season: 'kharif',
      volatility: 0.10, shelfLife: 'long',
      category: 'grain'
    },
    wheat: {
      name: 'Wheat', nameHi: 'गेहूं', nameTe: 'గోధుమ',
      basePrice: 28, msp: 22.75, variety: 'Sharbati', unit: 'kg', season: 'rabi',
      volatility: 0.08, shelfLife: 'long',
      category: 'grain'
    },
    corn: {
      name: 'Corn / Maize', nameHi: 'मक्का', nameTe: 'మొక్కజొన్న',
      basePrice: 22, msp: 19.60, variety: 'Yellow Sweet', unit: 'kg', season: 'kharif',
      volatility: 0.12, shelfLife: 'long',
      category: 'grain'
    },
    cotton: {
      name: 'Cotton', nameHi: 'कपास', nameTe: 'పత్తి',
      basePrice: 65, msp: 60.80, variety: 'BT Cotton', unit: 'kg', season: 'kharif',
      volatility: 0.18, shelfLife: 'long',
      category: 'cash_crop'
    },
    sugarcane: {
      name: 'Sugarcane', nameHi: 'गन्ना', nameTe: 'చెరకు',
      basePrice: 3.5, msp: 3.15, variety: 'CO 0238', unit: 'kg', season: 'kharif',
      volatility: 0.05, shelfLife: 'medium',
      category: 'cash_crop'
    },
    chili: {
      name: 'Chili', nameHi: 'मिर्च', nameTe: 'మిరపకాయ',
      basePrice: 80, msp: 65, variety: 'Guntur Sannam', unit: 'kg', season: 'kharif',
      volatility: 0.40, shelfLife: 'medium',
      category: 'spice'
    },
    turmeric: {
      name: 'Turmeric', nameHi: 'हल्दी', nameTe: 'పసుపు',
      basePrice: 120, msp: 95, variety: 'Salem', unit: 'kg', season: 'rabi',
      volatility: 0.20, shelfLife: 'long',
      category: 'spice'
    },
    soybean: {
      name: 'Soybean', nameHi: 'सोयाबीन', nameTe: 'సోయాబీన్',
      basePrice: 45, msp: 46, variety: 'JS 335', unit: 'kg', season: 'kharif',
      volatility: 0.15, shelfLife: 'long',
      category: 'oilseed'
    },
    groundnut: {
      name: 'Groundnut', nameHi: 'मूंगफली', nameTe: 'వేరుశెనగ',
      basePrice: 55, msp: 58.50, variety: 'K-6', unit: 'kg', season: 'kharif',
      volatility: 0.18, shelfLife: 'long',
      category: 'oilseed'
    },
    mustard: {
      name: 'Mustard', nameHi: 'सरसों', nameTe: 'आవాలు',
      basePrice: 50, msp: 54.50, variety: 'Pusa Bold', unit: 'kg', season: 'rabi',
      volatility: 0.14, shelfLife: 'long',
      category: 'oilseed'
    },
    banana: {
      name: 'Banana', nameHi: 'केला', nameTe: 'అరటిపండు',
      basePrice: 30, msp: 22, variety: 'Robusta', unit: 'kg', season: 'year_round',
      volatility: 0.20, shelfLife: 'short',
      category: 'fruit'
    },
    mango: {
      name: 'Mango', nameHi: 'आम', nameTe: 'మామిడి',
      basePrice: 60, msp: 40, variety: 'Alphonso', unit: 'kg', season: 'summer',
      volatility: 0.30, shelfLife: 'short',
      category: 'fruit'
    },
    cabbage: {
      name: 'Cabbage', nameHi: 'पत्तागोभी', nameTe: 'క్యాబేజీ',
      basePrice: 15, msp: 10, variety: 'Green Round', unit: 'kg', season: 'rabi',
      volatility: 0.25, shelfLife: 'medium',
      category: 'vegetable'
    },
    brinjal: {
      name: 'Brinjal', nameHi: 'बैंगन', nameTe: 'వంకాయ',
      basePrice: 22, msp: 15, variety: 'Purple Long', unit: 'kg', season: 'year_round',
      volatility: 0.25, shelfLife: 'short',
      category: 'vegetable'
    }
  };

  function addDynamicCrop(key, name) {
    if (CROPS[key]) return;
    // Generate randomized but plausible base characteristics for unknown crops
    const basePrice = Math.round(30 + Math.random() * 70);
    CROPS[key] = {
      name: name, nameHi: name, nameTe: name,
      basePrice: basePrice, 
      msp: Math.round(basePrice * 0.75),
      variety: 'Local',
      unit: 'kg', 
      season: 'year_round',
      volatility: 0.20 + (Math.random() * 0.15), // 20-35% volatility
      shelfLife: 'medium',
      category: 'unknown',
      isDynamic: true
    };
  }

  // ---- Market / Mandi Database ----
  const MARKETS = {
    azadpur: { name: 'Azadpur Mandi', city: 'Delhi', state: 'Delhi', lat: 28.71, lng: 77.18, tier: 1 },
    vashi: { name: 'Vashi APMC', city: 'Mumbai', state: 'Maharashtra', lat: 19.07, lng: 73.00, tier: 1 },
    koyambedu: { name: 'Koyambedu Market', city: 'Chennai', state: 'Tamil Nadu', lat: 13.07, lng: 80.19, tier: 1 },
    bowenpally: { name: 'Bowenpally Market', city: 'Hyderabad', state: 'Telangana', lat: 17.47, lng: 78.47, tier: 1 },
    yeshwanthpur: { name: 'Yeshwanthpur APMC', city: 'Bangalore', state: 'Karnataka', lat: 13.02, lng: 77.54, tier: 1 },
    gultekdi: { name: 'Gultekdi Market', city: 'Pune', state: 'Maharashtra', lat: 18.50, lng: 73.87, tier: 2 },
    devi_ahilya: { name: 'Devi Ahilya Mandi', city: 'Indore', state: 'Madhya Pradesh', lat: 22.72, lng: 75.86, tier: 2 },
    gaddiannaram: { name: 'Gaddiannaram Market', city: 'Hyderabad', state: 'Telangana', lat: 17.35, lng: 78.52, tier: 2 },
    madanapalle: { name: 'Madanapalle Market', city: 'Madanapalle', state: 'Andhra Pradesh', lat: 13.55, lng: 78.50, tier: 2 },
    warangal: { name: 'Warangal Mandi', city: 'Warangal', state: 'Telangana', lat: 17.97, lng: 79.59, tier: 2 },
    guntur: { name: 'Guntur Market', city: 'Guntur', state: 'Andhra Pradesh', lat: 16.30, lng: 80.44, tier: 2 },
    lucknow: { name: 'Lucknow Mandi', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.85, lng: 80.95, tier: 2 },
    jaipur: { name: 'Jaipur Mandi', city: 'Jaipur', state: 'Rajasthan', lat: 26.92, lng: 75.79, tier: 2 },
    nagpur: { name: 'Kalamna Market', city: 'Nagpur', state: 'Maharashtra', lat: 21.15, lng: 79.09, tier: 2 },
    vijayawada: { name: 'Vijayawada Market', city: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.51, lng: 80.63, tier: 2 }
  };

  function addDynamicLocation(key, name, lat, lng) {
    MARKETS[key] = { name: name, city: name, state: 'India', lat: lat, lng: lng, tier: 3, isDynamic: true };
  }

  // ---- Distance Matrix (simplified — km between key cities) ----
  const TRANSPORT_RATE_PER_KM_PER_QUINTAL = 0.45; // ₹ per km per quintal

  function getDistance(market1Key, market2Key) {
    const m1 = MARKETS[market1Key];
    const m2 = MARKETS[market2Key];
    if (!m1 || !m2) return 200;

    // Haversine formula
    const R = 6371;
    const dLat = (m2.lat - m1.lat) * Math.PI / 180;
    const dLng = (m2.lng - m1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(m1.lat * Math.PI/180) * Math.cos(m2.lat * Math.PI/180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c * 1.3); // 1.3x for road distance approximation
  }

  function getTransportCost(fromMarket, toMarket, quantityKg) {
    const distKm = getDistance(fromMarket, toMarket);
    const quintals = quantityKg / 100;
    const cost = distKm * TRANSPORT_RATE_PER_KM_PER_QUINTAL * Math.max(quintals, 1);
    return { cost: Math.round(cost), distanceKm: distKm };
  }

  // ---- Season & Time helpers ----
  function getCurrentSeason() {
    const month = new Date().getMonth() + 1;
    if (month >= 6 && month <= 10) return 'kharif';
    if (month >= 11 || month <= 3) return 'rabi';
    return 'summer';
  }

  function getSeasonalFactor(crop) {
    const currentSeason = getCurrentSeason();
    const inSeason = crop.season === currentSeason || crop.season === 'year_round';
    // In-season: supply ↑ → price ↓; off-season: supply ↓ → price ↑
    return inSeason ? 0.9 : 1.15;
  }

  // ---- Weather Simulation ----
  function getWeatherData(marketKey) {
    const month = new Date().getMonth() + 1;
    const market = MARKETS[marketKey];
    const isRainy = month >= 6 && month <= 9;
    const isWinter = month >= 11 || month <= 2;

    const baseTemp = market ? (market.lat < 20 ? 32 : 28) : 30;
    const temp = baseTemp + (isWinter ? -10 : 0) + (isRainy ? -3 : 0) + (Math.random() * 4 - 2);
    const rainfall = isRainy ? Math.round(30 + Math.random() * 80) : Math.round(Math.random() * 15);
    const humidity = isRainy ? Math.round(70 + Math.random() * 20) : Math.round(40 + Math.random() * 25);

    let impact = 'neutral';
    let description = 'Normal weather conditions.';

    if (rainfall > 50) {
      impact = 'negative';
      description = 'Heavy rainfall expected — may disrupt transport and increase supply wastage.';
    } else if (rainfall > 30) {
      impact = 'slightly_negative';
      description = 'Moderate rainfall — may cause minor supply delays.';
    } else if (temp > 38) {
      impact = 'negative';
      description = 'Extreme heat — perishable crops may deteriorate faster.';
    } else if (isWinter && temp < 10) {
      impact = 'neutral';
      description = 'Cold weather — good for storage, may slow growth.';
    }

    return {
      temperature: Math.round(temp),
      rainfall,
      humidity,
      impact,
      description
    };
  }

  // ---- Festival / Demand Signals ----
  function getDemandSignals() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();

    const signals = [];

    // Festival-based demand
    if (month === 10 || month === 11) {
      signals.push({ type: 'festival', name: 'Diwali Season', impact: 'high_demand', boost: 1.15 });
    }
    if (month === 1) {
      signals.push({ type: 'festival', name: 'Pongal / Makar Sankranti', impact: 'high_demand', boost: 1.10 });
    }
    if (month === 3 || month === 4) {
      signals.push({ type: 'festival', name: 'Holi / Ugadi', impact: 'moderate_demand', boost: 1.08 });
    }
    if (month === 8 || month === 9) {
      signals.push({ type: 'festival', name: 'Ganesh Chaturthi / Onam', impact: 'moderate_demand', boost: 1.06 });
    }

    // Season-based
    const season = getCurrentSeason();
    if (season === 'summer') {
      signals.push({ type: 'seasonal', name: 'Summer Season', impact: 'high_demand_fruits', boost: 1.12 });
    }

    // Wedding season
    if ((month >= 10 && month <= 12) || (month >= 4 && month <= 6)) {
      signals.push({ type: 'social', name: 'Wedding Season', impact: 'increased_demand', boost: 1.05 });
    }

    return signals;
  }

  // ---- Price Generation ----
  function generateHistoricalPrices(cropKey, marketKey, days = 30) {
    const crop = CROPS[cropKey];
    if (!crop) return [];

    const prices = [];
    const market = MARKETS[marketKey];
    const tierFactor = market ? (market.tier === 1 ? 1.1 : 1.0) : 1.0;
    const seasonFactor = getSeasonalFactor(crop);
    const basePrice = crop.basePrice * tierFactor * seasonFactor;

    let currentPrice = basePrice;

    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      // Random walk with mean reversion
      const randomShock = (Math.random() - 0.5) * 2 * crop.volatility * crop.basePrice * 0.05;
      const meanReversion = (basePrice - currentPrice) * 0.1;
      currentPrice += randomShock + meanReversion;
      currentPrice = Math.max(currentPrice * 0.5, Math.min(currentPrice, basePrice * 2));

      prices.push({
        date: date.toISOString().split('T')[0],
        price: Math.round(currentPrice * 100) / 100,
        volume: Math.round(500 + Math.random() * 2000)
      });
    }

    return prices;
  }

  function getCurrentPrice(cropKey, marketKey) {
    const crop = CROPS[cropKey];
    if (!crop) return null;

    const market = MARKETS[marketKey];
    const tierFactor = market ? (market.tier === 1 ? 1.1 : 1.0) : 1.0;
    const seasonFactor = getSeasonalFactor(crop);
    const demandSignals = getDemandSignals();
    let demandBoost = 1.0;
    demandSignals.forEach(s => { demandBoost *= s.boost; });

    const basePrice = crop.basePrice * tierFactor * seasonFactor * demandBoost;
    const variation = (Math.random() - 0.5) * 2 * crop.volatility * crop.basePrice * 0.15;

    return Math.round((basePrice + variation) * 100) / 100;
  }

  function getMandiPrices(cropKey, userLocation = null) {
    const prices = {};
    for (const [key, market] of Object.entries(MARKETS)) {
      const price = getCurrentPrice(cropKey, key);
      if (price !== null) {
        prices[key] = {
          marketKey: key,
          marketName: market.name,
          city: market.city,
          state: market.state,
          price: price,
          prices3Days: [
            price,
            Math.round((price * (1 + (Math.random() * 0.1 - 0.05))) * 10) / 10,
            Math.round((price * (1 + (Math.random() * 0.1 - 0.05))) * 10) / 10
          ],
          arrivalMt: Math.floor(Math.random() * 150) + 12,
          tier: market.tier,
          unit: CROPS[cropKey]?.unit || 'kg'
        };
      }
    }
    return prices;
  }

  // ---- Public API ----
  return {
    CROPS,
    MARKETS,
    getCrop: (key) => CROPS[key] || null,
    getMarket: (key) => MARKETS[key] || null,
    getCropList: () => Object.entries(CROPS).map(([k, v]) => ({ key: k, ...v })),
    getMarketList: () => Object.entries(MARKETS).filter(([k,v]) => !v.isDynamic).map(([k, v]) => ({ key: k, ...v })),
    getCurrentPrice,
    getMandiPrices,
    generateHistoricalPrices,
    getTransportCost,
    getWeatherData,
    getDemandSignals,
    getCurrentSeason,
    getDistance,
    addDynamicLocation,
    addDynamicCrop
  };
})();
