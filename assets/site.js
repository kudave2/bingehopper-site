(function () {
  // 1. Theme initialization & toggle
  const saved = localStorage.getItem('bh-theme');
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialTheme = saved || (prefersLight ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', initialTheme);

  function updateThemeButton(btn, theme) {
    if (!btn) return;
    btn.textContent = theme === 'light' ? '🌙 Dark' : '☀️ Light';
    btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  }

  document.addEventListener('DOMContentLoaded', function () {
    const themeBtn = document.getElementById('theme-toggle');
    updateThemeButton(themeBtn, document.documentElement.getAttribute('data-theme'));

    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('bh-theme', next);
        updateThemeButton(themeBtn, next);
      });
    }

    // 2. Mobile menu toggle
    const menuBtn = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', function () {
        const isOpen = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    // 3. Screenshot Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');

    if (lightbox && lightboxImg) {
      document.querySelectorAll('[data-lightbox]').forEach(function (img) {
        img.addEventListener('click', function () {
          lightboxImg.src = img.getAttribute('src');
          lightboxImg.alt = img.getAttribute('alt') || '';
          if (lightboxCaption) {
            lightboxCaption.textContent = img.getAttribute('data-caption') || img.getAttribute('alt') || '';
          }
          lightbox.classList.add('open');
          lightbox.setAttribute('aria-hidden', 'false');
        });
      });

      function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
      }

      if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeLightbox();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
      });
    }

    // 4. FAQ Search Filter
    const faqInput = document.getElementById('faq-search');
    if (faqInput) {
      const items = Array.from(document.querySelectorAll('details.faq-item'));
      const emptyMsg = document.getElementById('faq-empty');
      faqInput.addEventListener('input', function () {
        const q = faqInput.value.trim().toLowerCase();
        let visible = 0;
        items.forEach(function (el) {
          const text = el.textContent.toLowerCase();
          const match = !q || text.includes(q);
          el.style.display = match ? '' : 'none';
          if (match) visible++;
        });
        if (emptyMsg) {
          emptyMsg.style.display = visible === 0 ? 'block' : 'none';
        }
      });
    }
  });
})();
