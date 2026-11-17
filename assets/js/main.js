/**
 * Dr.-Ing. Jan Philipp Thoma - Research Website JavaScript
 * Fast, dependency-free interactive functionality
 */

(function () {
  'use strict';

  // --- Theme Management ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  const sunIcon = document.getElementById('sun-icon');
  const moonIcon = document.getElementById('moon-icon');

  function getPreferredTheme() {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      if (sunIcon) sunIcon.style.display = 'block';
      if (moonIcon) moonIcon.style.display = 'none';
    } else {
      if (sunIcon) sunIcon.style.display = 'none';
      if (moonIcon) moonIcon.style.display = 'block';
    }
  }

  // Initialize Theme
  setTheme(getPreferredTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // --- Mobile Navigation Menu ---
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navMenu = document.getElementById('nav-menu');

  if (mobileMenuBtn && navMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isExpanded = navMenu.classList.contains('open');
      mobileMenuBtn.setAttribute('aria-expanded', isExpanded);
    });

    // Close menu when clicking on a link
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', false);
      });
    });
  }

  // --- Toast Notification Helper ---
  const toast = document.getElementById('toast');
  let toastTimeout;

  window.showToast = function (message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  };

  // --- BibTeX & Abstract Toggle / Copy Handlers ---
  window.toggleAbstract = function (id) {
    const el = document.getElementById('abs-' + id);
    if (!el) return;
    el.classList.toggle('show');
  };

  window.toggleBibtex = function (id) {
    const el = document.getElementById('bib-' + id);
    if (!el) return;
    el.classList.toggle('show');
  };

  window.copyBibtex = function (id, event) {
    if (event) event.stopPropagation();
    const pre = document.querySelector('#bib-' + id + ' pre');
    if (!pre) return;
    const text = pre.innerText || pre.textContent;

    navigator.clipboard.writeText(text).then(() => {
      window.showToast('BibTeX copied to clipboard!');
    }).catch(err => {
      console.error('Clipboard copy failed: ', err);
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        window.showToast('BibTeX copied to clipboard!');
      } catch (e) {
        window.showToast('Please copy manually');
      }
      document.body.removeChild(textarea);
    });
  };

  // --- Publication Search & Category Filtering ---
  const searchInput = document.getElementById('pub-search');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const pubCards = document.querySelectorAll('.publication-card');
  const pubCountDisplay = document.getElementById('pub-count');

  let activeCategory = 'all';
  let searchQuery = '';

  function filterPublications() {
    let visibleCount = 0;
    const query = searchQuery.trim().toLowerCase();

    pubCards.forEach(card => {
      const categoryMatch = (activeCategory === 'all') ||
        (card.dataset.category && card.dataset.category.includes(activeCategory)) ||
        (activeCategory === 'featured' && card.dataset.featured === 'true');

      let searchMatch = true;
      if (query.length > 0) {
        const textContent = (card.textContent || '').toLowerCase();
        searchMatch = textContent.includes(query);
      }

      if (categoryMatch && searchMatch) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (pubCountDisplay) {
      pubCountDisplay.textContent = `Showing ${visibleCount} of ${pubCards.length} publications`;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      filterPublications();
    });
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.filter || 'all';
      filterPublications();
    });
  });

  // --- Scrollspy Navigation Indicator ---
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function highlightNavOnScroll() {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + sectionId) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', highlightNavOnScroll, { passive: true });

  // Initial count display
  if (pubCountDisplay) {
    pubCountDisplay.textContent = `Showing ${pubCards.length} of ${pubCards.length} publications`;
  }
})();
