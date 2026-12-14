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
