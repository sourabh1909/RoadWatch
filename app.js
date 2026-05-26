/* ==========================================================================
   ROADWATCH AI - CORE INTERACTIVE APPLICATION STATE & SERVICES ENGINE
   ========================================================================== */

// --- Global Application Configuration ---
let BACKEND_URL = 'http://localhost:8000'; // Default fallback. Will be overridden dynamically if served via Node server.

// --- Global Application State ---
const state = {
  activeCountry: 'IN', // 'IN', 'US', 'ZA'
  isOnline: true,
  map: null,
  renderedPolylines: [],
  renderedMarkers: [],
  budgetChart: null,
  fundingChart: null,
  offlineQueue: [],
  activeIncidents: [],
  selectedElement: null, // Stores currently inspected road/marker details
  
  // Premium Extensions
  activeRole: 'citizen', // 'citizen', 'engineer', 'contractor'
  userXP: 150,
  userLevel: 1,
  showHeatmap: false,
  activeSatelliteLayer: null,
  heatmapLayer: null,
  weatherStress: 'standard', // 'standard', 'monsoon', 'freight', 'materials'
  degradationChart: null
};

// --- Localization & Mock Database ---
const DB = {
  IN: {
    countryName: 'India',
    currency: '₹',
    currencyScale: 'Cr',
    center: [28.6139, 77.2090], // Delhi NCR
    zoom: 12,
    engineer: {
      name: 'Mr. Rajesh Varma',
      dept: 'Public Works Department (PWD) North Division',
      title: 'Executive Division Engineer',
      email: 'r.varma@pwd.delhi.gov.in',
      photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80'
    },
    roads: [
      {
        id: 'road-nh48',
        badge: 'NH-48',
        name: 'Delhi-Gurugram Expressway',
        location: 'Delhi NCR, India',
        type: 'National Highway (NH)',
        condition: 'fair',
        conditionScore: '68%',
        contractor: 'L&T Infrastructure Ltd',
        lastRelay: '12 Nov 2024',
        budget: 425.00,
        spent: 398.50,
        source: 'NHAI Union Infrastructure Fund',
        coords: [
          [28.6139, 77.2090],
          [28.5600, 77.1500],
          [28.5200, 77.1000],
          [28.4595, 77.0266]
        ]
      },
      {
        id: 'road-sh17',
        badge: 'SH-17',
        name: 'Noida-Greater Noida Link Road',
        location: 'Uttar Pradesh PWD Division',
        type: 'State Highway (SH)',
        condition: 'good',
        conditionScore: '84%',
        contractor: 'Ashoka Buildcon Ltd',
        lastRelay: '08 May 2025',
        budget: 185.00,
        spent: 180.20,
        source: 'UP State Road Development Fund',
        coords: [
          [28.5355, 77.3910],
          [28.5650, 77.3500],
          [28.5900, 77.3100],
          [28.6304, 77.2177]
        ]
      },
      {
        id: 'road-mdr12',
        badge: 'MDR-12',
        name: 'Mehrauli Outer Ring Bypass',
        location: 'South Delhi MCD, India',
        type: 'Major District Road (MDR)',
        condition: 'critical',
        conditionScore: '32%',
        contractor: 'Sun Infrastructure Enterprises',
        lastRelay: '18 Sep 2023',
        budget: 65.00,
        spent: 42.10,
        source: 'Municipal Corporation Bonds',
        coords: [
          [28.5200, 77.2100],
          [28.4900, 77.1850],
          [28.4700, 77.1600],
          [28.4480, 77.1090]
        ]
      }
    ],
    contractors: [
      { name: 'L&T Infrastructure Ltd', projects: 14, budget: 1420, quality: 'excel', qualityPct: 92, speed: '12 days', score: 94 },
      { name: 'Ashoka Buildcon Ltd', projects: 8, budget: 680, quality: 'good', qualityPct: 84, speed: '18 days', score: 86 },
      { name: 'Sun Infrastructure Enterprises', projects: 4, budget: 185, quality: 'fair', qualityPct: 58, speed: '42 days', score: 52 }
    ],
    funding: [45, 30, 15, 10], // National Tax, State Alloc, Municipal Bonds, World Bank Loan
    activeIncidents: [
      { id: 'inc-910', title: 'Severe Pothole on NH-48 Expressway', location: 'NH-48 Sector 2', desc: 'Deep road cavity causing significant traffic bottlenecks and severe structural impact to compact motor cars.', category: 'Pothole / Asphalt Void', priority: 'HIGH', priorityClass: 'high', status: 3, engineer: 'Mr. Rajesh Varma', statusText: 'Assigned Engineer', date: '2 hours ago', latlng: [28.5600, 77.1500] },
      { id: 'inc-911', title: 'Drainage Failure / Heavy Waterlogging', location: 'MDR-12 Mehrauli Route', desc: 'Submerged lane due to failed stormwater sewer networks, leading to rapid asphalt erosion.', category: 'Waterlogging / Drainage Failure', priority: 'CRITICAL', priorityClass: 'crit', status: 2, engineer: 'Mr. Rajesh Varma', statusText: 'Routed Authority', date: '5 hours ago', latlng: [28.4900, 77.1850] }
    ]
  },
  US: {
    countryName: 'United States',
    currency: '$',
    currencyScale: 'M',
    center: [37.7749, -122.4194], // San Francisco Bay
    zoom: 12,
    engineer: {
      name: 'Sarah Jenkins, PE',
      dept: 'Caltrans District 7 Highways Administration',
      title: 'District Auditor & Chief Engineer',
      email: 's.jenkins@dot.ca.gov',
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
    },
    roads: [
      {
        id: 'road-i80',
        badge: 'I-80',
        name: 'Bay Bridge Freeway Highway',
        location: 'San Francisco Metro Area',
        type: 'Interstate Highway',
        condition: 'excellent',
        conditionScore: '96%',
        contractor: 'Granite Construction Inc.',
        lastRelay: '20 Jun 2025',
        budget: 110.00,
        spent: 108.20,
        source: 'Federal Highway Trust Fund',
        coords: [
          [37.7749, -122.4194],
          [37.7984, -122.3780],
          [37.8200, -122.3300],
          [37.8288, -122.2858]
        ]
      },
      {
        id: 'road-sr1',
        badge: 'SR-1',
        name: 'Pacific Coast Highway (Lakeshore)',
        location: 'California DOT District 7',
        type: 'State Route',
        condition: 'poor',
        conditionScore: '48%',
        contractor: 'DeSilva Gates Construction',
        lastRelay: '14 Feb 2024',
        budget: 45.00,
        spent: 44.80,
        source: 'Caltrans Capital Preservation',
        coords: [
          [37.7749, -122.4194],
          [37.7400, -122.4700],
          [37.7100, -122.4900],
          [37.6685, -122.4850]
        ]
      },
      {
        id: 'road-cr101',
        badge: 'CR-101',
        name: 'Mission Street Boulevard Route',
        location: 'SF Muni Transit Corridor',
        type: 'County Road',
        condition: 'critical',
        conditionScore: '28%',
        contractor: 'Apex Paving & Grading Corp.',
        lastRelay: '03 Oct 2022',
        budget: 14.50,
        spent: 9.80,
        source: 'SF County Infrastructure Bonds',
        coords: [
          [37.7600, -122.4200],
          [37.7450, -122.4180],
          [37.7300, -122.4220],
          [37.7050, -122.4450]
        ]
      }
    ],
    contractors: [
      { name: 'Granite Construction Inc.', projects: 22, budget: 480, quality: 'excel', qualityPct: 95, speed: '9 days', score: 96 },
      { name: 'DeSilva Gates Construction', projects: 12, budget: 245, quality: 'fair', qualityPct: 62, speed: '24 days', score: 65 },
      { name: 'Apex Paving & Grading Corp.', projects: 6, budget: 85, quality: 'critical', qualityPct: 35, speed: '38 days', score: 40 }
    ],
    funding: [55, 25, 20, 0], // Federal Grants, State Budgets, County Bonds, World Bank (N/A)
    activeIncidents: [
      { id: 'inc-920', title: 'Severe Structural Fissure/Crack', location: 'SR-1 Coastal Segment', desc: 'Extensive longitudinal cracking and lateral asphalt shift caused by maritime dampness and high heavy-truck loads.', category: 'Structural Asphalt Crack', priority: 'MEDIUM', priorityClass: 'med', status: 1, engineer: 'Sarah Jenkins, PE', statusText: 'Reported', date: '3 hours ago', latlng: [37.7400, -122.4700] }
    ]
  },
  ZA: {
    countryName: 'South Africa',
    currency: 'R',
    currencyScale: 'M',
    center: [-26.2041, 28.0473], // Johannesburg Metro
    zoom: 12,
    engineer: {
      name: 'Sibusiso Dlamini, Pr.Eng',
      dept: 'South African National Roads Agency (SANRAL)',
      title: 'Chief Regional Operations Engineer',
      email: 's.dlamini@sanral.co.za',
      photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
    },
    roads: [
      {
        id: 'road-n1',
        badge: 'N1',
        name: 'Pretoria-Johannesburg Freeway Expressway',
        location: 'Gauteng SANRAL Authority',
        type: 'National Route',
        condition: 'good',
        conditionScore: '88%',
        contractor: 'WBHO Infrastructure Ltd',
        lastRelay: '15 Jan 2025',
        budget: 820.00,
        spent: 790.50,
        source: 'SANRAL Infrastructure Allocation Fund',
        coords: [
          [-26.2041, 28.0473],
          [-26.1200, 28.0800],
          [-26.0400, 28.1200],
          [-25.9800, 28.1400]
        ]
      },
      {
        id: 'road-r102',
        badge: 'R102',
        name: 'Witwatersrand Regional Link Road',
        location: 'Gauteng Department of PWD',
        type: 'Regional Route',
        condition: 'poor',
        conditionScore: '42%',
        contractor: 'Raubex Group Enterprises',
        lastRelay: '22 Aug 2023',
        budget: 240.00,
        spent: 235.10,
        source: 'Gauteng Provincial Roads Fund',
        coords: [
          [-26.2041, 28.0473],
          [-26.2400, 27.9800],
          [-26.2800, 27.9100],
          [-26.3300, 27.8400]
        ]
      },
      {
        id: 'road-m4',
        badge: 'M4',
        name: 'Soweto Ring Metropolitan Highway',
        location: 'Johannesburg Roads Agency (JRA)',
        type: 'Metropolitan Route',
        condition: 'critical',
        conditionScore: '24%',
        contractor: 'Stefanutti Stocks Ltd',
        lastRelay: '11 Mar 2024',
        budget: 85.00,
        spent: 54.90,
        source: 'Johannesburg Municipal Treasury Bonds',
        coords: [
          [-26.2041, 28.0473],
          [-26.2300, 27.9600],
          [-26.2480, 27.9200],
          [-26.2700, 27.8600]
        ]
      }
    ],
    contractors: [
      { name: 'WBHO Infrastructure Ltd', projects: 18, budget: 1980, quality: 'excel', qualityPct: 91, speed: '14 days', score: 92 },
      { name: 'Raubex Group Enterprises', projects: 10, budget: 520, quality: 'good', qualityPct: 78, speed: '20 days', score: 79 },
      { name: 'Stefanutti Stocks Ltd', projects: 5, budget: 145, quality: 'critical', qualityPct: 38, speed: '48 days', score: 42 }
    ],
    funding: [40, 25, 20, 15], // National allocations, Provincial Grants, Municipal Bonds, World Bank Loan
    activeIncidents: [
      { id: 'inc-930', title: 'Fatal Potholes on R102 Link Road', location: 'R102 Witwatersrand', desc: 'Multiple deep potholes forming severe asphalt disintegration, causing vehicle suspension damage and safety risks.', category: 'Pothole / Asphalt Void', priority: 'HIGH', priorityClass: 'high', status: 4, engineer: 'Sibusiso Dlamini, Pr.Eng', statusText: 'In Progress (Audited)', date: '1 day ago', latlng: [-26.2400, 27.9800] }
    ]
  }
};

