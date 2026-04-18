/**
 * AgriMitra — Smart Recommendation Engine
 * Aggregates all module outputs and produces structured advice
 */

const RecommendationEngine = (() => {

  /**
   * Generate full recommendation from entities
   * @param {Object} entities - Extracted entities from user input
   * @returns {Object} Complete analysis and recommendation
   */
  function generateRecommendation(entities) {
    const { crop: cropKey, quantityKg, locationKey, time } = entities;

    if (!cropKey) {
      return { error: true, message: entities.clarificationQuestion || 'Please specify a crop.' };
    }

    const crop = DataEngine.getCrop(cropKey);
    if (!crop) {
      return { error: true, message: `Crop "${cropKey}" not found in our database.` };
    }

    // ---- 1. Get Market Prices ----
    const mandiPrices = DataEngine.getMandiPrices(cropKey);
    const currentPrice = mandiPrices[locationKey]
      ? mandiPrices[locationKey].price
      : DataEngine.getCurrentPrice(cropKey, locationKey);

    // ---- 2. Historical Data & Prediction ----
    const historicalPrices = DataEngine.generateHistoricalPrices(cropKey, locationKey, 30);
    const daysAhead = time === 'tomorrow' ? 1 : time === 'next_week' ? 7 : 3;
    const prediction = PricePredictor.predict(historicalPrices, daysAhead);

    // ---- 3. Top Markets ----
    const topMarketsByProfit = ProfitCalculator.getTopMarkets(cropKey, quantityKg, locationKey, mandiPrices, 3);
    const bestMarket = topMarketsByProfit[0];
    
    const nearestMarkets = ProfitCalculator.compareMarkets(cropKey, quantityKg, locationKey, mandiPrices)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 6);

    // ---- 4. Weather ----
    const weather = DataEngine.getWeatherData(locationKey);

    // ---- 5. Demand Signals ----
    const demandSignals = DataEngine.getDemandSignals();

    // ---- 6. Risk Assessment ----
    const risk = RiskScorer.assessRisk(cropKey, locationKey, historicalPrices, weather, demandSignals);

    // ---- 7. What-If Analysis ----
    const whatIfTiming = WhatIfAnalyzer.sellNowVsLater({
      cropKey, quantityKg, currentPrice,
      historicalPrices, marketKey: bestMarket.marketKey,
      fromMarketKey: locationKey
    });

    const whatIfMarket = WhatIfAnalyzer.localVsDistant({
      cropKey, quantityKg, fromMarketKey: locationKey, mandiPrices
    });

    // ---- 8. Build Recommendation ----
    const recommendation = buildRecommendation({
      crop, cropKey, quantityKg, currentPrice,
      bestMarket, localMarket: nearestMarkets[0], topMarkets: topMarketsByProfit, prediction,
      risk, weather, demandSignals,
      whatIfTiming, whatIfMarket
    });

    return {
      error: false,
      input: {
        crop: crop.name,
        cropKey,
        quantity: quantityKg,
        unit: 'kg',
        location: DataEngine.getMarket(locationKey)?.city || locationKey,
        locationKey,
        lat: DataEngine.MARKETS[locationKey]?.lat,
        lng: DataEngine.MARKETS[locationKey]?.lng,
        time
      },
      currentPrice,
      prediction,
      bestMarket: {
        name: bestMarket.marketName,
        city: bestMarket.city,
        state: bestMarket.state,
        pricePerKg: bestMarket.pricePerKg,
        distanceKm: bestMarket.distanceKm,
        transportCost: bestMarket.transportCost,
        netProfit: bestMarket.netProfit,
        grossRevenue: bestMarket.grossRevenue,
        lat: bestMarket.lat,
        lng: bestMarket.lng
      },
      alternativeMarket: topMarketsByProfit.length > 1 ? {
        name: topMarketsByProfit[1].marketName,
        city: topMarketsByProfit[1].city,
        pricePerKg: topMarketsByProfit[1].pricePerKg,
        netProfit: topMarketsByProfit[1].netProfit,
        distanceKm: topMarketsByProfit[1].distanceKm
      } : null,
      topMarkets: nearestMarkets.map(m => ({
        name: m.marketName,
        city: m.city,
        state: m.state,
        pricePerKg: m.pricePerKg,
        prices3Days: m.prices3Days,
        arrivalMt: m.arrivalMt,
        msp: m.msp,
        variety: m.variety,
        netProfit: m.netProfit,
        transportCost: m.transportCost,
        distanceKm: m.distanceKm,
        isLocal: m.isLocal,
        isBest: m.isBest
      })),
      risk: {
        level: risk.level,
        score: risk.score,
        description: risk.levelDescription,
        reasons: risk.reasons,
        factors: risk.factors,
        recommendation: risk.recommendation
      },
      weather: {
        temperature: weather.temperature,
        rainfall: weather.rainfall,
        humidity: weather.humidity,
        impact: weather.impact,
        description: weather.description
      },
      demandSignals: demandSignals.map(s => ({
        name: s.name,
        type: s.type,
        impact: s.impact
      })),
      whatIf: {
        timing: whatIfTiming,
        market: whatIfMarket
      },
      recommendation: recommendation,
      historicalPrices,
      confidence: prediction.confidence,
      timestamp: new Date().toISOString()
    };
  }

  function buildRecommendation(data) {
    const {
      crop, quantityKg, currentPrice,
      bestMarket, localMarket, prediction, risk,
      weather, demandSignals, whatIfTiming
    } = data;

    const parts = [];

    // Prioritize location justification according to strict prompt rules
    if (localMarket && bestMarket.marketKey !== localMarket.marketKey) {
      parts.push(`Sell your ${crop.name} (${quantityKg} kg) at **${bestMarket.marketName} in ${bestMarket.city}**.`);
      parts.push(`Even though your local options save transport costs, selling in ${bestMarket.city} (${bestMarket.distanceKm} km away) yields the highest net profit of **₹${bestMarket.netProfit.toLocaleString()}** after deducting ₹${bestMarket.transportCost} in transport fees.`);
    } else {
      parts.push(`Sell your ${crop.name} locally at **${bestMarket.marketName || bestMarket.city}**.`);
      parts.push(`Because it minimizes transport costs, selling locally gives you the maximum net profit of **₹${bestMarket.netProfit.toLocaleString()}**.`);
    }

    // Price reasoning
    if (prediction.trend === 'rising') {
      parts.push(`Prices are trending upward. Current price is ₹${currentPrice}/kg.`);
      if (whatIfTiming.recommendation === 'wait') {
        parts.push(`Consider waiting — prices may rise by ₹${Math.abs(whatIfTiming.difference)}/${quantityKg}kg total.`);
      }
    } else if (prediction.trend === 'falling') {
      parts.push(`Prices are declining. Sell soon to get the best price.`);
    } else {
      parts.push(`Prices are stable at ₹${currentPrice}/kg.`);
    }

    // Risk note
    if (risk.level === 'high') {
      parts.push(`⚠️ Market is volatile — sell in batches if possible.`);
    }

    // Weather impact
    if (weather.impact === 'negative' || weather.impact === 'slightly_negative') {
      parts.push(`🌧️ ${weather.description}`);
    }

    // Demand signals
    if (demandSignals.length > 0) {
      const festivalSignal = demandSignals.find(s => s.type === 'festival');
      if (festivalSignal) {
        parts.push(`📈 ${festivalSignal.name} is increasing demand.`);
      }
    }

    return parts.join(' ');
  }

  /**
   * Format recommendation for display / TTS
   */
  function formatForDisplay(result) {
    if (result.error) return result.message;

    return {
      bestMarket: `${result.bestMarket.name}, ${result.bestMarket.city}`,
      expectedPrice: `₹${result.bestMarket.pricePerKg}/kg`,
      transportCost: `₹${result.bestMarket.transportCost}`,
      estimatedProfit: `₹${result.bestMarket.netProfit}`,
      riskLevel: result.risk.level,
      recommendation: result.recommendation,
      alternativeOption: result.alternativeMarket
        ? `${result.alternativeMarket.name} — ₹${result.alternativeMarket.pricePerKg}/kg (Profit: ₹${result.alternativeMarket.netProfit})`
        : 'N/A',
      confidenceLevel: `${result.confidence}%`
    };
  }

  return {
    generateRecommendation,
    formatForDisplay
  };
})();
