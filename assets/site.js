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

    // 5. Launch & Beta Waitlist Form (Honeypot + Timing + Cloudflare Turnstile + Double Opt-In Apps Script)
    const waitlistForm = document.getElementById('waitlist-form');
    if (waitlistForm) {
      const submitBtn = document.getElementById('waitlist-submit');
      const statusBox = document.getElementById('waitlist-status');
      const formLoadedAt = Date.now();
      let turnstileToken = '';

      window.onTurnstileSuccess = function (token) {
        turnstileToken = token || '';
      };
      window.onTurnstileExpired = function () {
        turnstileToken = '';
      };
      window.onTurnstileError = function () {
        turnstileToken = '';
      };

      function resetTurnstile() {
        turnstileToken = '';
        if (window.turnstile && typeof window.turnstile.reset === 'function') {
          window.turnstile.reset();
        }
      }

      waitlistForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const honeypotInput = waitlistForm.querySelector('#waitlist-website');
        const emailInput = waitlistForm.querySelector('input[name="entry.2063138561"]');
        const platformInput = waitlistForm.querySelector('input[name="entry.1201993370"]:checked');
        const interestInputs = Array.from(waitlistForm.querySelectorAll('input[name="entry.288720358"]:checked'));

        // Silent drop for automated bots filling the hidden honeypot field
        if (honeypotInput && honeypotInput.value.trim() !== '') {
          waitlistForm.reset();
          resetTurnstile();
          statusBox.className = 'form-status success';
          statusBox.textContent = "✓ Almost done! Check your email for a confirmation link to verify you're human and lock in your spot.";
          return;
        }

        const elapsedMs = Date.now() - formLoadedAt;
        if (elapsedMs < 2000) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Please wait a moment and try submitting again.';
          return;
        }

        const email = emailInput ? emailInput.value.trim() : '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Please enter a valid email address.';
          return;
        }
        if (interestInputs.length === 0) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Please check at least one option (launch notification or beta testing).';
          return;
        }

        const turnstileResponseInput = waitlistForm.querySelector('input[name="cf-turnstile-response"]');
        const token = turnstileToken || (turnstileResponseInput ? turnstileResponseInput.value.trim() : '');
        if (!token) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Please complete the human verification check above.';
          return;
        }

        const endpoint = (waitlistForm.getAttribute('data-apps-script-url') || '').trim();
        if (!endpoint || endpoint.indexOf('REPLACE_WITH_') !== -1) {
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Waitlist signup is being configured. Please check back shortly or reach out on our Support page.';
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        statusBox.className = 'form-status';
        statusBox.textContent = '';

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              email: email,
              platform: platformInput ? platformInput.value : 'Both',
              interests: interestInputs.map(function (cb) { return cb.value; }),
              turnstileToken: token,
              website: '',
              elapsedMs: elapsedMs
            })
          });
          const data = await response.json();

          if (response.ok && data && data.ok) {
            waitlistForm.reset();
            resetTurnstile();
            statusBox.className = 'form-status success';
            statusBox.textContent = data.message || ("✓ Almost done! We sent a confirmation email to " + email + " — click the link inside to verify you're human and lock in your spot.");
          } else {
            resetTurnstile();
            statusBox.className = 'form-status error';
            statusBox.textContent = (data && data.error) || 'Could not complete signup right now. Please try again.';
          }
        } catch (err) {
          resetTurnstile();
          statusBox.className = 'form-status error';
          statusBox.textContent = 'Could not complete signup right now. Please check your connection and try again, or visit our Support page.';
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Join Waitlist';
        }
      });
    }
  });
})();