// --- AI Computer Vision Neural Net Configuration ---
const SCAN_TEMPLATES = {
  pothole: {
    category: 'Pothole / Asphalt Void',
    severity: 'Medium-High Struct Damage',
    priority: 'HIGH',
    priorityClass: 'high',
    desc: 'Severe local cavity in asphalt layer, representing high safety hazards to motorbikes and compact cars.',
    box: { top: '25%', left: '35%', width: '30%', height: '25%' },
    label: 'Pothole: 94% Accuracy'
  },
  crack: {
    category: 'Structural Asphalt Crack',
    severity: 'Medium Fault Alignment',
    priority: 'MEDIUM',
    priorityClass: 'med',
    desc: 'Deep longitudinal and transverse structural asphalt splits. Sealant application scheduled.',
    box: { top: '15%', left: '20%', width: '60%', height: '50%' },
    label: 'Fissure Crack: 88% Accuracy'
  },
  water: {
    category: 'Waterlogging / Drainage Failure',
    severity: 'Critical Safety Obstruction',
    priority: 'CRITICAL',
    priorityClass: 'crit',
    desc: 'Major pooling due to choked sewer conduits. High risk of total sub-base erosion.',
    box: { top: '40%', left: '5%', width: '90%', height: '50%' },
    label: 'Waterlogging: 97% Accuracy'
  },
  lane: {
    category: 'Faded Markings / Signage Defect',
    severity: 'Low Functional Risk',
    priority: 'LOW',
    priorityClass: 'low',
    desc: 'Erosion of retroreflective roadway center division lines, creating night navigation issues.',
    box: { top: '50%', left: '40%', width: '20%', height: '40%' },
    label: 'Faded Marking: 82% Accuracy'
  }
};

// --- GIS Color Palette mapping by Road condition ---
const COLOR_BY_CONDITION = {
  excellent: '#10b981', // Emerald
  good: '#06b6d4',      // Cyan
  fair: '#eab308',      // Yellow
  poor: '#f97316',      // Orange
  critical: '#f43f5e'   // Neon Crimson Red
};

// --- Initialize GIS Map Engine ---
function initMap() {
  const currentDB = DB[state.activeCountry];
  
  // Set up Leaflet Map container if not already initialized
  if (!state.map) {
    state.map = L.map('map', {
      zoomControl: true,
      scrollWheelZoom: true
    }).setView(currentDB.center, currentDB.zoom);
    
    // Add lightweight OpenStreetMap tile layer (inverted to dark mode via custom CSS filter)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(state.map);
  } else {
    state.map.setView(currentDB.center, currentDB.zoom);
  }
  
  clearMapLayers();
  renderRoadLayers();
  renderIncidentMarkers();
}

function clearMapLayers() {
  state.renderedPolylines.forEach(p => state.map.removeLayer(p));
  state.renderedPolylines = [];
  
  state.renderedMarkers.forEach(m => state.map.removeLayer(m));
  state.renderedMarkers = [];
}

function renderRoadLayers() {
  const currentDB = DB[state.activeCountry];
  
  currentDB.roads.forEach(road => {
    const color = COLOR_BY_CONDITION[road.condition] || '#94a3b8';
    
    // Render detailed glowing polylines for high-accuracy road overlay
    const polyline = L.polyline(road.coords, {
      color: color,
      weight: 6,
      opacity: 0.85,
      className: `road-poly-${road.id}`
    }).addTo(state.map);
    
    polyline.on('click', (e) => {
      L.DomEvent.stopPropagation(e);
      inspectElement('road', road);
    });
    
    // Add tooltip showing road names on hover
    polyline.bindTooltip(`<strong>${road.badge}</strong>: ${road.name}`, {
      sticky: true,
      className: 'custom-map-tooltip'
    });
    
    state.renderedPolylines.push(polyline);
  });
}

function renderIncidentMarkers() {
  const currentDB = DB[state.activeCountry];
  const allIncidents = [...currentDB.activeIncidents, ...state.activeIncidents.filter(inc => inc.country === state.activeCountry)];
  
  allIncidents.forEach(inc => {
    // Generate beautiful custom glowing HTML icons for markers depending on severity priority
    const isResolved = inc.status === 5;
    const isCrit = inc.priority === 'CRITICAL' && !isResolved;
    const isHigh = inc.priority === 'HIGH' && !isResolved;
    
    let color = isCrit ? 'var(--color-crit)' : isHigh ? 'var(--color-warning)' : 'var(--color-primary)';
    if (isResolved) color = 'var(--color-success)';
    
    let iconClass = isCrit ? 'fa-triangle-exclamation' : 'fa-circle-exclamation';
    if (isResolved) iconClass = 'fa-shield-halved';
    
    const customIcon = L.divIcon({
      html: `<div class="glowing-marker-pin" style="background-color: ${color}; box-shadow: 0 0 10px ${color}">
               <i class="fa-solid ${iconClass}"></i>
             </div>`,
      className: 'custom-leaflet-marker',
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
    
    const marker = L.marker(inc.latlng, { icon: customIcon }).addTo(state.map);
    
    marker.on('click', (e) => {
      L.DomEvent.stopPropagation(e);
      inspectElement('incident', inc);
    });
    
    state.renderedMarkers.push(marker);
  });
}

// --- Inspect Element Info Panel ---
function inspectElement(type, data) {
  const emptyCard = document.getElementById('roadDetailsEmpty');
  const filledCard = document.getElementById('roadDetailsFilled');
  
  emptyCard.classList.add('hidden');
  filledCard.classList.remove('hidden');
  
  state.selectedElement = { type, data };
  
  const currentDB = DB[state.activeCountry];
  
  if (type === 'road') {
    document.getElementById('detailRoadType').innerText = data.badge;
    document.getElementById('detailRoadType').className = `road-badge status-${data.condition}`;
    document.getElementById('detailRoadName').innerText = data.name;
    document.getElementById('detailRoadLocation').innerText = data.location;
    
    const condVal = document.getElementById('detailRoadCondition');
    condVal.innerText = `${data.condition} (${data.conditionScore})`;
    condVal.className = `health-value score-${data.condition === 'excellent' || data.condition === 'good' ? 'good' : data.condition === 'fair' ? 'fair' : 'crit'}`;
    
    document.getElementById('detailRoadContractor').innerText = data.contractor;
    document.getElementById('detailRoadLastRelay').innerText = data.lastRelay;
    document.getElementById('detailRoadBudget').innerText = `${currentDB.currency}${data.budget.toFixed(2)} ${currentDB.currencyScale}`;
    document.getElementById('detailRoadSpent').innerText = `${currentDB.currency}${data.spent.toFixed(2)} ${currentDB.currencyScale}`;
    
    // Public verifying authorities assignment details
    document.getElementById('detailEngPhoto').src = currentDB.engineer.photo;
    document.getElementById('detailEngName').innerText = currentDB.engineer.name;
    document.getElementById('detailEngDept').innerText = currentDB.engineer.dept;
    document.getElementById('detailEngEmail').innerText = currentDB.engineer.email;
    
  } else if (type === 'incident') {
    document.getElementById('detailRoadType').innerText = 'INCIDENT';
    document.getElementById('detailRoadType').className = `road-badge status-crit`;
    document.getElementById('detailRoadName').innerText = data.title;
    document.getElementById('detailRoadLocation').innerText = data.location;
    
    const condVal = document.getElementById('detailRoadCondition');
    condVal.innerText = data.priority;
    condVal.className = `health-value score-${data.priorityClass}`;
    
    document.getElementById('detailRoadContractor').innerText = 'Emergency Dispatch Unit';
    document.getElementById('detailRoadLastRelay').innerText = data.date;
    document.getElementById('detailRoadBudget').innerText = 'Auditing Cost';
    document.getElementById('detailRoadSpent').innerText = 'Awaiting repair audit';
    
    // Verifying engineer details for routing verification
    document.getElementById('detailEngPhoto').src = currentDB.engineer.photo;
    document.getElementById('detailEngName').innerText = data.engineer || currentDB.engineer.name;
    document.getElementById('detailEngDept').innerText = currentDB.engineer.dept;
    document.getElementById('detailEngEmail').innerText = currentDB.engineer.email;
  }
  
  // Handle before/after slider for resolved incidents
  const repairSlider = document.getElementById('detailRepairSlider');
  if (type === 'incident' && data.status === 5) {
    if (repairSlider) {
      repairSlider.classList.remove('hidden');
      document.getElementById('imgBefore').src = data.imageUrl || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500&auto=format&fit=crop&q=80';
      document.getElementById('imgAfter').src = data.repairImageUrl || 'https://images.unsplash.com/photo-1594913785162-e6785b49eedb?w=500&auto=format&fit=crop&q=80';
      
      // Reset comparison slider to 50%
      const compSlider = document.getElementById('compSlider');
      if (compSlider) {
        compSlider.value = 50;
        document.getElementById('imgAfterClip').style.clipPath = 'inset(0% 0% 0% 50%)';
        document.getElementById('compSliderLine').style.left = '50%';
      }
    }
  } else {
    if (repairSlider) repairSlider.classList.add('hidden');
  }
  
  // Highlight targeted polyline on map by making it bold/glowing
  resetAllPolylineWeights();
  if (type === 'road') {
    const layer = state.renderedPolylines.find(p => p.getTooltip().getContent().includes(data.badge));
    if (layer) {
      layer.setStyle({ weight: 10, opacity: 1.0 });
    }
  }
}

function resetAllPolylineWeights() {
  state.renderedPolylines.forEach(p => {
    p.setStyle({ weight: 6, opacity: 0.85 });
  });
}

// --- Dynamic Visualizations (Chart.js Engine) ---
function initCharts() {
  const currentDB = DB[state.activeCountry];
  
  // 1. Dual Bar Chart: Budget Allocations vs Expenditures
  const labels = currentDB.roads.map(r => r.badge);
  const budgets = currentDB.roads.map(r => r.budget);
  const expenditures = currentDB.roads.map(r => r.spent);
  
  if (state.budgetChart) {
    state.budgetChart.destroy();
  }
  
  const ctx1 = document.getElementById('budgetChart').getContext('2d');
  state.budgetChart = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Allocated',
          data: budgets,
          backgroundColor: 'rgba(6, 182, 212, 0.55)',
          borderColor: 'rgba(6, 182, 212, 1)',
          borderWidth: 1.5,
          borderRadius: 4
        },
        {
          label: 'Spent',
          data: expenditures,
          backgroundColor: 'rgba(245, 158, 11, 0.55)',
          borderColor: 'rgba(245, 158, 11, 1)',
          borderWidth: 1.5,
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8', font: { family: 'Inter', size: 10 } } }
      },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 9 } }, grid: { display: false } },
        y: { ticks: { color: '#94a3b8', font: { size: 9 } }, grid: { color: 'rgba(255,255,255,0.05)' } }
      }
    }
  });
  
  // 2. Donut Chart: Capital Funding Sources Breakdown
  if (state.fundingChart) {
    state.fundingChart.destroy();
  }
  
  const ctx2 = document.getElementById('fundingChart').getContext('2d');
  
  let sourceLabels = ['Union/Federal Tax', 'Provincial/State Fund', 'Municipal Bonds', 'World Bank Dev Loan'];
  if (state.activeCountry === 'US') {
    sourceLabels = ['Federal Trust Fund', 'State DOT Allocation', 'SF Municipal Bonds', 'World Bank Loan (N/A)'];
  }
  
  state.fundingChart = new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: sourceLabels,
      datasets: [{
        data: currentDB.funding,
        backgroundColor: [
          'rgba(6, 182, 212, 0.65)',
          'rgba(168, 85, 247, 0.65)',
          'rgba(245, 158, 11, 0.65)',
          'rgba(16, 185, 129, 0.65)'
        ],
        borderColor: '#0d1426',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { color: '#94a3b8', font: { family: 'Inter', size: 9 } } }
      }
    }
  });
  
  // 3. Populate Contractor Leaderboard Table
  const tableBody = document.getElementById('contractorTableBody');
  tableBody.innerHTML = '';
  
  currentDB.contractors.forEach(c => {
    const row = document.createElement('tr');
    
    let qualityClass = 'excel';
    let qualityLabel = 'Excellent';
    if (c.quality === 'good') { qualityClass = 'good'; qualityLabel = 'Good'; }
    if (c.quality === 'fair') { qualityClass = 'fair'; qualityLabel = 'Fair'; }
    if (c.quality === 'critical') { qualityClass = 'crit'; qualityLabel = 'Deficient'; }
    
    row.innerHTML = `
      <td><strong>${c.name}</strong></td>
      <td>${c.projects} active</td>
      <td>${currentDB.currency}${c.budget} ${currentDB.currencyScale}</td>
      <td>
        <div class="contractor-rating-bar ${qualityClass}">
          <div class="bar-fill-track"><div class="bar-fill" style="width: ${c.qualityPct}%"></div></div>
          <span>${qualityLabel}</span>
        </div>
      </td>
      <td>${c.speed}</td>
      <td class="score-${qualityClass}">${c.score}/100</td>
    `;
    tableBody.appendChild(row);
  });
  
  // 4. Update Header and Tab Transparency statistics panel
  const totalSanctioned = currentDB.roads.reduce((acc, r) => acc + r.budget, 0);
  const totalSpent = currentDB.roads.reduce((acc, r) => acc + r.spent, 0);
  const utilization = (totalSpent / totalSanctioned) * 100;
  
  document.getElementById('headerStatBudget').innerText = `${currentDB.currency}${totalSanctioned.toFixed(0)}${currentDB.currencyScale}`;
  
  document.getElementById('transTotalSanctioned').innerText = `${currentDB.currency}${totalSanctioned.toFixed(1)} ${currentDB.currencyScale}`;
  document.getElementById('transTotalSpent').innerText = `${currentDB.currency}${totalSpent.toFixed(1)} ${currentDB.currencyScale}`;
  document.getElementById('transUtilization').innerText = `${utilization.toFixed(1)}%`;
}

