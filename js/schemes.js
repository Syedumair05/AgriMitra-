/* ============================================
   AgriMitra — Government Schemes Engine
   Recommends relevant farmer schemes based on
   location, crop, land size, and income.
   ============================================ */

const SchemesModule = (() => {

  // ---- Full Schemes Database ----
  const SCHEMES = [
    // ===== NATIONAL SCHEMES =====
    {
      id: 'pm-kisan',
      name: 'PM-KISAN',
      fullName: 'Pradhan Mantri Kisan Samman Nidhi',
      type: 'national',
      benefit: '₹6,000/year (₹2,000 every 4 months) direct to bank account',
      eligibility: 'All land-holding farmer families with cultivable land',
      documents: ['Aadhaar Card', 'Land ownership documents', 'Bank account details', 'Mobile number'],
      howToApply: [
        'Visit https://pmkisan.gov.in',
        'Click "New Farmer Registration"',
        'Enter Aadhaar number and State',
        'Fill in land and bank details',
        'Submit — amount credited in 3 installments'
      ],
      link: 'https://pmkisan.gov.in',
      icon: '💰',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 10
    },
    {
      id: 'pmfby',
      name: 'PMFBY',
      fullName: 'Pradhan Mantri Fasal Bima Yojana',
      type: 'national',
      benefit: 'Crop insurance at 2% premium (Kharif), 1.5% (Rabi). Full claim on crop loss due to floods, drought, pests',
      eligibility: 'All farmers growing notified crops, including sharecroppers and tenant farmers',
      documents: ['Aadhaar Card', 'Land records / Lease agreement', 'Bank passbook', 'Sowing certificate from Patwari'],
      howToApply: [
        'Visit https://pmfby.gov.in',
        'Or visit nearest CSC / Bank branch',
        'Fill crop insurance application',
        'Pay premium (very low — govt subsidizes rest)',
        'Get policy number for claim tracking'
      ],
      link: 'https://pmfby.gov.in',
      icon: '🛡️',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 9
    },
    {
      id: 'kcc',
      name: 'Kisan Credit Card (KCC)',
      fullName: 'Kisan Credit Card Scheme',
      type: 'national',
      benefit: 'Affordable credit up to ₹3 lakh at 4% interest (with subvention). ATM-enabled card for farming expenses',
      eligibility: 'All farmers — individual/joint, owner cultivators, tenant farmers, sharecroppers, SHGs',
      documents: ['Aadhaar Card', 'PAN Card', 'Land documents', 'Passport photo', 'Application form from bank'],
      howToApply: [
        'Visit any Nationalized/Cooperative bank',
        'Ask for KCC application form',
        'Submit land documents and ID proofs',
        'Bank processes in 14 days',
        'Get KCC card with credit limit'
      ],
      link: 'https://www.pmkisan.gov.in/KCC.aspx',
      icon: '💳',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 8
    },
    {
      id: 'pmksy',
      name: 'PMKSY',
      fullName: 'Pradhan Mantri Krishi Sinchai Yojana',
      type: 'national',
      benefit: '55% subsidy on drip/sprinkler irrigation (up to 70% for small/marginal farmers)',
      eligibility: 'All farmers with own/leased land. Priority to drought-prone areas',
      documents: ['Land ownership/lease proof', 'Aadhaar Card', 'Bank details', 'Caste certificate (for higher subsidy)'],
      howToApply: [
        'Apply through State Agriculture Department',
        'Or online via state portal',
        'Select micro-irrigation component',
        'Get approval and install system',
        'Submit bills for subsidy reimbursement'
      ],
      link: 'https://pmksy.gov.in',
      icon: '💧',
      minLandAcres: 0.5,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 6
    },
    {
      id: 'soil-health',
      name: 'Soil Health Card',
      fullName: 'Soil Health Card Scheme',
      type: 'national',
      benefit: 'Free soil testing report with fertilizer recommendations. Helps reduce fertilizer costs by 15-20%',
      eligibility: 'All farmers — no restrictions',
      documents: ['Aadhaar Card', 'Land details', 'Mobile number'],
      howToApply: [
        'Visit https://soilhealth.dac.gov.in',
        'Or contact nearest Krishi Vigyan Kendra',
        'Submit soil sample from your farm',
        'Receive Soil Health Card in 2-3 weeks',
        'Follow recommended fertilizer dosage'
      ],
      link: 'https://soilhealth.dac.gov.in',
      icon: '🧪',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 5
    },
    {
      id: 'pkvy',
      name: 'PKVY',
      fullName: 'Paramparagat Krishi Vikas Yojana',
      type: 'national',
      benefit: '₹50,000/hectare over 3 years for organic farming. Includes training, certification, marketing support',
      eligibility: 'Farmers willing to adopt organic farming in clusters of 50+ acres',
      documents: ['Land records', 'Aadhaar Card', 'Organic farming plan', 'Group/cluster details'],
      howToApply: [
        'Form a farmer group (min 50 farmers or 50 acres)',
        'Apply through District Agriculture Officer',
        'Attend organic farming training',
        'Get PGS (Participatory Guarantee System) certification',
        'Get financial assistance in installments'
      ],
      link: 'https://pgsindia-ncof.gov.in',
      icon: '🌱',
      minLandAcres: 1,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 4
    },
    {
      id: 'agri-infra-fund',
      name: 'Agriculture Infrastructure Fund',
      fullName: 'Agriculture Infrastructure Fund (AIF)',
      type: 'national',
      benefit: '3% interest subvention on loans up to ₹2 crore for post-harvest infrastructure (cold storage, warehousing, processing)',
      eligibility: 'Farmers, FPOs, PACS, Agri-entrepreneurs, Startups, State agencies',
      documents: ['Project proposal', 'Land documents', 'Bank statements', 'Aadhaar/PAN', 'FPO registration (if applicable)'],
      howToApply: [
        'Visit https://agriinfra.dac.gov.in',
        'Register as beneficiary',
        'Submit project proposal online',
        'Get bank loan sanctioned',
        'Interest subvention credited directly'
      ],
      link: 'https://agriinfra.dac.gov.in',
      icon: '🏗️',
      minLandAcres: 2,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 3
    },
    {
      id: 'enam',
      name: 'e-NAM',
      fullName: 'Electronic National Agriculture Market',
      type: 'national',
      benefit: 'Sell crops online to buyers across India. Transparent bidding, better prices, no middlemen. Free registration',
      eligibility: 'Any farmer with produce to sell. Mandi must be e-NAM enabled',
      documents: ['Aadhaar Card', 'Bank details', 'Mobile number', 'Produce details'],
      howToApply: [
        'Visit https://enam.gov.in',
        'Click "Farmer Registration"',
        'Enter Aadhaar and bank details',
        'Take produce to nearest e-NAM mandi',
        'Get lot assayed, listed, and bid upon online'
      ],
      link: 'https://enam.gov.in',
      icon: '🛒',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 7
    },
    {
      id: 'pm-kusum',
      name: 'PM-KUSUM',
      fullName: 'Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan',
      type: 'national',
      benefit: 'Solar pump (up to 7.5 HP) with 60% subsidy. Extra income by selling surplus solar power to grid',
      eligibility: 'All farmers. Priority to areas with erratic power supply',
      documents: ['Land documents', 'Aadhaar Card', 'Electricity connection details', 'Bank details'],
      howToApply: [
        'Apply at State Renewable Energy portal',
        'Or contact District Agriculture Officer',
        'Select solar pump capacity',
        'Pay farmer share (~40%)',
        'Government installs solar pump system'
      ],
      link: 'https://mnre.gov.in/solar/schemes',
      icon: '☀️',
      minLandAcres: 1,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 5
    },
    {
      id: 'pm-kisan-maandhan',
      name: 'PM Kisan Maan-Dhan',
      fullName: 'PM Kisan Maan-Dhan Yojana (Pension)',
      type: 'national',
      benefit: '₹3,000/month pension after age 60. Govt matches farmer contribution (₹55-200/month depending on age)',
      eligibility: 'Small & marginal farmers aged 18-40, land up to 2 hectares (5 acres)',
      documents: ['Aadhaar Card', 'Land records', 'Age proof', 'Bank/Savings account'],
      howToApply: [
        'Visit nearest CSC (Common Service Centre)',
        'Or register at https://maandhan.in',
        'Enter Aadhaar, age, and bank details',
        'Auto-debit of ₹55-200/month from account',
        'Receive ₹3,000/month pension from age 60'
      ],
      link: 'https://maandhan.in',
      icon: '🧓',
      minLandAcres: 0,
      maxLandAcres: 5,
      crops: 'all',
      states: 'all',
      priority: 4
    },
    {
      id: 'rkvy',
      name: 'RKVY',
      fullName: 'Rashtriya Krishi Vikas Yojana',
      type: 'national',
      benefit: 'Infrastructure, innovation projects. Agri-startups get up to ₹25 lakh funding',
      eligibility: 'States, FPOs, agri-startups, and farmers through state programs',
      documents: ['Business plan (for startups)', 'Registration proof', 'Bank details'],
      howToApply: [
        'Apply through State Agriculture Department',
        'For startups: Apply at RKVY-RAFTAAR portal',
        'Submit project proposal',
        'Get selected through state committee',
        'Receive project funding in phases'
      ],
      link: 'https://rkvy.nic.in',
      icon: '🚀',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      states: 'all',
      priority: 3
    },

    // ===== TELANGANA STATE SCHEMES =====
    {
      id: 'rythu-bharosa',
      name: 'Rythu Bharosa',
      fullName: 'Rythu Bharosa (Investment Support)',
      type: 'state',
      state: 'telangana',
      benefit: '₹10,000/acre/year (₹5,000 per season for Kharif and Rabi). Directly to bank account',
      eligibility: 'All Telangana farmers with pattadar passbook. No income limit',
      documents: ['Pattadar Passbook', 'Aadhaar Card', 'Bank passbook', 'Land documents'],
      howToApply: [
        'Registration done through Village Revenue Officer',
        'Ensure Aadhaar is linked to bank account',
        'Verify details at Mee-Seva / AEO office',
        'Amount credited directly before each season',
        'Check status at https://rythubharosa.telangana.gov.in'
      ],
      link: 'https://rythubharosa.telangana.gov.in',
      icon: '🌾',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      priority: 10
    },
    {
      id: 'rythu-bima',
      name: 'Rythu Bima',
      fullName: 'Rythu Bima (Farmer Insurance)',
      type: 'state',
      state: 'telangana',
      benefit: '₹5 lakh life insurance. Premium fully paid by government. Nominee gets amount on farmer\'s death',
      eligibility: 'All Telangana farmers aged 18-59 enrolled in Rythu Bharosa',
      documents: ['Pattadar Passbook', 'Aadhaar Card', 'Age proof', 'Nominee details', 'Bank account'],
      howToApply: [
        'Auto-enrolled if registered in Rythu Bharosa',
        'Verify at Agriculture Extension Office',
        'Ensure nominee details are updated',
        'In case of claim, nominee contacts AEO office',
        'Claim processed within 10 days'
      ],
      link: 'https://rythubima.telangana.gov.in',
      icon: '🛡️',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      priority: 9
    },
    {
      id: 'ts-interest-free-loans',
      name: 'Interest-Free Crop Loans',
      fullName: 'Telangana Interest-Free Crop Loans',
      type: 'state',
      state: 'telangana',
      benefit: '0% interest on crop loans up to ₹1 lakh (Govt pays entire interest). Quick disbursement',
      eligibility: 'Telangana farmers with land records. Timely repayment required for interest waiver',
      documents: ['Pattadar Passbook', 'Aadhaar Card', 'Bank passbook', 'Crop sowing certificate'],
      howToApply: [
        'Visit nearest Cooperative Bank / Commercial Bank',
        'Apply for crop loan with land documents',
        'Loan sanctioned at regular rate',
        'If repaid on time, entire interest reimbursed',
        'Zero effective interest cost to the farmer'
      ],
      link: '',
      icon: '🏦',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      priority: 8
    },
    {
      id: 'ts-farm-mechanization',
      name: 'Farm Mechanization',
      fullName: 'Telangana Farm Mechanization Scheme',
      type: 'state',
      state: 'telangana',
      benefit: '50-90% subsidy on farm equipment (tractors, tillers, harvesters, sprayers). Higher subsidy for SC/ST',
      eligibility: 'Telangana farmers. Priority: small & marginal farmers, SC/ST, women',
      documents: ['Land records', 'Aadhaar Card', 'Caste certificate (if SC/ST)', 'Bank passbook', 'Quotation from dealer'],
      howToApply: [
        'Apply online at Agriculture Department portal',
        'Or contact District Agriculture Officer',
        'Select equipment from approved list',
        'Get approval and purchase equipment',
        'Submit bills for subsidy reimbursement'
      ],
      link: '',
      icon: '🚜',
      minLandAcres: 0.5,
      maxLandAcres: 999,
      crops: 'all',
      priority: 6
    },
    {
      id: 'ts-seed-support',
      name: 'Seed & Input Support',
      fullName: 'Telangana Seed & Input Support Scheme',
      type: 'state',
      state: 'telangana',
      benefit: 'Subsidized seeds, fertilizers, and pesticides. Free seed kits for select crops each season',
      eligibility: 'All Telangana farmers enrolled in Rythu Bharosa',
      documents: ['Pattadar Passbook', 'Aadhaar Card', 'Rythu Bharosa registration'],
      howToApply: [
        'Visit Village Agriculture Extension Office',
        'Show Rythu Bharosa enrollment',
        'Collect subsidized seeds/inputs',
        'Or order through e-Panta portal',
        'Seeds delivered before sowing season'
      ],
      link: '',
      icon: '🌱',
      minLandAcres: 0,
      maxLandAcres: 999,
      crops: 'all',
      priority: 7
    }
  ];

  // ---- State Detection ----
  const STATE_KEYWORDS = {
    'telangana': ['telangana', 'hyderabad', 'warangal', 'karimnagar', 'khammam', 'nizamabad', 'mahabubnagar', 'mahbubnagar', 'nalgonda', 'adilabad', 'medak', 'siddipet', 'mancherial', 'rangareddy', 'secunderabad'],
    'andhra pradesh': ['andhra', 'vijayawada', 'visakhapatnam', 'vizag', 'guntur', 'nellore', 'kurnool', 'tirupati', 'rajahmundry', 'kakinada', 'anantapur', 'kadapa'],
    'karnataka': ['karnataka', 'bangalore', 'bengaluru', 'mysore', 'hubli', 'mangalore', 'belgaum', 'bellary', 'raichur', 'gulbarga'],
    'maharashtra': ['maharashtra', 'mumbai', 'pune', 'nagpur', 'nashik', 'aurangabad', 'kolhapur', 'solapur'],
    'tamil nadu': ['tamil nadu', 'chennai', 'coimbatore', 'madurai', 'salem', 'trichy', 'tirunelveli'],
    'uttar pradesh': ['uttar pradesh', 'lucknow', 'agra', 'varanasi', 'kanpur', 'prayagraj', 'meerut'],
    'madhya pradesh': ['madhya pradesh', 'bhopal', 'indore', 'jabalpur', 'gwalior', 'ujjain'],
    'rajasthan': ['rajasthan', 'jaipur', 'jodhpur', 'udaipur', 'bikaner', 'kota', 'ajmer'],
    'punjab': ['punjab', 'chandigarh', 'ludhiana', 'amritsar', 'jalandhar', 'patiala'],
    'haryana': ['haryana', 'gurugram', 'faridabad', 'panipat', 'karnal', 'hisar'],
    'gujarat': ['gujarat', 'ahmedabad', 'surat', 'vadodara', 'rajkot', 'bhavnagar'],
    'bihar': ['bihar', 'patna', 'gaya', 'muzaffarpur', 'bhagalpur', 'darbhanga'],
    'west bengal': ['west bengal', 'kolkata', 'howrah', 'durgapur', 'siliguri', 'asansol'],
    'odisha': ['odisha', 'bhubaneswar', 'cuttack', 'rourkela', 'sambalpur'],
    'kerala': ['kerala', 'kochi', 'thiruvananthapuram', 'kozhikode', 'thrissur'],
    'delhi': ['delhi', 'new delhi']
  };

  function detectState(location) {
    if (!location) return null;
    const locLower = location.toLowerCase();
    for (const [state, keywords] of Object.entries(STATE_KEYWORDS)) {
      if (keywords.some(kw => locLower.includes(kw))) {
        return state;
      }
    }
    return null;
  }

  // ---- Recommendation Engine ----
  function getRecommendations(profile) {
    const { location, crop, landAcres, income } = profile;
    const state = detectState(location);

    const scored = SCHEMES.map(scheme => {
      let score = scheme.priority;
      let status = '✅ Eligible';
      let reason = '';

      // State filter
      if (scheme.type === 'state') {
        if (scheme.state !== state) {
          return null; // Skip schemes from other states
        }
        score += 5; // Boost state schemes
      }

      // Land size check
      if (landAcres !== null && landAcres !== undefined) {
        if (landAcres < scheme.minLandAcres) {
          status = '⚠️ Partially Eligible';
          reason = `Recommended for farms ${scheme.minLandAcres}+ acres`;
          score -= 2;
        }
        if (landAcres > scheme.maxLandAcres) {
          status = '❌ Not Eligible';
          reason = `Only for farms up to ${scheme.maxLandAcres} acres`;
          score -= 10;
        }
      }

      // Crop relevance
      if (scheme.crops !== 'all' && crop) {
        const schemeCrops = Array.isArray(scheme.crops) ? scheme.crops : [scheme.crops];
        if (!schemeCrops.includes(crop.toLowerCase())) {
          score -= 1;
        }
      }

      return { ...scheme, score, status, reason };
    })
    .filter(Boolean)
    .filter(s => s.status !== '❌ Not Eligible')
    .sort((a, b) => b.score - a.score);

    return {
      top: scored.slice(0, 3),
      others: scored.slice(3),
      state: state,
      profile
    };
  }

  // ---- UI Rendering ----
  function renderSchemeCard(scheme, index) {
    const docsList = scheme.documents.map(d => `<li>${d}</li>`).join('');
    const stepsList = scheme.howToApply.map((s, i) => `<li><strong>Step ${i+1}:</strong> ${s}</li>`).join('');

    return `
      <div class="scheme-card animate-on-enter animate-slide-up" style="animation-delay: ${index * 100}ms">
        <div class="scheme-card__header">
          <span class="scheme-card__icon">${scheme.icon}</span>
          <div>
            <h4 class="scheme-card__name">${scheme.name}</h4>
            <p class="scheme-card__fullname">${scheme.fullName}</p>
          </div>
          <span class="scheme-card__badge scheme-card__badge--${scheme.status.includes('✅') ? 'eligible' : 'partial'}">${scheme.status}</span>
        </div>
        ${scheme.reason ? `<p class="scheme-card__reason">${scheme.reason}</p>` : ''}
        <div class="scheme-card__body">
          <div class="scheme-card__section">
            <h5>💰 Benefits</h5>
            <p>${scheme.benefit}</p>
          </div>
          <div class="scheme-card__section">
            <h5>📄 Documents Required</h5>
            <ul>${docsList}</ul>
          </div>
          <details class="scheme-card__details">
            <summary>📝 How to Apply (Step-by-Step)</summary>
            <ol>${stepsList}</ol>
          </details>
          ${scheme.link ? `<a href="${scheme.link}" target="_blank" rel="noopener" class="scheme-card__link">🔗 Official Website →</a>` : ''}
        </div>
      </div>
    `;
  }

  function renderPanel(result) {
    const panel = document.getElementById('schemes-panel');
    if (!panel) return;

    const topHtml = result.top.map((s, i) => renderSchemeCard(s, i)).join('');
    const othersHtml = result.others.map((s, i) => renderSchemeCard(s, i + 3)).join('');
    const stateName = result.state
      ? result.state.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
      : 'India';

    const panelBody = panel.querySelector('.schemes-panel__body');
    if (panelBody) {
      panelBody.innerHTML = `
        <div class="schemes-panel__summary">
          <p>📍 <strong>${stateName}</strong> — Found <strong>${result.top.length + result.others.length}</strong> relevant schemes</p>
        </div>

        <h3 class="schemes-panel__section-title">🎯 Top Recommended Schemes</h3>
        ${topHtml || '<p class="schemes-panel__empty">Enter your location and crop details to get personalized recommendations.</p>'}

        ${othersHtml ? `
          <h3 class="schemes-panel__section-title" style="margin-top: 2rem;">➕ Other Applicable Schemes</h3>
          ${othersHtml}
        ` : ''}
      `;
    }
  }

  // ---- Public API ----
  function open(profile) {
    const panel = document.getElementById('schemes-panel');
    if (!panel) return;

    // Use profile from last query if available
    if (!profile || !profile.location) {
      const lastResult = typeof App !== 'undefined' ? App.getLastResult() : null;
      if (lastResult && lastResult.input) {
        profile = {
          location: lastResult.input.location || '',
          crop: lastResult.crop ? lastResult.crop.name : '',
          landAcres: lastResult.input.quantityKg ? lastResult.input.quantityKg / 500 : null, // rough estimate
          income: null
        };
      } else {
        profile = { location: '', crop: '', landAcres: null, income: null };
      }
    }

    const result = getRecommendations(profile);
    renderPanel(result);
    panel.classList.add('schemes-panel--open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    const panel = document.getElementById('schemes-panel');
    if (panel) {
      panel.classList.remove('schemes-panel--open');
      document.body.style.overflow = '';
    }
  }

  function toggle() {
    const panel = document.getElementById('schemes-panel');
    if (panel && panel.classList.contains('schemes-panel--open')) {
      close();
    } else {
      open();
    }
  }

  return { open, close, toggle, getRecommendations };
})();
