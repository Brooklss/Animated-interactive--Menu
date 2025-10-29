(function () {
  const root = document.documentElement;
  const app = document.getElementById('app');
  const grid = document.getElementById('menuGrid');
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const searchInput = document.getElementById('searchInput');
  const themeToggle = document.getElementById('themeToggle');
  const dialogEl = document.getElementById('itemDialog');
  const dialogClose = dialogEl.querySelector('.dialog__close');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogDesc = document.getElementById('dialogDesc');
  const dialogMedia = document.getElementById('dialogMedia');
  const dialogTags = document.getElementById('dialogTags');
  const dialogPrice = document.getElementById('dialogPrice');
  const yearEl = document.getElementById('year');

  // --- Sample menu data ---
  /** @typedef {{id:string,title:string,desc:string,price:number,category:'starters'|'mains'|'desserts'|'drinks', tags:string[], img:string}} MenuItem */
  /** @type {MenuItem[]} */
  const MENU = [
    { id: 'bruschetta', title: 'Heirloom Tomato Bruschetta', desc: 'Grilled sourdough, basil oil, balsamic pearls', price: 9, category: 'starters', tags: ['vegetarian'], img: 'https://images.unsplash.com/photo-1604908554027-88968e6b4aa6?q=80&w=1200&auto=format&fit=crop' },
    { id: 'soup', title: 'Roasted Pumpkin Soup', desc: 'Coconut cream, chili crunch, toasted pepitas', price: 8, category: 'starters', tags: ['vegan','spicy'], img: 'https://images.unsplash.com/photo-1533777324565-a040eb52fac1?q=80&w=1200&auto=format&fit=crop' },
    { id: 'burger', title: 'Wagyu Smash Burger', desc: 'Double patties, onion jam, raclette, brioche', price: 18, category: 'mains', tags: [], img: 'https://images.unsplash.com/photo-1550317138-10000687a72b?q=80&w=1200&auto=format&fit=crop' },
    { id: 'risotto', title: 'Wild Mushroom Risotto', desc: 'Porcini, truffle butter, shaved parmesan', price: 21, category: 'mains', tags: ['vegetarian'], img: 'https://images.unsplash.com/photo-1541782814452-d4e4b83c2d39?q=80&w=1200&auto=format&fit=crop' },
    { id: 'salmon', title: 'Miso Glazed Salmon', desc: 'Charred broccolini, sesame rice, yuzu', price: 24, category: 'mains', tags: ['gluten-free'], img: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop' },
    { id: 'tiramisu', title: 'Classic Tiramisu', desc: 'Espresso-soaked ladyfingers, mascarpone cloud', price: 10, category: 'desserts', tags: [], img: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?q=80&w=1200&auto=format&fit=crop' },
    { id: 'panna', title: 'Vanilla Bean Panna Cotta', desc: 'Berry coulis, lemon zest', price: 9, category: 'desserts', tags: ['gluten-free'], img: 'https://images.unsplash.com/photo-1488477304112-4944851de03d?q=80&w=1200&auto=format&fit=crop' },
    { id: 'spritz', title: 'Citrus Garden Spritz', desc: 'Grapefruit, rosemary, gentian, sparkling', price: 12, category: 'drinks', tags: ['signature'], img: 'https://images.unsplash.com/photo-1551024709-8f23befc6cf7?q=80&w=1200&auto=format&fit=crop' },
    { id: 'negroni', title: 'Smoked Negroni', desc: 'Gin, bitters, vermouth, orange smoke', price: 15, category: 'drinks', tags: ['spirit-forward'], img: 'https://images.unsplash.com/photo-1546173159-315724a31696?q=80&w=1200&auto=format&fit=crop' },
  ];

  // --- State ---
  let currentCategory = 'all';
  let query = '';

  // --- Theme Toggle ---
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') document.documentElement.setAttribute('data-theme', 'light');
  themeToggle.textContent = document.documentElement.getAttribute('data-theme') === 'light' ? '☀️' : '🌙';
  themeToggle.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.removeItem('theme');
      themeToggle.textContent = '🌙';
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
      themeToggle.textContent = '☀️';
    }
  });

  // --- Render ---
  function matches(item) {
    const inCategory = currentCategory === 'all' || item.category === currentCategory;
    if (!inCategory) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  // Currency settings: display ETB and ensure displayed amounts are > 300
  const CURRENCY = 'ETB';
  const EXCHANGE_RATE = 40; // multiplier from menu base price to ETB (adjustable)
  const MIN_DISPLAY = 301; // ensure displayed amounts are more than 300+
  function formatPrice(n) {
    const converted = Math.max(n * EXCHANGE_RATE, MIN_DISPLAY);
    return `${CURRENCY} ${converted.toFixed(2)}`;
  }

  function createCard(item) {
    const el = document.createElement('article');
    el.className = 'card tilt reveal';
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${item.title}, ${formatPrice(item.price)}`);

    el.innerHTML = `
      <div class="tilt__shadow" aria-hidden="true"></div>
      <div class="card__media">
        <img class="card__img" alt="${escapeHtml(item.title)}" src="${item.img}" loading="lazy"/>
      </div>
      <div class="card__body">
        <h3 class="card__title">${escapeHtml(item.title)}</h3>
        <p class="card__desc">${escapeHtml(item.desc)}</p>
        <div class="card__meta">
          <div class="tags">${item.tags.map(tag => `<span class="tag ${tagClass(tag)}">${escapeHtml(labelize(tag))}</span>`).join('')}</div>
          <span class="price">${formatPrice(item.price)}</span>
        </div>
      </div>
    `;

    el.addEventListener('click', () => openDialog(item));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDialog(item); } });
    attachTilt(el);
    return el;
  }

  function render() {
    grid.innerHTML = '';
    const items = MENU.filter(matches);
    items.forEach((item, i) => {
      const card = createCard(item);
      card.style.setProperty('--d', `${Math.min(i * 0.04, 0.4)}s`);
      grid.appendChild(card);
    });
    requestAnimationFrame(() => revealObserver.observeAll());
  }

  // --- Tabs ---
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      currentCategory = tab.dataset.category || 'all';
      render();
    });
  });

  // --- Search ---
  let searchDebounce;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      query = searchInput.value.trim();
      render();
    }, 100);
  });

  // --- Dialog ---
  function openDialog(item) {
    dialogTitle.textContent = item.title;
    dialogDesc.textContent = item.desc;
    dialogPrice.textContent = formatPrice(item.price);
    dialogTags.innerHTML = item.tags.map(t => `<span class="tag ${tagClass(t)}">${escapeHtml(labelize(t))}</span>`).join('');
    dialogMedia.innerHTML = `<img alt="${escapeHtml(item.title)}" src="${item.img}" style="width:100%;height:100%;object-fit:cover;display:block;"/>`;
    if (!dialogEl.open) dialogEl.showModal();
  }
  dialogClose.addEventListener('click', () => dialogEl.close());
  dialogEl.addEventListener('click', (e) => { if (e.target === dialogEl) dialogEl.close(); });

  // --- Helpers ---
  function labelize(tag) { return tag.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); }
  function tagClass(tag) {
    const t = tag.toLowerCase();
    if (t.includes('spicy')) return 'tag--spicy';
    if (t.includes('vegan')) return 'tag--vegan';
    return '';
  }
  function escapeHtml(str) { return str.replace(/[&<>"]+/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s])); }

  // --- Reveal on view ---
  const revealObserver = (() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    return {
      observeAll() {
        document.querySelectorAll('.reveal').forEach(el => io.observe(el));
      }
    };
  })();

  // --- Lightweight tilt ---
  function attachTilt(card) {
    const max = 10; // deg
    let rect;
    function onMove(e) {
      if (!rect) rect = card.getBoundingClientRect();
      const x = (e.clientX || (e.touches && e.touches[0].clientX) || 0) - rect.left;
      const y = (e.clientY || (e.touches && e.touches[0].clientY) || 0) - rect.top;
      const rx = ((y / rect.height) - 0.5) * -2 * max;
      const ry = ((x / rect.width) - 0.5) * 2 * max;
      card.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
    function reset() { card.style.transform = ''; rect = undefined; }
    card.addEventListener('mousemove', onMove, { passive: true });
    card.addEventListener('mouseleave', reset);
    card.addEventListener('touchstart', (e) => onMove(e), { passive: true });
    card.addEventListener('touchmove', onMove, { passive: true });
    card.addEventListener('touchend', reset);
  }

  // --- Init ---
  yearEl.textContent = new Date().getFullYear();
  render();
})();