// --- AI Chatbot Service ("Roadie") ---
function handleChatbotMessage() {
  const chatInput = document.getElementById('chatInput');
  const message = chatInput.value.trim();
  if (!message) return;
  
  appendMessage('user', message);
  chatInput.value = '';
  
  // Simulated thinking delay
  setTimeout(() => {
    processChatResponse(message);
  }, 1000);
}

function appendMessage(sender, text) {
  const container = document.getElementById('chatMessages');
  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-msg ${sender}`;
  msgDiv.innerHTML = `<div class="msg-bubble">${text}</div>`;
  container.appendChild(msgDiv);
  container.scrollTop = container.scrollHeight;
}

function processChatResponse(query) {
  const lQuery = query.toLowerCase();
  const currentDB = DB[state.activeCountry];
  
  // 1. Search for road match (E.g. "NH-48", "SR-1", "I-80")
  let roadMatch = null;
  currentDB.roads.forEach(r => {
    if (lQuery.includes(r.badge.toLowerCase()) || lQuery.includes(r.name.toLowerCase())) {
      roadMatch = r;
    }
  });
  
  if (roadMatch) {
    let reply = `🔍 <strong>Found ledger matching ${roadMatch.badge} (${roadMatch.name}):</strong><br><br>`;
    reply += `&bull; <strong>Condition Index:</strong> ${roadMatch.conditionScore} (${roadMatch.condition})<br>`;
    reply += `&bull; <strong>Allocated Capital:</strong> ${currentDB.currency}${roadMatch.budget} ${currentDB.currencyScale}<br>`;
    reply += `&bull; <strong>Expended Balance:</strong> ${currentDB.currency}${roadMatch.spent} ${currentDB.currencyScale}<br>`;
    reply += `&bull; <strong>Assigned Enterprise:</strong> ${roadMatch.contractor}<br><br>`;
    reply += `<button class="btn btn-secondary btn-sm" onclick="zoomToElement('road', '${roadMatch.id}')"><i class="fa-solid fa-crosshairs"></i> Fly to Map Overlay</button>`;
    
    appendMessage('agent', reply);
    return;
  }
  
  // 2. Search for contractor query
  let contractorMatch = null;
  currentDB.contractors.forEach(c => {
    if (lQuery.includes(c.name.toLowerCase()) || lQuery.includes('contractor')) {
      if (lQuery.includes(c.name.toLowerCase()) || !contractorMatch) {
        contractorMatch = c;
      }
    }
  });
  
  if (contractorMatch && lQuery.includes(contractorMatch.name.toLowerCase())) {
    let reply = `👷 <strong>Accountability Audits: ${contractorMatch.name}</strong><br><br>`;
    reply += `&bull; <strong>Active Public Work:</strong> ${contractorMatch.projects} routes<br>`;
    reply += `&bull; <strong>Cumulated Budgets:</strong> ${currentDB.currency}${contractorMatch.budget} ${currentDB.currencyScale}<br>`;
    reply += `&bull; <strong>Verifiable Quality Index:</strong> ${contractorMatch.qualityPct}% (${contractorMatch.quality})<br>`;
    reply += `&bull; <strong>Auditor Performance Index:</strong> <strong>${contractorMatch.score}/100</strong>`;
    
    appendMessage('agent', reply);
    return;
  }
  
  // 3. Budgets & General Transparency
  if (lQuery.includes('budget') || lQuery.includes('spending') || lQuery.includes('spent') || lQuery.includes('funding')) {
    const totalSanctioned = currentDB.roads.reduce((acc, r) => acc + r.budget, 0);
    const totalSpent = currentDB.roads.reduce((acc, r) => acc + r.spent, 0);
    const utilization = (totalSpent / totalSanctioned) * 100;
    
    let reply = `💰 <strong>Consolidated Ledger Summary: ${currentDB.countryName}</strong><br><br>`;
    reply += `&bull; <strong>Total Sanctioned Capital:</strong> ${currentDB.currency}${totalSanctioned.toFixed(1)} ${currentDB.currencyScale}<br>`;
    reply += `&bull; <strong>Audited Disbursals:</strong> ${currentDB.currency}${totalSpent.toFixed(1)} ${currentDB.currencyScale}<br>`;
    reply += `&bull; <strong>Actual Utilization Rate:</strong> ${utilization.toFixed(1)}%<br><br>`;
    reply += `We track direct distributions from Federal Trust Grants, World Bank Develop Funds, and Municipal Bond sources. Click on the <strong>Transparency Ledger</strong> tab above for advanced charts.`;
    
    appendMessage('agent', reply);
    return;
  }
  
  // 4. Complaint routing details
  if (lQuery.includes('routing') || lQuery.includes('routing work') || lQuery.includes('engineer') || lQuery.includes('authority')) {
    let reply = `⚙️ <strong>Smart Dispatch Jurisdiction Routing System</strong><br><br>`;
    reply += `Every incident is cross-referenced using coordinate GIS polygon checks against local highways. We automatically locate the official division responsible:<br><br>`;
    reply += `&bull; <strong>Assigned Executive in this Area:</strong> ${currentDB.engineer.name}<br>`;
    reply += `&bull; <strong>Jurisdiction:</strong> ${currentDB.engineer.dept}<br>`;
    reply += `&bull; <strong>Direct Communications:</strong> ${currentDB.engineer.email}<br><br>`;
    reply += `File a photo under <strong>AI Scan & Report</strong> to trigger automated CV severity extraction and official routing.`;
    
    appendMessage('agent', reply);
    return;
  }
  
  // 5. Fallback Responses
  let reply = `🤖 I have received your inquiry. I can perform real-time checks on:`;
  reply += `<ul>`;
  currentDB.roads.forEach(r => {
    reply += `<li>Road health indices on <strong>${r.badge}</strong></li>`;
  });
  reply += `<li>Contractor evaluations for <strong>${currentDB.contractors[0].name}</strong></li>`;
  reply += `<li>Consolidated budget sources and expenditures.</li>`;
  reply += `</ul>`;
  reply += `Please provide details or select a suggestion chip below.`;
  
  appendMessage('agent', reply);
}

// Global scope helper for chatbot action zoom
window.zoomToElement = function(type, id) {
  const currentDB = DB[state.activeCountry];
  if (type === 'road') {
    const road = currentDB.roads.find(r => r.id === id);
    if (road) {
      const bounds = L.latLngBounds(road.coords);
      state.map.fitBounds(bounds, { padding: [50, 50] });
      inspectElement('road', road);
    }
  }
};

// --- AI Computer Vision Simulation Hub ---
function handleImageUpload(inputSource) {
  const previewBox = document.getElementById('previewBox');
  const dropzoneText = document.getElementById('dropzoneText');
  const previewImg = document.getElementById('previewImg');
  const boundingBox = document.getElementById('boundingBox');
  const laserScanner = document.getElementById('laserScanner');
  
  // Clear any existing dynamic bounding boxes from a previous upload
  document.querySelectorAll('.dynamic-bounding-box').forEach(el => el.remove());
  
  dropzoneText.classList.add('hidden');
  previewBox.classList.remove('hidden');
  previewBox.classList.add('scanning');
  boundingBox.classList.add('hidden');
  
  // Disable submit while scanning is in progress
  document.getElementById('btnSubmitReport').disabled = true;

  if (inputSource instanceof File) {
    // Path A: Real File Upload to FastAPI Backend
    const reader = new FileReader();
    reader.onload = function(e) {
      previewImg.src = e.target.result;
    };
    reader.readAsDataURL(inputSource);
    
    // Prepare form data
    const formData = new FormData();
    formData.append('file', inputSource);
    
    // Dispatch query to FastAPI ML Server
    fetch(`${BACKEND_URL}/api/detect`, {
      method: 'POST',
      body: formData
    })
    .then(res => {
      if (!res.ok) throw new Error('Inference server error: ' + res.statusText);
      return res.json();
    })
    .then(data => {
      // Complete scanning animation
      previewBox.classList.remove('scanning');
      
      if (data.success && data.all_detections && data.all_detections.length > 0) {
        // Draw all detected bounding boxes
        data.all_detections.forEach(det => {
          const boxDiv = document.createElement('div');
          boxDiv.className = 'ai-bounding-box dynamic-bounding-box';
          boxDiv.style.top = det.box.top;
          boxDiv.style.left = det.box.left;
          boxDiv.style.width = det.box.width;
          boxDiv.style.height = det.box.height;
          boxDiv.style.borderColor = det.priorityClass === 'crit' ? 'var(--color-crit)' : det.priorityClass === 'high' ? 'var(--color-warning)' : 'var(--color-primary)';
          
          const labelSpan = document.createElement('span');
          labelSpan.className = 'box-label';
          labelSpan.innerText = det.label;
          labelSpan.style.backgroundColor = det.priorityClass === 'crit' ? 'var(--color-crit)' : det.priorityClass === 'high' ? 'var(--color-warning)' : 'var(--color-primary)';
          
          boxDiv.appendChild(labelSpan);
          previewBox.appendChild(boxDiv);
        });
        
        // Auto populate official form fields based on the primary detection
        const primary = data.primary;
        document.getElementById('frmCategory').value = primary.category;
        document.getElementById('frmSeverity').value = primary.severity;
        
        const priorityBadge = document.getElementById('priorityBadge');
        priorityBadge.innerText = primary.priority;
        priorityBadge.className = `priority-badge-input ${primary.priorityClass}`;
        
        // Autofill localized coordinates close to central area
        const center = DB[state.activeCountry].center;
        const offsetLat = (Math.random() - 0.5) * 0.03;
        const offsetLng = (Math.random() - 0.5) * 0.03;
        const reportLat = center[0] + offsetLat;
        const reportLng = center[1] + offsetLng;
        document.getElementById('frmGPS').value = `${reportLat.toFixed(5)}, ${reportLng.toFixed(5)}`;
        
        // Pre-select related road
        const roads = DB[state.activeCountry].roads;
        const roadSelector = document.getElementById('frmRoadSelect');
        roadSelector.value = roads[Math.floor(Math.random() * roads.length)].id;
        
        // Trigger jurisdiction routing visualization
        const routingCard = document.getElementById('routingAlertCard');
        const currentDB = DB[state.activeCountry];
        document.getElementById('routeTargetDept').innerText = currentDB.engineer.dept;
        document.getElementById('routeTargetEng').innerText = currentDB.engineer.name;
        routingCard.classList.remove('hidden');
        
        // Enable submissions
        document.getElementById('btnSubmitReport').disabled = false;
        
        dispatchNotification('success', `AI Scanner: Identified ${data.all_detections.length} road structural features.`);
      }
    })
    .catch(err => {
      console.warn('⚠️ FastAPI backend offline. Falling back to local neural simulation. Error:', err);
      dispatchNotification('warning', 'ML Server offline. Falling back to local neural simulator.');
      
      // Determine simulated defect category based on filename keywords if possible
      let guessedType = 'pothole';
      const name = inputSource.name.toLowerCase();
      if (name.includes('crack') || name.includes('fissure') || name.includes('split')) guessedType = 'crack';
      else if (name.includes('water') || name.includes('flood') || name.includes('drain')) guessedType = 'water';
      else if (name.includes('lane') || name.includes('marking') || name.includes('sign')) guessedType = 'lane';
      else {
        const types = ['pothole', 'crack', 'water', 'lane'];
        guessedType = types[Math.floor(Math.random() * types.length)];
      }
      
      // Run the simulation mock
      runSimulationMock(guessedType);
    });
  } else {
    // Path B: General Simulation Trigger (for Suggestion chips or samples)
    const type = inputSource;
    if (type === 'pothole') previewImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23334155"/><ellipse cx="150" cy="100" rx="60" ry="30" fill="%230f172a" stroke="%23f43f5e" stroke-width="3"/></svg>';
    if (type === 'crack') previewImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23334155"/><path d="M40 100 L90 80 L150 120 L210 50 L260 150" stroke="%23eab308" stroke-width="4" fill="none"/></svg>';
    if (type === 'water') previewImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23334155"/><rect y="100" width="300" height="100" fill="%230284c7" opacity="0.8"/></svg>';
    if (type === 'lane') previewImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23334155"/><line x1="50" y1="100" x2="120" y2="100" stroke="%23e2e8f0" stroke-dasharray="8" stroke-width="8"/><line x1="180" y1="100" x2="250" y2="100" stroke="%23e2e8f0" opacity="0.4" stroke-width="8"/></svg>';
    
    runSimulationMock(type);
  }
}

function runSimulationMock(type) {
  const previewBox = document.getElementById('previewBox');
  const boundingBox = document.getElementById('boundingBox');
  
  setTimeout(() => {
    // End scanning sequence and show bounding boxes
    previewBox.classList.remove('scanning');
    
    const template = SCAN_TEMPLATES[type];
    boundingBox.style.top = template.box.top;
    boundingBox.style.left = template.box.left;
    boundingBox.style.width = template.box.width;
    boundingBox.style.height = template.box.height;
    boundingBox.style.borderColor = template.priorityClass === 'crit' ? 'var(--color-crit)' : template.priorityClass === 'high' ? 'var(--color-warning)' : 'var(--color-primary)';
    
    document.getElementById('boxLabel').innerText = template.label;
    document.getElementById('boxLabel').style.backgroundColor = template.priorityClass === 'crit' ? 'var(--color-crit)' : template.priorityClass === 'high' ? 'var(--color-warning)' : 'var(--color-primary)';
    boundingBox.classList.remove('hidden');
    
    // Auto populate the official form inputs
    document.getElementById('frmCategory').value = template.category;
    document.getElementById('frmSeverity').value = template.severity;
    
    const priorityBadge = document.getElementById('priorityBadge');
    priorityBadge.innerText = template.priority;
    priorityBadge.className = `priority-badge-input ${template.priorityClass}`;
    
    // Autofill localized coordinates close to central area
    const center = DB[state.activeCountry].center;
    const offsetLat = (Math.random() - 0.5) * 0.05;
    const offsetLng = (Math.random() - 0.5) * 0.05;
    const reportLat = center[0] + offsetLat;
    const reportLng = center[1] + offsetLng;
    document.getElementById('frmGPS').value = `${reportLat.toFixed(5)}, ${reportLng.toFixed(5)}`;
    
    // Pre-select related road
    const roads = DB[state.activeCountry].roads;
    const roadSelector = document.getElementById('frmRoadSelect');
    roadSelector.value = roads[Math.floor(Math.random() * roads.length)].id;
    
    // Trigger jurisdiction routing visualization
    const routingCard = document.getElementById('routingAlertCard');
    const currentDB = DB[state.activeCountry];
    document.getElementById('routeTargetDept').innerText = currentDB.engineer.dept;
    document.getElementById('routeTargetEng').innerText = currentDB.engineer.name;
    routingCard.classList.remove('hidden');
    
    // Enable submissions
    document.getElementById('btnSubmitReport').disabled = false;
  }, 2200);
}

// --- Submit Incident Form & Routing Engine ---
function handleComplaintSubmission(e) {
  e.preventDefault();
  
  const category = document.getElementById('frmCategory').value;
  const severity = document.getElementById('frmSeverity').value;
  const roadId = document.getElementById('frmRoadSelect').value;
  const gpsCoords = document.getElementById('frmGPS').value.split(',');
  const lat = parseFloat(gpsCoords[0]);
  const lng = parseFloat(gpsCoords[1]);
  const description = document.getElementById('frmDescription').value || 'Citizen incident filed via online scanner.';
  
  const currentDB = DB[state.activeCountry];
  const linkedRoad = currentDB.roads.find(r => r.id === roadId);
  const priorityText = document.getElementById('priorityBadge').innerText;
  
  let priorityClass = 'med';
  if (priorityText === 'CRITICAL') priorityClass = 'crit';
  if (priorityText === 'HIGH') priorityClass = 'high';
  if (priorityText === 'LOW') priorityClass = 'low';
  
  const idNum = Math.floor(Math.random() * 900) + 100;
  const newReport = {
    id: `RW-${idNum}`,
    title: `${category} reported on ${linkedRoad ? linkedRoad.badge : 'Local Route'}`,
    location: linkedRoad ? `${linkedRoad.badge} - Segment ${Math.floor(Math.random()*4)+1}` : 'Local Route',
    desc: description,
    category: category,
    priority: priorityText,
    priorityClass: priorityClass,
    status: 1, // 1: Reported, 2: Routed, 3: Assigned, 4: In Progress, 5: Resolved
    statusText: 'Reported',
    date: 'Just now',
    latlng: [lat, lng],
    country: state.activeCountry,
    engineer: currentDB.engineer.name
  };
  
  if (state.isOnline) {
    // 1. Process Online Submission
    state.activeIncidents.push(newReport);
    renderIncidentMarkers();
    
    // Add to Active Incident Trackers
    appendIncidentToStack(newReport);
    
    // Dispatch system banner notification
    dispatchNotification('info', `Incident Filed: Auto-routed to ${currentDB.engineer.name}`);
    
    // Visual alerts
    alertSuccess('Incident Filed Successfully', `Complaint ${newReport.id} routed dynamically to division engineer's dispatch queue.`);
    
    // Navigate to Sync & Outbox tab
    document.querySelector('.tab-btn[data-tab="tabSync"]').click();
  } else {
    // 2. Process Offline Caching
    state.offlineQueue.push(newReport);
    saveOfflineQueueToStorage();
    updateOfflineSyncBadge();
    
    alertWarning('Offline Mode: Complaint Cached', 'Network connectivity unavailable. Incident safely stored in local browser drafts outbox. Syncing will activate upon connection recovery.');
    
    // Render offline item card inside queue
    renderOfflineQueueItems();
    
    // Switch to Sync & Outbox tab to show local queue
    document.querySelector('.tab-btn[data-tab="tabSync"]').click();
  }
  
  resetReportingWizard();
}

