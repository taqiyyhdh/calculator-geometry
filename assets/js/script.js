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
// Rumus: setiap bangun mengembalikan daftar hasil beserta langkahnya.
// Baris terakhir tiap hasil ("L = 25 cm²") ditambahkan otomatis.
// ============================================================

const fmt = (n) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
const unitOf = (pow) => UNIT + (pow === 3 ? '³' : pow === 2 ? '²' : '');

function triangleError(a, b, c, height) {
  if (a + b <= c || a + c <= b || b + c <= a) {
    return 'Ketiga sisi tidak membentuk segitiga: jumlah dua sisi mana pun harus lebih besar dari sisi ketiga.';
  }
  if (height > Math.min(b, c)) {
    return 'Tinggi segitiga tidak boleh lebih panjang dari sisi kedua maupun sisi ketiga.';
  }
  return null;
}

const FORMULAS = {
  // --- Bangun datar: luas & keliling ---
  persegi: {
    calc: ({ s }) => [
      { label: 'Luas', sym: 'L', pow: 2, value: s * s, steps: ['L = s × s', `L = ${fmt(s)} × ${fmt(s)}`] },
      { label: 'Keliling', sym: 'K', pow: 1, value: 4 * s, steps: ['K = 4 × s', `K = 4 × ${fmt(s)}`] },
    ],
  },
  'persegi-panjang': {
    calc: ({ p, l }) => [
      { label: 'Luas', sym: 'L', pow: 2, value: p * l, steps: ['L = p × l', `L = ${fmt(p)} × ${fmt(l)}`] },
      {
        label: 'Keliling', sym: 'K', pow: 1, value: 2 * (p + l),
        steps: ['K = 2 × (p + l)', `K = 2 × (${fmt(p)} + ${fmt(l)})`],
      },
    ],
  },
  segitiga: {
    validate: ({ a, t, b, c }) => triangleError(a, b, c, t),
    calc: ({ a, t, b, c }) => [
      { label: 'Luas', sym: 'L', pow: 2, value: 0.5 * a * t, steps: ['L = ½ × a × t', `L = ½ × ${fmt(a)} × ${fmt(t)}`] },
      {
        label: 'Keliling', sym: 'K', pow: 1, value: a + b + c,
        steps: ['K = a + b + c', `K = ${fmt(a)} + ${fmt(b)} + ${fmt(c)}`],
      },
    ],
  },
  lingkaran: {
    calc: ({ r }) => [
      {
        label: 'Luas', sym: 'L', pow: 2, value: Math.PI * r * r,
        steps: ['L = π × r²', `L = π × ${fmt(r)}²`, `L = 3,14159… × ${fmt(r * r)}`],
      },
      {
        label: 'Keliling', sym: 'K', pow: 1, value: 2 * Math.PI * r,
        steps: ['K = 2 × π × r', `K = 2 × π × ${fmt(r)}`],
      },
    ],
  },
  trapesium: {
    validate: ({ t, c, d }) => (t > Math.min(c, d) ? 'Tinggi trapesium tidak boleh lebih panjang dari kaki-kakinya.' : null),
    calc: ({ a, b, t, c, d }) => [
      {
        label: 'Luas', sym: 'L', pow: 2, value: 0.5 * (a + b) * t,
        steps: ['L = ½ × (a + b) × t', `L = ½ × (${fmt(a)} + ${fmt(b)}) × ${fmt(t)}`],
      },
      {
        label: 'Keliling', sym: 'K', pow: 1, value: a + b + c + d,
        steps: ['K = a + b + c + d', `K = ${fmt(a)} + ${fmt(b)} + ${fmt(c)} + ${fmt(d)}`],
      },
    ],
  },
  jajargenjang: {
    validate: ({ t, b }) => (t > b ? 'Tinggi jajargenjang tidak boleh lebih panjang dari sisi miringnya.' : null),
    calc: ({ a, t, b }) => [
      { label: 'Luas', sym: 'L', pow: 2, value: a * t, steps: ['L = a × t', `L = ${fmt(a)} × ${fmt(t)}`] },
      {
        label: 'Keliling', sym: 'K', pow: 1, value: 2 * (a + b),
        steps: ['K = 2 × (a + b)', `K = 2 × (${fmt(a)} + ${fmt(b)})`],
      },
    ],
  },
  'belah-ketupat': {
    calc: ({ d1, d2 }) => {
      const s = Math.hypot(d1 / 2, d2 / 2);
      return [
        { label: 'Luas', sym: 'L', pow: 2, value: 0.5 * d1 * d2, steps: ['L = ½ × d₁ × d₂', `L = ½ × ${fmt(d1)} × ${fmt(d2)}`] },
        {
          label: 'Keliling', sym: 'K', pow: 1, value: 4 * s,
          steps: [
            's = √((d₁ ÷ 2)² + (d₂ ÷ 2)²)',
            `s = √(${fmt(d1 / 2)}² + ${fmt(d2 / 2)}²) = ${fmt(s)}`,
            'K = 4 × s',
            `K = 4 × ${fmt(s)}`,
          ],
        },
      ];
    },
  },
  'layang-layang': {
    calc: ({ d1, d2, a, b }) => [
      { label: 'Luas', sym: 'L', pow: 2, value: 0.5 * d1 * d2, steps: ['L = ½ × d₁ × d₂', `L = ½ × ${fmt(d1)} × ${fmt(d2)}`] },
      {
        label: 'Keliling', sym: 'K', pow: 1, value: 2 * (a + b),
        steps: ['K = 2 × (a + b)', `K = 2 × (${fmt(a)} + ${fmt(b)})`],
      },
    ],
  },

  // --- Bangun ruang: volume & luas permukaan ---
  kubus: {
    calc: ({ s }) => [
      { label: 'Volume', sym: 'V', pow: 3, value: s ** 3, steps: ['V = s³', `V = ${fmt(s)}³`] },
      { label: 'Luas Permukaan', sym: 'LP', pow: 2, value: 6 * s * s, steps: ['LP = 6 × s²', `LP = 6 × ${fmt(s)}²`] },
    ],
  },
  balok: {
    calc: ({ p, l, t }) => [
      { label: 'Volume', sym: 'V', pow: 3, value: p * l * t, steps: ['V = p × l × t', `V = ${fmt(p)} × ${fmt(l)} × ${fmt(t)}`] },
      {
        label: 'Luas Permukaan', sym: 'LP', pow: 2, value: 2 * (p * l + p * t + l * t),
        steps: [
          'LP = 2 × (p×l + p×t + l×t)',
          `LP = 2 × (${fmt(p * l)} + ${fmt(p * t)} + ${fmt(l * t)})`,
        ],
      },
    ],
  },
  tabung: {
    calc: ({ r, t }) => [
      {
        label: 'Volume', sym: 'V', pow: 3, value: Math.PI * r * r * t,
        steps: ['V = π × r² × t', `V = π × ${fmt(r)}² × ${fmt(t)}`],
      },
      {
        label: 'Luas Permukaan', sym: 'LP', pow: 2, value: 2 * Math.PI * r * (r + t),
        steps: ['LP = 2 × π × r × (r + t)', `LP = 2 × π × ${fmt(r)} × (${fmt(r)} + ${fmt(t)})`],
      },
    ],
  },
  kerucut: {
    calc: ({ r, t }) => {
      const s = Math.hypot(r, t);
      return [
        {
          label: 'Volume', sym: 'V', pow: 3, value: (Math.PI * r * r * t) / 3,
          steps: ['V = ⅓ × π × r² × t', `V = ⅓ × π × ${fmt(r)}² × ${fmt(t)}`],
        },
        {
          label: 'Luas Permukaan', sym: 'LP', pow: 2, value: Math.PI * r * (r + s),
          steps: [
            's = √(r² + t²)',
            `s = √(${fmt(r)}² + ${fmt(t)}²) = ${fmt(s)}`,
            'LP = π × r × (r + s)',
            `LP = π × ${fmt(r)} × (${fmt(r)} + ${fmt(s)})`,
          ],
        },
      ];
    },
  },
  bola: {
    calc: ({ r }) => [
      { label: 'Volume', sym: 'V', pow: 3, value: (4 / 3) * Math.PI * r ** 3, steps: ['V = 4/3 × π × r³', `V = 4/3 × π × ${fmt(r)}³`] },
      { label: 'Luas Permukaan', sym: 'LP', pow: 2, value: 4 * Math.PI * r * r, steps: ['LP = 4 × π × r²', `LP = 4 × π × ${fmt(r)}²`] },
    ],
  },
  'prisma-segitiga': {
    validate: ({ a, ta, b, c }) => triangleError(a, b, c, ta),
    calc: ({ a, ta, b, c, t }) => {
      const base = 0.5 * a * ta;
      return [
        {
          label: 'Volume', sym: 'V', pow: 3, value: base * t,
          steps: ['V = (½ × a × tₐ) × t', `V = (½ × ${fmt(a)} × ${fmt(ta)}) × ${fmt(t)}`, `V = ${fmt(base)} × ${fmt(t)}`],
        },
        {
          label: 'Luas Permukaan', sym: 'LP', pow: 2, value: 2 * base + (a + b + c) * t,
          steps: [
            'LP = 2 × luas alas + keliling alas × t',
            `LP = 2 × ${fmt(base)} + (${fmt(a)} + ${fmt(b)} + ${fmt(c)}) × ${fmt(t)}`,
          ],
        },
      ];
    },
  },
  'limas-segiempat': {
    calc: ({ s, t }) => {
      const slant = Math.hypot(t, s / 2);
      return [
        { label: 'Volume', sym: 'V', pow: 3, value: (s * s * t) / 3, steps: ['V = ⅓ × s² × t', `V = ⅓ × ${fmt(s)}² × ${fmt(t)}`] },
        {
          label: 'Luas Permukaan', sym: 'LP', pow: 2, value: s * s + 2 * s * slant,
          steps: [
            'tₛ = √(t² + (s ÷ 2)²)   ← tinggi sisi tegak',
            `tₛ = √(${fmt(t)}² + ${fmt(s / 2)}²) = ${fmt(slant)}`,
            'LP = s² + 4 × (½ × s × tₛ)',
            `LP = ${fmt(s)}² + 4 × (½ × ${fmt(s)} × ${fmt(slant)})`,
          ],
        },
      ];
    },
  },
};

