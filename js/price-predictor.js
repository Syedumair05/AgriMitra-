/**
 * AgriMitra — Price Predictor Module
 * Simple moving average + weighted trend analysis with seasonal adjustment
 */

const PricePredictor = (() => {

  /**
   * Predict future price using weighted moving average + trend
   * @param {Array} historicalPrices - Array of { date, price, volume }
   * @param {number} daysAhead - Days to predict ahead (default 7)
   * @returns {Object} Prediction result
   */
  function predict(historicalPrices, daysAhead = 7) {
    if (!historicalPrices || historicalPrices.length < 5) {
      return {
        expectedPrice: null,
        minPrice: null,
        maxPrice: null,
        confidence: 0,
        trend: 'unknown',
        error: 'Insufficient data for prediction'
      };
    }

    const prices = historicalPrices.map(p => p.price);
    const n = prices.length;

    // --- 1. Simple Moving Averages ---
    const sma5 = movingAverage(prices, Math.min(5, n));
    const sma10 = movingAverage(prices, Math.min(10, n));

    // --- 2. Weighted Moving Average (recent prices weighted more) ---
    const wma = weightedMovingAverage(prices, Math.min(10, n));

    // --- 3. Linear trend (slope) ---
    const trend = calculateTrend(prices);

    // --- 4. Volatility ---
    const volatility = calculateVolatility(prices);

    // --- 5. Prediction ---
    const lastPrice = prices[n - 1];
    const trendAdjustment = trend.slope * daysAhead;

    // Blend WMA and trend
    const predicted = wma * 0.6 + (lastPrice + trendAdjustment) * 0.4;

    // Confidence = inverse of volatility, scaled
    const normalizedVolatility = volatility / lastPrice;
    let confidence = Math.max(20, Math.min(95, Math.round(100 - normalizedVolatility * 500)));

    // Reduce confidence for longer predictions
    confidence = Math.max(20, confidence - daysAhead * 2);

    // Price range based on volatility
    const rangeFactor = volatility * (1 + daysAhead * 0.1);
    const minPrice = Math.max(0, Math.round((predicted - rangeFactor) * 100) / 100);
    const maxPrice = Math.round((predicted + rangeFactor) * 100) / 100;

    // Determine trend direction
    let trendDirection = 'stable';
    if (trend.slope > 0.1) trendDirection = 'rising';
    else if (trend.slope < -0.1) trendDirection = 'falling';

    return {
      expectedPrice: Math.round(predicted * 100) / 100,
      minPrice,
      maxPrice,
      confidence,
      trend: trendDirection,
      trendSlope: Math.round(trend.slope * 100) / 100,
      volatility: Math.round(normalizedVolatility * 10000) / 100, // as percentage
      sma5: Math.round(sma5 * 100) / 100,
      sma10: Math.round(sma10 * 100) / 100,
      daysAhead
    };
  }

  /**
   * Compare sell-now vs sell-later
   */
  function compareTimings(historicalPrices, currentPrice, laterDays = 7) {
    const prediction = predict(historicalPrices, laterDays);

    if (!prediction.expectedPrice) {
      return { error: 'Cannot make comparison — insufficient data' };
    }

    const priceDiff = prediction.expectedPrice - currentPrice;
    const percentDiff = Math.round((priceDiff / currentPrice) * 10000) / 100;

    return {
      sellNowPrice: currentPrice,
      sellLaterPrice: prediction.expectedPrice,
      priceDifference: Math.round(priceDiff * 100) / 100,
      percentDifference: percentDiff,
      recommendation: priceDiff > 0 ? 'wait' : 'sell_now',
      laterDays,
      confidence: prediction.confidence,
      reasoning: priceDiff > 0
        ? `Prices are expected to rise by ₹${Math.abs(priceDiff).toFixed(2)}/kg in ${laterDays} days. Consider waiting.`
        : `Prices may drop by ₹${Math.abs(priceDiff).toFixed(2)}/kg in ${laterDays} days. Selling now is advisable.`
    };
  }

  // ---- Helper Functions ----

  function movingAverage(arr, period) {
    if (arr.length < period) return arr[arr.length - 1];
    const slice = arr.slice(-period);
    return slice.reduce((a, b) => a + b, 0) / period;
  }

  function weightedMovingAverage(arr, period) {
    const slice = arr.slice(-period);
    const n = slice.length;
    let weightedSum = 0;
    let weightTotal = 0;
    for (let i = 0; i < n; i++) {
      const weight = i + 1; // More recent = higher weight
      weightedSum += slice[i] * weight;
      weightTotal += weight;
    }
    return weightedSum / weightTotal;
  }

  function calculateTrend(prices) {
    const n = prices.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += prices[i];
      sumXY += i * prices[i];
      sumX2 += i * i;
    }
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    return { slope, intercept };
  }

  function calculateVolatility(prices) {
    const n = prices.length;
    const mean = prices.reduce((a, b) => a + b, 0) / n;
    const squaredDiffs = prices.map(p => Math.pow(p - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / n;
    return Math.sqrt(variance);
  }

  return {
    predict,
    compareTimings
  };
})();
