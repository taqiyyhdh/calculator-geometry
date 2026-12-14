// ============================================================
// Tab navigasi (Bangun Datar / Bangun Ruang)
// ============================================================

const TAB_ACTIVE = ['bg-brand-brown', 'text-white', 'shadow-sm', 'font-semibold', 'hover:bg-brand-hover'];
const TAB_INACTIVE = ['text-coffee-800', 'font-medium', 'hover:bg-butter-100', 'hover:text-coffee-900'];

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

function activateTab(selected) {
  tabs.forEach((tab) => {
    const isSelected = tab === selected;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    tab.classList.remove(...(isSelected ? TAB_INACTIVE : TAB_ACTIVE));
    tab.classList.add(...(isSelected ? TAB_ACTIVE : TAB_INACTIVE));
    document.getElementById(tab.getAttribute('aria-controls')).classList.toggle('hidden', !isSelected);
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));

  // Navigasi keyboard sesuai pola ARIA tabs: panah kiri/kanan, Home, End
  tab.addEventListener('keydown', (event) => {
    const last = tabs.length - 1;
    const target = {
      ArrowRight: tabs[index === last ? 0 : index + 1],
      ArrowLeft: tabs[index === 0 ? last : index - 1],
      Home: tabs[0],
      End: tabs[last],
    }[event.key];
    if (!target) return;
    event.preventDefault();
    activateTab(target);
    target.focus();
  });
});

// ============================================================
// Daftar bangun & parameter inputnya
// ============================================================

const UNIT = 'cm';

const SHAPES = {
  // --- Bangun datar ---
  persegi: { name: 'Persegi', fields: [{ key: 's', label: 'Sisi' }] },
  'persegi-panjang': {
    name: 'Persegi Panjang',
    fields: [{ key: 'p', label: 'Panjang' }, { key: 'l', label: 'Lebar' }],
  },
  segitiga: {
    name: 'Segitiga',
    fields: [
      { key: 'a', label: 'Alas' },
      { key: 't', label: 'Tinggi' },
      { key: 'b', label: 'Sisi kedua' },
      { key: 'c', label: 'Sisi ketiga' },
    ],
  },
  lingkaran: { name: 'Lingkaran', fields: [{ key: 'r', label: 'Jari-jari' }] },
  trapesium: {
    name: 'Trapesium',
    fields: [
      { key: 'a', label: 'Sisi sejajar atas' },
      { key: 'b', label: 'Sisi sejajar bawah' },
      { key: 't', label: 'Tinggi' },
      { key: 'c', label: 'Kaki kiri' },
      { key: 'd', label: 'Kaki kanan' },
    ],
  },
  jajargenjang: {
    name: 'Jajargenjang',
    fields: [
      { key: 'a', label: 'Alas' },
      { key: 't', label: 'Tinggi' },
      { key: 'b', label: 'Sisi miring' },
    ],
  },
  'belah-ketupat': {
    name: 'Belah Ketupat',
    fields: [
      { key: 'd1', sym: 'd₁', label: 'Diagonal 1' },
      { key: 'd2', sym: 'd₂', label: 'Diagonal 2' },
    ],
  },
  'layang-layang': {
    name: 'Layang-Layang',
    fields: [
      { key: 'd1', sym: 'd₁', label: 'Diagonal 1' },
      { key: 'd2', sym: 'd₂', label: 'Diagonal 2' },
      { key: 'a', label: 'Sisi pendek' },
      { key: 'b', label: 'Sisi panjang' },
    ],
  },

  // --- Bangun ruang ---
  kubus: { name: 'Kubus', fields: [{ key: 's', label: 'Rusuk' }] },
  balok: {
    name: 'Balok',
    fields: [
      { key: 'p', label: 'Panjang' },
      { key: 'l', label: 'Lebar' },
      { key: 't', label: 'Tinggi' },
    ],
  },
  tabung: {
    name: 'Tabung',
    fields: [{ key: 'r', label: 'Jari-jari alas' }, { key: 't', label: 'Tinggi' }],
  },
  kerucut: {
    name: 'Kerucut',
    fields: [{ key: 'r', label: 'Jari-jari alas' }, { key: 't', label: 'Tinggi' }],
  },
  bola: { name: 'Bola', fields: [{ key: 'r', label: 'Jari-jari' }] },
  'prisma-segitiga': {
    name: 'Prisma Segitiga',
    fields: [
      { key: 'a', label: 'Alas segitiga' },
      { key: 'ta', sym: 'tₐ', label: 'Tinggi segitiga' },
      { key: 'b', label: 'Sisi segitiga kedua' },
      { key: 'c', label: 'Sisi segitiga ketiga' },
      { key: 't', label: 'Tinggi prisma' },
    ],
  },
  'limas-segiempat': {
    name: 'Limas Segiempat',
    fields: [{ key: 's', label: 'Sisi alas (persegi)' }, { key: 't', label: 'Tinggi limas' }],
  },
};