function resetReportingWizard() {
  document.getElementById('complaintForm').reset();
  document.getElementById('dropzoneText').classList.remove('hidden');
  document.getElementById('previewBox').classList.add('hidden');
  document.getElementById('boundingBox').classList.add('hidden');
  
  // Clear any dynamically created bounding boxes
  document.querySelectorAll('.dynamic-bounding-box').forEach(el => el.remove());
  
  document.getElementById('routingAlertCard').classList.add('hidden');
  document.getElementById('btnSubmitReport').disabled = true;
  
  const priorityBadge = document.getElementById('priorityBadge');
  priorityBadge.innerText = 'AWAITING SCAN';
  priorityBadge.className = 'priority-badge-input';
}

function appendIncidentToStack(inc) {
  const container = document.getElementById('incidentsStack');
  
  // Clear empty state if present
  const empty = container.querySelector('.empty-state-card');
  if (empty) empty.remove();
  
  const card = document.createElement('div');
  card.className = `incident-report-card shadow-sm`;
  card.id = `card-${inc.id}`;
  
  // Set done state for tracks depending on progress level
  const s1 = inc.status >= 1 ? 'done' : '';
  const s2 = inc.status >= 2 ? 'done' : '';
  const s3 = inc.status >= 3 ? 'done' : '';
  const s4 = inc.status >= 4 ? 'done' : '';
  const s5 = inc.status >= 5 ? 'done' : '';
  
  // Line filling progress width
  let fillClass = 'stage-1';
  if (inc.status === 2) fillClass = 'stage-2';
  if (inc.status === 3) fillClass = 'stage-3';
  if (inc.status === 4) fillClass = 'stage-4';
  if (inc.status === 5) fillClass = 'stage-5';
  
  card.innerHTML = `
    <div class="incident-card-top">
      <div class="incident-info-box">
        <h5>#${inc.id}: ${inc.title}</h5>
        <span><i class="fa-solid fa-map-pin"></i> ${inc.location} &bull; ${inc.date}</span>
      </div>
      <span class="priority-chip ${inc.priorityClass}">${inc.priority}</span>
    </div>
    <p class="incident-card-desc">${inc.desc}</p>
    
    <div class="incident-track-flow">
      <div class="track-connector-line ${fillClass}"></div>
      <div class="track-step ${s1}">
        <span class="step-node"></span>
        <span class="step-name">Reported</span>
      </div>
      <div class="track-step ${s2}">
        <span class="step-node"></span>
        <span class="step-name">Routed</span>
      </div>
      <div class="track-step ${s3}">
        <span class="step-node"></span>
        <span class="step-name">Assigned</span>
      </div>
      <div class="track-step ${s4}">
        <span class="step-node"></span>
        <span class="step-name">Repairing</span>
      </div>
      <div class="track-step ${s5}">
        <span class="step-node"></span>
        <span class="step-name">Audited</span>
      </div>
    </div>
    
    <!-- Action to simulate progressive tracking states for testing -->
    <div class="dev-action-row" style="margin-top: 10px; display: flex; gap: 8px; justify-content: flex-end;">
      <button class="btn btn-secondary btn-sm" onclick="advanceIncidentStatus('${inc.id}')" style="padding: 3px 8px; font-size: 0.65rem;">
        <i class="fa-solid fa-square-caret-up"></i> Move Status Step
      </button>
    </div>
  `;
  
  // Insert at top of vertical stack
  container.insertBefore(card, container.firstChild);
  
  // Update totals
  updateIncidentTotals();
}

