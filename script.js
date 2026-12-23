document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    const closeMenu = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = '☰'; };
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '×' : '☰';
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  }
  const search = document.getElementById('resourceSearch');
  const cards = [...document.querySelectorAll('.resource-card')];
  const chips = [...document.querySelectorAll('.filter-chip')];
  const noResults = document.getElementById('noResults');
  const count = document.getElementById('resourceCount');
  let category = 'all';
  const updateResults = () => {
    const query = (search?.value || '').toLowerCase().trim();
    let visible = 0;
    cards.forEach(card => {
      const matchesText = `${card.innerText} ${card.dataset.search || ''}`.toLowerCase().includes(query);
      const matchesCategory = category === 'all' || card.dataset.category === category;
      const show = matchesText && matchesCategory;
      card.hidden = !show;
      if (show) visible++;
    });
    if (noResults) noResults.hidden = visible !== 0;
    if (count) count.textContent = `Showing ${visible} of ${cards.length} resources`;
  };
  if (search) search.addEventListener('input', updateResults);
  chips.forEach(chip => chip.addEventListener('click', () => {
    category = chip.dataset.filter || 'all';
    chips.forEach(item => item.classList.toggle('active', item === chip));
    updateResults();
  }));
  if (cards.length) updateResults();
});
