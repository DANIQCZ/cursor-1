/* Data for coin packs */
const packs = [
  { coins: 30, priceCZK: 7.79 },
  { coins: 40, priceCZK: 10.39 },
  { coins: 60, priceCZK: 15.59 },
  { coins: 80, priceCZK: 20.79 },
  { coins: 100, priceCZK: 25.95 },
  { coins: 150, priceCZK: 38.95 },
  { coins: 200, priceCZK: 51.90 },
];

const state = {
  selected: null, // { coins, priceCZK } | 'custom'
  customCoins: '',
};

const grid = document.getElementById('packsGrid');
const totalEl = document.getElementById('totalPrice');
const btn = document.getElementById('topUpBtn');
const toast = document.getElementById('toast');

function formatCZK(value) {
  return `Kč${value.toFixed(2)}`;
}

function renderTiles() {
  const frag = document.createDocumentFragment();

  packs.forEach((p, idx) => {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.setAttribute('type', 'button');
    tile.setAttribute('data-index', String(idx));

    const top = document.createElement('div');
    top.className = 'tile__top';
    const icon = document.createElement('span');
    icon.className = 'coin-icon';
    const count = document.createElement('div');
    count.className = 'tile__count';
    count.textContent = String(p.coins);
    top.append(icon, count);

    const price = document.createElement('div');
    price.className = 'tile__price';
    price.textContent = formatCZK(p.priceCZK);

    tile.append(top, price);

    tile.addEventListener('click', () => selectPack(idx));

    frag.append(tile);
  });

  // Custom tile
  const customTile = document.createElement('div');
  customTile.className = 'tile tile--custom';

  const top = document.createElement('div');
  top.className = 'tile__top';
  const icon = document.createElement('span');
  icon.className = 'coin-icon';
  const title = document.createElement('div');
  title.className = 'tile__title';
  title.textContent = 'Vlastní';
  top.append(icon, title);

  const desc = document.createElement('div');
  desc.className = 'tile__desc';
  desc.textContent = 'Podporováno velké množství';

  const inputWrap = document.createElement('div');
  inputWrap.className = 'custom-input';
  const input = document.createElement('input');
  input.type = 'number';
  input.min = '1';
  input.step = '1';
  input.placeholder = 'Zadej počet mincí';
  input.className = 'input';

  input.addEventListener('input', () => {
    state.customCoins = input.value;
    state.selected = 'custom';
    updateSelectionStyles();
    updateUI();
  });

  inputWrap.appendChild(input);

  customTile.append(top, desc, inputWrap);
  customTile.addEventListener('click', () => {
    state.selected = 'custom';
    updateSelectionStyles();
    input.focus();
    updateUI();
  });

  frag.append(customTile);

  grid.appendChild(frag);
}

function selectPack(index) {
  state.selected = index;
  updateSelectionStyles();
  updateUI();
}

function updateSelectionStyles() {
  const tiles = Array.from(grid.children);
  tiles.forEach((el, idx) => {
    if (!(el instanceof HTMLElement)) return;
    const isCustom = idx === tiles.length - 1; // last tile is custom
    const selected = (state.selected === idx) || (isCustom && state.selected === 'custom');
    el.classList.toggle('tile--selected', Boolean(selected));
  });
}

function updateUI() {
  let total = 0;
  if (typeof state.selected === 'number') {
    total = packs[state.selected].priceCZK;
  } else if (state.selected === 'custom') {
    const coins = Number(state.customCoins);
    if (Number.isFinite(coins) && coins > 0) {
      // Simple linear price estimate based on 40 coins => 10.39 CZK
      const perCoin = 10.39 / 40; // ≈0.25975
      total = perCoin * coins;
    }
  }

  totalEl.textContent = formatCZK(total);
  btn.disabled = total <= 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('toast--show');
  setTimeout(() => toast.classList.remove('toast--show'), 3200);
}

btn.addEventListener('click', () => {
  if (btn.disabled) return;
  showToast('Dobito. Zůstatek se připíše do 5 minut.');
});

// Initial render
renderTiles();
updateUI();
