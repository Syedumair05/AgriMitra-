/**
 * AgriMitra — Language Detection, Translation & Voice Module
 * Supports English, Hindi, Telugu
 */

const LanguageModule = (() => {

  // ---- Language Detection ----
  function detectLanguage(text) {
    if (!text) return 'en';

    // Telugu Unicode range: \u0C00-\u0C7F
    const teluguChars = (text.match(/[\u0C00-\u0C7F]/g) || []).length;
    // Hindi / Devanagari: \u0900-\u097F
    const hindiChars = (text.match(/[\u0900-\u097F]/g) || []).length;
    // English / Latin
    const latinChars = (text.match(/[a-zA-Z]/g) || []).length;

    const total = teluguChars + hindiChars + latinChars;
    if (total === 0) return 'en';

    if (teluguChars / total > 0.3) return 'te';
    if (hindiChars / total > 0.3) return 'hi';
    return 'en';
  }

  // ---- Translation Dictionaries ----
  const DICT = {
    // Common output terms
    'Best Market': { hi: 'सबसे अच्छा बाज़ार', te: 'ఉత్తమ మార్కెట్' },
    'Expected Price': { hi: 'अपेक्षित मूल्य', te: 'అంచనా ధర' },
    'Transport Cost': { hi: 'परिवहन लागत', te: 'రవాణా ఖర్చు' },
    'Estimated Profit': { hi: 'अनुमानित लाभ', te: 'అంచనా లాభం' },
    'Risk Level': { hi: 'जोखिम स्तर', te: 'రిస్క్ స్థాయి' },
    'Recommendation': { hi: 'सिफारिश', te: 'సిఫారసు' },
    'Alternative Option': { hi: 'वैकल्पिक विकल्प', te: 'ప్రత్యామ్నాయ ఎంపిక' },
    'Confidence Level': { hi: 'विश्वास स्तर', te: 'నమ్మకం స్థాయి' },

    // Risk levels
    'Low': { hi: 'कम', te: 'తక్కువ' },
    'Medium': { hi: 'मध्यम', te: 'మధ్యస్థం' },
    'High': { hi: 'उच्च', te: 'ఎక్కువ' },
    'Low Risk': { hi: 'कम जोखिम', te: 'తక్కువ రిస్క్' },
    'Medium Risk': { hi: 'मध्यम जोखिम', te: 'మధ్యస్థ రిస్క్' },
    'High Risk': { hi: 'उच्च जोखिम', te: 'ఎక్కువ రిస్క్' },

    // Actions
    'Sell now': { hi: 'अभी बेचें', te: 'ఇప్పుడు అమ్మండి' },
    'Wait': { hi: 'इंतज़ार करें', te: 'వేచి ఉండండి' },
    'Sell Today': { hi: 'आज बेचें', te: 'ఈరోజు అమ్మండి' },
    'Sell in 7 Days': { hi: '7 दिन बाद बेचें', te: '7 రోజుల్లో అమ్మండి' },

    // Common words
    'per kg': { hi: 'प्रति किलो', te: 'కిలోకు' },
    'profit': { hi: 'लाभ', te: 'లాభం' },
    'price': { hi: 'मूल्य', te: 'ధర' },
    'market': { hi: 'बाज़ार', te: 'మార్కెట్' },
    'crop': { hi: 'फसल', te: 'పంట' },
    'weather': { hi: 'मौसम', te: 'వాతావరణం' },
    'rainfall': { hi: 'बारिश', te: 'వర్షపాతం' },
    'temperature': { hi: 'तापमान', te: 'ఉష్ణోగ్రత' },
    'distance': { hi: 'दूरी', te: 'దూరం' },
    'quantity': { hi: 'मात्रा', te: 'పరిమాణం' },
    'today': { hi: 'आज', te: 'ఈరోజు' },
    'tomorrow': { hi: 'कल', te: 'రేపు' },
    'stable': { hi: 'स्थिर', te: 'స్థిరమైన' },
    'rising': { hi: 'बढ़ रहा है', te: 'పెరుగుతోంది' },
    'falling': { hi: 'गिर रहा है', te: 'తగ్గుతోంది' },
    'Local Market': { hi: 'स्थानीय बाज़ार', te: 'స్థానిక మార్కెట్' },
    'Distant Market': { hi: 'दूरस्थ बाज़ार', te: 'దూరపు మార్కెట్' },

    // Crop names (for when input comes in Hindi/Telugu)
    'tomato': { hi: 'टमाटर', te: 'టమాట' },
    'onion': { hi: 'प्याज', te: 'ఉల్లిపాయ' },
    'potato': { hi: 'आलू', te: 'బంగాళాదుంప' },
    'rice': { hi: 'चावल', te: 'బియ్యం' },
    'wheat': { hi: 'गेहूं', te: 'గోధుమ' },

    // Sentences / phrases for output
    'Prices are expected to rise': { hi: 'कीमतें बढ़ने की उम्मीद है', te: 'ధరలు పెరుగుతాయని అంచనా' },
    'Prices may drop': { hi: 'कीमतें गिर सकती हैं', te: 'ధరలు తగ్గవచ్చు' },
    'Good time to sell': { hi: 'बेचने का अच्छा समय', te: 'అమ్మడానికి మంచి సమయం' },
    'Consider waiting': { hi: 'इंतज़ार करने पर विचार करें', te: 'వేచి ఉండటం పరిగణించండి' },
    'Analysis Report': { hi: 'विश्लेषण रिपोर्ट', te: 'విశ్లేషణ నివేదిక' },

    // UI Labels
    'Ask me about crop prices...': { hi: 'फसल की कीमत के बारे में पूछें...', te: 'పంట ధరల గురించి అడగండి...' },
    'Market Intelligence': { hi: 'बाज़ार बुद्धिमत्ता', te: 'మార్కెట్ ఇంటెలిజెన్స్' },
    'Analyzing market data...': { hi: 'बाज़ार डेटा का विश्लेषण...', te: 'మార్కెట్ డేటా విశ్లేషిస్తోంది...' }
  };

  /**
   * Translate a term to the target language
   */
  function translate(text, toLang) {
    if (toLang === 'en' || !toLang) return text;
    const entry = DICT[text];
    if (entry && entry[toLang]) return entry[toLang];
    return text; // Fallback: return as-is
  }

  /**
   * Translate a full response object's labels
   */
  function translateResponse(response, toLang) {
    if (toLang === 'en') return response;

    const translated = { ...response };

    // Translate known fields
    if (translated.riskLevel) {
      translated.riskLevelTranslated = translate(
        translated.riskLevel.charAt(0).toUpperCase() + translated.riskLevel.slice(1) + ' Risk',
        toLang
      );
    }

    return translated;
  }

  // ---- Input Translation (Hindi/Telugu → English) ----
  const INPUT_CROP_MAP = {
    // Hindi
    'टमाटर': 'tomato', 'प्याज': 'onion', 'आलू': 'potato',
    'चावल': 'rice', 'गेहूं': 'wheat', 'मक्का': 'corn',
    'कपास': 'cotton', 'गन्ना': 'sugarcane', 'मिर्च': 'chili',
    'हल्दी': 'turmeric', 'सोयाबीन': 'soybean', 'मूंगफली': 'groundnut',
    'सरसों': 'mustard', 'केला': 'banana', 'आम': 'mango',
    'पत्तागोभी': 'cabbage', 'बैंगन': 'brinjal',

    // Telugu
    'టమాట': 'tomato', 'ఉల్లిపాయ': 'onion', 'బంగాళాదుంప': 'potato',
    'బియ్యం': 'rice', 'గోధుమ': 'wheat', 'మొక్కజొన్న': 'corn',
    'పత్తి': 'cotton', 'చెరకు': 'sugarcane', 'మిరపకాయ': 'chili',
    'పసుపు': 'turmeric', 'సోయాబీన్': 'soybean', 'వేరుశెనగ': 'groundnut',
    'ఆవాలు': 'mustard', 'అరటిపండు': 'banana', 'మామిడి': 'mango',
    'క్యాబేజీ': 'cabbage', 'వంకాయ': 'brinjal',

    // Transliterations
    'tamatar': 'tomato', 'pyaz': 'onion', 'aloo': 'potato',
    'chawal': 'rice', 'gehun': 'wheat', 'makka': 'corn',
    'mirch': 'chili', 'haldi': 'turmeric',
    'moongfali': 'groundnut', 'sarson': 'mustard',
    'kela': 'banana', 'aam': 'mango'
  };

  const INPUT_TIME_MAP = {
    // Hindi
    'आज': 'today', 'कल': 'tomorrow', 'अगले हफ्ते': 'next_week',
    'अभी': 'now', 'बाद में': 'later',
    // Telugu
    'ఈరోజు': 'today', 'రేపు': 'tomorrow', 'వచ్చే వారం': 'next_week',
    'ఇప్పుడు': 'now',
    // Transliterations
    'aaj': 'today', 'kal': 'tomorrow', 'agle hafte': 'next_week',
    'abhi': 'now'
  };

  const INPUT_LOCATION_MAP = {
    'दिल्ली': 'azadpur', 'Delhi': 'azadpur',
    'मुंबई': 'vashi', 'Mumbai': 'vashi',
    'चेन्नई': 'koyambedu', 'Chennai': 'koyambedu',
    'हैदराबाद': 'bowenpally', 'Hyderabad': 'bowenpally',
    'హైదరాబాద్': 'bowenpally',
    'बैंगलोर': 'yeshwanthpur', 'Bangalore': 'yeshwanthpur', 'Bengaluru': 'yeshwanthpur',
    'पुणे': 'gultekdi', 'Pune': 'gultekdi',
    'इंदौर': 'devi_ahilya', 'Indore': 'devi_ahilya',
    'लखनऊ': 'lucknow', 'Lucknow': 'lucknow',
    'जयपुर': 'jaipur', 'Jaipur': 'jaipur',
    'नागपुर': 'nagpur', 'Nagpur': 'nagpur',
    'गुंटूर': 'guntur', 'Guntur': 'guntur', 'గుంటూరు': 'guntur',
    'वारंगल': 'warangal', 'Warangal': 'warangal', 'వరంగల్': 'warangal',
    'విజయవాడ': 'vijayawada', 'Vijayawada': 'vijayawada',
    'మదనపల్లె': 'madanapalle', 'Madanapalle': 'madanapalle',
  };

  function translateInputCrop(word) {
    return INPUT_CROP_MAP[word] || null;
  }

  function translateInputTime(word) {
    return INPUT_TIME_MAP[word] || null;
  }

  function translateInputLocation(word) {
    return INPUT_LOCATION_MAP[word] || null;
  }

  // ---- Voice (Web Speech API) ----
  let recognition = null;
  let isListening = false;

  function initVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported in this browser.');
      return false;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    return true;
  }

  function startListening(lang = 'en-IN', onResult, onError) {
    if (!recognition && !initVoice()) {
      if (onError) onError('Speech recognition not supported.');
      return;
    }

    const langMap = {
      'en': 'en-IN',
      'hi': 'hi-IN',
      'te': 'te-IN'
    };

    recognition.lang = langMap[lang] || 'en-IN';

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      isListening = false;
      if (onResult) onResult(transcript);
    };

    recognition.onerror = (event) => {
      isListening = false;
      if (onError) onError(event.error);
    };

    recognition.onend = () => {
      isListening = false;
    };

    recognition.start();
    isListening = true;
  }

  function stopListening() {
    if (recognition && isListening) {
      recognition.stop();
      isListening = false;
    }
  }

  function speak(text, lang = 'en') {
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = { 'en': 'en-IN', 'hi': 'hi-IN', 'te': 'te-IN' };
    utterance.lang = langMap[lang] || 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }

  function isVoiceSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  return {
    detectLanguage,
    translate,
    translateResponse,
    translateInputCrop,
    translateInputTime,
    translateInputLocation,
    INPUT_CROP_MAP,
    INPUT_TIME_MAP,
    INPUT_LOCATION_MAP,
    DICT,
    initVoice,
    startListening,
    stopListening,
    speak,
    isVoiceSupported,
    isListening: () => isListening
  };
})();
