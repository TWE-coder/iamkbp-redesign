/* ==========================================================================
   Kiran Babu P (KBP) — Modern Interactive Enhancements (ES Module)
   Implements:
   - Conditional Invoker Commands polyfill fallback (command/commandfor)
   - Native <dialog closedby="any"> light-dismiss fallback
   - Top-layer dialog exit animation fallback for browsers without overlay/display transitions
   - :user-invalid ARIA state & polite live-region synchronization
   - Scroll-Driven Animation IntersectionObserver fallback
   ========================================================================== */

/* 1. Conditionally polyfill Invoker Commands (command/commandfor) only when missing */
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  import('https://esm.run/invokers-polyfill').catch(() => {
    // Graceful inline fallback if offline without CDN access
    document.querySelectorAll('button[commandfor][command]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('commandfor'));
        const cmd = btn.getAttribute('command');
        if (!target) return;
        if (cmd === 'show-modal' && typeof target.showModal === 'function') target.showModal();
        else if (cmd === 'close' && typeof target.close === 'function') target.close();
      });
    });
  });
}

/* 2. Single polite live region for page announcements */
const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.classList.add('visually-hidden');
document.body.append(announcer);

let announceTimer;
const announcePolite = (message, delay = 100) => {
  clearTimeout(announceTimer);
  announcer.textContent = '';
  announceTimer = setTimeout(() => {
    announcer.textContent = message;
  }, delay);
};

/* 3. Top-Layer Exit Animation Capability Probe & Helper */
let supportsDisplayTransition;
const canTransitionDisplay = () => {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
};

const supportsTopLayerExit = () =>
  Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());

const closeDialogAnimated = async (dialog, returnValue = '') => {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400))
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close(returnValue);
};

/* Route native cancel (Esc / closedby light dismiss) through animated close when fallback is active */
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('cancel', (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      closeDialogAnimated(dialog);
    }
  });

  dialog.addEventListener('close', () => {
    dialog.removeAttribute('data-closing');
    dialog.returnValue = '';
  });
});

/* 4. Native <dialog closedby="any"> light-dismiss fallback for browsers without closedBy */
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) {
        closeDialogAnimated(dialog);
      }
    });
  });
}

/* 5. Venture Details Modal (dynamic content population + open) */
const ventureData = {
  abfy: {
    tag: 'Television & Franchising',
    title: 'ABFY — A Business For You',
    summary:
      "India's first television show dedicated to franchises and dealerships, founded by Kiran Babu P to create accessible, high-visibility growth opportunities for aspiring entrepreneurs in the most economical and appealing manner.",
    highlights: [
      'Pioneered television-led franchise and dealership discovery in India',
      'Bridges emerging brands with aspiring business owners across regions',
      'Designed for economical entry and structured entrepreneurial growth'
    ],
    url: 'https://abfyglobal.com/',
    urlLabel: 'Visit abfyglobal.com',
    topic: 'Franchise Development'
  },
  'business-plate': {
    tag: 'Group Investments & Franchising',
    title: 'Business Plate',
    summary:
      'A distinctive venture founded by KBP that enables aspiring entrepreneurs to enter the business world with minimal capital and reduced risk through structured group investments in franchises and dealerships.',
    highlights: [
      'Lowers financial barriers to franchise and dealership ownership',
      'Structured group-investment model designed to mitigate individual risk',
      'Empowers first-time entrepreneurs with collaborative business entry'
    ],
    url: 'https://businessplate.com/',
    urlLabel: 'Visit businessplate.com',
    topic: 'Franchise Development'
  },
  'nooks-cameras': {
    tag: 'Media Production · Hyderabad',
    title: 'Nooks & Cameras',
    summary:
      'An exclusive indoor shooting destination in Hyderabad established to support productions ranging from interviews, podcasts, and movies to green-mat studio setups for VFX.',
    highlights: [
      'Purpose-built indoor studio environments in Hyderabad',
      'Supports interviews, films, podcasts, and commercial shoots',
      'Dedicated green-mat studio infrastructure for VFX production'
    ],
    url: 'https://nooksandcameras.com/',
    urlLabel: 'Visit nooksandcameras.com',
    topic: 'Venture Partnership'
  },
  agap: {
    tag: 'Graphics & Visual Effects',
    title: 'AGAP Design & VFX Studios',
    summary:
      'A creative production studio established by KBP to deliver state-of-the-art graphics, design, and visual effects for feature films, advertisements, and modern digital media.',
    highlights: [
      'High-craft visual effects and motion graphics for cinema and advertising',
      'End-to-end visual storytelling for entertainment and brand campaigns',
      'Integrated with KBP’s broader media production ecosystem'
    ],
    url: null,
    urlLabel: null,
    topic: 'Venture Partnership'
  },
  'idea-box': {
    tag: 'Concept Design & Ideation',
    title: 'Idea Box',
    summary:
      'An innovation and venture-concept initiative focused on crafting original, commercially grounded business ideas through market research, analytics, and strategic concept design.',
    highlights: [
      'Translates market research and analytics into differentiated business concepts',
      'Helps founders discover unique ideas tailored to their capital and goals',
      'Backed by KBP’s cross-industry experience across 15+ business streams'
    ],
    url: null,
    urlLabel: null,
    topic: 'New Business Ideas'
  }
};

