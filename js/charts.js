/**
 * AgriMitra — Chart.js Visualizations
 * Price trends, market comparison, profit breakdown charts
 */

const ChartModule = (() => {
  let priceTrendChart = null;
  let marketComparisonChart = null;
  let profitBreakdownChart = null;

  function getChartColors() {
    const isLight = document.body.classList.contains('light-theme');
    return {
      primary: isLight ? '#059669' : '#10b981',
      primaryLight: isLight ? 'rgba(5, 150, 105, 0.2)' : 'rgba(16, 185, 129, 0.2)',
      accent: isLight ? '#d97706' : '#fbbf24',
      accentLight: isLight ? 'rgba(217, 119, 6, 0.2)' : 'rgba(251, 191, 36, 0.2)',
      danger: isLight ? '#dc2626' : '#ef4444',
      dangerLight: isLight ? 'rgba(220, 38, 38, 0.2)' : 'rgba(239, 68, 68, 0.2)',
      info: isLight ? '#0284c7' : '#0ea5e9',
      infoLight: isLight ? 'rgba(2, 132, 199, 0.2)' : 'rgba(14, 165, 233, 0.2)',
      grid: isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.05)',
      text: isLight ? '#475569' : 'rgba(167, 243, 208, 0.6)',
      textBright: isLight ? '#0f172a' : '#a7f3d0',
      tooltipBg: isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(10, 26, 18, 0.9)',
      tooltipBorder: isLight ? 'rgba(5, 150, 105, 0.2)' : 'rgba(52, 211, 153, 0.3)'
    };
  }

  function getCommonOptions(colors) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: colors.text,
            font: { family: 'Inter', size: 12 },
            usePointStyle: true,
            padding: 20
          }
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.textBright,
          bodyColor: colors.text,
          borderColor: colors.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          titleFont: { family: 'Inter', size: 13, weight: '600' },
          bodyFont: { family: 'Inter', size: 12 },
          displayColors: true
        }
      },
      scales: {
        x: {
          grid: { color: colors.grid },
          ticks: {
            color: colors.text,
            font: { family: 'Inter', size: 11 },
            maxTicksLimit: 10
          }
        },
        y: {
          grid: { color: colors.grid },
          ticks: {
            color: colors.text,
            font: { family: 'Inter', size: 11 },
            callback: (value) => '₹' + value
          }
        }
      }
    };
  }

  /**
   * Render price trend line chart
   */
  function renderPriceTrend(canvasId, historicalPrices, prediction) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    if (priceTrendChart) {
      priceTrendChart.destroy();
    }

    const labels = historicalPrices.map(p => {
      const date = new Date(p.date);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    });

    const prices = historicalPrices.map(p => p.price);

    // Add prediction point
    if (prediction && prediction.expectedPrice) {
      labels.push('Predicted');
      prices.push(null); // Gap in main line
    }

    const colors = getChartColors();
    const commonOpts = getCommonOptions(colors);

    const datasets = [
      {
        label: 'Historical Price (₹/kg)',
        data: prices,
        borderColor: colors.primary,
        backgroundColor: colors.primaryLight,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 1,
        pointHoverRadius: 5,
        pointBackgroundColor: colors.primary
      }
    ];

    // Prediction dataset
    if (prediction && prediction.expectedPrice) {
      const predData = new Array(historicalPrices.length - 1).fill(null);
      predData.push(prices[prices.length - 2] || prices[prices.length - 1]);
      predData.push(prediction.expectedPrice);

      datasets.push({
        label: 'Predicted Price (₹/kg)',
        data: predData,
        borderColor: colors.accent,
        backgroundColor: colors.accentLight,
        borderWidth: 2,
        borderDash: [8, 4],
        fill: false,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: colors.accent
      });

      // Min/Max range
      if (prediction.minPrice && prediction.maxPrice) {
        const minData = new Array(historicalPrices.length).fill(null);
        minData.push(prediction.minPrice);
        const maxData = new Array(historicalPrices.length).fill(null);
        maxData.push(prediction.maxPrice);

        datasets.push({
          label: 'Price Range',
          data: maxData,
          borderColor: 'transparent',
          backgroundColor: colors.accentLight,
          fill: '+1',
          pointRadius: 3,
          pointBackgroundColor: colors.accent
        });
        datasets.push({
          label: '',
          data: minData,
          borderColor: 'transparent',
          backgroundColor: 'transparent',
          fill: false,
          pointRadius: 3,
          pointBackgroundColor: colors.accent
        });
      }
    }

    const ctx = canvas.getContext('2d');
    priceTrendChart = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        ...commonOpts,
        plugins: {
          ...commonOpts.plugins,
          legend: {
            ...commonOpts.plugins.legend,
            labels: {
              ...commonOpts.plugins.legend.labels,
              filter: (item) => item.text !== ''
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
        }
      }
    });
  }

  /**
   * Render market comparison bar chart
   */
  function renderMarketComparison(canvasId, topMarkets) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    if (marketComparisonChart) {
      marketComparisonChart.destroy();
    }

    const labels = topMarkets.map(m => [m.city, `(${m.name})`]);
    const profits = topMarkets.map(m => m.netProfit);
    const transportCosts = topMarkets.map(m => m.transportCost);

    const uiColors = getChartColors();
    const commonOpts = getCommonOptions(uiColors);

    const colors = topMarkets.map((m, i) =>
      i === 0 ? uiColors.primary : i === 1 ? uiColors.accent : uiColors.info
    );

    const ctx = canvas.getContext('2d');
    marketComparisonChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Net Profit (₹)',
            data: profits,
            backgroundColor: colors.map(c => c + '40'),
            borderColor: colors,
            borderWidth: 2,
            borderRadius: 8,
            barPercentage: 0.6
          },
          {
            label: 'Transport Cost (₹)',
            data: transportCosts,
            backgroundColor: uiColors.dangerLight,
            borderColor: uiColors.danger,
            borderWidth: 2,
            borderRadius: 8,
            barPercentage: 0.6
          }
        ]
      },
      options: {
        ...commonOpts,
        scales: {
          ...commonOpts.scales,
          y: {
            ...commonOpts.scales.y,
            ticks: {
              ...commonOpts.scales.y.ticks,
              callback: (value) => '₹' + value.toLocaleString()
            }
          }
        }
      }
    });
  }

  /**
   * Render profit breakdown donut chart
   */
  function renderProfitBreakdown(canvasId, bestMarket) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    if (profitBreakdownChart) {
      profitBreakdownChart.destroy();
    }

    const uiColors = getChartColors();
    const commonOpts = getCommonOptions(uiColors);

    const ctx = canvas.getContext('2d');
    profitBreakdownChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Net Profit', 'Transport Cost', 'Handling Fee'],
        datasets: [{
          data: [bestMarket.netProfit, bestMarket.transportCost, bestMarket.handlingCost || Math.round(bestMarket.grossRevenue * 0.02)],
          backgroundColor: [
            uiColors.primary + '80',
            uiColors.danger + '80',
            uiColors.accent + '80'
          ],
          borderColor: [
            uiColors.primary,
            uiColors.danger,
            uiColors.accent
          ],
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: uiColors.text,
              font: { family: 'Inter', size: 12 },
              usePointStyle: true,
              padding: 16
            }
          },
          tooltip: {
            ...commonOpts.plugins.tooltip,
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ₹${ctx.raw.toLocaleString()}`
            }
          }
        }
      }
    });
  }

  /**
   * Destroy all charts
   */
  function destroyAll() {
    if (priceTrendChart) { priceTrendChart.destroy(); priceTrendChart = null; }
    if (marketComparisonChart) { marketComparisonChart.destroy(); marketComparisonChart = null; }
    if (profitBreakdownChart) { profitBreakdownChart.destroy(); profitBreakdownChart = null; }
  }

  return {
    renderPriceTrend,
    renderMarketComparison,
    renderProfitBreakdown,
    destroyAll
  };
})();
