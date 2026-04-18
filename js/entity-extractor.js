/**
 * AgriMitra — Entity Extractor Module
 * Extracts crop, quantity, location, and time from natural language input
 */

const EntityExtractor = (() => {

  // ---- Crop Patterns ----
  const CROP_PATTERNS = {};

  // Build patterns from DataEngine crops
  function buildCropPatterns() {
    const crops = DataEngine.CROPS;
    for (const [key, crop] of Object.entries(crops)) {
      // English name variations
      const names = [key, crop.name.toLowerCase()];
      // Add Hindi/Telugu names
      if (crop.nameHi) names.push(crop.nameHi);
      if (crop.nameTe) names.push(crop.nameTe);

      names.forEach(name => {
        CROP_PATTERNS[name] = key;
      });
    }

    // Add transliterations from language module
    for (const [term, cropKey] of Object.entries(LanguageModule.INPUT_CROP_MAP)) {
      CROP_PATTERNS[term.toLowerCase()] = cropKey;
    }
  }

  // ---- Quantity Patterns ----
  const QUANTITY_REGEX = [
    /(\d+\.?\d*)\s*(kg|kilo|kilogram|kilograms|किलो|కిలో)/gi,
    /(\d+\.?\d*)\s*(quintal|quintals|क्विंटल|క్వింటాల్)/gi,
    /(\d+\.?\d*)\s*(ton|tons|tonne|tonnes|टन|టన్ను)/gi,
    /(\d+\.?\d*)\s*(bag|bags|बोरी|బస్తా)/gi,
    /(\d+\.?\d*)\s*(mann|मन)/gi,
    /(\d+\.?\d*)\s*(g|gram|grams|ग्राम|గ్రాములు)/gi,
  ];

  const UNIT_NORMALIZE = {
    'kg': 'kg', 'kilo': 'kg', 'kilogram': 'kg', 'kilograms': 'kg',
    'किलो': 'kg', 'కిలో': 'kg',
    'quintal': 'quintal', 'quintals': 'quintal',
    'क्विंटल': 'quintal', 'క్వింటాల్': 'quintal',
    'ton': 'ton', 'tons': 'ton', 'tonne': 'ton', 'tonnes': 'ton',
    'टन': 'ton', 'టన్ను': 'ton',
    'bag': 'bag', 'bags': 'bag', 'बोरी': 'bag', 'బస్తా': 'bag',
    'mann': 'mann', 'मन': 'mann',
    'g': 'g', 'gram': 'g', 'grams': 'g', 'ग्राम': 'g', 'గ్రాములు': 'g'
  };

  // ---- Time Patterns ----
  const TIME_PATTERNS = {
    'today': 'today', 'now': 'today', 'immediately': 'today',
    'आज': 'today', 'अभी': 'today', 'ఈరోజు': 'today', 'ఇప్పుడు': 'today',
    'aaj': 'today', 'abhi': 'today',

    'tomorrow': 'tomorrow',
    'कल': 'tomorrow', 'రేపు': 'tomorrow',
    'kal': 'tomorrow',

    'next week': 'next_week', 'this week': 'this_week',
    'अगले हफ्ते': 'next_week', 'इस हफ्ते': 'this_week',
    'వచ్చే వారం': 'next_week',
    'agle hafte': 'next_week',

    'later': 'later', 'future': 'later',
    'बाद में': 'later',
  };

  // ---- Location Patterns ----
  function buildLocationPatterns() {
    // Already handled by LanguageModule.INPUT_LOCATION_MAP
    // Plus extract from DataEngine.MARKETS
    return {};
  }

  // ---- Geocoding (OpenStreetMap Nominatim) ----
  async function geocodeLocation(query) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query + ', India')}&format=json&limit=1`;
      const response = await fetch(url);
      const data = await response.json();
      if (data && data.length > 0) {
        return {
          name: data[0].name || data[0].display_name.split(',')[0],
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
      }
    } catch (e) {
      console.warn('Geocoding failed:', e);
    }
    return null;
  }

  /**
   * Extract all entities from text input
   * @param {string} text - User input
   * @param {string} explicitLocation - Optional explicit location string
   * @returns {Object} Extracted entities
   */
  async function extract(text, explicitLocation = '') {
    if (!text || text.trim().length === 0) {
      return { error: 'Empty input' };
    }

    // Lazy init
    if (Object.keys(CROP_PATTERNS).length === 0) {
      buildCropPatterns();
    }

    const inputLower = text.toLowerCase();
    const result = {
      crop: null,
      quantity: null,
      quantityKg: null,
      unit: null,
      location: null,
      locationKey: null,
      time: null,
      rawInput: text,
      language: LanguageModule.detectLanguage(text),
      missing: [],
      clarificationNeeded: false,
      clarificationQuestion: null
    };

    // --- Extract Crop ---
    let extractedCropKey = extractCrop(text, inputLower);

    if (!extractedCropKey) {
      let dynamicCrop = inputLower;
      const qtyMatch = extractQuantity(text);
      if (qtyMatch) dynamicCrop = dynamicCrop.replace(qtyMatch.raw.toLowerCase(), ' ');
      if (explicitLocation) dynamicCrop = dynamicCrop.replace(explicitLocation.toLowerCase(), ' ');
      
      const stopWords = ['what', 'is', 'the', 'price', 'of', 'in', 'if', 'i', 'grow', 'have', 'sell', 'today', 'tomorrow', 'next', 'this', 'week', 'rate', 'show', 'tell', 'me', 'about', 'some', 'any', 'my', 'here', 'a', 'an', 'at', 'for', 'want', 'to', 'kg', 'tons', 'quintal', 'grams', 'gram'];
      stopWords.forEach(w => {
        dynamicCrop = dynamicCrop.replace(new RegExp(`\\b${w}\\b`, 'g'), ' ');
      });

      // Keep only letters and common indian scripts, remove extra spaces
      dynamicCrop = dynamicCrop.replace(/[^a-z\u0900-\u097F\u0C00-\u0C7F]/g, ' ').replace(/\s+/g, ' ').trim();

      if (dynamicCrop.length > 2 && dynamicCrop.split(' ').length <= 3) {
        // Capitalize words
        const cropName = dynamicCrop.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        const newCropKey = 'dyn_' + cropName.toLowerCase().replace(/\s/g, '_');
        
        DataEngine.addDynamicCrop(newCropKey, cropName);
        extractedCropKey = newCropKey;
      }
    }

    result.cropKey = extractedCropKey;
    result.crop = extractedCropKey; // Recommendation engine expects the key here

    // --- Extract Quantity ---
    const qty = extractQuantity(text);
    if (qty) {
      result.quantity = qty.value;
      result.unit = qty.unit;
      result.quantityKg = ProfitCalculator.normalizeToKg(qty.value, qty.unit);
    }

    // --- Extract Location ---
    let foundLoc = false;

    // Check location explicit string first
    if (explicitLocation) {
      const locMatch = extractLocation(explicitLocation, explicitLocation.toLowerCase());
      if (locMatch) {
        result.location = locMatch.name;
        result.locationKey = locMatch.key;
        foundLoc = true;
      } else {
        // Try geocoding explicit location
        const geo = await geocodeLocation(explicitLocation);
        if (geo) {
          const customKey = 'dyn_' + Date.now();
          DataEngine.addDynamicLocation(customKey, geo.name, geo.lat, geo.lng);
          result.location = geo.name;
          result.locationKey = customKey;
          foundLoc = true;
        }
      }
    }
    
    // If explicit failed or wasn't provided, check main text string
    if (!foundLoc) {
      const locMatch = extractLocation(text, inputLower);
      if (locMatch) {
        result.location = locMatch.name;
        result.locationKey = locMatch.key;
        foundLoc = true;
      }
    }

    // --- Extract Time ---
    result.time = extractTime(text, inputLower);

    // --- Check missing fields ---
    if (!result.crop) result.missing.push('crop');
    if (!result.quantity) {
      result.missing.push('quantity');
      // Default quantity
      result.quantity = 100;
      result.unit = 'kg';
      result.quantityKg = 100;
    }
    if (!result.locationKey) {
      result.missing.push('location');
    }
    if (!result.time) {
      result.time = 'today';
    }

    // Generate clarification if crop or location is missing
    if (!result.crop) {
      result.clarificationNeeded = true;
      result.clarificationQuestion = generateClarification(result, 'crop');
    } else if (!result.locationKey) {
      result.clarificationNeeded = true;
      result.clarificationQuestion = generateClarification(result, 'location');
    }

    return result;
  }

  function extractCrop(text, textLower) {
    // Check each pattern (longer names first to avoid partial matches)
    const sortedPatterns = Object.entries(CROP_PATTERNS)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [pattern, cropKey] of sortedPatterns) {
      if (textLower.includes(pattern.toLowerCase()) || text.includes(pattern)) {
        return cropKey;
      }
    }

    // Fuzzy match common English names
    const cropNames = Object.keys(DataEngine.CROPS);
    for (const name of cropNames) {
      // Check singular and plural
      if (textLower.includes(name) || textLower.includes(name + 's') || textLower.includes(name + 'es')) {
        return name;
      }
    }

    return null;
  }

  function extractQuantity(text) {
    for (const regex of QUANTITY_REGEX) {
      regex.lastIndex = 0;
      const match = regex.exec(text);
      if (match) {
        const value = parseFloat(match[1]);
        const rawUnit = match[2].toLowerCase();
        const unit = UNIT_NORMALIZE[rawUnit] || 'kg';
        return { value, unit, raw: match[0] };
      }
    }

    // Try just a number (assume kg)
    const numMatch = text.match(/\b(\d+\.?\d*)\b/);
    if (numMatch) {
      const value = parseFloat(numMatch[1]);
      if (value > 0 && value < 100000) {
        return { value, unit: 'kg', raw: numMatch[0] };
      }
    }

    return null;
  }

  function extractLocation(text, textLower) {
    // Check LanguageModule location map
    for (const [name, key] of Object.entries(LanguageModule.INPUT_LOCATION_MAP)) {
      if (text.includes(name) || textLower.includes(name.toLowerCase())) {
        const market = DataEngine.getMarket(key);
        return { key, name: market ? market.city : name };
      }
    }

    // Check market cities directly
    for (const [key, market] of Object.entries(DataEngine.MARKETS)) {
      if (textLower.includes(market.city.toLowerCase()) ||
          textLower.includes(market.name.toLowerCase())) {
        return { key, name: market.city };
      }
    }

    // Check state names
    for (const [key, market] of Object.entries(DataEngine.MARKETS)) {
      if (textLower.includes(market.state.toLowerCase())) {
        return { key, name: market.city };
      }
    }

    return null;
  }

  function extractTime(text, textLower) {
    // Check longer phrases first
    const sortedPatterns = Object.entries(TIME_PATTERNS)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [pattern, timeKey] of sortedPatterns) {
      if (textLower.includes(pattern.toLowerCase()) || text.includes(pattern)) {
        return timeKey;
      }
    }

    return null;
  }

  function generateClarification(result, type = 'crop') {
    const lang = result.language;

    const questions = {
      crop: {
        en: 'Which crop are you asking about? (e.g., tomato, rice, wheat, onion)',
        hi: 'आप किस फसल के बारे में पूछ रहे हैं? (जैसे: टमाटर, चावल, गेहूं, प्याज)',
        te: 'మీరు ఏ పంట గురించి అడుగుతున్నారు? (ఉదా: టమాట, బియ్యం, గోధుమ, ఉల్లిపాయ)'
      },
      location: {
        en: 'Where are you located? (e.g., Delhi, Pune, Hyderabad)',
        hi: 'आप कहाँ स्थित हैं? (जैसे: दिल्ली, पुणे, हैदराबाद)',
        te: 'మీరు ఎక్కడ ఉన్నారు? (ఉదా: ఢిల్లీ, పూణే, హైదరాబాద్)'
      }
    };

    return questions[type]?.[lang] || questions[type]?.en || 'Please clarify.';
  }

  return {
    extract
  };
})();
