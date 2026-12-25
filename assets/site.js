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

  function syncThemedScreens(theme) {
    document.querySelectorAll('img[data-light-src]').forEach(function (img) {
      const target = theme === 'light' ? img.getAttribute('data-light-src') : img.getAttribute('data-dark-src');
      if (target && img.getAttribute('src') !== target) {
        img.setAttribute('src', target);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const activeTheme = document.documentElement.getAttribute('data-theme');
    const themeBtn = document.getElementById('theme-toggle');
    updateThemeButton(themeBtn, activeTheme);
    syncThemedScreens(activeTheme);

    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('bh-theme', next);
        updateThemeButton(themeBtn, next);
        syncThemedScreens(next);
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

    // 5. Launch & Beta Waitlist Form (posts directly to Google Forms)
    const waitlistForm = document.getElementById('waitlist-form');
    if (waitlistForm) {
      const submitBtn = document.getElementById('waitlist-submit');
      const statusBox = document.getElementById('waitlist-status');

      waitlistForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const emailInput = waitlistForm.querySelector('input[name="entry.2063138561"]');
        const platformInput = waitlistForm.querySelector('input[name="entry.1201993370"]:checked');
        const interestInputs = Array.from(waitlistForm.querySelectorAll('input[name="entry.288720358"]:checked'));

        const email = emailInput ? emailInput.value.trim() : '';
        if (!email || !email.includes('@')) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Please enter a valid email address.';
          return;
        }
        if (interestInputs.length === 0) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Please check at least one option (launch notification or beta testing).';
          return;
        }

        const params = new URLSearchParams();
        params.append('entry.2063138561', email);
        params.append('entry.1201993370', platformInput ? platformInput.value : 'Both');
        interestInputs.forEach(function (cb) {
          params.append('entry.288720358', cb.value);
        });

        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        statusBox.className = 'form-status';
        statusBox.textContent = '';

        try {
          await fetch(waitlistForm.action, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString()
          });
          waitlistForm.reset();
          statusBox.className = 'form-status success';
          statusBox.textContent = "✓ You're on the list! Thanks for signing up — we'll only reach out about BingeHopper's launch or beta testing.";
        } catch (err) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Could not submit right now (a browser blocker may have blocked Google Forms). Please try the direct Google Form link below.';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Join Waitlist';
        }
      });
    }
  });
})();
