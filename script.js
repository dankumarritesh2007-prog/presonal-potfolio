/* ==========================================================================
   NEXUS — Portfolio + Productivity + Shop
   script.js
   Vanilla JS, modular structure. Each module owns one responsibility
   and exposes an init() function. Bootstrapped once at the bottom.
   ========================================================================== */

'use strict';

/* ==========================================================================
   MODULE: NavModule
   Handles mobile nav toggle, scroll-spy highlighting, and back-to-top.
   ========================================================================== */
const NavModule = (() => {
  let navToggle, navMenu, navLinks, sections, backToTopBtn;

  function toggleMenu() {
    const isOpen = navMenu.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  }

  function closeMenu() {
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  function handleNavLinkClick(e) {
    // Close mobile menu after clicking a link
    closeMenu();
  }

  function updateActiveLink() {
    const scrollPos = window.scrollY + 120; // offset for header + buffer

    let currentId = sections[0] ? sections[0].id : '';
    sections.forEach((section) => {
      if (scrollPos >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('is-active', isActive);
    });
  }

  function handleBackToTopVisibility() {
    if (window.scrollY > 500) {
      backToTopBtn.hidden = false;
    } else {
      backToTopBtn.hidden = true;
    }
  }

  function handleScroll() {
    updateActiveLink();
    handleBackToTopVisibility();
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function init() {
    navToggle = document.getElementById('navToggle');
    navMenu = document.getElementById('navMenu');
    navLinks = document.querySelectorAll('.nav-link');
    sections = document.querySelectorAll('main section[id]');
    backToTopBtn = document.getElementById('backToTop');

    if (!navToggle || !navMenu) return;

    navToggle.addEventListener('click', toggleMenu);
    navLinks.forEach((link) => link.addEventListener('click', handleNavLinkClick));
    window.addEventListener('scroll', handleScroll, { passive: true });
    backToTopBtn.addEventListener('click', scrollToTop);

    // Run once on load in case page is refreshed mid-scroll
    handleScroll();
  }

  return { init };
})();

/* ==========================================================================
   MODULE: TypingEffect
   Cycles through a list of phrases in the hero headline.
   ========================================================================== */
const TypingEffect = (() => {
  const PHRASES = [
    'AI-powered products.',
    'geospatial data tools.',
    'rural-tech platforms.',
    'things that ship.'
  ];
  const TYPE_SPEED = 65;
  const DELETE_SPEED = 35;
  const PAUSE_AFTER_TYPE = 1800;
  const PAUSE_AFTER_DELETE = 400;

  let el, phraseIndex = 0, charIndex = 0, isDeleting = false;

  function tick() {
    const currentPhrase = PHRASES[phraseIndex];

    if (!isDeleting) {
      charIndex++;
      el.textContent = currentPhrase.slice(0, charIndex);

      if (charIndex === currentPhrase.length) {
        isDeleting = true;
        setTimeout(tick, PAUSE_AFTER_TYPE);
        return;
      }
      setTimeout(tick, TYPE_SPEED);
    } else {
      charIndex--;
      el.textContent = currentPhrase.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % PHRASES.length;
        setTimeout(tick, PAUSE_AFTER_DELETE);
        return;
      }
      setTimeout(tick, DELETE_SPEED);
    }
  }

  function init() {
    el = document.getElementById('typingText');
    if (!el) return;

    // Respect reduced-motion users: show first phrase statically
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      el.textContent = PHRASES[0];
      return;
    }

    setTimeout(tick, 600);
  }

  return { init };
})();

/* ==========================================================================
   MODULE: ScrollReveal
   IntersectionObserver-based reveal-on-scroll for elements with .reveal
   ========================================================================== */
const ScrollReveal = (() => {
  function init() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  return { init };
})();

/* ==========================================================================
   MODULE: TodoApp
   Full CRUD to-do list backed by localStorage.
   Storage key: 'nexus_todos'
   Task shape: { id, text, completed, createdAt }
   ========================================================================== */
const TodoApp = (() => {
  const STORAGE_KEY = 'nexus_todos';

  let tasks = [];
  let currentFilter = 'all';
  let searchQuery = '';

  let form, input, list, counter, emptyState, searchInput, filterBtns;

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      tasks = raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.error('Failed to load tasks from localStorage:', err);
      tasks = [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('Failed to save tasks to localStorage:', err);
    }
  }

  function generateId() {
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    tasks.unshift({
      id: generateId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now()
    });

    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  }

  function toggleComplete(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      render();
    }
  }

  function editTask(id, newText) {
    const trimmed = newText.trim();
    const task = tasks.find((t) => t.id === id);
    if (task && trimmed) {
      task.text = trimmed;
      saveTasks();
    }
    render();
  }

  function getFilteredTasks() {
    return tasks.filter((task) => {
      const matchesFilter =
        currentFilter === 'all' ||
        (currentFilter === 'active' && !task.completed) ||
        (currentFilter === 'completed' && task.completed);

      const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `todo-item${task.completed ? ' is-completed' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
      <button
        type="button"
        class="todo-checkbox"
        role="checkbox"
        aria-checked="${task.completed}"
        aria-label="Mark task as ${task.completed ? 'active' : 'complete'}"
      ></button>
      <span class="todo-item-text">${escapeHtml(task.text)}</span>
      <div class="todo-item-actions">
        <button type="button" class="icon-btn icon-btn--edit" aria-label="Edit task" title="Edit">✎</button>
        <button type="button" class="icon-btn icon-btn--danger" aria-label="Delete task" title="Delete">🗑</button>
      </div>
    `;

    // Checkbox: toggle complete
    li.querySelector('.todo-checkbox').addEventListener('click', () => toggleComplete(task.id));

    // Delete
    li.querySelector('.icon-btn--danger').addEventListener('click', () => deleteTask(task.id));

    // Edit: swap text span for an input
    li.querySelector('.icon-btn--edit').addEventListener('click', () => enterEditMode(li, task));

    return li;
  }

  function enterEditMode(li, task) {
    const textSpan = li.querySelector('.todo-item-text');
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-item-input';
    editInput.value = task.text;
    editInput.setAttribute('aria-label', 'Edit task text');
    editInput.maxLength = 120;

    textSpan.replaceWith(editInput);
    editInput.focus();
    editInput.setSelectionRange(editInput.value.length, editInput.value.length);

    function commit() {
      editTask(task.id, editInput.value);
    }

    editInput.addEventListener('blur', commit);
    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        editInput.blur();
      }
      if (e.key === 'Escape') {
        render(); // cancel edit, revert to saved state
      }
    });
  }

  function updateCounter() {
    const activeCount = tasks.filter((t) => !t.completed).length;
    const total = tasks.length;
    counter.textContent =
      total === 0
        ? '0 tasks'
        : `${activeCount} active · ${total} total`;
  }

  function render() {
    const filtered = getFilteredTasks();

    list.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.hidden = false;
      emptyState.textContent = tasks.length === 0
        ? 'No tasks yet — add your first one above.'
        : 'No tasks match your search or filter.';
    } else {
      emptyState.hidden = true;
      const fragment = document.createDocumentFragment();
      filtered.forEach((task) => fragment.appendChild(createTaskElement(task)));
      list.appendChild(fragment);
    }

    updateCounter();
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    addTask(input.value);
    input.value = '';
    input.focus();
  }

  function handleSearchInput(e) {
    searchQuery = e.target.value;
    render();
  }

  function handleFilterClick(e) {
    const btn = e.currentTarget;
    currentFilter = btn.dataset.filter;

    filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  }

  function init() {
    form = document.getElementById('todoForm');
    input = document.getElementById('todoInput');
    list = document.getElementById('todoList');
    counter = document.getElementById('todoCounter');
    emptyState = document.getElementById('todoEmpty');
    searchInput = document.getElementById('todoSearch');
    filterBtns = document.querySelectorAll('.filter-btn');

    if (!form || !list) return;

    loadTasks();

    form.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', handleSearchInput);
    filterBtns.forEach((btn) => btn.addEventListener('click', handleFilterClick));

    render();
  }

  return { init };
})();

