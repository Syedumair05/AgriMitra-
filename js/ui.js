/**
 * AgriMitra — UI Rendering Module
 * Handles all DOM manipulation, card rendering, and state management
 */

const UI = (() => {

  // ---- DOM References ----
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ---- Loading State ----
  function showLoading() {
    const overlay = $('#loading-overlay');
    if (overlay) overlay.classList.add('active');
  }

  function hideLoading() {
    const overlay = $('#loading-overlay');
    if (overlay) overlay.classList.remove('active');
  }

  // ---- Results Visibility ----
  function showResults() {
    const results = $('#results-section');
    if (results) results.classList.add('active');
  }

  function hideResults() {
    const results = $('#results-section');
    if (results) results.classList.remove('active');
  }

  // ---- Clarification ----
  function showClarification(message) {
    const el = $('#clarification');
    if (!el) return;
    el.classList.add('active');
    const msgEl = el.querySelector('.clarification__message');
    if (msgEl) {
      msgEl.innerHTML = `<span class="clarification__icon">🤔</span>${message}`;
    }
  }

  function hideClarification() {
    const el = $('#clarification');
    if (el) el.classList.remove('active');
  }

  // ---- Toast ----
  function showToast(message, duration = 3000) {
    let toast = $('#toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  }

  // ---- Render Full Results ----
  function renderResults(result, lang = 'en') {
    hideClarification();
    hideResults();

    // Small delay for animation
    setTimeout(() => {
      renderMetaInfo(result, lang);
      renderMainCards(result, lang);
      renderRecommendationPanel(result, lang);
      renderAgmarknetTable(result, lang);
      renderMarketTable(result, lang);
      renderCharts(result);
      renderWhatIf(result, lang);
      renderExternalFactors(result, lang);
      showResults();

      // Animate cards
      setTimeout(() => animateCards(), 100);
    }, 300);
  }

  function renderMetaInfo(result, lang) {
    const title = $('#results-title');
    const meta = $('#results-meta');
    if (title) {
      const t = LanguageModule.translate('Analysis Report', lang);
      title.textContent = `${t} — ${result.input.crop}`;
    }
    if (meta) {
      const dt = new Date(result.timestamp);
      meta.textContent = `${result.input.quantity} ${result.input.unit} • ${result.input.location} • ${dt.toLocaleTimeString()}`;
    }
  }

  function renderMainCards(result, lang) {
    const grid = $('#results-grid');
    if (!grid) return;

    const cards = [
      {
        icon: '📍', iconClass: 'green',
        label: LanguageModule.translate('Best Market', lang),
        value: result.bestMarket.city,
        detail: result.bestMarket.name
      },
      {
        icon: '💰', iconClass: 'gold',
        label: LanguageModule.translate('Expected Price', lang),
        value: `₹${result.bestMarket.pricePerKg}`,
        detail: LanguageModule.translate('per kg', lang) + ` • ${result.prediction.trend === 'rising' ? '📈' : result.prediction.trend === 'falling' ? '📉' : '➡️'} ${result.prediction.trend}`
      },
      {
        icon: '🚚', iconClass: 'blue',
        label: LanguageModule.translate('Transport Cost', lang),
        value: `₹${result.bestMarket.transportCost.toLocaleString()}`,
        detail: `${result.bestMarket.distanceKm} km ${LanguageModule.translate('distance', lang)}`
      },
      {
        icon: '📈', iconClass: 'green',
        label: LanguageModule.translate('Estimated Profit', lang),
        value: `₹${result.bestMarket.netProfit.toLocaleString()}`,
        detail: `Gross: ₹${result.bestMarket.grossRevenue.toLocaleString()}`
      },
      {
        icon: '⚠️', iconClass: result.risk.level === 'low' ? 'green' : result.risk.level === 'high' ? 'red' : 'gold',
        label: LanguageModule.translate('Risk Level', lang),
        value: '',
        badge: { text: LanguageModule.translate(capitalize(result.risk.level) + ' Risk', lang), level: result.risk.level },
        detail: result.risk.description
      },
      {
        icon: '📊', iconClass: 'blue',
        label: LanguageModule.translate('Confidence Level', lang),
        value: `${result.confidence}%`,
        detail: '',
        confidenceBar: result.confidence
      }
    ];

    grid.innerHTML = cards.map((card, i) => `
      <div class="glass-card animate-on-enter animate-slide-up stagger-${i + 1}" id="card-${i}">
        <div class="glass-card__icon glass-card__icon--${card.iconClass}">${card.icon}</div>
        <div class="glass-card__label">${card.label}</div>
        ${card.badge
          ? `<span class="glass-card__badge badge--${card.badge.level}">${card.badge.text}</span>`
          : `<div class="glass-card__value">${card.value}</div>`
        }
        <div class="glass-card__detail">${card.detail}</div>
        ${card.confidenceBar !== undefined ? `
          <div class="confidence-bar">
            <div class="confidence-bar__fill ${card.confidenceBar < 40 ? 'confidence-bar__fill--low' : card.confidenceBar < 70 ? 'confidence-bar__fill--medium' : ''}" 
                 style="width: 0%" data-target="${card.confidenceBar}"></div>
          </div>
        ` : ''}
      </div>
    `).join('');

    // Animate confidence bars
    setTimeout(() => {
      $$('.confidence-bar__fill').forEach(bar => {
        const target = bar.dataset.target;
        if (target) bar.style.width = target + '%';
      });
    }, 800);
  }

  function renderRecommendationPanel(result, lang) {
    const panel = $('#recommendation-panel');
    if (!panel) return;

    const body = panel.querySelector('.recommendation-panel__body');
    if (body) {
      const originParam = (result.input.lat && result.input.lng) 
        ? `${result.input.lat},${result.input.lng}` 
        : encodeURIComponent(result.input.location);
      const destParam = `${result.bestMarket.lat},${result.bestMarket.lng}`;

      body.innerHTML = `
        <p><strong>🧠 ${LanguageModule.translate('Recommendation', lang)}:</strong> ${result.recommendation}</p>
        ${result.alternativeMarket ? `
          <p style="margin-top: 12px; opacity: 0.8;">
            <strong>🔁 ${LanguageModule.translate('Alternative Option', lang)}:</strong> 
            ${result.alternativeMarket.name} in ${result.alternativeMarket.city} — 
            ₹${result.alternativeMarket.pricePerKg}/kg 
            (${LanguageModule.translate('profit', lang)}: ₹${result.alternativeMarket.netProfit.toLocaleString()})
          </p>
        ` : ''}

        <div style="margin-top: 24px;">
          <h4 style="margin-bottom: 12px; font-size: 0.9rem; color: var(--text-secondary);">📍 Market Location & Directions</h4>
          <div style="border-radius: 12px; overflow: hidden; height: 250px; border: 1px solid var(--border-color); background: var(--bg-card);">
            <iframe 
              width="100%" 
              height="100%" 
              frameborder="0" 
              scrolling="no" 
              marginheight="0" 
              marginwidth="0" 
              src="https://maps.google.com/maps?q=mandi+near+${encodeURIComponent(result.input.location)}&z=9&output=embed">
            </iframe>
          </div>
          <div style="margin-top: 12px; text-align: right;">
            <a href="https://www.google.com/maps/dir/?api=1&origin=${originParam}&destination=${destParam}" 
               target="_blank" 
               rel="noopener noreferrer"
               style="display: inline-flex; align-items: center; gap: 6px; background: var(--color-primary-600); color: white; padding: 10px 16px; border-radius: 8px; text-decoration: none; font-weight: 500; font-size: 0.9rem; transition: background 0.2s;">
              🗺️ Get Driving Directions
            </a>
          </div>
        </div>
      `;
    }

    panel.classList.add('animate-on-enter', 'animate-slide-up');
  }

  function renderAgmarknetTable(result, lang) {
    const wrapper = $('#agmarknet-table-wrapper');
    if (!wrapper) return;

    const tbody = wrapper.querySelector('tbody');
    if (!tbody) return;

    const cropName = result.crop ? LanguageModule.translate(result.crop.name, lang) : LanguageModule.translate('Commodity', lang);

    tbody.innerHTML = result.topMarkets.map(m => {
      const pricesHtml = m.prices3Days && m.prices3Days.length === 3 
        ? `<div style="font-size: 0.85em; line-height: 1.4;">
             <span style="color:var(--text-primary)">Today &nbsp;: ₹${m.prices3Days[0]}</span><br>
             <span style="color:var(--text-secondary)">Yest &nbsp;&nbsp;: ₹${m.prices3Days[1]}</span><br>
             <span style="color:var(--text-dim)">D-2 &nbsp;&nbsp;&nbsp;: ₹${m.prices3Days[2]}</span>
           </div>`
        : `₹${m.pricePerKg}`;
        
      const mspHtml = m.msp ? `₹${m.msp}` : 'N/A';
      const varietyHtml = m.variety ? m.variety : 'Local';
      const arrivalHtml = m.arrivalMt ? `${m.arrivalMt} MT` : 'N/A';

      return `
      <tr>
        <td style="font-weight:600; color:var(--text-primary)">
          ${m.name}
          <br><small style="color: var(--text-dim)">${cropName}</small>
        </td>
        <td style="color:var(--text-secondary)">${varietyHtml}</td>
        <td style="font-weight: 500; color:var(--text-primary)">${mspHtml}</td>
        <td>${pricesHtml}</td>
        <td style="color: var(--color-primary-400); font-weight: 600;">${arrivalHtml}</td>
      </tr>
      `;
    }).join('');
  }

  function renderMarketTable(result, lang) {
    const wrapper = $('#market-table-wrapper');
    if (!wrapper) return;

    const tbody = wrapper.querySelector('tbody');
    if (!tbody) return;

    const baseProfit = result.topMarkets.length > 0 ? result.topMarkets[0].netProfit : 0;

    tbody.innerHTML = result.topMarkets.map(m => {
      const profitDiff = m.netProfit - baseProfit;
      const diffColor = profitDiff >= 0 ? 'var(--color-primary-400)' : 'var(--color-danger-400)';
      const diffText = profitDiff > 0 ? ` (+₹${profitDiff.toLocaleString()})` : profitDiff < 0 ? ` (₹${profitDiff.toLocaleString()})` : '';

      return `
      <tr class="${m.isBest ? 'best-row' : ''}">
        <td>
          ${m.isBest ? '🏆 ' : ''}${m.name}
          <br><small style="color: var(--text-dim)">${m.city}, ${m.state}</small>
        </td>
        <td>₹${m.pricePerKg}/kg</td>
        <td>${m.distanceKm} km</td>
        <td>₹${m.transportCost.toLocaleString()}</td>
        <td style="font-weight: 700; color: ${m.isBest ? 'var(--color-primary-400)' : 'var(--text-secondary)'}">
          ₹${m.netProfit.toLocaleString()}
          <br><small style="font-weight: 500; font-size: 0.8em; color: ${diffColor}">${diffText}</small>
        </td>
      </tr>
      `;
    }).join('');
  }

  function renderCharts(result) {
    // Price Trend
    ChartModule.renderPriceTrend('price-trend-chart', result.historicalPrices, result.prediction);

    // Market Comparison
    ChartModule.renderMarketComparison('market-comparison-chart', result.topMarkets);

    // Profit Breakdown
    ChartModule.renderProfitBreakdown('profit-breakdown-chart', result.bestMarket);
  }

  function renderWhatIf(result, lang) {
    const section = $('#whatif-section');
    if (!section) return;

    const timing = result.whatIf.timing;
    const market = result.whatIf.market;

    section.innerHTML = `
      <div class="whatif-card animate-on-enter animate-slide-left stagger-6">
        <div class="whatif-card__title">⏰ ${LanguageModule.translate('Sell Today', lang)}</div>
        <div class="whatif-card__value whatif-card__value--positive">₹${timing.sellNow.netProfit.toLocaleString()}</div>
        <div class="glass-card__detail">${LanguageModule.translate('price', lang)}: ₹${timing.sellNow.price}/kg</div>
      </div>
      <div class="whatif-card animate-on-enter animate-slide-right stagger-7">
        <div class="whatif-card__title">📅 ${LanguageModule.translate('Sell in 7 Days', lang)}</div>
        <div class="whatif-card__value ${timing.difference > 0 ? 'whatif-card__value--positive' : 'whatif-card__value--negative'}">
          ₹${timing.sellLater.netProfit.toLocaleString()}
        </div>
        <span class="whatif-card__diff ${timing.difference > 0 ? 'whatif-card__diff--up' : 'whatif-card__diff--down'}">
          ${timing.difference > 0 ? '↑' : '↓'} ₹${Math.abs(timing.difference).toLocaleString()} (${Math.abs(timing.percentDifference)}%)
        </span>
        <div class="glass-card__detail" style="margin-top: 8px; font-size: 0.75rem;">
          ${LanguageModule.translate('Confidence Level', lang)}: ${timing.sellLater.confidence}%
        </div>
      </div>
    `;

    // Market comparison what-if
    if (market && !market.error && market.distant) {
      const marketSection = document.createElement('div');
      marketSection.className = 'whatif-section';
      marketSection.style.marginTop = '16px';
      marketSection.innerHTML = `
        <div class="whatif-card animate-on-enter animate-slide-left stagger-7">
          <div class="whatif-card__title">🏠 ${LanguageModule.translate('Local Market', lang)}</div>
          <div class="whatif-card__value whatif-card__value--positive">₹${market.local.netProfit.toLocaleString()}</div>
          <div class="glass-card__detail">${market.local.marketName}</div>
        </div>
        <div class="whatif-card animate-on-enter animate-slide-right stagger-8">
          <div class="whatif-card__title">🚛 ${LanguageModule.translate('Distant Market', lang)}</div>
          <div class="whatif-card__value ${market.difference > 0 ? 'whatif-card__value--positive' : 'whatif-card__value--negative'}">
            ₹${market.distant.netProfit.toLocaleString()}
          </div>
          <span class="whatif-card__diff ${market.difference > 0 ? 'whatif-card__diff--up' : 'whatif-card__diff--down'}">
            ${market.difference > 0 ? '↑' : '↓'} ₹${Math.abs(market.difference).toLocaleString()}
          </span>
          <div class="glass-card__detail" style="margin-top: 8px;">${market.distant.marketName}</div>
        </div>
      `;
      section.parentElement.appendChild(marketSection);
    }
  }

  function renderExternalFactors(result, lang) {
    const container = $('#factors-grid');
    if (!container) return;

    const factors = [];

    // Weather
    factors.push({
      icon: result.weather.rainfall > 30 ? '🌧️' : result.weather.temperature > 35 ? '☀️' : '🌤️',
      text: `${result.weather.temperature}°C, ${result.weather.rainfall}mm rain, ${result.weather.humidity}% humidity`
    });

    // Season
    const season = DataEngine.getCurrentSeason();
    factors.push({
      icon: '🌾',
      text: `${capitalize(season)} season — ${season === 'kharif' ? 'monsoon crops active' : season === 'rabi' ? 'winter crops active' : 'summer crops active'}`
    });

    // Demand signals
    result.demandSignals.forEach(s => {
      factors.push({
        icon: s.type === 'festival' ? '🎉' : s.type === 'social' ? '💒' : '📊',
        text: `${s.name} — ${s.impact.replace(/_/g, ' ')}`
      });
    });

    // Weather advisory
    if (result.weather.impact !== 'neutral') {
      factors.push({
        icon: '⚠️',
        text: result.weather.description
      });
    }

    container.innerHTML = factors.map(f => `
      <div class="factor-chip">
        <span class="factor-chip__icon">${f.icon}</span>
        <span>${f.text}</span>
      </div>
    `).join('');
  }

  // ---- Card Animations ----
  function animateCards() {
    $$('.animate-on-enter').forEach(el => {
      el.style.opacity = '1';
    });
  }

  // ---- Voice Button State ----
  function setVoiceButtonRecording(isRecording) {
    const btn = $('#btn-voice');
    if (!btn) return;
    if (isRecording) {
      btn.classList.add('recording');
      btn.innerHTML = '⏹️';
    } else {
      btn.classList.remove('recording');
      btn.innerHTML = '🎤';
    }
  }

  function setLocVoiceButtonRecording(isRecording) {
    const btn = $('#btn-voice-loc');
    if (!btn) return;
    if (isRecording) {
      btn.classList.add('recording');
      btn.innerHTML = '⏹️';
    } else {
      btn.classList.remove('recording');
      btn.innerHTML = '🎤';
    }
  }

  // ---- Helpers ----
  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  }

  function setInputValue(value) {
    const input = $('#user-input');
    if (input) input.value = value;
  }

  function getInputValue() {
    const input = $('#user-input');
    return input ? input.value.trim() : '';
  }

  function setLocationValue(value) {
    const input = $('#user-location');
    if (input) input.value = value;
  }

  function getLocationValue() {
    const input = $('#user-location');
    return input ? input.value.trim() : '';
  }

  function clearInput() {
    const input = $('#user-input');
    if (input) input.value = '';
    const locInput = $('#user-location');
    if (locInput) locInput.value = '';
  }

  function setSubmitDisabled(disabled) {
    const btn = $('#btn-submit');
    if (btn) btn.disabled = disabled;
  }

  function updateLoadingText(text) {
    const el = $('.loading-text');
    if (el) el.textContent = text;
  }

  return {
    showLoading, hideLoading, updateLoadingText,
    showResults, hideResults,
    showClarification, hideClarification,
    showToast,
    renderResults,
    setVoiceButtonRecording, setLocVoiceButtonRecording,
    setInputValue, getInputValue, 
    setLocationValue, getLocationValue,
    clearInput,
    setSubmitDisabled,
    animateCards
  };
})();
