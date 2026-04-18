/**
 * AgriMitra — What-If Analysis Module
 * Compares sell-now vs later, local vs distant market scenarios
 */

const WhatIfAnalyzer = (() => {

  /**
   * Compare selling today vs waiting
   * @param {Object} params
   * @returns {Object} What-if comparison
   */
  function sellNowVsLater(params) {
    const {
      cropKey, quantityKg, currentPrice,
      historicalPrices, marketKey, fromMarketKey
    } = params;

    // Current scenario
    const transportNow = DataEngine.getTransportCost(fromMarketKey, marketKey, quantityKg);
    const profitNow = ProfitCalculator.calculateProfit(currentPrice, quantityKg, transportNow.cost);

    // Future prediction (7 days)
    const prediction = PricePredictor.predict(historicalPrices, 7);
    const futurePrice = prediction.expectedPrice || currentPrice;
    const transportLater = DataEngine.getTransportCost(fromMarketKey, marketKey, quantityKg);
    const profitLater = ProfitCalculator.calculateProfit(futurePrice, quantityKg, transportLater.cost);

    // Storage cost estimate (₹2 per kg per week for perishable, ₹0.5 for non-perishable)
    const crop = DataEngine.getCrop(cropKey);
    const storageRate = crop && crop.shelfLife === 'short' ? 2 : 0.5;
    const storageCost = Math.round(storageRate * quantityKg);
    const adjustedLaterProfit = profitLater.netProfit - storageCost;

    const profitDiff = adjustedLaterProfit - profitNow.netProfit;

    return {
      type: 'timing',
      sellNow: {
        label: 'Sell Today',
        price: currentPrice,
        netProfit: profitNow.netProfit,
        transportCost: transportNow.cost
      },
      sellLater: {
        label: 'Sell in 7 Days',
        price: futurePrice,
        netProfit: adjustedLaterProfit,
        transportCost: transportLater.cost,
        storageCost,
        confidence: prediction.confidence,
        priceRange: { min: prediction.minPrice, max: prediction.maxPrice }
      },
      difference: Math.round(profitDiff),
      percentDifference: Math.round((profitDiff / Math.abs(profitNow.netProfit || 1)) * 100),
      recommendation: profitDiff > 100
        ? 'wait'
        : profitDiff < -100
          ? 'sell_now'
          : 'either',
      reasoning: generateTimingReasoning(profitDiff, prediction, crop, storageCost)
    };
  }

  /**
   * Compare local market vs best distant market
   */
  function localVsDistant(params) {
    const { cropKey, quantityKg, fromMarketKey, mandiPrices } = params;

    // Local market
    const localPrice = mandiPrices[fromMarketKey];
    if (!localPrice) {
      return { error: 'Local market data not available.' };
    }

    const localTransport = DataEngine.getTransportCost(fromMarketKey, fromMarketKey, quantityKg);
    const localProfit = ProfitCalculator.calculateProfit(localPrice.price, quantityKg, localTransport.cost);

    // Find best distant market
    const allMarkets = ProfitCalculator.compareMarkets(cropKey, quantityKg, fromMarketKey, mandiPrices);
    const bestDistant = allMarkets.find(m => m.marketKey !== fromMarketKey);

    if (!bestDistant) {
      return {
        type: 'market',
        local: { label: 'Local Market', marketName: localPrice.marketName, ...localProfit },
        distant: null,
        recommendation: 'local',
        reasoning: 'No distant market data available. Sell locally.'
      };
    }

    const profitDiff = bestDistant.netProfit - localProfit.netProfit;

    return {
      type: 'market',
      local: {
        label: 'Local Market',
        marketName: localPrice.marketName,
        city: localPrice.city,
        price: localPrice.price,
        distanceKm: localTransport.distanceKm,
        ...localProfit
      },
      distant: {
        label: 'Best Distant Market',
        marketName: bestDistant.marketName,
        city: bestDistant.city,
        price: bestDistant.pricePerKg,
        distanceKm: bestDistant.distanceKm,
        netProfit: bestDistant.netProfit,
        transportCost: bestDistant.transportCost
      },
      difference: Math.round(profitDiff),
      percentDifference: Math.round((profitDiff / Math.abs(localProfit.netProfit || 1)) * 100),
      recommendation: profitDiff > 200 ? 'distant' : 'local',
      reasoning: generateMarketReasoning(profitDiff, localPrice, bestDistant)
    };
  }

  // ---- Helpers ----

  function generateTimingReasoning(profitDiff, prediction, crop, storageCost) {
    if (profitDiff > 100) {
      let msg = `Prices are predicted to rise. Waiting 7 days could earn you ₹${Math.abs(profitDiff)} more.`;
      if (crop && crop.shelfLife === 'short') {
        msg += ` However, ${crop.name} is perishable — storage risk is higher.`;
      }
      if (prediction.confidence < 50) {
        msg += ` Note: prediction confidence is only ${prediction.confidence}%.`;
      }
      return msg;
    } else if (profitDiff < -100) {
      return `Prices may fall in the next 7 days. Selling now could save you ₹${Math.abs(profitDiff)}. Storage cost of ₹${storageCost} also applies if you wait.`;
    } else {
      return `Prices are expected to remain stable. Selling now or waiting will give similar profit. Consider your storage costs (₹${storageCost}).`;
    }
  }

  function generateMarketReasoning(profitDiff, local, distant) {
    if (profitDiff > 200) {
      return `${distant.marketName} in ${distant.city} offers ₹${Math.abs(profitDiff)} more profit despite transport costs. The higher price justifies the extra distance.`;
    } else {
      return `The local market (${local.marketName}) is the better option. The extra transport cost to distant markets eats into any price advantage.`;
    }
  }

  return {
    sellNowVsLater,
    localVsDistant
  };
})();