/* ==========================================================================
   MODULE: ProductApp
   Product catalog with search, category filter, and sorting.
   Data is static (in-memory) — no backend/CDN dependency.
   ========================================================================== */
const ProductApp = (() => {
  // 12+ products across multiple categories.
  // Emoji used as lightweight "image" stand-ins since no image CDN/assets
  // were supplied — swap `icon` for a real <img src> when photos are ready.
  const PRODUCTS = [
    { id: 1,  name: 'Aurora Wireless Headphones', price: 129.99, rating: 4.6, category: 'Audio',       icon: '🎧', desc: 'Over-ear wireless headphones with active noise cancellation and 30-hour battery life.' },
    { id: 2,  name: 'Nimbus Mechanical Keyboard',  price: 89.50,  rating: 4.4, category: 'Accessories', icon: '⌨️', desc: 'Hot-swappable mechanical keyboard with per-key RGB and a machined aluminum frame.' },
    { id: 3,  name: 'Halo Smart Watch',             price: 199.00, rating: 4.2, category: 'Wearables',  icon: '⌚', desc: 'Fitness tracking, heart-rate monitoring, and 7-day battery in a minimalist case.' },
    { id: 4,  name: 'Drift Portable SSD 1TB',       price: 84.99,  rating: 4.8, category: 'Storage',    icon: '💾', desc: 'Rugged 1TB external SSD with USB-C and read speeds up to 1050MB/s.' },
    { id: 5,  name: 'Vertex Ergonomic Mouse',        price: 39.99,  rating: 4.3, category: 'Accessories', icon: '🖱️', desc: 'Vertical ergonomic mouse designed to reduce wrist strain during long sessions.' },
    { id: 6,  name: 'Lumen Desk Lamp',               price: 54.00,  rating: 4.1, category: 'Home Office', icon: '💡', desc: 'Adjustable LED desk lamp with warm-to-cool dimming and USB charging port.' },
    { id: 7,  name: 'Cascade Webcam 4K',             price: 74.99,  rating: 4.0, category: 'Video',      icon: '📷', desc: '4K webcam with auto-focus and a built-in privacy shutter for video calls.' },
    { id: 8,  name: 'Orbit Bluetooth Speaker',       price: 59.99,  rating: 4.5, category: 'Audio',      icon: '🔊', desc: 'Compact waterproof speaker delivering rich bass with a 12-hour battery.' },
    { id: 9,  name: 'Fold Travel Backpack',          price: 109.00, rating: 4.7, category: 'Accessories', icon: '🎒', desc: 'Water-resistant backpack with a padded 16-inch laptop sleeve and anti-theft zip.' },
    { id: 10, name: 'Quartz Mechanical Timer',       price: 24.99,  rating: 3.9, category: 'Home Office', icon: '⏱️', desc: 'Twist-dial kitchen and desk timer for Pomodoro-style focus sessions.' },
    { id: 11, name: 'Pulse Fitness Band',            price: 44.50,  rating: 4.2, category: 'Wearables',  icon: '📶', desc: 'Lightweight fitness band tracking steps, sleep, and heart rate around the clock.' },
    { id: 12, name: 'Strata NAS Drive 4-Bay',        price: 349.00, rating: 4.6, category: 'Storage',    icon: '🗄️', desc: '4-bay network storage enclosure for backups, media streaming, and RAID redundancy.' },
    { id: 13, name: 'Beacon Ring Light',             price: 32.99,  rating: 4.0, category: 'Video',      icon: '⭕', desc: '10-inch LED ring light with tripod stand, ideal for calls and content creation.' },
    { id: 14, name: 'Motion Standing Desk Converter', price: 159.99, rating: 4.4, category: 'Home Office', icon: '🧾', desc: 'Sit-stand desk converter with gas-spring height adjustment and dual monitor support.' }
  ];

  let grid, counter, emptyState, searchInput, categorySelect, sortSelect;
  let searchQuery = '';
  let selectedCategory = 'all';
  let sortMode = 'default';

  function populateCategories() {
    const categories = [...new Set(PRODUCTS.map((p) => p.category))].sort();
    categories.forEach((cat) => {
      const option = document.createElement('option');
      option.value = cat;
      option.textContent = cat;
      categorySelect.appendChild(option);
    });
  }

  function getFilteredSortedProducts() {
    let result = PRODUCTS.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.desc.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    switch (sortMode) {
      case 'price-asc':
        result = result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result = result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result = result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        // 'default' — keep original catalog order
        break;
    }

    return result;
  }

  function formatPrice(price) {
    return `$${price.toFixed(2)}`;
  }

  function createProductCard(product, index) {
    const article = document.createElement('article');
    article.className = 'product-card';
    article.style.animationDelay = `${Math.min(index * 40, 400)}ms`;

    const thumbColors = getThumbColors(product.category);
    article.innerHTML = `
      <div class="product-thumb" style="--thumb-a:${thumbColors[0]}; --thumb-b:${thumbColors[1]};" aria-hidden="true">
        ${product.icon}
      </div>
      <div class="product-body">
        <p class="product-category">${escapeHtml(product.category)}</p>
        <h3 class="product-name">${escapeHtml(product.name)}</h3>
        <p class="product-desc">${escapeHtml(product.desc)}</p>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <span class="product-rating" aria-label="Rating ${product.rating} out of 5">★ ${product.rating.toFixed(1)}</span>
        </div>
      </div>
    `;
    return article;
  }

  function getThumbColors(category) {
    const map = {
      'Audio': ['#7C3AED', '#06B6D4'],
      'Accessories': ['#06B6D4', '#7C3AED'],
      'Wearables': ['#7C3AED', '#94A3B8'],
      'Storage': ['#0EA5E9', '#7C3AED'],
      'Home Office': ['#06B6D4', '#22D3EE'],
      'Video': ['#94A3B8', '#7C3AED']
    };
    return map[category] || ['#7C3AED', '#06B6D4'];
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function render() {
    const filtered = getFilteredSortedProducts();

    grid.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.hidden = false;
      grid.hidden = true;
    } else {
      emptyState.hidden = true;
      grid.hidden = false;
      const fragment = document.createDocumentFragment();
      filtered.forEach((p, i) => fragment.appendChild(createProductCard(p, i)));
      grid.appendChild(fragment);
    }

    counter.textContent = `Showing ${filtered.length} of ${PRODUCTS.length} products`;
  }

  function handleSearch(e) {
    searchQuery = e.target.value;
    render();
  }

  function handleCategoryChange(e) {
    selectedCategory = e.target.value;
    render();
  }

  function handleSortChange(e) {
    sortMode = e.target.value;
    render();
  }

  function init() {
    grid = document.getElementById('productGrid');
    counter = document.getElementById('shopCounter');
    emptyState = document.getElementById('shopEmpty');
    searchInput = document.getElementById('productSearch');
    categorySelect = document.getElementById('categoryFilter');
    sortSelect = document.getElementById('sortSelect');

    if (!grid) return;

    populateCategories();

    searchInput.addEventListener('input', handleSearch);
    categorySelect.addEventListener('change', handleCategoryChange);
    sortSelect.addEventListener('change', handleSortChange);

    render();
  }

  return { init };
})();