window.advanceIncidentStatus = function(id) {
  let inc = state.activeIncidents.find(i => i.id === id);
  const currentDB = DB[state.activeCountry];
  
  if (!inc) {
    // Check inside local DB mock incident list
    inc = currentDB.activeIncidents.find(i => i.id === id);
  }
  
  if (inc) {
    if (inc.status < 5) {
      inc.status++;
      if (inc.status === 2) {
        inc.statusText = 'Routed';
        dispatchNotification('info', `Incident ${inc.id} routed officially to ${inc.engineer}.`);
      }
      if (inc.status === 3) {
        inc.statusText = 'Assigned';
        dispatchNotification('success', `Engineer approved and assigned contractor for ${inc.id}.`);
      }
      if (inc.status === 4) {
        inc.statusText = 'In Progress';
        dispatchNotification('warning', `Contractor launched repair crews on ${inc.location}.`);
      }
      if (inc.status === 5) {
        inc.statusText = 'Audited';
        dispatchNotification('success', `Repair audit approved for ${inc.id}. Health records updated.`);
        // Upgrade road condition on map!
        simulateRoadRepairUpgrade(inc.latlng);
      }
      
      // Re-populate incidents stack
      loadActiveIncidentsStack();
      renderIncidentMarkers();
    }
  }
};

function simulateRoadRepairUpgrade(latlng) {
  const currentDB = DB[state.activeCountry];
  // Find closest road coordinates matching incident location and upgrade its condition
  let closestRoad = null;
  let minDist = 99999;
  
  currentDB.roads.forEach(r => {
    r.coords.forEach(coord => {
      const dist = Math.sqrt(Math.pow(coord[0]-latlng[0], 2) + Math.pow(coord[1]-latlng[1], 2));
      if (dist < minDist) {
        minDist = dist;
        closestRoad = r;
      }
    });
  });
  
  if (closestRoad && closestRoad.condition !== 'excellent') {
    closestRoad.condition = 'excellent';
    closestRoad.conditionScore = '98%';
    
    // Clear and redraw map
    initMap();
    initCharts();
    inspectElement('road', closestRoad);
    
    dispatchNotification('success', `Infrastructure ledger updated: ${closestRoad.badge} marked EXCELLENT.`);
  }
}

function updateIncidentTotals() {
  const currentDB = DB[state.activeCountry];
  const count = currentDB.activeIncidents.length + state.activeIncidents.filter(i => i.country === state.activeCountry).length;
  document.getElementById('activeIncidentsCount').innerText = `${count} Active`;
}

function loadActiveIncidentsStack() {
  const container = document.getElementById('incidentsStack');
  container.innerHTML = '';
  
  const currentDB = DB[state.activeCountry];
  const allIncidents = [...currentDB.activeIncidents, ...state.activeIncidents.filter(inc => inc.country === state.activeCountry)];
  
  if (allIncidents.length === 0) {
    container.innerHTML = `<div class="empty-state-card" style="text-align: center; color: var(--text-muted); padding: 30px 10px;">
      <i class="fa-solid fa-folder-open" style="font-size: 2rem; opacity: 0.3; margin-bottom: 8px;"></i>
      <p>No active incidents flagged in this jurisdiction.</p>
    </div>`;
    return;
  }
  
  // Render in reverse chronological order
  allIncidents.slice().reverse().forEach(inc => {
    appendIncidentToStack(inc);
  });
}

// --- Offline Outbox Management ---
function saveOfflineQueueToStorage() {
  localStorage.setItem('rw_offline_queue', JSON.stringify(state.offlineQueue));
}

function loadOfflineQueueFromStorage() {
  const stored = localStorage.getItem('rw_offline_queue');
  if (stored) {
    state.offlineQueue = JSON.parse(stored);
  }
  updateOfflineSyncBadge();
  renderOfflineQueueItems();
}

