/**
 * AgriMitra — Risk Scorer Module
 * Assigns risk levels based on volatility, weather, and demand factors
 */

const RiskScorer = (() => {

  /**
   * Calculate risk score for a crop in a specific market
   * @param {string} cropKey - Crop identifier
   * @param {string} marketKey - Market identifier
   * @param {Array} historicalPrices - Historical price data
   * @param {Object} weatherData - Weather conditions
   * @param {Array} demandSignals - Current demand signals
   * @returns {Object} Risk assessment
   */
  function assessRisk(cropKey, marketKey, historicalPrices, weatherData, demandSignals) {
    const crop = DataEngine.getCrop(cropKey);
    if (!crop) return { level: 'unknown', score: 50, reasons: ['Unknown crop'] };

    let riskScore = 0; // 0–100, higher = riskier
    const reasons = [];
    const factors = [];

    // --- 1. Price Volatility (0–35 points) ---
    const volatilityScore = assessVolatility(historicalPrices, crop);
    riskScore += volatilityScore.score;
    if (volatilityScore.reason) reasons.push(volatilityScore.reason);
    factors.push({ name: 'Price Stability', score: 35 - volatilityScore.score, maxScore: 35 });

    // --- 2. Weather Impact (0–25 points) ---
    const weatherScore = assessWeatherRisk(weatherData, crop);
    riskScore += weatherScore.score;
    if (weatherScore.reason) reasons.push(weatherScore.reason);
    factors.push({ name: 'Weather', score: 25 - weatherScore.score, maxScore: 25 });

    // --- 3. Shelf Life / Perishability (0–20 points) ---
    const perishScore = assessPerishability(crop);
    riskScore += perishScore.score;
    if (perishScore.reason) reasons.push(perishScore.reason);
    factors.push({ name: 'Shelf Life', score: 20 - perishScore.score, maxScore: 20 });

    // --- 4. Demand Stability (0–20 points) ---
    const demandScore = assessDemandRisk(demandSignals, crop);
    riskScore += demandScore.score;
    if (demandScore.reason) reasons.push(demandScore.reason);
    factors.push({ name: 'Demand', score: 20 - demandScore.score, maxScore: 20 });

    // Determine level
    let level, levelDescription;
    if (riskScore <= 30) {
      level = 'low';
      levelDescription = 'Stable market conditions. Low risk of price drops.';
    } else if (riskScore <= 60) {
      level = 'medium';
      levelDescription = 'Moderate risk. Some price variation expected.';
    } else {
      level = 'high';
      levelDescription = 'Volatile market. Significant price changes possible.';
    }

    return {
      level,
      score: riskScore,
      levelDescription,
      reasons,
      factors,
      recommendation: getRiskRecommendation(level, crop)
    };
  }

  function assessVolatility(prices, crop) {
    if (!prices || prices.length < 5) {
      return { score: 15, reason: 'Limited price data — moderate uncertainty.' };
    }

    const priceValues = prices.map(p => p.price);
    const mean = priceValues.reduce((a, b) => a + b, 0) / priceValues.length;
    const variance = priceValues.reduce((a, p) => a + Math.pow(p - mean, 2), 0) / priceValues.length;
    const cv = Math.sqrt(variance) / mean; // Coefficient of variation

    if (cv > 0.20) return { score: 30, reason: `High price volatility (${(cv*100).toFixed(0)}% variation) in recent days.` };
    if (cv > 0.10) return { score: 18, reason: `Moderate price fluctuation (${(cv*100).toFixed(0)}% variation).` };
    return { score: 5, reason: null };
  }

  function assessWeatherRisk(weather, crop) {
    if (!weather) return { score: 10, reason: 'Weather data unavailable.' };

    let score = 0;
    let reason = null;

    if (weather.impact === 'negative') {
      score = 20;
      reason = weather.description;
    } else if (weather.impact === 'slightly_negative') {
      score = 12;
      reason = weather.description;
    } else {
      score = 3;
    }

    // Perishable crops more affected by weather
    if (crop.shelfLife === 'short' && weather.rainfall > 30) {
      score = Math.min(25, score + 5);
      reason = (reason || '') + ' Perishable crops at higher risk during rainfall.';
    }

    return { score, reason };
  }

  function assessPerishability(crop) {
    switch (crop.shelfLife) {
      case 'short': return { score: 15, reason: 'Highly perishable — sell quickly to avoid losses.' };
      case 'medium': return { score: 8, reason: 'Moderate shelf life — plan sales within 1–2 weeks.' };
      case 'long': return { score: 2, reason: null };
      default: return { score: 8, reason: null };
    }
  }

  function assessDemandRisk(signals, crop) {
    if (!signals || signals.length === 0) {
      return { score: 10, reason: 'No special demand signals — normal market conditions.' };
    }

    const hasHighDemand = signals.some(s => s.impact.includes('high'));
    if (hasHighDemand) {
      return { score: 3, reason: 'High demand period — favorable for sellers.' };
    }

    return { score: 6, reason: 'Moderate demand signals present.' };
  }

  function getRiskRecommendation(level, crop) {
    const recs = {
      low: `${crop.name} market is stable. This is a good time to sell at current prices with confidence.`,
      medium: `${crop.name} shows moderate price variation. Consider selling in batches to average out price fluctuations.`,
      high: `${crop.name} market is volatile. If your crop is perishable, sell soon. For storable crops, consider waiting for better prices or selling in smaller quantities.`
    };
    return recs[level] || recs.medium;
  }

  return {
    assessRisk
  };
})();
