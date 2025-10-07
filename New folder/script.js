/* ============================================
   SYSTEM CONFIGURATION & STATE
   ============================================ */

const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin123",
  role: "admin"
};

let systemState = {
  marketRunning: true,
  stocks: [
    { symbol: "ZFN", name: "Zenith Foods", basePrice: 120.0 },
    { symbol: "AER", name: "AeroNova", basePrice: 430.5 },
    { symbol: "BIQ", name: "BioQuanta", basePrice: 85.25 },
    { symbol: "CYR", name: "CyberYarn", basePrice: 26.75 },
    { symbol: "SOL", name: "Solara Energies", basePrice: 210.0 },
    { symbol: "NEX", name: "NexRetail", basePrice: 58.4 },
    { symbol: "MTR", name: "MetroDrive", basePrice: 340.0 },
    { symbol: "PIX", name: "PixelWorks", basePrice: 14.6 },
  ],
  participants: [],
  companies: [],
  transactions: [],
  intervalMs: 5000,
  running: true,
};

let currentUser = null;
let expandedSymbolSelected = null;
let expandedChart = null;
let tickerHandle = null;
let editingParticipantIndex = null;
let editingStockIndex = null;

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */

function randBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function formatINR(n) {
  return "₹" + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
}

function formatDateTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleString('en-IN', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

/* ============================================
   INITIALIZE MARKET
   ============================================ */

function initializeCompanies() {
  systemState.companies = systemState.stocks.map(s => ({
    symbol: s.symbol,
    name: s.name,
    price: s.basePrice,
    change: 0,
    history: Array.from({ length: 12 }, () => s.basePrice),
    volume: Math.floor(randBetween(1000, 50000))
  }));
}

/* ============================================
   AUTHENTICATION
   ============================================ */

function login(username, password) {
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    currentUser = { username, role: "admin" };
    return { success: true };
  }

  const participant = systemState.participants.find(p => 
    p.username === username && p.password === password
  );

  if (participant) {
    if (!systemState.marketRunning) {
      return { success: false, message: "Market is currently stopped. Please try again later." };
    }
    currentUser = { username, role: "participant", data: participant };
    return { success: true };
  }

  return { success: false, message: "Invalid username or password" };
}

function logout() {
  currentUser = null;
  stopTicker();
  showLoginScreen();
}

/* ============================================
   UI NAVIGATION
   ============================================ */

function showLoginScreen() {
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('mainApp').style.display = 'none';
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('loginError').style.display = 'none';
}

function showMainApp() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('mainApp').style.display = 'block';
  
  if (currentUser.role === 'admin') {
    showAdminView();
  } else {
    showParticipantView();
  }
}

function showAdminView() {
  document.getElementById('adminPanel').style.display = 'block';
  document.getElementById('participantView').style.display = 'none';
  renderAdminDashboard();
}

function showParticipantView() {
  document.getElementById('adminPanel').style.display = 'none';
  document.getElementById('participantView').style.display = 'block';
  document.getElementById('currentUser').textContent = currentUser.username;
  renderParticipantView();
  startTicker();
}

/* ============================================
   MARKET TICK
   ============================================ */

function marketTick() {
  systemState.companies = systemState.companies.map(c => {
    const volatility = 0.04;
    const pct = (Math.random() * 2 - 1) * volatility;
    const newPrice = Math.max(0.01, c.price * (1 + pct));
    const change = newPrice - c.price;
    const newHistory = [...c.history.slice(1), Number(newPrice.toFixed(2))];
    const newVolume = c.volume + Math.floor(randBetween(100, 20000));
    
    return {
      ...c,
      price: Number(newPrice.toFixed(2)),
      change: Number(change.toFixed(2)),
      history: newHistory,
      volume: newVolume
    };
  });

  renderHeader();
  renderCards();
  renderInvestments();

  if (expandedSymbolSelected) {
    const c = systemState.companies.find(x => x.symbol === expandedSymbolSelected);
    if (c) {
      document.getElementById("expandedPrice").textContent = formatINR(c.price);
      document.getElementById("expandedVol").textContent = Vol ${c.volume.toLocaleString()};
      drawExpandedChart(c.history, c.name);
    } else {
      collapseExpanded();
    }
  }
}

function startTicker() {
  if (tickerHandle) clearInterval(tickerHandle);
  tickerHandle = setInterval(marketTick, systemState.intervalMs);
}

function stopTicker() {
  if (tickerHandle) clearInterval(tickerHandle);
  tickerHandle = null;
}

/* ============================================
   EXPORTING FOR HTML
   ============================================ */

window.app = {
  login,
  logout,
  showLoginScreen,
  showMainApp,
  initializeCompanies,
  startTicker,
  stopTicker
};