function updateOfflineSyncBadge() {
  const badge = document.getElementById('syncCountBadge');
  const count = state.offlineQueue.length;
  
  if (count > 0) {
    badge.innerText = count;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function renderOfflineQueueItems() {
  const container = document.getElementById('queueListContainer');
  const emptyCard = document.getElementById('queueListEmpty');
  
  if (state.offlineQueue.length === 0) {
    container.classList.add('hidden');
    emptyCard.classList.remove('hidden');
    document.getElementById('btnSyncTrigger').disabled = true;
    return;
  }
  
  emptyCard.classList.add('hidden');
  container.classList.remove('hidden');
  container.innerHTML = '';
  document.getElementById('btnSyncTrigger').disabled = !state.isOnline;
  
  state.offlineQueue.forEach((inc, idx) => {
    const card = document.createElement('div');
    card.className = 'queue-item shadow-sm';
    card.innerHTML = `
      <div class="queue-item-meta">
        <h5>${inc.title}</h5>
        <p><i class="fa-solid fa-wifi"></i> Outbox Cached &bull; Country: ${inc.country}</p>
      </div>
      <span class="queue-item-tag">AWAITING SYNC</span>
    `;
    container.appendChild(card);
  });
}

function handleOfflineSync() {
  if (!state.isOnline || state.offlineQueue.length === 0) return;
  
  const syncBtn = document.getElementById('btnSyncTrigger');
  syncBtn.disabled = true;
  syncBtn.innerHTML = `<i class="fa-solid fa-arrows-spin spin"></i> Uploading Packets...`;
  
  // Simulation: Show loading overlays
  setTimeout(() => {
    // 1. Move cached items to main state
    state.offlineQueue.forEach(inc => {
      inc.status = 2; // Auto routes to Routed
      inc.statusText = 'Routed';
      inc.date = 'Synced just now';
      state.activeIncidents.push(inc);
    });
    
    // Populate modal item checklist
    const modalList = document.getElementById('modalSyncList');
    modalList.innerHTML = '';
    state.offlineQueue.forEach(inc => {
      const item = document.createElement('div');
      item.className = 'sync-modal-item';
      item.innerHTML = `<span>✔ ${inc.id}</span><span>Routed to ${inc.engineer}</span>`;
      modalList.appendChild(item);
    });
    
    // Clear outbox
    const syncedCount = state.offlineQueue.length;
    state.offlineQueue = [];
    saveOfflineQueueToStorage();
    updateOfflineSyncBadge();
    renderOfflineQueueItems();
    
    // Redraw GIS pins & lists
    renderIncidentMarkers();
    loadActiveIncidentsStack();
    
    // Trigger Success sound & Modal
    document.getElementById('syncModal').classList.remove('hidden');
    
    // Reset button
    syncBtn.innerHTML = `<i class="fa-solid fa-arrows-spin"></i> Trigger Sync Manual`;
    dispatchNotification('success', `Cloud Database Sync complete. ${syncedCount} incidents dispatched.`);
    
  }, 2200);
}

// --- Top Notification Hub Dispatcher ---
function dispatchNotification(type, message) {
  const list = document.getElementById('notiList');
  const badge = document.getElementById('notiBadge');
  
  const item = document.createElement('div');
  item.className = `noti-item ${type}`;
  
  let icon = 'fa-paper-plane';
  if (type === 'success') icon = 'fa-circle-check';
  if (type === 'warning') icon = 'fa-triangle-exclamation';
  if (type === 'info') icon = 'fa-circle-info';
  
  item.innerHTML = `
    <div class="noti-icon"><i class="fa-solid ${icon}"></i></div>
    <div class="noti-body">
      <p>${message}</p>
      <span>Just now</span>
    </div>
  `;
  
  // Insert at top of bell dropdown list
  if (list) {
    if (list.innerHTML.includes("No new alerts")) {
      list.innerHTML = '';
    }
    list.insertBefore(item, list.firstChild);
  }
  
  // Update bell badge count
  if (badge) {
    const currentCount = parseInt(badge.innerText) || 0;
    badge.innerText = currentCount + 1;
    badge.classList.remove('hidden');
  }

  // Create active floating toast popup on screen
  const toastContainer = document.getElementById('toastContainer');
  if (toastContainer) {
    const toast = document.createElement('div');
    toast.className = `floating-toast ${type}`;
    
    toast.innerHTML = `
      <i class="fa-solid ${icon}"></i>
      <div style="flex-grow: 1; padding-right: 10px; line-height: 1.3;">${message}</div>
      <div class="toast-progress"></div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Animate progress bar shrinking
    const progress = toast.querySelector('.toast-progress');
    if (progress) {
      progress.animate([
        { width: '100%' },
        { width: '0%' }
      ], {
        duration: 3500,
        easing: 'linear'
      });
    }
    
    // Automatic removal with exit slide
    setTimeout(() => {
      toast.style.animation = 'toast-slide-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3500);
  }
}

// --- Popups Dialogs / Helpers ---
function alertSuccess(title, text) {
  dispatchNotification('success', `${title}: ${text}`);
}

function alertWarning(title, text) {
  dispatchNotification('warning', `${title}: ${text}`);
}

// --- Global UI Listeners Setup ---
function setupEventListeners() {
  
  // 1. Tab switching logic
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      document.getElementById(tabId).classList.add('active');
      
      // Chart refresh if transparency tab active
      if (tabId === 'tabTransparency') {
        setTimeout(() => {
          initCharts();
        }, 100);
      }
    });
  });
  
  // 2. Country switcher logic
  document.getElementById('countrySelect').addEventListener('change', (e) => {
    state.activeCountry = e.target.value;
    
    // Visual indicators
    const currentDB = DB[state.activeCountry];
    document.getElementById('headerStatCoverage').innerText = currentDB.countryName;
    
    // Clear inspection details panel
    document.getElementById('roadDetailsEmpty').classList.remove('hidden');
    document.getElementById('roadDetailsFilled').classList.add('hidden');
    resetAllPolylineWeights();
    
    // Reload components
    initMap();
    initCharts();
    loadActiveIncidentsStack();
    renderOfflineQueueItems();
    
    // Update road list selector inside report wizard
    loadRoadSelectorOptions();
    
    // roadie introduces country specialist details
    appendMessage('system', `🗺️ Switched Jurisdiction Sector to <strong>${currentDB.countryName}</strong>`);
    appendMessage('agent', `I am now synced with the public ledger database of the <strong>${currentDB.countryName}</strong> highway networks. Ask me any local contractor or budget details!`);
  });
  
  // 3. Network connection status simulator switch
  document.getElementById('networkToggle').addEventListener('change', (e) => {
    state.isOnline = e.target.checked;
    
    const banner = document.getElementById('offlineBanner');
    const connText = document.getElementById('connectionText');
    const syncText = document.getElementById('syncPageConnection');
    
    if (state.isOnline) {
      banner.classList.remove('active');
      connText.innerText = 'ONLINE';
      connText.className = 'toggle-status-label online';
      
      syncText.className = 'sync-status-indicator online';
      syncText.innerHTML = `<div class="sync-pulse"></div><span>ONLINE CONNECTION RESTORED</span>`;
      
      // Trigger automatic sync if cache drafts exist
      if (state.offlineQueue.length > 0) {
        dispatchNotification('warning', 'Network connection recovered. Auto outbox sync starting...');
        setTimeout(() => {
          handleOfflineSync();
        }, 1500);
      }
    } else {
      banner.classList.add('active');
      connText.innerText = 'OFFLINE';
      connText.className = 'toggle-status-label offline';
      
      syncText.className = 'sync-status-indicator offline';
      syncText.innerHTML = `<div class="sync-pulse"></div><span>OFFLINE CACHE RECORDING</span>`;
      dispatchNotification('warning', 'Running in low-network simulator. Incident uploads will cache locally.');
    }
    
    // Refresh Outbox sync page items
    renderOfflineQueueItems();
  });
  
  // 4. Notifications Menu active toggle
  const notiBell = document.getElementById('notificationTrigger');
  const notiMenu = document.getElementById('notiDropdown');
  
  notiBell.addEventListener('click', (e) => {
    e.stopPropagation();
    notiMenu.classList.toggle('active');
  });
  
  document.addEventListener('click', () => {
    notiMenu.classList.remove('active');
  });
  
  notiMenu.addEventListener('click', (e) => {
    e.stopPropagation();
  });
  
  document.querySelector('.mark-read').addEventListener('click', () => {
    document.getElementById('notiBadge').innerText = '0';
    document.getElementById('notiBadge').classList.add('hidden');
    document.getElementById('notiList').innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 20px;">No new alerts.</div>`;
  });
  
  // 5. Chatbot Send listeners
  document.getElementById('btnSendChat').addEventListener('click', handleChatbotMessage);
  document.getElementById('chatInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleChatbotMessage();
  });
  
  // Clear chat
  document.getElementById('btnClearChat').addEventListener('click', () => {
    document.getElementById('chatMessages').innerHTML = `
      <div class="chat-msg system"><div class="msg-bubble"><p>Chat history cleared successfully.</p></div></div>
      <div class="chat-msg agent"><div class="msg-bubble"><p>How can I assist you with road transparency audits today?</p></div></div>
    `;
  });
  
  // Suggesstion chips listeners
  document.querySelectorAll('.suggest-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-query');
      document.getElementById('chatInput').value = q;
      handleChatbotMessage();
    });
  });
  
  // 6. AI Scan selector thumbnails listeners
  document.querySelectorAll('.sample-item').forEach(item => {
    item.addEventListener('click', () => {
      const type = item.getAttribute('data-type');
      handleImageUpload(type);
    });
  });
  
  // File drag & drop simulator trigger
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('fileInput');
  
  dropzone.addEventListener('click', () => {
    fileInput.click();
  });
  
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
      handleImageUpload(fileInput.files[0]);
    }
  });
  
  // Drag & Drop interactive events
  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.style.borderColor = 'var(--color-primary)';
      dropzone.style.background = 'rgba(6, 182, 212, 0.04)';
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.style.borderColor = '';
      dropzone.style.background = '';
    }, false);
  });

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
      handleImageUpload(files[0]);
    }
  });
  
  // 7. Submit form handler
  document.getElementById('complaintForm').addEventListener('submit', handleComplaintSubmission);
  
  // 8. Manual Sync drawer trigger
  document.getElementById('btnSyncTrigger').addEventListener('click', handleOfflineSync);
  
  // 9. Close sync success modal
  document.getElementById('btnDismissModal').addEventListener('click', () => {
    document.getElementById('syncModal').classList.add('hidden');
  });
  
  // 10. Contact Engineer Inquiry simulator button
  const btnContactEng = document.getElementById('btnContactEng');
  if (btnContactEng) {
    btnContactEng.addEventListener('click', () => {
      const engName = document.getElementById('detailEngName').innerText;
      const engEmail = document.getElementById('detailEngEmail').innerText;
      
      alertSuccess('Inquiry Dispatched', `Direct verification dispatch email successfully queued to ${engName} (${engEmail}). Response logs will map under incident trackers.`);
    });
  }

  // ==========================================================================
  // Premium Features - Listeners Additions (NEW)
  // ==========================================================================
  
  // A. Role Selector
  const roleSelect = document.getElementById('roleSelect');
  if (roleSelect) {
    roleSelect.addEventListener('change', (e) => {
      state.activeRole = e.target.value;
      updateActiveRole();
    });
  }

  // B. Before & After Range Slider Input
  const compSlider = document.getElementById('compSlider');
  if (compSlider) {
    compSlider.addEventListener('input', (e) => {
      const val = e.target.value;
      const clip = document.getElementById('imgAfterClip');
      const line = document.getElementById('compSliderLine');
      if (clip) clip.style.clipPath = `inset(0% 0% 0% ${val}%)`;
      if (line) line.style.left = `${val}%`;
    });
  }

  // C. Map Layers Switcher
  const btnDark = document.getElementById('btnLayerDark');
  const btnSat = document.getElementById('btnLayerSat');
  const btnHeat = document.getElementById('btnLayerHeat');
  
  if (btnDark) btnDark.addEventListener('click', () => toggleMapLayer('dark'));
  if (btnSat) btnSat.addEventListener('click', () => toggleMapLayer('satellite'));
  if (btnHeat) btnHeat.addEventListener('click', () => {
    state.showHeatmap = !state.showHeatmap;
    btnHeat.classList.toggle('active', state.showHeatmap);
    redrawHeatmap();
  });

  // D. Climate & Traffic Stress Simulator Buttons
  const btnMonsoon = document.getElementById('btnStressMonsoon');
  const btnFreight = document.getElementById('btnStressFreight');
  const btnMaterials = document.getElementById('btnStressMaterials');
  
  if (btnMonsoon) btnMonsoon.addEventListener('click', () => simulateStress('monsoon'));
  if (btnFreight) btnFreight.addEventListener('click', () => simulateStress('freight'));
  if (btnMaterials) btnMaterials.addEventListener('click', () => simulateStress('materials'));

  // E. PDF Executive Exporter
  const btnExport = document.getElementById('btnExportPDF');
  if (btnExport) btnExport.addEventListener('click', exportPDFReport);

  // F. Engineer Dispatch Form Submissions
  const dispForm = document.getElementById('dispatchForm');
  if (dispForm) dispForm.addEventListener('submit', handleWorkOrderDispatch);

  // G. Contractor Active Job File Drop & Upload Check
  const contractorFileInput = document.getElementById('contractorFileInput');
  const contractorDropzone = document.getElementById('contractorDropzone');
  
  if (contractorDropzone && contractorFileInput) {
    contractorDropzone.addEventListener('click', () => contractorFileInput.click());
    contractorFileInput.addEventListener('change', () => {
      if (contractorFileInput.files.length > 0) {
        handleContractorRepairUpload(contractorFileInput.files[0]);
      }
    });
    
    // Drag/Drop contractor bindings
    ['dragenter', 'dragover'].forEach(eventName => {
      contractorDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        contractorDropzone.style.borderColor = 'var(--color-primary)';
        contractorDropzone.style.background = 'rgba(6, 182, 212, 0.04)';
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      contractorDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        contractorDropzone.style.borderColor = '';
        contractorDropzone.style.background = '';
      }, false);
    });

    contractorDropzone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length > 0) {
        handleContractorRepairUpload(files[0]);
      }
    });
  }

  // H. Contractor final log sign-off
  const btnFinalize = document.getElementById('btnFinalizeRepair');
  if (btnFinalize) btnFinalize.addEventListener('click', finalizeContractorRepair);
}

function loadRoadSelectorOptions() {
  const currentDB = DB[state.activeCountry];
  const selector = document.getElementById('frmRoadSelect');
  
  // Reset selector options, leaving first disabled option
  selector.innerHTML = '<option value="" disabled selected>-- Detect or Select Route --</option>';
  
  currentDB.roads.forEach(r => {
    const opt = document.createElement('option');
    opt.value = r.id;
    opt.innerText = `${r.badge}: ${r.name}`;
    selector.appendChild(opt);
  });
}

// ==========================================================================
// Premium Core Functionality Implementations (NEW)
// ==========================================================================

// 1. Dual-Role View Manager
function updateActiveRole() {
  const citizenPanel = document.getElementById('portalCitizenPanel');
  const engineerPanel = document.getElementById('portalEngineerPanel');
  const contractorPanel = document.getElementById('portalContractorPanel');
  const chatTabButton = document.querySelector('[data-tab="tabChatbot"]');
  const heroTabButton = document.querySelector('[data-tab="tabCivicHero"]');
  
  // Hide all panels initially
  if (citizenPanel) citizenPanel.classList.add('hidden');
  if (engineerPanel) engineerPanel.classList.add('hidden');
  if (contractorPanel) contractorPanel.classList.add('hidden');
  
  // Reset body highlighting classes
  document.body.classList.remove('portal-engineer', 'portal-contractor');
  
  if (state.activeRole === 'citizen') {
    if (citizenPanel) citizenPanel.classList.remove('hidden');
    dispatchNotification('success', 'Portal Mode switched: 👤 Citizen Integrity Hub active.');
  } else if (state.activeRole === 'engineer') {
    if (engineerPanel) engineerPanel.classList.remove('hidden');
    document.body.classList.add('portal-engineer');
    loadEngineerQueue();
    dispatchNotification('success', 'Portal Mode switched: 🛡️ PWD Engineer Control Room active.');
  } else if (state.activeRole === 'contractor') {
    if (contractorPanel) contractorPanel.classList.remove('hidden');
    document.body.classList.add('portal-contractor');
    loadContractorJobs();
    dispatchNotification('success', 'Portal Mode switched: 👷 Contractor Dispatch Deck active.');
  }
  
  // Focus tab scan & report to let them see the updated panels
  const reportTabButton = document.querySelector('[data-tab="tabReport"]');
  if (reportTabButton) reportTabButton.click();
}

// 2. Map layers and Canvas Neon Heatmap
function toggleMapLayer(layerType) {
  const mapElement = document.getElementById('map');
  const btnDark = document.getElementById('btnLayerDark');
  const btnSat = document.getElementById('btnLayerSat');
  
  if (layerType === 'satellite') {
    if (btnDark) btnDark.classList.remove('active');
    if (btnSat) btnSat.classList.add('active');
    if (mapElement) mapElement.classList.add('satellite-view');
    
    if (!state.activeSatelliteLayer) {
      state.activeSatelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Esri Satellite basemap'
      });
    }
    state.activeSatelliteLayer.addTo(state.map);
    dispatchNotification('success', 'Basemap changed to High-Resolution Satellite imagery.');
  } else {
    if (btnSat) btnSat.classList.remove('active');
    if (btnDark) btnDark.classList.add('active');
    if (mapElement) mapElement.classList.remove('satellite-view');
    
    if (state.activeSatelliteLayer && state.map.hasLayer(state.activeSatelliteLayer)) {
      state.map.removeLayer(state.activeSatelliteLayer);
    }
    dispatchNotification('success', 'Basemap reverted to Midnight Contrast Vector dark mode.');
  }
}

