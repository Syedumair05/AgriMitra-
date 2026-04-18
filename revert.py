import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Try to extract the pieces from the current restructured layout
results_grid = re.search(r'<!-- Main Metric Cards -->(.*?)<!-- SECTION 2: Market Insights -->', html, re.DOTALL).group(1).strip()
agmarknet = re.search(r'<!-- AGMARKNET Raw Data Table -->(.*?)<div style="display: grid; grid-template-columns: 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">', html, re.DOTALL).group(1).strip()
price_trend = re.search(r'<!-- Price Trend Chart -->(.*?)</div>\s*</section>', html, re.DOTALL).group(1).strip()

market_table = re.search(r'<!-- Market Comparison Table -->(.*?)<!-- Google Map Container -->', html, re.DOTALL).group(1).strip()
rec_panel = re.search(r'<!-- Recommendation Panel -->(.*?)</section>', html, re.DOTALL).group(1).strip()

profit_bd = re.search(r'<!-- Profit Breakdown -->(.*?)<!-- Market Comparison Chart -->', html, re.DOTALL).group(1).strip()
market_chart = re.search(r'<!-- Market Comparison Chart -->(.*?)</div>\s*<!-- What-If Section -->', html, re.DOTALL).group(1).strip()

whatif = re.search(r'<!-- What-If Section -->(.*?)<!-- External Factors -->', html, re.DOTALL).group(1).strip()
factors = re.search(r'<!-- External Factors -->(.*?)</section>', html, re.DOTALL).group(1).strip()

original_structure = f"""
      <!-- Main Metric Cards -->
      {results_grid}

      <!-- Recommendation Panel -->
      {rec_panel}

      <!-- AGMARKNET Raw Data Table -->
      {agmarknet}

      <!-- Charts Row -->
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
        <!-- Price Trend Chart -->
        {price_trend}

        <!-- Profit Breakdown -->
        {profit_bd}
      </div>

      <!-- Market Comparison Chart -->
        {market_chart}

      <!-- Market Comparison Table -->
      {market_table}

      <!-- What-If Section -->
      {whatif}

      <!-- External Factors -->
      {factors}
"""

# Replace from main metric cards down to the end of section analytics
html = re.sub(r'<!-- Main Metric Cards -->.*?</section>\s*</div>\s*</section>', original_structure + '\n    </div>\n  </section>', html, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
