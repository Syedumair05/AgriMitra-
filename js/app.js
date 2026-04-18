/**
 * AgriMitra — Main Application Controller
 * Orchestrates the full pipeline: Input → Language → Entities → Data → Predict → Recommend → Render
 */

const App = (() => {
  let currentLang = 'en';
  let lastResult = null;

  function init() {
    // Set up event listeners
    setupFormSubmit();
    setupVoiceInput();
    setupExampleChips();
    setupLanguageSelector();
    setupThemeToggle();

    // Check voice support
    if (!LanguageModule.isVoiceSupported()) {
      const voiceBtn = document.getElementById('btn-voice');
      const voiceLocBtn = document.getElementById('btn-voice-loc');
      if (voiceBtn) voiceBtn.style.display = 'none';
      if (voiceLocBtn) voiceLocBtn.style.display = 'none';
    }

    // Initialize weather widget
    if (typeof WeatherModule !== 'undefined') {
      WeatherModule.init();
    }

    // Schemes button
    const schemesBtn = document.getElementById('schemes-btn');
    if (schemesBtn && typeof SchemesModule !== 'undefined') {
      schemesBtn.addEventListener('click', () => SchemesModule.toggle());
    }

    // Close schemes panel on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && typeof SchemesModule !== 'undefined') {
        SchemesModule.close();
      }
    });

    console.log('🌾 AgriMitra initialized');
  }

  // ---- Form Submit ----
  function setupFormSubmit() {
    const form = document.getElementById('input-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = UI.getInputValue();
        const locInput = UI.getLocationValue();
        if (input || locInput) processQuery(input, locInput);
      });
    }

    // Enter key on inputs
    const inputFields = [document.getElementById('user-input'), document.getElementById('user-location')];
    inputFields.forEach(field => {
      if (field) {
        field.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const input = UI.getInputValue();
            const locInput = UI.getLocationValue();
            if (input || locInput) processQuery(input, locInput);
          }
        });
      }
    });
  }

  // ---- Voice Input ----
  function setupVoiceInput() {
    const voiceBtn = document.getElementById('btn-voice');
    const locVoiceBtn = document.getElementById('btn-voice-loc');

    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => {
        if (LanguageModule.isListening()) {
          LanguageModule.stopListening();
          UI.setVoiceButtonRecording(false);
        } else {
          UI.setVoiceButtonRecording(true);
          UI.showToast('🎤 Listening... Speak now');

          LanguageModule.startListening(
            currentLang,
            (transcript) => {
              UI.setVoiceButtonRecording(false);
              UI.setInputValue(transcript);
              UI.showToast('✅ Got it: "' + transcript.substring(0, 50) + '..."');
              // Auto-process if we also have location, or just let user process later
              setTimeout(() => {
                const locInput = UI.getLocationValue();
                processQuery(transcript, locInput);
              }, 500);
            },
            (error) => {
              UI.setVoiceButtonRecording(false);
              let msg = '⚠️ Voice error: ' + error;
              if (error === 'not-allowed') {
                msg = '⚠️ Microphone access blocked. Please allow mic permissions in your browser address bar.';
              }
              UI.showToast(msg);
            }
          );
        }
      });
    }

    if (locVoiceBtn) {
      locVoiceBtn.addEventListener('click', () => {
        if (LanguageModule.isListening()) {
          LanguageModule.stopListening();
          UI.setLocVoiceButtonRecording(false);
        } else {
          UI.setLocVoiceButtonRecording(true);
          UI.showToast('🎤 Listening for Location... Speak now');

          LanguageModule.startListening(
            currentLang,
            (transcript) => {
              UI.setLocVoiceButtonRecording(false);
              UI.setLocationValue(transcript);
              UI.showToast('✅ Location: "' + transcript + '"');
            },
            (error) => {
              UI.setLocVoiceButtonRecording(false);
              let msg = '⚠️ Voice error: ' + error;
              if (error === 'not-allowed') {
                msg = '⚠️ Microphone access blocked. Please allow mic permissions in your browser address bar.';
              }
              UI.showToast(msg);
            }
          );
        }
      });
    }
  }

  // ---- Example Chips ----
  function setupExampleChips() {
    document.querySelectorAll('.example-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const text = chip.dataset.query || chip.textContent;
        UI.setInputValue(text);
        
        // Use current location field value if present
        const locInput = UI.getLocationValue();
        processQuery(text, locInput);
      });
    });
  }

  // ---- Language Selector ----
  function setupLanguageSelector() {
    const selector = document.getElementById('lang-selector');
    if (selector) {
      selector.addEventListener('change', (e) => {
        currentLang = e.target.value;
        updateUILanguage(currentLang);
        UI.showToast(`Language: ${currentLang === 'en' ? 'English' : currentLang === 'hi' ? 'हिन्दी' : 'తెలుగు'}`);
        
        // Re-render results if available
        if (lastResult) {
          UI.renderResults(lastResult, currentLang);
        }
      });
    }
  }

  // ---- Theme Toggle ----
  function setupThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        toggle.textContent = isLight ? '🌙' : '☀️';
        
        // Re-render chart if available to apply new theme colors
        if (lastResult) {
          UI.renderResults(lastResult, currentLang);
        }
      });
    }
  }

  // ---- Main Processing Pipeline ----
  async function processQuery(inputText, locationText = '') {
    UI.setSubmitDisabled(true);
    UI.showLoading();
    UI.hideResults();
    UI.hideClarification();

    try {
      // Combine texts for extraction (append location if explicitly provided)
      let combinedText = inputText;
      if (locationText) {
        combinedText += ` in ${locationText}`;
      }

      // Step 1: Language detection
      UI.updateLoadingText(LanguageModule.translate('Analyzing market data...', currentLang));
      const detectedLang = LanguageModule.detectLanguage(combinedText);
      if (detectedLang !== 'en') {
        currentLang = detectedLang;
        const selector = document.getElementById('lang-selector');
        if (selector) selector.value = detectedLang;
      }

      // Simulate processing time for realism
      await delay(800);
      UI.updateLoadingText('Extracting crop details...');

      // Step 2: Entity extraction
      await delay(400);
      const entities = await EntityExtractor.extract(combinedText, locationText);

      // Step 3: Check if clarification needed
      if (entities.clarificationNeeded) {
        UI.hideLoading();
        UI.setSubmitDisabled(false);
        UI.showClarification(entities.clarificationQuestion);
        return;
      }

      UI.updateLoadingText('Fetching market prices...');
      await delay(500);

      UI.updateLoadingText('Running price prediction...');
      await delay(400);

      UI.updateLoadingText('Calculating profits...');
      await delay(300);

      // Step 4: Generate recommendation
      const result = RecommendationEngine.generateRecommendation(entities);

      if (result.error) {
        UI.hideLoading();
        UI.setSubmitDisabled(false);
        UI.showClarification(result.message);
        return;
      }

      // Store for re-rendering
      lastResult = result;

      // Step 5: Render results
      UI.hideLoading();
      UI.renderResults(result, currentLang);

      // Update weather widget for the queried location
      if (typeof WeatherModule !== 'undefined' && result.input && result.input.location) {
        WeatherModule.updateForLocation(result.input.location);
      }

      // Step 6: TTS if voice was used
      if (LanguageModule.isVoiceSupported()) {
        const displayResult = RecommendationEngine.formatForDisplay(result);
        const ttsText = `Best market is ${result.bestMarket.city}. Expected price is ${result.bestMarket.pricePerKg} rupees per kg. Estimated profit is ${result.bestMarket.netProfit} rupees. Risk level is ${result.risk.level}.`;
        // Auto-speak disabled — user can click to hear
      }

    } catch (err) {
      console.error('Processing error:', err);
      UI.hideLoading();
      UI.showToast('❌ Error processing your query. Please try again.');
    } finally {
      UI.setSubmitDisabled(false);
    }
  }

  function updateUILanguage(lang) {
    const input = document.getElementById('user-input');
    if (input) {
      input.placeholder = LanguageModule.translate('Ask me about crop prices...', lang);
    }
  }

  // ---- Helpers ----
  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ---- Initialize on DOM Ready ----
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    processQuery,
    getLastResult: () => lastResult
  };
})();