function redrawHeatmap() {
  if (state.heatmapLayer) {
    state.heatmapLayer.forEach(layer => state.map.removeLayer(layer));
  }
  state.heatmapLayer = [];
  
  if (!state.showHeatmap) {
    dispatchNotification('warning', 'Pothole Heatmap overlay disabled.');
    return;
  }
  
  const currentDB = DB[state.activeCountry];
  const allIncidents = [...currentDB.activeIncidents, ...state.activeIncidents.filter(inc => inc.country === state.activeCountry)];
  
  // Only display unresolved defects as hot zones
  const activeDefects = allIncidents.filter(inc => inc.status < 5);
  
  if (activeDefects.length === 0) {
    dispatchNotification('warning', 'No active defects in this region to generate heat signature.');
    return;
  }
  
  activeDefects.forEach(inc => {
    // Generate glowing radial neon overlap signatures using simple circles with decreasing opacities
    const outerGlow = L.circle(inc.latlng, {
      radius: 400, stroke: false, fill: true, fillColor: 'var(--color-crit)', fillOpacity: 0.04
    }).addTo(state.map);
    
    const midGlow = L.circle(inc.latlng, {
      radius: 200, stroke: false, fill: true, fillColor: 'var(--color-crit)', fillOpacity: 0.12
    }).addTo(state.map);
    
    const coreGlow = L.circle(inc.latlng, {
      radius: 60, stroke: false, fill: true, fillColor: 'var(--color-crit)', fillOpacity: 0.3
    }).addTo(state.map);
    
    state.heatmapLayer.push(outerGlow, midGlow, coreGlow);
  });
  
  dispatchNotification('success', `AI Heatmap toggled. Mapping ${activeDefects.length} active road damage centroids.`);
}

// 3. PWD Engineer Control Room logics
function loadEngineerQueue() {
  const currentDB = DB[state.activeCountry];
  const allIncidents = [...currentDB.activeIncidents, ...state.activeIncidents.filter(inc => inc.country === state.activeCountry)];
  
  // Queue showing Reported (1) or Routed (2) tickets
  const queue = allIncidents.filter(inc => inc.status === 1 || inc.status === 2);
  const container = document.getElementById('engineerQueueList');
  if (!container) return;
  
  container.innerHTML = '';
  
  if (queue.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding: 30px; color: var(--text-muted);">🎉 No pending citizen complaints requiring audit. All clear!</div>';
    return;
  }
  
  queue.forEach(inc => {
    const item = document.createElement('div');
    item.className = 'pending-ticket-item';
    item.id = `eng-q-${inc.id}`;
    
    const priorityColor = inc.priority === 'CRITICAL' ? 'var(--color-crit)' : inc.priority === 'HIGH' ? 'var(--color-warning)' : 'var(--color-primary)';
    
    item.innerHTML = `
      <div class="ticket-meta-left">
        <h5>${inc.title}</h5>
        <span>Route: ${inc.location} &bull; Urgency: <strong style="color: ${priorityColor}">${inc.priority}</strong></span>
      </div>
      <i class="fa-solid fa-chevron-right text-gradient"></i>
    `;
    
    item.addEventListener('click', () => {
      document.querySelectorAll('.pending-ticket-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      selectIncidentForDispatch(inc);
    });
    
    container.appendChild(item);
  });
}

function selectIncidentForDispatch(inc) {
  const empty = document.getElementById('dispatchEmptyState');
  const form = document.getElementById('dispatchForm');
  if (!empty || !form) return;
  
  empty.classList.add('hidden');
  form.classList.remove('hidden');
  
  document.getElementById('dispTicketId').value = inc.id;
  document.getElementById('dispDefectSummary').innerText = `${inc.category} - severity: ${inc.severity}`;
  document.getElementById('dispRoadName').innerText = inc.location;
  
  // Populate contractor dropdown based on active country contractors
  const currentDB = DB[state.activeCountry];
  const select = document.getElementById('dispContractorSelect');
  select.innerHTML = '<option value="" disabled selected>-- Select Contractor --</option>';
  
  currentDB.contractors.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.name;
    opt.innerText = `${c.name} (Audited Quality: ${c.qualityPct}%)`;
    select.appendChild(opt);
  });
  
  document.getElementById('dispUrgency').value = inc.priority;
  document.getElementById('dispBudget').value = (Math.random() * 5 + 1).toFixed(2); // Random default budget suggestion
}

function handleWorkOrderDispatch(e) {
  e.preventDefault();
  
  const ticketId = document.getElementById('dispTicketId').value;
  const contractorName = document.getElementById('dispContractorSelect').value;
  const urgency = document.getElementById('dispUrgency').value;
  const budget = parseFloat(document.getElementById('dispBudget').value) || 1.2;
  
  // Find incident in DB
  const currentDB = DB[state.activeCountry];
  let incident = currentDB.activeIncidents.find(inc => inc.id === ticketId);
  if (!incident) {
    incident = state.activeIncidents.find(inc => inc.id === ticketId);
  }
  
  if (incident) {
    incident.status = 4; // In Progress
    incident.statusText = 'In Progress (Audited)';
    incident.contractor = contractorName;
    incident.priority = urgency;
    incident.priorityClass = urgency === 'CRITICAL' ? 'crit' : urgency === 'HIGH' ? 'high' : urgency === 'MEDIUM' ? 'med' : 'low';
    incident.allocatedBudget = budget;
    incident.date = 'Dispatched 1m ago';
    
    // Add XP rewards
    addXP(50, 'Dispatched Maintenance Work Order');
    
    // Trigger notification
    alertSuccess('Contract Dispatched', `Work order securely mapped. Contractor ${contractorName} dispatched. Budget: ${currentDB.currency}${budget.toFixed(2)} ${currentDB.currencyScale}`);
    
    // Reset forms & reload
    document.getElementById('dispatchForm').classList.add('hidden');
    document.getElementById('dispatchEmptyState').classList.remove('hidden');
    loadEngineerQueue();
    loadActiveIncidentsStack();
    renderIncidentMarkers();
  }
}

// 4. Contractor Deck logics
function loadContractorJobs() {
  const currentDB = DB[state.activeCountry];
  const allIncidents = [...currentDB.activeIncidents, ...state.activeIncidents.filter(inc => inc.country === state.activeCountry)];
  
  // Show jobs that are status 4 (In progress)
  const jobs = allIncidents.filter(inc => inc.status === 4);
  const container = document.getElementById('contractorJobsList');
  if (!container) return;
  
  container.innerHTML = '';
  
  if (jobs.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding: 30px; color: var(--text-muted);">🚧 No active repair contracts dispatched in this region sector.</div>';
    return;
  }
  
  jobs.forEach(job => {
    const item = document.createElement('div');
    item.className = 'contract-job-item';
    item.id = `contr-job-${job.id}`;
    
    item.innerHTML = `
      <div class="ticket-meta-left">
        <h5>${job.title}</h5>
        <p>Assigned Contractor: <strong>${job.contractor || 'Public Works Unit'}</strong></p>
      </div>
      <i class="fa-solid fa-wrench text-gradient"></i>
    `;
    
    item.addEventListener('click', () => {
      document.querySelectorAll('.contract-job-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      selectJobForRepair(job);
    });
    
    container.appendChild(item);
  });
}

function selectJobForRepair(job) {
  const empty = document.getElementById('contractorEmptyState');
  const flow = document.getElementById('contractorVerificationFlow');
  if (!empty || !flow) return;
  
  empty.classList.add('hidden');
  flow.classList.remove('hidden');
  
  state.selectedContractJob = job;
  
  const currentDB = DB[state.activeCountry];
  document.getElementById('verifJobTitle').innerText = `Job Contract: ${job.title}`;
  document.getElementById('verifJobMeta').innerText = `Location: ${job.location} | Allocated Budget: ${currentDB.currency}${(job.allocatedBudget || 3.5).toFixed(2)} ${currentDB.currencyScale}`;
  
  // Reset uploader interface
  document.getElementById('contractorDropzoneText').classList.remove('hidden');
  document.getElementById('contractorPreviewBox').classList.add('hidden');
  document.getElementById('verifResultAlert').classList.add('hidden');
  document.getElementById('btnFinalizeRepair').classList.add('hidden');
}

function handleContractorRepairUpload(inputSource) {
  const dropzoneText = document.getElementById('contractorDropzoneText');
  const previewBox = document.getElementById('contractorPreviewBox');
  const previewImg = document.getElementById('contractorPreviewImg');
  const scanner = document.getElementById('contractorLaserScanner');
  const overlay = document.getElementById('contractorScanningOverlay');
  
  dropzoneText.classList.add('hidden');
  previewBox.classList.remove('hidden');
  previewBox.classList.add('scanning');
  overlay.classList.remove('hidden');
  
  if (inputSource instanceof File) {
    const reader = new FileReader();
    reader.onload = function(e) {
      previewImg.src = e.target.result;
    };
    reader.readAsDataURL(inputSource);
    
    const formData = new FormData();
    formData.append('file', inputSource);
    
    // Call the repair verification endpoint on FastAPI
    fetch(`${BACKEND_URL}/api/verify-repair`, {
      method: 'POST',
      body: formData
    })
    .then(res => {
      if (!res.ok) throw new Error('Verification failure: ' + res.statusText);
      return res.json();
    })
    .then(data => {
      previewBox.classList.remove('scanning');
      overlay.classList.add('hidden');
      renderVerificationResult(data.status, data.repair_index, data.message);
    })
    .catch(err => {
      console.warn('⚠️ Verification server offline. Falling back to local simulation. Error:', err);
      setTimeout(() => {
        previewBox.classList.remove('scanning');
        overlay.classList.add('hidden');
        
        // Offline simulator logic
        const repairApproved = Math.random() > 0.15; // 85% success rate
        const status = repairApproved ? 'APPROVED' : 'REJECTED';
        const index = repairApproved ? (Math.random() * 3 + 96.5).toFixed(1) + '%' : (Math.random() * 15 + 40.0).toFixed(1) + '%';
        const msg = repairApproved ? 'Excellent repair quality. Asphalt surface planar index is fully smooth. No structural anomalies detected.' : 'Depressions and cracking anomalies detected. Void filler sealing is incomplete. Re-patching required.';
        renderVerificationResult(status, index, msg);
      }, 2000);
    });
  } else {
    // Demo Sample trigger
    setTimeout(() => {
      previewImg.src = 'https://images.unsplash.com/photo-1594913785162-e6785b49eedb?w=500&auto=format&fit=crop&q=80';
      previewBox.classList.remove('scanning');
      overlay.classList.add('hidden');
      
      const status = 'APPROVED';
      const index = (Math.random() * 2 + 97.8).toFixed(1) + '%';
      const msg = 'Excellent repair quality. Asphalt surface planar index is fully smooth. No structural anomalies detected.';
      renderVerificationResult(status, index, msg);
    }, 1800);
  }
}

function renderVerificationResult(status, index, message) {
  const alertBox = document.getElementById('verifResultAlert');
  const textHeader = document.getElementById('verifResultHeader');
  const textBody = document.getElementById('verifResultText');
  const metricText = document.getElementById('planarMetricText');
  const btnFinal = document.getElementById('btnFinalizeRepair');
  
  alertBox.classList.remove('hidden', 'rejected');
  textHeader.innerText = status;
  textBody.innerText = message;
  metricText.innerText = index;
  
  if (status === 'APPROVED' || status === 'CONDITIONALLY APPROVED') {
    btnFinal.classList.remove('hidden');
    btnFinal.disabled = false;
  } else {
    alertBox.classList.add('rejected');
    btnFinal.classList.add('hidden');
    btnFinal.disabled = true;
    dispatchNotification('warning', 'AI Repair Scan rejected: Bitumen structural voids remain. Contractor re-patching ordered.');
  }
}

function finalizeContractorRepair() {
  const job = state.selectedContractJob;
  if (!job) return;
  
  job.status = 5; // Resolved
  job.statusText = 'Resolved (Audited & Verified)';
  job.date = 'Just now';
  // Attach before and after imagery
  job.imageUrl = job.imageUrl || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500&auto=format&fit=crop&q=80';
  job.repairImageUrl = 'https://images.unsplash.com/photo-1594913785162-e6785b49eedb?w=500&auto=format&fit=crop&q=80';
  
  // Award Gamified XP
  addXP(100, 'Resolved Dispatch Contract & Audited Pavement');
  launchConfetti();
  
  alertSuccess('Repair Finalized', 'Accountability Log signed successfully. Incident marked as Resolved.');
  
  // Clear forms and reload lists
  document.getElementById('contractorVerificationFlow').classList.add('hidden');
  document.getElementById('contractorEmptyState').classList.remove('hidden');
  loadContractorJobs();
  loadActiveIncidentsStack();
  renderIncidentMarkers();
  
  // Re-inspect to see the before/after slider immediately
  inspectElement('incident', job);
}

// 5. Civic Hero Gamification XP Engine
function addXP(amount, reason) {
  state.userXP += amount;
  
  // Draw XP Toast Notification bubble
  const toast = document.createElement('div');
  toast.className = 'xp-toast';
  toast.innerHTML = `<i class="fa-solid fa-award"></i> <span>+${amount} XP: ${reason}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
  
  // Trigger Level up check
  const xpNeeded = state.userLevel * 600;
  if (state.userXP >= xpNeeded) {
    state.userXP -= xpNeeded;
    state.userLevel += 1;
    launchConfetti();
    dispatchNotification('success', `🎉 LEVEL UP! You reached Level ${state.userLevel} Civic Infrastructure Auditor!`);
    
    // Unlock new badges
    if (state.userLevel === 2) {
      const badge = document.getElementById('badgeReportTen');
      if (badge) {
        badge.className = 'achievement-badge unlocked';
        badge.querySelector('.badge-icon').style.background = 'rgba(6, 182, 212, 0.1)';
        badge.querySelector('.badge-icon').style.color = 'var(--color-primary)';
      }
    }
  }
  
  updateXPUI();
}

function updateXPUI() {
  const lvlSpan = document.getElementById('heroLevel');
  const xpFill = document.getElementById('xpBarFill');
  const xpTxt = document.getElementById('xpText');
  const title = document.getElementById('heroTitle');
  
  if (lvlSpan) lvlSpan.innerText = state.userLevel;
  
  const xpNeeded = state.userLevel * 600;
  const pct = (state.userXP / xpNeeded) * 100;
  
  if (xpFill) xpFill.style.width = `${pct}%`;
  if (xpTxt) xpTxt.innerText = `${state.userXP} / ${xpNeeded} XP`;
  
  // Dynamic Ranks
  let rankName = 'Pothole Patrol Recruit';
  if (state.userLevel === 2) rankName = 'Civic Auditor Specialist';
  if (state.userLevel === 3) rankName = 'Transit Corridor Chief';
  if (state.userLevel >= 4) rankName = 'State Inspector General';
  
  if (title) title.innerText = rankName;
}

function launchConfetti() {
  const colors = ['#06b6d4', '#a855f7', '#10b981', '#f59e0b', '#f43f5e'];
  for (let i = 0; i < 75; i++) {
    const el = document.createElement('div');
    el.style.position = 'fixed';
    el.style.zIndex = '99999';
    el.style.width = `${Math.random() * 8 + 4}px`;
    el.style.height = `${Math.random() * 8 + 4}px`;
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    el.style.top = '-10px';
    el.style.left = `${Math.random() * 100}vw`;
    el.style.borderRadius = '50%';
    el.style.pointerEvents = 'none';
    
    document.body.appendChild(el);
    
    const duration = Math.random() * 2 + 1;
    el.animate([
      { transform: `translateY(0) rotate(0deg)`, opacity: 1 },
      { transform: `translateY(110vh) translateX(${(Math.random() - 0.5) * 200}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
    ], {
      duration: duration * 1000,
      easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)'
    });
    
    setTimeout(() => el.remove(), duration * 1000);
  }
}