// ============================================================
// Panel kalkulator: pilih bangun -> form input dinamis
// ============================================================

const CARD_SELECTED = ['bg-butter-100', 'border-brand-brown', 'ring-2', 'ring-brand-brown/30'];
const CARD_IDLE = ['bg-white', 'border-brand-border'];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function scrollToCard(element) {
  element.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
}

function setupPanel(prefix) {
  const cards = document.querySelectorAll(`#${prefix} .shape-card`);
  const inputCard = document.getElementById(`${prefix}-input-card`);
  const inputTitle = inputCard.querySelector('h3 span');
  const inputsEl = document.getElementById(`${prefix}-inputs`);
  const form = document.getElementById(`form-${prefix}`);
  const resetButton = document.getElementById(`reset-${prefix}`);
  const resultCard = document.getElementById(`${prefix}-result-card`);

  let currentKey = null;

  form.noValidate = true;
  form.addEventListener('submit', (event) => event.preventDefault());

  function renderInputs(shape) {
    inputsEl.innerHTML = shape.fields
      .map((field) => {
        const id = `${prefix}-input-${field.key}`;
        return `
          <div>
            <label for="${id}" class="block text-sm font-semibold text-coffee-900 mb-1.5">
              ${field.label} <span class="font-mono font-medium text-brand-brown">(${field.sym ?? field.key})</span>
            </label>
            <div class="relative">
              <input id="${id}" name="${field.key}" type="number" inputmode="decimal" step="any" min="0" placeholder="0" required
                class="w-full rounded-xl border border-brand-border bg-butter-50 px-4 py-3 pr-14 text-coffee-900 tabular-nums placeholder:text-coffee-700/40 transition focus:border-brand-brown focus:outline-none focus:ring-2 focus:ring-brand-brown/30 aria-[invalid=true]:border-red-400 aria-[invalid=true]:ring-red-200">
              <span class="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-coffee-700">${UNIT}</span>
            </div>
          </div>`;
      })
      .join('');
  }

  function firstInput() {
    return inputsEl.querySelector('input');
  }

  function selectShape(card) {
    const shape = SHAPES[card.dataset.shape];
    if (!shape) return;
    currentKey = card.dataset.shape;

    cards.forEach((other) => {
      const isSelected = other === card;
      other.setAttribute('aria-pressed', String(isSelected));
      other.classList.remove(...(isSelected ? CARD_IDLE : CARD_SELECTED));
      other.classList.add(...(isSelected ? CARD_SELECTED : CARD_IDLE));
    });

    inputTitle.textContent = `Input Parameter: ${shape.name}`;
    renderInputs(shape);
    resultCard.classList.add('hidden');
    inputCard.classList.remove('hidden');
    scrollToCard(inputCard);
    firstInput().focus({ preventScroll: true });
  }

  cards.forEach((card) => {
    card.setAttribute('aria-pressed', 'false');
    card.addEventListener('click', () => selectShape(card));
  });

  resetButton.addEventListener('click', () => {
    form.reset();
    inputsEl.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
    resultCard.classList.add('hidden');
    firstInput()?.focus();
  });

}

setupPanel('datar');
setupPanel('ruang');