const ventureDialog = document.getElementById('venture-dialog');
const vdTag = document.getElementById('vd-tag');
const vdTitle = document.getElementById('vd-title');
const vdSummary = document.getElementById('vd-summary');
const vdHighlights = document.getElementById('vd-highlights');
const vdExternal = document.getElementById('vd-external');
const vdInquire = document.getElementById('vd-inquire');
const topicSelect = document.getElementById('contact-topic');
const contactSection = document.getElementById('contact');

let activeVentureTopic = 'Business Consultancy';

document.querySelectorAll('[data-venture]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-venture');
    const item = ventureData[key];
    if (!item || !ventureDialog) return;

    vdTag.textContent = item.tag;
    vdTitle.textContent = item.title;
    vdSummary.textContent = item.summary;
    vdHighlights.textContent = '';
    item.highlights.forEach((point) => {
      const li = document.createElement('li');
      li.textContent = point;
      vdHighlights.append(li);
    });

    if (item.url) {
      vdExternal.href = item.url;
      vdExternal.textContent = item.urlLabel;
      vdExternal.hidden = false;
    } else {
      vdExternal.hidden = true;
    }

    activeVentureTopic = item.topic;
    ventureDialog.showModal();
  });
});

if (vdInquire && ventureDialog) {
  vdInquire.addEventListener('click', async () => {
    await closeDialogAnimated(ventureDialog, 'inquire');
    if (topicSelect) {
      topicSelect.value = activeVentureTopic;
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    const nameInput = document.getElementById('contact-name');
    if (nameInput) {
      setTimeout(() => nameInput.focus(), 350);
    }
  });
}

/* Close mobile navigation dialog when an in-page anchor link is activated */
const mobileNavDialog = document.getElementById('mobile-nav-dialog');
if (mobileNavDialog) {
  mobileNavDialog.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      closeDialogAnimated(mobileNavDialog);
    });
  });
}

/* 6. Copy-to-Clipboard Email Chips */
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const value = btn.getAttribute('data-copy');
    const originalLabel = btn.textContent;
    try {
      await navigator.clipboard.writeText(value);
      btn.textContent = 'Copied';
      announcePolite(`${value} copied to clipboard.`);
    } catch {
      btn.textContent = 'Copied';
    }
    setTimeout(() => {
      btn.textContent = originalLabel;
    }, 1800);
  });
});

/* 7. Accessible Contact Form Validation (:user-invalid + ARIA sync + fallback) */
const contactForm = document.getElementById('kbp-contact-form');
const confirmationBox = document.getElementById('form-confirmation');
const confirmSummary = document.getElementById('confirm-summary');
const confirmWhatsapp = document.getElementById('confirm-whatsapp');
const confirmEmail = document.getElementById('confirm-email');
const resetFormBtn = document.getElementById('reset-form-btn');