// 6. Predictive AI Degradation & Weather stress simulator
function initDegradationForecastChart() {
  const ctx = document.getElementById('degradationForecastChart');
  if (!ctx) return;
  
  const labels = ['Current', 'Month 2', 'Month 4', 'Month 6', 'Month 8', 'Month 10', 'Month 12', 'Month 14', 'Month 16', 'Month 18'];
  
  // Set curves depending on simulated stress levels
  let dataCurve = [85, 84, 83, 81, 79, 78, 77, 75, 74, 72]; // Standard
  let label = 'Projected Pavement Health Index (%)';
  let border = 'rgba(6, 182, 212, 1)';
  let bg = 'rgba(6, 182, 212, 0.15)';
  
  if (state.weatherStress === 'monsoon') {
    dataCurve = [85, 82, 70, 58, 50, 45, 42, 40, 39, 38];
    border = 'rgba(244, 63, 94, 1)';
    bg = 'rgba(244, 63, 94, 0.15)';
    label = 'Monsoon Torrential Flooding wear (%)';
  } else if (state.weatherStress === 'freight') {
    dataCurve = [85, 81, 77, 72, 68, 63, 59, 55, 52, 49];
    border = 'rgba(245, 158, 11, 1)';
    bg = 'rgba(245, 158, 11, 0.15)';
    label = 'Heavy Freight Transit Rutting Wear (%)';
  } else if (state.weatherStress === 'materials') {
    dataCurve = [85, 75, 62, 53, 49, 48, 47, 46, 45, 44];
    border = 'rgba(168, 85, 247, 1)';
    bg = 'rgba(168, 85, 247, 0.15)';
    label = 'Low-Grade Bitumen Binder fracture projection (%)';
  }
  
  if (state.degradationChart) {
    state.degradationChart.destroy();
  }
  
  state.degradationChart = new Chart(ctx.getContext('2d'), {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: label,
        data: dataCurve,
        borderColor: border,
        backgroundColor: bg,
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointBackgroundColor: border
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8', font: { size: 9 } } }
      },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 8 } }, grid: { display: false } },
        y: { min: 20, max: 100, ticks: { color: '#94a3b8', font: { size: 8 } }, grid: { color: 'rgba(255,255,255,0.05)' } }
      }
    }
  });
  
  loadForecastMetricsTable();
}

function loadForecastMetricsTable() {
  const currentDB = DB[state.activeCountry];
  const tbody = document.getElementById('forecastTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  currentDB.roads.forEach(r => {
    let failureRisk = '12%';
    let action = 'Preemptive sealing scheduled';
    let riskColor = 'inherit';
    
    // Adjust risk figures based on active stress model
    if (state.weatherStress === 'standard') {
      if (r.condition === 'critical' || r.condition === 'poor') {
        failureRisk = '65%';
        action = 'Urgent relaying required';
        riskColor = 'var(--color-crit)';
      } else {
        failureRisk = '10%';
        action = 'Routine clearing';
      }
    } else if (state.weatherStress === 'monsoon') {
      if (r.condition === 'excellent' || r.condition === 'good') {
        failureRisk = '35%';
        action = 'Sewer drain inspection';
        riskColor = 'var(--color-warning)';
      } else {
        failureRisk = '95%';
        action = 'CRITICAL: Evacuation Risk';
        riskColor = 'var(--color-crit)';
      }
    } else if (state.weatherStress === 'freight') {
      failureRisk = r.condition === 'excellent' ? '45%' : '88%';
      action = 'Asphalt overlay dispatch';
      riskColor = failureRisk === '88%' ? 'var(--color-crit)' : 'var(--color-warning)';
    } else if (state.weatherStress === 'materials') {
      failureRisk = '78%';
      action = 'Asphalt binder core replacement';
      riskColor = 'var(--color-crit)';
    }
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${r.badge}</strong></td>
      <td>${state.weatherStress === 'freight' ? '🚨 Extreme' : 'Moderate'}</td>
      <td style="color: ${riskColor}; font-weight: bold;">${failureRisk}</td>
      <td>${action}</td>
    `;
    tbody.appendChild(row);
  });
}

function simulateStress(type) {
  state.weatherStress = type;
  
  // Highlight active buttons
  document.getElementById('btnStressMonsoon').classList.toggle('active', type === 'monsoon');
  document.getElementById('btnStressFreight').classList.toggle('active', type === 'freight');
  document.getElementById('btnStressMaterials').classList.toggle('active', type === 'materials');
  
  const alertBox = document.getElementById('forecastAlertBox');
  const alertIcon = document.getElementById('forecastAlertIcon');
  const header = document.getElementById('forecastAlertHeader');
  const desc = document.getElementById('forecastDescription');
  
  if (alertBox) alertBox.classList.add('active-stress');
  if (alertIcon) {
    alertIcon.className = 'fa-solid fa-triangle-exclamation animated-pulse text-crit';
  }
  
  let notificationMsg = '';
  if (type === 'monsoon') {
    header.innerText = 'Monsoon Subgrade Precipitation Active';
    desc.innerText = 'High soil saturation detected. Pothole cavities expected to multiply by 4x over the next 30 days due to base washouts.';
    notificationMsg = 'CLIMATE SIMULATION: Torrential rain active. Pavement binding degradation accelerating.';
    addXP(30, 'Simulated Monsoon Climate Stress');
  } else if (type === 'freight') {
    header.innerText = 'Extreme Transit Freight Axle-Load';
    desc.innerText = 'Heavy cargo vehicle density doubled. Longitudinal rutting anomalies verified on expressways. Early binding shear active.';
    notificationMsg = 'TRAFFIC SIMULATION: High axle load active. Longitudinal shearing verified on NH-48.';
    addXP(30, 'Simulated Heavy Heavy-Freight stress');
  } else if (type === 'materials') {
    header.innerText = 'Low-Grade bitumen binder warning';
    desc.innerText = 'Material audit flags binder ratio below 4.5% aggregate weight. Bitumen binder failure imminent. Rapid fissure cracks mapping.';
    notificationMsg = 'MATERIAL COMPLIANCE FAILURE: Low binder ratios flagged. Sub-standard pavement cracking forecast.';
    addXP(30, 'Audited Bitumen Binder Materials Compliance');
  }
  
  dispatchNotification('warning', notificationMsg);
  initDegradationForecastChart();
}

// 7. Executive print Auditor PDF compiler
function exportPDFReport() {
  dispatchNotification('success', 'Compiling Executive Transparency Audit Document...');
  alertSuccess('PDF Auditor Compiler', 'Compiling A4 ledger reports. Print sheets styled successfully.');
  
  // Delay slightly so that visual notifications clear or print compiles cleanly
  setTimeout(() => {
    window.print();
  }, 1000);
}

// --- App Bootstrap Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  // Load dynamic configuration if served via server.js Node server
  fetch('/config')
    .then(res => {
      if (res.ok) return res.json();
      throw new Error();
    })
    .then(config => {
      if (config.BACKEND_URL) {
        BACKEND_URL = config.BACKEND_URL;
        console.log(`❇️ Loaded dynamic API URL from environment config: ${BACKEND_URL}`);
      }
    })
    .catch(() => {
      console.log(`ℹ️ Node config service unavailable, using static BACKEND_URL fallback: ${BACKEND_URL}`);
    })
    .finally(() => {
      setupEventListeners();
      loadRoadSelectorOptions();
      
      // Setup primary states
      initMap();
      initCharts();
      loadActiveIncidentsStack();
      loadOfflineQueueFromStorage();
      
      // Premium extensions initial loads
      updateXPUI();
      setTimeout(() => {
        initDegradationForecastChart();
      }, 500);
      
      console.log('✅ RoadWatch AI Premium Core Framework initialized successfully.');
    });
});
