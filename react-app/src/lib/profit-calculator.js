/**
 * AgriMitra — Profit Calculator Module
 * Computes net profit per market with transport costs
 */

const ProfitCalculator = (() => {

  /**
   * Calculate profit for selling at a specific market
   * @param {number} pricePerKg - Expected price per kg
   * @param {number} quantityKg - Quantity in kg
   * @param {number} transportCost - Transport cost in ₹
   * @returns {Object} Profit breakdown
   */
  function calculateProfit(pricePerKg, quantityKg, transportCost = 0) {
    const grossRevenue = pricePerKg * quantityKg;
    const handlingCost = grossRevenue * 0.02; // 2% market handling charges
    const netProfit = grossRevenue - transportCost - handlingCost;
    const profitPerKg = netProfit / quantityKg;

    return {
      grossRevenue: Math.round(grossRevenue),
      transportCost: Math.round(transportCost),
      handlingCost: Math.round(handlingCost),
      totalCost: Math.round(transportCost + handlingCost),
      netProfit: Math.round(netProfit),
      profitPerKg: Math.round(profitPerKg * 100) / 100,
      margin: Math.round((netProfit / grossRevenue) * 10000) / 100 // percentage
    };
  }

  /**
   * Compare profits across multiple markets
   * @param {string} cropKey - Crop identifier
   * @param {number} quantityKg - Quantity in kg
   * @param {string} fromMarketKey - Farmer's nearest market (origin)
   * @param {Object} mandiPrices - Price data from DataEngine
   * @returns {Array} Sorted market comparison (best first)
   */
  function compareMarkets(cropKey, quantityKg, fromMarketKey, mandiPrices) {
    const comparisons = [];
    const crop = DataEngine.getCrop(cropKey);

    for (const [marketKey, priceData] of Object.entries(mandiPrices)) {
      const transport = DataEngine.getTransportCost(fromMarketKey, marketKey, quantityKg);
      const profit = calculateProfit(priceData.price, quantityKg, transport.cost);

      comparisons.push({
        marketKey,
        marketName: priceData.marketName,
        city: priceData.city,
        state: priceData.state,
        pricePerKg: priceData.price,
        prices3Days: priceData.prices3Days,
        arrivalMt: priceData.arrivalMt,
        msp: crop ? crop.msp : null,
        variety: crop ? crop.variety : 'Local',
        distanceKm: transport.distanceKm,
        transportCost: transport.cost,
        lat: DataEngine.MARKETS[marketKey].lat,
        lng: DataEngine.MARKETS[marketKey].lng,
        ...profit,
        isLocal: marketKey === fromMarketKey
      });
    }

    // Sort by net profit descending
    comparisons.sort((a, b) => b.netProfit - a.netProfit);

    // Mark best
    if (comparisons.length > 0) {
      comparisons[0].isBest = true;
    }

    return comparisons;
  }

  /**
   * Get top N markets for a given crop
   */
  function getTopMarkets(cropKey, quantityKg, fromMarketKey, mandiPrices, topN = 3) {
    const all = compareMarkets(cropKey, quantityKg, fromMarketKey, mandiPrices);
    return all.slice(0, topN);
  }

  /**
   * Calculate profit difference between two scenarios
   */
  function profitDifference(scenario1, scenario2) {
    const diff = scenario1.netProfit - scenario2.netProfit;
    return {
      difference: Math.round(diff),
      percentDifference: Math.round((diff / Math.abs(scenario2.netProfit || 1)) * 10000) / 100,
      betterScenario: diff > 0 ? 'scenario1' : 'scenario2'
    };
  }

  /**
   * Normalize quantity to kg
   */
  function normalizeToKg(quantity, unit) {
    const conversions = {
      'kg': 1,
      'g': 0.001,
      'quintal': 100,
      'ton': 1000,
      'tonne': 1000,
      'metric_ton': 1000,
      'bag': 50, // Approximate
      'mann': 40, // Traditional unit
    };
    return quantity * (conversions[unit.toLowerCase()] || 1);
  }

  return {
    calculateProfit,
    compareMarkets,
    getTopMarkets,
    profitDifference,
    normalizeToKg
  };
})();
