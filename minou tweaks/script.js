/* CONFIG & PROMO DISCOUNTS */
const DISCORD_CLIENT_ID = "1539397887010545664";
const REDIRECT_URI = window.location.hostname === "localhost" 
  ? "http://localhost:3000/api/discord-callback"
  : window.location.origin + "/api/discord-callback";

// Percentage discount multipliers (0.15 = 15% OFF, 1.00 = FREE)
const PROMO_CODES = {
  "Minou": 0.15,
  "bananita..": 1.00
};

let activeDiscount = 0;

/* TAB SWITCHING */
function switchTab(tabId, btnElement) {
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');

  document.querySelectorAll('.tab-content').forEach(page => page.classList.remove('active'));
  const targetPage = document.getElementById(`tab-${tabId}`);
  if (targetPage) targetPage.classList.add('active');
}

/* PROMO CODE REDEEM & REAL-TIME PRICE SLASHING */
function applyGlobalPromo() {
  const input = document.getElementById('globalPromoInput');
  const statusMsg = document.getElementById('promoStatus');
  const code = input.value.trim();

  if (Object.prototype.hasOwnProperty.call(PROMO_CODES, code)) {
    activeDiscount = PROMO_CODES[code];
    const percent = activeDiscount * 100;

    statusMsg.className = "promo-status-msg active";
    statusMsg.innerText = `✓ ${percent}% OFF Discount Activated!`;

    updatePrices();
  } else {
    activeDiscount = 0;
    statusMsg.className = "promo-status-msg error";
    statusMsg.innerText = "✕ Invalid Code";

    updatePrices();
  }
}

function updatePrices() {
  const cards = document.querySelectorAll('.product-card[data-base-price]');

  cards.forEach(card => {
    const basePrice = parseFloat(card.getAttribute('data-base-price'));
    const currency = card.getAttribute('data-currency');
    const oldPriceEl = card.querySelector('.old-price');
    const currentPriceEl = card.querySelector('.current-price');

    if (activeDiscount > 0) {
      const discountedPrice = basePrice * (1 - activeDiscount);
      const finalPriceText = discountedPrice === 0 ? "FREE" : `${discountedPrice.toFixed(1)} ${currency}`;

      // Shows original slashed price next to the new discounted price
      oldPriceEl.innerText = `${basePrice} ${currency}`;
      currentPriceEl.innerText = finalPriceText;
    } else {
      oldPriceEl.innerText = "";
      currentPriceEl.innerText = `${basePrice} ${currency}`;
    }
  });
}

/* DISCORD AUTHENTICATION & SESSION */
document.addEventListener("DOMContentLoaded", () => {
  const authLink = document.getElementById("discordAuthLink");
  if (authLink) {
    authLink.href = `https://discord.com/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=identify%20email`;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const discordUserData = urlParams.get('discord_user');

  if (discordUserData) {
    try {
      const user = JSON.parse(decodeURIComponent(discordUserData));
      localStorage.setItem('minou_user_data', JSON.stringify(user));
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (e) {
      console.error("Auth Parsing Error", e);
    }
  }

  checkSession();
});

function checkSession() {
  const user = JSON.parse(localStorage.getItem('minou_user_data'));
  const userPill = document.getElementById('userPill');
  const avatarEl = document.getElementById('userAvatar');
  const nameEl = document.getElementById('userNameDisplay');
  const statusEl = document.getElementById('userStatusDisplay');
  const authBtn = document.getElementById('discordAuthLink');

  if (user) {
    userPill.innerHTML = `<i class="fa-brands fa-discord"></i> ${user.username}`;
    nameEl.innerText = user.username;
    statusEl.innerText = `Verified Member | ID: ${user.id}`;

    if (user.avatar) {
      avatarEl.innerHTML = `<img src="${user.avatar}" alt="${user.username}">`;
    }

    authBtn.innerHTML = `<i class="fa-solid fa-power-off"></i> Logout`;
    authBtn.className = "action-btn btn-pill";
    authBtn.href = "#";
    authBtn.onclick = (e) => {
      e.preventDefault();
      localStorage.removeItem('minou_user_data');
      location.reload();
    };
  }
}

function buyItem(itemName) {
  alert(`Preparing checkout for: ${itemName}`);
}