// ============================================================
// Panel kalkulator: pilih bangun -> form input -> hasil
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
  const badgesEl = document.getElementById(`${prefix}-result-badges`);
  const stepsEl = document.getElementById(`${prefix}-result-steps`);
  const copyButton = document.getElementById(`copy-${prefix}`);
  const copyLabel = copyButton.querySelector('span');

  let currentKey = null;
  let copyText = '';
  let copyTimer = null;

  // Validasi dilakukan sendiri supaya pesan errornya berbahasa Indonesia & konsisten
  form.noValidate = true;

  const errorEl = document.createElement('p');
  errorEl.id = `${prefix}-error`;
  errorEl.setAttribute('role', 'alert');
  errorEl.className = 'hidden mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700';
  inputsEl.after(errorEl);

  function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
  }

  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
  }

  function hideResult() {
    resultCard.classList.add('hidden');
    copyText = '';
  }

  function readValues(shape) {
    const values = {};
    const invalid = [];
    shape.fields.forEach((field) => {
      const input = form.elements[field.key];
      const value = input.value.trim() === '' ? NaN : Number(input.value);
      const isInvalid = !(value > 0);
      input.setAttribute('aria-invalid', String(isInvalid));
      if (isInvalid) invalid.push(input);
      values[field.key] = value;
    });
    return { values, invalid };
  }

  function renderResult(shape, values, results) {
    badgesEl.innerHTML = results
      .map(
        (r) => `
          <div class="rounded-xl border border-brand-border bg-butter-100 p-4">
            <p class="text-xs font-semibold uppercase tracking-wider text-coffee-700">${r.label}</p>
            <p class="mt-1 text-2xl font-extrabold text-coffee-900 tabular-nums">
              ${fmt(r.value)} <span class="text-base font-semibold text-coffee-700">${unitOf(r.pow)}</span>
            </p>
          </div>`,
      )
      .join('');

    stepsEl.innerHTML = results
      .map(
        (r) => `
          <div class="pt-3 first:pt-0">
            <p class="font-sans text-xs font-semibold text-coffee-700 mb-1">${r.label}</p>
            ${r.steps.map((step) => `<p>${step}</p>`).join('')}
            <p class="font-bold text-coffee-900">${r.sym} = ${fmt(r.value)} ${unitOf(r.pow)}</p>
          </div>`,
      )
      .join('');

    const inputsLine = shape.fields.map((f) => `${f.sym ?? f.key} = ${fmt(values[f.key])} ${UNIT}`).join(', ');
    copyText = [
      shape.name,
      inputsLine,
      ...results.map((r) => `${r.label} = ${fmt(r.value)} ${unitOf(r.pow)}`),
    ].join('\n');

    resultCard.classList.remove('hidden');
    scrollToCard(resultCard);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const shape = SHAPES[currentKey];
    if (!shape) return;

    const { values, invalid } = readValues(shape);
    if (invalid.length) {
      hideResult();
      showError('Isi semua kolom dengan angka lebih dari 0.');
      invalid[0].focus();
      return;
    }

    const formula = FORMULAS[currentKey];
    const message = formula.validate?.(values);
    if (message) {
      hideResult();
      showError(message);
      return;
    }

    clearError();
    renderResult(shape, values, formula.calc(values));
  });

  // Tanda merah hilang begitu kolom yang salah diperbaiki
  inputsEl.addEventListener('input', (event) => event.target.removeAttribute('aria-invalid'));

  copyButton.addEventListener('click', async () => {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      copyLabel.textContent = 'Tersalin!';
    } catch {
      copyLabel.textContent = 'Gagal menyalin';
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyLabel.textContent = 'Salin Hasil';
    }, 1500);
  });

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
    clearError();
    hideResult();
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
    clearError();
    hideResult();
    firstInput()?.focus();
  });
}

setupPanel('datar');
setupPanel('ruang');
