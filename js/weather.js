/* ============================================
   AgriMitra — Weatherstack Weather Widget
   ============================================ */

const WeatherModule = (() => {
  // ⚠️ Replace with your free Weatherstack API key from: https://weatherstack.com/signup/free
  const API_KEY = '30a89295be5cab23f44b424ca84e0e39';
  
  // Use Vercel proxy if deployed online to bypass HTTP Mixed Content blocks
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const BASE_URL = isLocal ? 'http://api.weatherstack.com/current' : '/api/weather';

  let cachedWeather = null;
  let lastFetchTime = 0;
  const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes (aggressive cache — free tier = 100 req/month)

  /**
   * Get user's location via browser geolocation or fallback
   */
  function getUserLocation() {
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve(`${pos.coords.latitude},${pos.coords.longitude}`),
          () => resolve('Delhi'),
          { timeout: 5000 }
        );
      } else {
        resolve('Delhi');
      }
    });
  }

  // Spelling corrections: common user input → Weatherstack-recognized spelling
  const SPELLING_CORRECTIONS = {
    'mahabubnagar': 'Mahbubnagar', 'mahaboobnagar': 'Mahbubnagar',
    'vishakapatnam': 'Visakhapatnam', 'vizag': 'Visakhapatnam',
    'vishakhapatnam': 'Visakhapatnam',
    'bangalore': 'Bengaluru', 'benguluru': 'Bengaluru',
    'calcutta': 'Kolkata', 'bombay': 'Mumbai', 'madras': 'Chennai',
    'trivandrum': 'Thiruvananthapuram', 'cochin': 'Kochi',
    'pondicherry': 'Puducherry', 'poona': 'Pune', 'baroda': 'Vadodara',
    'benares': 'Varanasi', 'banaras': 'Varanasi',
    'cuttack': 'Cuttack', 'mysore': 'Mysuru',
    'mangalore': 'Mangaluru', 'hubli': 'Hubballi',
    'shimoga': 'Shivamogga', 'belgaum': 'Belagavi',
    'gulbarga': 'Kalaburagi', 'rajahmundry': 'Rajamahendravaram',
    'warangal': 'Warangal', 'secunderabad': 'Hyderabad',
    'nizam abad': 'Nizamabad', 'ranga reddy': 'Rangareddy'
  };

  // Fallback: map Indian states/regions to a major city Weatherstack will recognize
  const STATE_FALLBACKS = {
    'telangana': 'Hyderabad', 'andhra pradesh': 'Vijayawada', 'karnataka': 'Bangalore',
    'tamil nadu': 'Chennai', 'kerala': 'Kochi', 'maharashtra': 'Mumbai',
    'gujarat': 'Ahmedabad', 'rajasthan': 'Jaipur', 'madhya pradesh': 'Bhopal',
    'uttar pradesh': 'Lucknow', 'bihar': 'Patna', 'west bengal': 'Kolkata',
    'odisha': 'Bhubaneswar', 'punjab': 'Chandigarh', 'haryana': 'Chandigarh',
    'chhattisgarh': 'Raipur', 'jharkhand': 'Ranchi', 'assam': 'Guwahati',
    'delhi': 'New Delhi', 'goa': 'Panaji'
  };

  // Known small-town → nearest major city mapping (only used if API fails)
  const CITY_FALLBACKS = {
    'karimnagar': 'Warangal', 'nalgonda': 'Hyderabad',
    'adilabad': 'Hyderabad', 'siddipet': 'Hyderabad',
    'medak': 'Hyderabad', 'mancherial': 'Hyderabad',
    'kurnool': 'Vijayawada', 'anantapur': 'Bangalore',
    'nellore': 'Chennai', 'raichur': 'Bangalore',
    'bellary': 'Bangalore', 'bidar': 'Hyderabad'
  };

  /**
   * Normalize the query: fix common spellings before making the API call
   */
  function normalizeQuery(query) {
    const lower = query.toLowerCase().trim();
    if (SPELLING_CORRECTIONS[lower]) {
      return SPELLING_CORRECTIONS[lower];
    }
    return query;
  }

  /**
   * Try fetching weather; on failure retry with a fallback city
   */
  async function fetchWeather(query, isRetry = false) {
    // Normalize spelling before calling API
    const originalQuery = query;
    query = normalizeQuery(query);

    // Use cache if still valid
    if (cachedWeather && (Date.now() - lastFetchTime < CACHE_DURATION)) {
      return cachedWeather;
    }

    // If no real key configured, return null so fallback UI is shown
    if (!API_KEY || API_KEY === 'YOUR_API_KEY') {
      console.info('WeatherModule: No API key set. Using location-only mode.');
      return { _fallback: true, _query: query };
    }

    try {
      const url = `${BASE_URL}?access_key=${API_KEY}&query=${encodeURIComponent(query)}&units=m`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.success === false || !data.current) {
        console.warn('Weatherstack API error for "' + query + '":', data.error);

        // If not already a retry, try a fallback city
        if (!isRetry) {
          const queryLower = query.toLowerCase().trim();
          const fallbackCity = CITY_FALLBACKS[queryLower]
            || Object.entries(STATE_FALLBACKS).find(([k]) => queryLower.includes(k))?.[1];

          if (fallbackCity) {
            console.info(`WeatherModule: Retrying with fallback city "${fallbackCity}" for "${query}"`);
            const retryData = await fetchWeather(fallbackCity, true);
            // Override location name with original query so UI shows the user's city
            if (retryData && retryData.location) {
              retryData._originalQuery = query;
            }
            return retryData;
          }
        }

        return { _fallback: true, _query: query };
      }

      cachedWeather = data;
      lastFetchTime = Date.now();
      return data;
    } catch (err) {
      console.error('Weather fetch failed:', err);
      return { _fallback: true, _query: query };
    }
  }

  /**
   * Render the weather widget in the navbar
   */
  function renderWidget(data) {
    const widget = document.getElementById('weather-widget');
    if (!widget) return;

    // Fallback mode — show location-only pill with weather emoji
    if (!data || data._fallback) {
      const locName = data && data._query ? data._query : 'India';
      widget.innerHTML = `
        <div class="weather-widget__content" title="Weather for ${locName}">
          <span class="weather-widget__icon">🌤️</span>
          <div class="weather-widget__info">
            <span class="weather-widget__temp">--°C</span>
            <span class="weather-widget__location">${locName}</span>
          </div>
        </div>
      `;
      return;
    }

    if (!data.current) {
      widget.innerHTML = `
        <div class="weather-widget__content weather-widget__content--error">
          <span class="weather-widget__icon">⚠️</span>
          <span class="weather-widget__text">Weather unavailable</span>
        </div>
      `;
      return;
    }

    const { current, location } = data;
    const displayName = data._originalQuery || location.name;
    const iconUrl = current.weather_icons && current.weather_icons[0]
      ? current.weather_icons[0]
      : '';
    const desc = current.weather_descriptions
      ? current.weather_descriptions[0]
      : 'N/A';

    widget.innerHTML = `
      <div class="weather-widget__content" title="${desc} in ${displayName}, ${location.region}">
        ${iconUrl
          ? `<img class="weather-widget__icon-img" src="${iconUrl}" alt="${desc}" />`
          : `<span class="weather-widget__icon">🌤️</span>`
        }
        <div class="weather-widget__info">
          <span class="weather-widget__temp">${current.temperature}°C</span>
          <span class="weather-widget__location">${displayName}</span>
        </div>
        <div class="weather-widget__details">
          <span>💧 ${current.humidity}%</span>
          <span>💨 ${current.wind_speed} km/h</span>
        </div>
      </div>
    `;
  }

  /**
   * Initialize the weather widget
   */
  async function init() {
    const widget = document.getElementById('weather-widget');
    if (!widget) return;

    // Show loading state
    widget.innerHTML = `
      <div class="weather-widget__content weather-widget__content--loading">
        <span class="weather-widget__icon">⏳</span>
        <span class="weather-widget__text">Loading...</span>
      </div>
    `;

    const location = await getUserLocation();
    const data = await fetchWeather(location);
    renderWidget(data);
  }

  /**
   * Update weather for a specific location (called when user searches a location)
   */
  async function updateForLocation(locationQuery) {
    if (!locationQuery) return;
    cachedWeather = null; // Force refresh
    lastFetchTime = 0;
    const data = await fetchWeather(locationQuery);
    renderWidget(data);
  }

  return { init, updateForLocation };
})();
