(function () {
  const optionsData = [
    { id: '30', coins: 30, priceCZK: 7.79 },
    { id: '40', coins: 40, priceCZK: 10.39, selected: true },
    { id: '60', coins: 60, priceCZK: 15.59 },
    { id: '80', coins: 80, priceCZK: 20.79 },
    { id: '100', coins: 100, priceCZK: 25.95 },
    { id: '150', coins: 150, priceCZK: 38.95 },
    { id: '200', coins: 200, priceCZK: 51.90 },
    { id: 'custom', coins: null, priceCZK: null, custom: true }
  ];

  const pricePerCoin = 10.39 / 40; // baseline for custom amount

  const grid = document.getElementById('optionsGrid');
  const totalValue = document.getElementById('totalValue');
  const topUpBtn = document.getElementById('topUpBtn');
  const topUpMsg = document.getElementById('topUpMsg');

  const sendAmount = document.getElementById('sendAmount');
  const sendBtn = document.getElementById('sendBtn');
  const sendMsg = document.getElementById('sendMsg');

  /** Create option card */
  function createCard(option) {
    const card = document.createElement('div');
    card.className = 'option-card';
    card.setAttribute('role', 'radio');
    card.setAttribute('tabindex', '0');
    card.dataset.id = option.id;

    const isSelected = Boolean(option.selected);
    card.setAttribute('aria-checked', String(isSelected));

    const top = document.createElement('div');
    top.className = 'option-top';
    const coin = document.createElement('span');
    coin.className = 'coin';
    coin.textContent = '◎';
    const title = document.createElement('div');
    title.textContent = option.custom ? 'Vlastní' : String(option.coins);

    top.appendChild(coin);
    top.appendChild(title);

    const price = document.createElement('div');
    price.className = 'option-price';

    if (option.custom) {
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '1';
      input.step = '1';
      input.placeholder = 'Podporováno velké množství';
      input.style.width = '100%';
      input.style.padding = '10px 12px';
      input.style.borderRadius = '10px';
      input.style.border = '1px solid #d1d5db';
      input.addEventListener('input', () => {
        if (card.getAttribute('aria-checked') === 'true') {
          updateTotalFromSelection();
        }
      });
      title.textContent = 'Vlastní';
      price.appendChild(input);
      card._customInput = input;
    } else {
      price.textContent = `Kč${option.priceCZK}`;
    }

    card.appendChild(top);
    card.appendChild(price);

    card.addEventListener('click', () => selectCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCard(card);
      }
    });

    return card;
  }

  /** Select a given card */
  function selectCard(card) {
    [...grid.children].forEach((c) => c.setAttribute('aria-checked', 'false'));
    card.setAttribute('aria-checked', 'true');
    updateTotalFromSelection();
  }

  /** Read current selection and update total */
  function updateTotalFromSelection() {
    const selected = [...grid.children].find((c) => c.getAttribute('aria-checked') === 'true');
    if (!selected) {
      totalValue.textContent = 'Kč0.00';
      topUpBtn.disabled = true;
      return;
    }

    const id = selected.dataset.id;
    let price = 0;

    if (id === 'custom') {
      const raw = Number(selected._customInput?.value || '0');
      const coins = Number.isFinite(raw) && raw > 0 ? raw : 0;
      price = +(coins * pricePerCoin).toFixed(2);
    } else {
      const opt = optionsData.find((o) => o.id === id);
      price = opt ? opt.priceCZK : 0;
    }

    totalValue.textContent = `Kč${price.toFixed(2)}`;
    topUpBtn.disabled = price <= 0;
  }

  /** Render all cards */
  optionsData.forEach((o) => grid.appendChild(createCard(o)));
  updateTotalFromSelection();

  // Top-up button behavior
  topUpBtn.addEventListener('click', () => {
    topUpMsg.textContent = 'Dobito. Zůstatek se připíše do 5 minut.';
    setTimeout(() => { topUpMsg.textContent = ''; }, 8000);
  });

  // Send coins (top gray panel)
  sendBtn.addEventListener('click', () => {
    const value = Number(sendAmount.value || '0');
    if (!Number.isFinite(value) || value <= 0) {
      sendMsg.style.color = '#b91c1c';
      sendMsg.textContent = 'Zadej platný počet mincí.';
      return;
    }
    sendMsg.style.color = '#047857';
    sendMsg.textContent = 'Odesláno. Zůstatek příjemce se připíše do 5 minut.';
    setTimeout(() => { sendMsg.textContent = ''; }, 8000);
  });
})();
