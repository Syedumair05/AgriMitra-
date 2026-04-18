import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Extract blocks
agmarknet = re.search(r'<!-- AGMARKNET Raw Data Table -->(.*?)<!-- Charts Row -->', html, re.DOTALL).group(1)
price_trend = re.search(r'<!-- Price Trend Chart -->(.*?)<!-- Profit Breakdown -->', html, re.DOTALL).group(1)
profit_bd = re.search(r'<!-- Profit Breakdown -->(.*?)</div>\s*</div>\s*<!-- Market Comparison Chart -->', html, re.DOTALL).group(1)
market_chart = re.search(r'<!-- Market Comparison Chart -->(.*?)<!-- Market Comparison Table -->', html, re.DOTALL).group(1)
market_table = re.search(r'<!-- Market Comparison Table -->(.*?)<!-- What-If Section -->', html, re.DOTALL).group(1)
whatif = re.search(r'<!-- What-If Section -->(.*?)<!-- External Factors -->', html, re.DOTALL).group(1)
factors = re.search(r'<!-- External Factors -->(.*?)</div>\s*</section>', html, re.DOTALL).group(1)
rec_panel = re.search(r'<!-- Recommendation Panel -->(.*?)<!-- AGMARKNET Raw Data Table -->', html, re.DOTALL).group(1)

# we will drop results__grid from index.html (the metric cards will just be removed or merged to recommendation)
# Wait, let's keep results__grid maybe under insights? The prompt says "incorporate risk to recommendation". I will leave results__grid at the top just in case.
results_grid = re.search(r'<!-- Main Metric Cards -->(.*?)<!-- Recommendation Panel -->', html, re.DOTALL).group(1)

new_structure = f"""
      <!-- Main Metric Cards -->
{results_grid}

      <!-- SECTION 2: Market Insights -->
      <section class="dashboard-section" id="section-insights">
        <h3 class="dashboard-section__title" style="margin-bottom: 1.5rem; font-size: 1.5rem; border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">📊 Market Insights</h3>
<!-- AGMARKNET Raw Data Table -->
{agmarknet}
        <div style="display: grid; grid-template-columns: 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
<!-- Price Trend Chart -->
{price_trend}
        </div>
      </section>

      <!-- SECTION 3: Nearby Markets -->
      <section class="dashboard-section" id="section-markets">
        <h3 class="dashboard-section__title" style="margin-bottom: 1.5rem; font-size: 1.5rem; border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">🗺️ Nearby Markets</h3>
<!-- Market Comparison Table -->
{market_table}
        <!-- Google Map Container -->
        <div id="map-container" style="border-radius: 12px; overflow: hidden; height: 400px; border: 1px solid var(--border-color); background: var(--bg-card); margin-top: 1.5rem; box-shadow: var(--shadow-md);">
          <!-- Dynamic -->
        </div>
      </section>

      <!-- SECTION 4: AI Recommendation -->
      <section class="dashboard-section" id="section-ai">
        <h3 class="dashboard-section__title" style="margin-bottom: 1.5rem; font-size: 1.5rem; border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">🧠 AI Recommendation</h3>
<!-- Recommendation Panel -->
{rec_panel}
      </section>

      <!-- SECTION 5: Analytics -->
      <section class="dashboard-section" id="section-analytics">
        <h3 class="dashboard-section__title" style="margin-bottom: 1.5rem; font-size: 1.5rem; border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">📈 Advanced Analytics</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
<!-- Profit Breakdown -->
{profit_bd}
<!-- Market Comparison Chart -->
{market_chart}
        </div>
<!-- What-If Section -->
{whatif}
<!-- External Factors -->
{factors}
      </section>
"""

# Replace the block from Main Metric Cards down to the end of section
old_block_regex = r'<!-- Main Metric Cards -->.*?<!-- External Factors -->.*?</div>\s*</div>'
html = re.sub(r'(<!-- Main Metric Cards -->.*?)(\s*</div>\s*</section>)', new_structure + r'\2', html, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