if (contactForm) {
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const announced = new WeakSet();

  const syncField = (el, shouldAnnounce = false) => {
    if (!el.matches?.('input:not([aria-hidden="true"]), select, textarea')) return;

    let invalid = false;
    if (supportsUserInvalid) {
      invalid = el.matches(':user-invalid');
    } else {
      const state = dirtyState.get(el);
      invalid = Boolean(state?.hasInteracted && state?.hasBlurred && !el.validity.valid);
      el.classList.toggle('user-invalid-fallback', invalid);
      el.classList.toggle('user-valid-fallback', Boolean(state?.hasBlurred && el.validity.valid));
    }

    if (invalid) {
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      if (shouldAnnounce && !announced.has(el)) {
        const errorEl = document.getElementById(el.dataset.error);
        if (errorEl) {
          const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
          announcePolite(label + spokenText(errorEl), 400);
        }
        announced.add(el);
      }
    } else {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      announced.delete(el);
    }
  };

  contactForm.querySelectorAll('input:not([aria-hidden="true"]), select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  contactForm.addEventListener(
    'blur',
    (e) => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea')) return;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasBlurred = true;
      dirtyState.set(el, st);
      syncField(el, true);
    },
    true
  );

  contactForm.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.matches?.('input, select, textarea')) return;
    const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    st.hasInteracted = true;
    dirtyState.set(el, st);
    if (el.hasAttribute('aria-invalid')) {
      syncField(el, false);
    }
  });

  contactForm.addEventListener(
    'change',
    (e) => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea')) return;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasInteracted = true;
      st.hasBlurred = true;
      dirtyState.set(el, st);
      syncField(el, true);
    },
    true
  );

  contactForm.addEventListener(
    'invalid',
    (e) => {
      const el = e.target;
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      announced.add(el);
      syncField(el, false);
    },
    true
  );

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!contactForm.checkValidity()) {
      const firstInvalid = contactForm.querySelector(':invalid');
      contactForm.querySelectorAll('input:not([aria-hidden="true"]), select, textarea').forEach((el) => {
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        syncField(el, false);
      });
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const data = new FormData(contactForm);
    if (String(data.get('website') || '').trim()) return;

    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const topic = String(data.get('topic') || 'Business Consultancy').trim();
    const message = String(data.get('message') || '').trim();

    const composedBody = [
      'Hi Mr. Kiran Babu P,',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone/WhatsApp: ${phone}` : null,
      `Topic: ${topic}`,
      '',
      'Message:',
      message
    ]
      .filter((line) => line !== null)
      .join('\n');

    confirmWhatsapp.href = `https://wa.me/919052197789?text=${encodeURIComponent(composedBody)}`;
    confirmEmail.href = `mailto:info@iamkbp.com?subject=${encodeURIComponent(
      `Inquiry from ${name}: ${topic}`
    )}&body=${encodeURIComponent(composedBody)}`;

    const endpoint = contactForm.dataset.endpoint?.trim();
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    let deliveredDirectly = false;

    if (endpoint) {
      const originalText = submitBtn?.textContent || 'Send Inquiry to KBP';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, topic, message })
        });
        deliveredDirectly = res.ok;
      } catch {
        deliveredDirectly = false;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    }

    const confirmHeading = confirmationBox.querySelector('h3');
    if (deliveredDirectly) {
      if (confirmHeading) confirmHeading.textContent = 'Inquiry Sent';
      confirmSummary.textContent = `Thank you, ${name}. Your inquiry regarding "${topic}" has been delivered to Kiran Babu P. You can also reach out immediately on WhatsApp or Email below.`;
      announcePolite('Your inquiry has been sent to Kiran Babu P.');
    } else {
      if (confirmHeading) confirmHeading.textContent = 'Inquiry Ready to Send';
      confirmSummary.textContent = `Thank you, ${name}. Your inquiry regarding "${topic}" is ready — send it directly to Kiran Babu P via WhatsApp or Email below for an immediate response.`;
      announcePolite('Your inquiry has been prepared. Choose WhatsApp or Email to send it directly to KBP.');
    }

    confirmationBox.hidden = false;
    confirmationBox.focus();
  });

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      contactForm.reset();
      confirmationBox.hidden = true;
      setTimeout(() => {
        contactForm.querySelectorAll('input, select, textarea').forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncField(el, false);
        });
        document.getElementById('contact-name')?.focus();
      });
    });
  }
}

/* 8. Scroll-Reveal Fallback (Only when native CSS Scroll-Driven Animations are unavailable) */
if (
  !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
  'IntersectionObserver' in window
) {
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-fallback-visible');
          entry.target.classList.remove('reveal-fallback-hidden');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => {
    el.classList.add('reveal-fallback-hidden');
    observer.observe(el);
  });
}

/* 9. Active Navigation Scrollspy (Native CSS scroll-target-group + :target-current with fallback) */
const primaryNavLinks = document.querySelectorAll('.primary-nav a[href^="#"]');
if (CSS.supports('scroll-target-group: auto')) {
  const syncAriaCurrent = () => {
    const currentLink = document.querySelector('.primary-nav a:target-current');
    primaryNavLinks.forEach((link) => {
      link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
    });
  };
  syncAriaCurrent();
  document.addEventListener('scrollend', syncAriaCurrent);
} else if ('IntersectionObserver' in window) {
  const navLinks = new Map();
  primaryNavLinks.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    if (id) navLinks.set(id, link);
  });

  const sections = [...navLinks.keys()]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = navLinks.get(entry.target.id);
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach((l) => {
              l.classList.remove('target-current');
              l.setAttribute('aria-current', 'false');
            });
            link.classList.add('target-current');
            link.setAttribute('aria-current', 'true');
          }
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => navObserver.observe(section));
  }
}

/* 10. Two-State Color Scheme Toggle (Follows System Default, Persists Divergence Only) */
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

if (themeToggleBtn && colorSchemeMeta) {
  const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const getSystemScheme = () => (darkMediaQuery.matches ? 'dark' : 'light');

  const getStoredScheme = () => {
    try {
      const v = localStorage.getItem('color-scheme');
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  };

  const applyScheme = (scheme) => {
    colorSchemeMeta.content = scheme ?? 'light dark';
  };

  themeToggleBtn.addEventListener('click', () => {
    const systemScheme = getSystemScheme();
    const currentRendered = getStoredScheme() ?? systemScheme;
    const targetScheme = currentRendered === 'dark' ? 'light' : 'dark';

    if (targetScheme === systemScheme) {
      try {
        localStorage.removeItem('color-scheme');
      } catch {}
      applyScheme(null);
      announcePolite(`Switched to ${targetScheme} theme (matching system preference).`);
    } else {
      try {
        localStorage.setItem('color-scheme', targetScheme);
      } catch {}
      applyScheme(targetScheme);
      announcePolite(`Switched to ${targetScheme} theme.`);
    }
  });

  // Stay in sync across tabs when localStorage changes
  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') {
      applyScheme(e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null);
    }
  });
}