/* ==========================================================================
   MODULE: ContactForm
   Client-side validation + simulated submit (no backend available).
   ========================================================================== */
const ContactForm = (() => {
  let form, nameInput, emailInput, messageInput, status;
  let errorName, errorEmail, errorMessage;

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function setError(input, errorEl, message) {
    input.classList.toggle('is-invalid', Boolean(message));
    errorEl.textContent = message || '';
  }

  function validate() {
    let valid = true;

    if (!nameInput.value.trim()) {
      setError(nameInput, errorName, 'Please enter your name.');
      valid = false;
    } else {
      setError(nameInput, errorName, '');
    }

    if (!emailInput.value.trim()) {
      setError(emailInput, errorEmail, 'Please enter your email.');
      valid = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailInput, errorEmail, 'Please enter a valid email address.');
      valid = false;
    } else {
      setError(emailInput, errorEmail, '');
    }

    if (!messageInput.value.trim()) {
      setError(messageInput, errorMessage, 'Please enter a message.');
      valid = false;
    } else if (messageInput.value.trim().length < 10) {
      setError(messageInput, errorMessage, 'Message should be at least 10 characters.');
      valid = false;
    } else {
      setError(messageInput, errorMessage, '');
    }

    return valid;
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!validate()) {
      status.textContent = 'Please fix the errors above.';
      status.className = 'form-status is-error';
      return;
    }

    // No backend is wired up — simulate a successful send.
    // Replace this block with a real fetch() call to your API/email service.
    status.textContent = 'Sending…';
    status.className = 'form-status';

    setTimeout(() => {
      status.textContent = `Thanks, ${nameInput.value.trim()}! Your message has been received.`;
      status.className = 'form-status is-success';
      form.reset();
    }, 700);
  }

  function init() {
    form = document.getElementById('contactForm');
    if (!form) return;

    nameInput = document.getElementById('contactName');
    emailInput = document.getElementById('contactEmail');
    messageInput = document.getElementById('contactMessage');
    status = document.getElementById('formStatus');
    errorName = document.getElementById('errorName');
    errorEmail = document.getElementById('errorEmail');
    errorMessage = document.getElementById('errorMessage');

    form.addEventListener('submit', handleSubmit);
  }

  return { init };
})();

/* ==========================================================================
   MODULE: FooterYear
   Keeps the copyright year current automatically.
   ========================================================================== */
const FooterYear = (() => {
  function init() {
    const el = document.getElementById('footerYear');
    if (el) el.textContent = new Date().getFullYear();
  }
  return { init };
})();

/* ==========================================================================
   BOOTSTRAP
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  NavModule.init();
  TypingEffect.init();
  ScrollReveal.init();
  TodoApp.init();
  ProductApp.init();
  ContactForm.init();
  FooterYear.init();
});
