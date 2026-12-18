/**
 * ROMTERA — Multi-Page Application, Sidebar Navigation, Animations & Role-Based Admin
 */
(() => {
  const STORAGE_KEY = 'romtera_multipage_v2';
  const AUTH_KEY = 'romtera_team_logged_in';
  const DEFAULT_STATE = window.ROMTERA_DEFAULT_STATE;

  function mergeState(parsed) {
    const merged = {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      auth: { ...DEFAULT_STATE.auth, ...(parsed?.auth || {}) },
      brand: { ...DEFAULT_STATE.brand, ...(parsed?.brand || {}) },
      about: { ...DEFAULT_STATE.about, ...(parsed?.about || {}) }
    };
    // Ensure legacy cached prices (690.000 / 900.000) and package specs without LCD Display sync cleanly
    const plusPkg = Array.isArray(merged.packages) ? merged.packages.find((p) => p.id === 'paket-plus') : null;
    const needsLcdSpecSync = !plusPkg || !Array.isArray(plusPkg.features) || !plusPkg.features.some((f) => String(f.name || '').toLowerCase().includes('lcd'));
    if (needsLcdSpecSync) {
      merged.packages = structuredClone(DEFAULT_STATE.packages);
      merged.benefitPoints = structuredClone(DEFAULT_STATE.benefitPoints);
      merged.systemSpecs = structuredClone(DEFAULT_STATE.systemSpecs);
      merged.techFeatures = structuredClone(DEFAULT_STATE.techFeatures);
      if (Array.isArray(merged.faqs) && merged.faqs[1] && DEFAULT_STATE.faqs[1]) {
        merged.faqs[1] = structuredClone(DEFAULT_STATE.faqs[1]);
      }
    }
    if (Array.isArray(merged.packages)) {
      merged.packages = merged.packages.map((pkg) => {
        if (pkg.id === 'paket-basic' && pkg.price === '690.000') {
          return {
            ...pkg,
            price: '780.000',
            waLink: 'https://api.whatsapp.com/send?phone=6285726502612&text=Halo%20ROMTERA%2C%20saya%20ingin%20memesan%20Paket%20Basic%20(Rp%20780.000).'
          };
        }
        if (pkg.id === 'paket-plus' && pkg.price === '900.000') {
          return {
            ...pkg,
            price: '1.200.000',
            waLink: 'https://api.whatsapp.com/send?phone=6285726502612&text=Halo%20ROMTERA%2C%20saya%20ingin%20memesan%20Paket%20Plus%20(Rp%201.200.000).'
          };
        }
        return pkg;
      });
    }
    if (Array.isArray(merged.faqs)) {
      merged.faqs = merged.faqs.map((f) => ({
        ...f,
        q: String(f.q || '').replace('690.000', '780.000').replace('900.000', '1.200.000')
      }));
    }
    if (Array.isArray(merged.presentationSlides)) {
      merged.presentationSlides = merged.presentationSlides.map((s) => ({
        ...s,
        bullets: (s.bullets || []).map((b) => String(b).replace('690.000', '780.000').replace('900.000', '1.200.000'))
      }));
    }
    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      return mergeState(JSON.parse(raw));
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let STATE = loadState();
  let heroIdx = 0;
  let heroLocked = false;
  let benefitIdx = 0;
  let benefitTimer = null;
  let pptIdx = 0;
  let openFaqIdx = null;
  let teamMode = 'lanyard';
  let memberIdx = 0;
  let lightboxGalIdx = 0;
  let lightboxPhotoIdx = 0;

  function getGalleryImages(g) {
    if (!g) return [];
    if (Array.isArray(g.images) && g.images.length) return g.images.filter(Boolean);
    if (g.image) return [g.image];
    return [];
  }

  const isAdmin = () => localStorage.getItem(AUTH_KEY) === '1';
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Route WhatsApp directly without browser "Open WhatsApp app" confirmation screen */
  function buildDirectWaLink(rawLinkOrText) {
    const phone = STATE.brand.wa || '6285726502612';
    let text = '';
    if (String(rawLinkOrText || '').includes('text=')) {
      try {
        const u = new URL(rawLinkOrText);
        text = u.searchParams.get('text') || '';
      } catch {
        text = '';
      }
    } else {
      text = String(rawLinkOrText || '');
    }
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const base = isMobile ? 'https://api.whatsapp.com/send' : 'https://web.whatsapp.com/send';
    const params = new URLSearchParams({ phone });
    if (text) params.set('text', text);
    return `${base}?${params.toString()}`;
  }

  function cacheLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE));
    } catch {
      // Ignore quota exceeded when cloud storage handles remote persistence
    }
  }

  async function saveState() {
    cacheLocalState();
    renderCurrentPage();
    if (window.ROMTERA_DB?.isConfigured()) {
      const res = await window.ROMTERA_DB.saveSiteData(STATE);
      if (!res.ok && res.reason !== 'offline') {
        console.warn('Supabase sync notice:', res.reason);
      }
    }
  }

  function syncAuthUI() {
    document.body.classList.toggle('is-admin', isAdmin());
  }

  /* ==========================================================================
     SIDEBAR & SMOOTH PAGE TRANSITIONS + SCROLL REVEAL
     ========================================================================== */
  window.openSidebar = function () {
    document.getElementById('site-sidebar')?.classList.add('open');
    document.getElementById('sidebar-backdrop')?.classList.add('open');
  };

  window.closeSidebar = function () {
    document.getElementById('site-sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('open');
  };

  function setupPageTransitions() {
    document.querySelectorAll('a[href$=".html"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const currentFile = window.location.pathname.split('/').pop() || 'index.html';
        if (href === currentFile) {
          window.closeSidebar();
          return;
        }
        e.preventDefault();
        window.closeSidebar();
        document.body.classList.add('page-leaving');
        setTimeout(() => { window.location.href = href; }, 180);
      });
    });
  }

  function setupRevealObserver() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('revealed'), i * 55);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    els.forEach((el) => io.observe(el));
  }

  /* ==========================================================================
     SHARED MODALS INJECTION (CLEAN LOGIN WITHOUT HINTS + ADMIN EDITOR)
     ========================================================================== */
  function injectSharedModals() {
    if (document.getElementById('login-modal')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <dialog id="login-modal">
        <div class="modal-head">
          <strong style="font-size:0.95rem;">Login Tim ROMTERA</strong>
          <button type="button" onclick="document.getElementById('login-modal').close()" style="background:none;border:none;color:#fff;font-size:1.25rem;cursor:pointer;">✕</button>
        </div>
        <div class="modal-body">
          <form onsubmit="submitTeamLogin(event)">
            <p style="font-size:0.8rem; color:var(--stone-500); margin-bottom:1rem;">
              Khusus pengelola resmi ROMTERA untuk mengelola harga produk, dokumentasi galeri, profil tim, dan modul edukasi.
            </p>
            <div class="field">
              <label>Username</label>
              <input class="input" id="login-user" autocomplete="username" required placeholder="Masukkan username tim" />
            </div>
            <div class="field">
              <label>Kata Sandi</label>
              <input class="input" type="password" id="login-pass" autocomplete="current-password" required placeholder="Masukkan kata sandi" />
            </div>
            <p id="login-error" style="display:none; color:#DC2626; font-size:0.76rem; font-weight:700; margin-bottom:0.85rem;"></p>
            <button type="submit" class="admin-btn" style="width:100%; padding:0.75rem;">Masuk</button>
          </form>
        </div>
      </dialog>

      <dialog id="admin-edit-modal">
        <div class="modal-head">
          <strong id="edit-modal-title" style="font-size:0.95rem;">Edit Konten</strong>
          <button type="button" onclick="document.getElementById('admin-edit-modal').close()" style="background:none;border:none;color:#fff;font-size:1.25rem;cursor:pointer;">✕</button>
        </div>
        <div class="modal-body" id="edit-modal-body"></div>
      </dialog>

      <dialog id="gallery-lightbox-modal" class="gal-lightbox-dialog" onclick="if(event.target===this)this.close()">
        <div class="gal-lb-head">
          <div style="min-width:0;">
            <span class="font-mono" id="gal-lb-tag" style="font-size:9.5px; color:var(--batik-cream); letter-spacing:0.14em; font-weight:800; display:block;">DOKUMENTASI</span>
            <span class="font-mono" id="gal-lb-counter" style="font-size:10px; color:#94A3B8;">Foto 1 / 1</span>
          </div>
          <button type="button" class="gal-lb-close" aria-label="Tutup" onclick="document.getElementById('gallery-lightbox-modal').close()">✕</button>
        </div>
        <div class="gal-lb-stage" id="gal-lb-stage">
          <button type="button" class="gal-lb-arrow prev" id="gal-lb-prev" aria-label="Foto sebelumnya" onclick="stepGalleryLightbox(-1)">&lsaquo;</button>
          <img id="gal-lb-img" src="" alt="Foto Dokumentasi ROMTERA" />
          <button type="button" class="gal-lb-arrow next" id="gal-lb-next" aria-label="Foto berikutnya" onclick="stepGalleryLightbox(1)">&rsaquo;</button>
        </div>
        <div class="gal-lb-foot">
          <p id="gal-lb-cap" style="font-size:0.86rem; color:#F8FAFC; line-height:1.5;"></p>
          <div class="gal-lb-thumbs" id="gal-lb-thumbs"></div>
        </div>
      </dialog>

      <input type="file" id="import-json-input" accept="application/json" style="display:none;" onchange="handleImportBackup(event)" />
    `;
    document.body.appendChild(wrap);
  }

  function readCompressedImage(file, maxW = 900) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const fallbackDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          if (window.ROMTERA_DB?.isConfigured() && canvas.toBlob) {
            canvas.toBlob(async (blob) => {
              const cloudUrl = await window.ROMTERA_DB.uploadImageBlob(blob);
              resolve(cloudUrl || fallbackDataUrl);
            }, 'image/jpeg', 0.85);
          } else {
            resolve(fallbackDataUrl);
          }
        };
        img.onerror = reject;
        img.src = ev.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* ==========================================================================
     AUTH & BACKUP CONTROLS
     ========================================================================== */
  window.openLoginModal = function () {
    window.closeSidebar();
    const err = document.getElementById('login-error');
    if (err) err.style.display = 'none';
    document.getElementById('login-modal').showModal();
  };

  window.submitTeamLogin = async function (e) {
    e.preventDefault();
    const u = document.getElementById('login-user').value.trim();
    const p = document.getElementById('login-pass').value;
    const err = document.getElementById('login-error');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (err) err.style.display = 'none';

    if (window.ROMTERA_DB?.isConfigured()) {
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Memeriksa...'; }
      try {
        const { session, error } = await window.ROMTERA_DB.signIn(u, p);
        if (session && !error) {
          localStorage.setItem(AUTH_KEY, '1');
          syncAuthUI();
          document.getElementById('login-modal').close();
          renderCurrentPage();
        } else {
          err.textContent = 'Username atau kata sandi tidak sesuai.';
          err.style.display = 'block';
        }
      } catch {
        err.textContent = 'Gagal terhubung ke server Supabase. Cek koneksi internet Anda.';
        err.style.display = 'block';
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Masuk'; }
      }
      return;
    }

    if (u === STATE.auth.username && p === STATE.auth.password) {
      localStorage.setItem(AUTH_KEY, '1');
      syncAuthUI();
      document.getElementById('login-modal').close();
      renderCurrentPage();
    } else {
      err.textContent = 'Username atau kata sandi tidak sesuai.';
      err.style.display = 'block';
    }
  };

  window.logoutAdmin = async function () {
    localStorage.removeItem(AUTH_KEY);
    if (window.ROMTERA_DB?.isConfigured()) {
      await window.ROMTERA_DB.signOut();
    }
    syncAuthUI();
    renderCurrentPage();
  };

  window.exportBackup = function () {
    const blob = new Blob([JSON.stringify(STATE, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `romtera-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  window.triggerImportBackup = function () {
    document.getElementById('import-json-input').click();
  };

  window.handleImportBackup = function (e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        STATE = { ...structuredClone(DEFAULT_STATE), ...parsed };
        saveState();
        alert('Data backup berhasil dimuat!');
      } catch {
        alert('Format file JSON tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  window.resetAllData = function () {
    if (confirm('Kembalikan seluruh data ke pengaturan awal?')) {
      STATE = structuredClone(DEFAULT_STATE);
      saveState();
    }
  };

  /* ==========================================================================
     PAGE 1: HOME (HERO 3D STAGE x3)
     ========================================================================== */
  function getPosRole(i, active, len) {
    const left = (active + len - 1) % len;
    const right = (active + 1) % len;
    if (i === active) return 'center';
    if (i === left) return 'left';
    if (i === right) return 'right';
    return 'back';
  }

  function getPosStyle(role, isMobile) {
    if (role === 'center') return `transform:translateX(-50%) scale(${isMobile ? 1 : 1.18}); filter:blur(0px); opacity:1; z-index:20; height:${isMobile ? '58%' : '72%'}; left:50%; bottom:5%;`;
    if (role === 'left') return `transform:translateX(-50%) scale(0.8); filter:blur(2px); opacity:0.82; z-index:10; height:${isMobile ? '45%' : '54%'}; left:${isMobile ? '20%' : '28%'}; bottom:16%;`;
    if (role === 'right') return `transform:translateX(-50%) scale(0.8); filter:blur(2px); opacity:0.82; z-index:10; height:${isMobile ? '45%' : '54%'}; left:${isMobile ? '80%' : '72%'}; bottom:16%;`;
    return `transform:translateX(-50%) scale(0.75); filter:blur(4px); opacity:0.9; z-index:5; height:${isMobile ? '40%' : '48%'}; left:50%; bottom:16%;`;
  }

  function setHeroSlide(idx) {
    if (heroLocked) return;
    heroLocked = true;
    heroIdx = idx;
    renderHeroStage();
    setTimeout(() => { heroLocked = false; }, 600);
  }

  window.nextHeroSlide = function () { setHeroSlide((heroIdx + 1) % STATE.heroSlides.length); };
  window.prevHeroSlide = function () { setHeroSlide((heroIdx - 1 + STATE.heroSlides.length) % STATE.heroSlides.length); };
  window.goHeroSlide = function (i) { setHeroSlide(i); };

  function renderHeroStage() {
    const slides = STATE.heroSlides;
    const stage = document.getElementById('x3-stage');
    const itemsEl = document.getElementById('x3-items');
    const dotsEl = document.getElementById('x3-dots');
    if (!stage || !itemsEl || !dotsEl) return;

    const isMobile = window.innerWidth < 640;
    const baseBg = slides[heroIdx].bg || '#143B7D';
    stage.style.background = `radial-gradient(circle at 26% 22%, rgba(255,255,255,0.22), transparent 52%), radial-gradient(circle at 80% 82%, rgba(212,155,53,0.26), transparent 55%), linear-gradient(145deg, ${baseBg} 0%, #071636 100%)`;

    if (!stage.dataset.swipeBound) {
      stage.dataset.swipeBound = '1';
      let startX = 0;
      let startY = 0;
      stage.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches[0]) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) window.nextHeroSlide();
          else window.prevHeroSlide();
        }
      }, { passive: true });
    }

    itemsEl.innerHTML = slides.map((s, i) => {
      const role = getPosRole(i, heroIdx, slides.length);
      const clickHandler = role !== 'center' ? `event.stopPropagation(); goHeroSlide(${i});` : `event.stopPropagation(); nextHeroSlide();`;
      return `<div class="x3-item" style="${getPosStyle(role, isMobile)}" onclick="${clickHandler}"><img src="${esc(s.src)}" alt="ROMTERA Studio ${i + 1}" /></div>`;
    }).join('');

    dotsEl.innerHTML = slides.map((_, i) => `
      <button type="button" class="x3-dot-btn ${i === heroIdx ? 'active' : ''}" aria-label="Slide ${i + 1}" onclick="event.stopPropagation(); goHeroSlide(${i});">
        <span class="x3-dot-circle"></span>
        <span class="x3-dot-num">0${i + 1}</span>
      </button>
    `).join('');
  }

  /* ==========================================================================
     PAGE 2: PRODUK & HARGA (WHATSAPP DIRECT ONLY)
     ========================================================================== */
  function renderBenefitSlider() {
    const imgEl = document.getElementById('y3-img');
    const dotsEl = document.getElementById('y3-dots');
    if (!imgEl || !dotsEl) return;
    imgEl.src = STATE.benefitSlides[benefitIdx] || STATE.benefitSlides[0];
    dotsEl.innerHTML = STATE.benefitSlides.map((_, i) => `
      <button type="button" class="y3-dot ${i === benefitIdx ? 'active' : ''}" aria-label="Slide ${i + 1}" onclick="goBenefitSlide(${i})"></button>
    `).join('');
  }

  window.stepBenefitSlide = function (delta) {
    benefitIdx = (benefitIdx + delta + STATE.benefitSlides.length) % STATE.benefitSlides.length;
    renderBenefitSlider();
  };
  window.goBenefitSlide = function (i) { benefitIdx = i; renderBenefitSlider(); };

  function renderProdukPage() {
    const listEl = document.getElementById('benefit-list');
    if (listEl) {
      listEl.innerHTML = STATE.benefitPoints.map((pt) => `
        <li><span class="check-badge">✓</span><span style="font-size:0.86rem; font-weight:600; color:var(--stone-700);">${esc(pt)}</span></li>
      `).join('');
      const wrap = document.getElementById('y3-wrap');
      if (wrap && !wrap.dataset.bound) {
        wrap.dataset.bound = '1';
        wrap.addEventListener('mouseenter', () => clearInterval(benefitTimer));
        wrap.addEventListener('mouseleave', () => {
          clearInterval(benefitTimer);
          benefitTimer = setInterval(() => window.stepBenefitSlide(1), 4000);
        });
      }
      renderBenefitSlider();
      clearInterval(benefitTimer);
      benefitTimer = setInterval(() => window.stepBenefitSlide(1), 4000);
    }

    const techEl = document.getElementById('tech-grid');
    if (techEl) {
      const icons = { heart: '❤', sound: '🔊', led: '💡' };
      techEl.innerHTML = STATE.techFeatures.map((f) => `
        <div class="tech-card">
          <div class="tech-icon">${icons[f.icon] || '✦'}</div>
          <h3 style="font-size:0.98rem; font-weight:800; text-transform:uppercase; color:var(--navy); margin-bottom:0.4rem;">${esc(f.title)}</h3>
          <p style="font-size:0.84rem; color:var(--stone-500);">${esc(f.desc)}</p>
        </div>
      `).join('');
    }

    const priceEl = document.getElementById('pricing-grid');
    if (priceEl) {
      priceEl.innerHTML = STATE.packages.map((pkg, idx) => {
        const directWa = buildDirectWaLink(pkg.waLink || `Halo ROMTERA, saya ingin memesan ${pkg.name} (Rp ${pkg.price}).`);
        return `
          <div class="pkg-card ${pkg.popular ? 'popular' : ''}">
            ${pkg.popular ? '<div class="pkg-badge">Rekomendasi Utama</div>' : ''}
            <div>
              <div class="pkg-img-wrap">
                <img src="${esc(pkg.image)}" alt="${esc(pkg.name)}" />
                <div class="pkg-price-badge">Rp ${esc(pkg.price)}</div>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                <h3 style="font-size:1.15rem; font-weight:800; color:var(--navy); text-transform:uppercase;">${esc(pkg.name)}</h3>
                <button type="button" class="admin-btn admin-only" onclick="openPackageEditor(${idx})">✎ Edit Paket</button>
              </div>
              <p style="font-size:0.78rem; color:var(--stone-500); margin-top:0.3rem;">${esc(pkg.desc)}</p>
              <hr style="border:none; border-top:1px solid rgba(203,213,225,0.5); margin:0.9rem 0;" />
              <span class="font-mono" style="font-size:9px; letter-spacing:0.1em; color:var(--stone-500); font-weight:800; text-transform:uppercase; display:block;">Spesifikasi Detail:</span>
              <ul class="pkg-feats">
                ${pkg.features.map((f) => `
                  <li class="${f.included ? '' : 'no'}">
                    <span style="color:${f.included ? 'var(--emerald-600)' : 'var(--stone-300)'}; font-weight:800;">${f.included ? '✓' : '✕'}</span>
                    <span>${esc(f.name)}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
            <div class="pkg-actions">
              <a class="pkg-btn ${pkg.popular ? 'wa-pop' : 'wa-norm'}" href="${esc(directWa)}" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <span>Pesan via WhatsApp</span>
              </a>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  window.openPackageEditor = function (idx) {
    const pkg = STATE.packages[idx];
    if (!pkg) return;
    document.getElementById('edit-modal-title').textContent = `Edit ${pkg.name}`;
    document.getElementById('edit-modal-body').innerHTML = `
      <form id="pkg-edit-form">
        <div class="field"><label>Nama Paket</label><input class="input" id="ep-name" value="${esc(pkg.name)}" required /></div>
        <div class="field"><label>Harga (contoh: 780.000 atau 1.200.000)</label><input class="input" id="ep-price" value="${esc(pkg.price)}" required /></div>
        <div class="field"><label>Deskripsi</label><textarea class="input" id="ep-desc" rows="2" required>${esc(pkg.desc)}</textarea></div>
        <div class="field"><label>Unggah Foto Baru (Opsional)</label><input type="file" class="input" id="ep-file" accept="image/*" /></div>
        <div class="field"><label>Atau Path / URL Foto</label><input class="input" id="ep-img" value="${esc(pkg.image)}" /></div>
        <div class="field"><label>Pesan WhatsApp Otomatis</label><input class="input" id="ep-wa" value="${esc(pkg.waLink)}" /></div>
        <div class="field">
          <label>Daftar Fitur (1 baris per fitur, awali "-" jika belum termasuk)</label>
          <textarea class="input" id="ep-feats" rows="5">${pkg.features.map((f) => `${f.included ? '' : '-'}${f.name}`).join('\n')}</textarea>
        </div>
        <button type="submit" class="admin-btn" style="width:100%; padding:0.75rem;">Simpan Perubahan Paket</button>
      </form>
    `;
    document.getElementById('pkg-edit-form').onsubmit = async (e) => {
      e.preventDefault();
      let image = document.getElementById('ep-img').value.trim() || pkg.image;
      const file = document.getElementById('ep-file').files?.[0];
      if (file) image = await readCompressedImage(file, 900);
      const rawFeats = document.getElementById('ep-feats').value.split('\n').map((x) => x.trim()).filter(Boolean);
      STATE.packages[idx] = {
        ...pkg,
        name: document.getElementById('ep-name').value.trim(),
        price: document.getElementById('ep-price').value.trim(),
        desc: document.getElementById('ep-desc').value.trim(),
        image,
        waLink: document.getElementById('ep-wa').value.trim(),
        features: rawFeats.map((line) => line.startsWith('-') ? { name: line.slice(1).trim(), included: false } : { name: line, included: true })
      };
      document.getElementById('admin-edit-modal').close();
      saveState();
    };
    document.getElementById('admin-edit-modal').showModal();
  };

  /* ==========================================================================
     PAGE 3: MODUL EDUKASI KLINIS (edukasi.html)
     ========================================================================== */
  function renderEdukasiPage() {
    const slides = STATE.presentationSlides || [];
    if (!slides.length) return;
    if (pptIdx >= slides.length) pptIdx = 0;
    const s = slides[pptIdx];

    const box = document.getElementById('ppt-slide-box');
    if (box) {
      box.classList.add('switching');
      setTimeout(() => box.classList.remove('switching'), 160);
    }

    document.getElementById('ppt-tag').textContent = s.tag || `MODUL 0${pptIdx + 1} / 0${slides.length}`;
    document.getElementById('ppt-title').textContent = s.title;
    document.getElementById('ppt-subtitle').textContent = s.subtitle;
    document.getElementById('ppt-img').src = s.image || 'img/manekin-duo-studio.jpg';
    document.getElementById('ppt-bullets').innerHTML = (s.bullets || []).map((b, i) => `
      <li><span class="ppt-num">${i + 1}</span><span>${esc(b)}</span></li>
    `).join('');

    document.getElementById('ppt-dots').innerHTML = slides.map((_, i) => `
      <button type="button" class="ppt-dot ${i === pptIdx ? 'active' : ''}" onclick="goPptSlide(${i})">Modul ${i + 1}</button>
    `).join('');
  }

  window.stepPptSlide = function (delta) {
    const len = STATE.presentationSlides.length;
    pptIdx = (pptIdx + delta + len) % len;
    renderEdukasiPage();
  };

  window.goPptSlide = function (i) { pptIdx = i; renderEdukasiPage(); };

  window.togglePptFullscreen = function () {
    const el = document.getElementById('ppt-stage');
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  window.openSlideEditor = function () {
    const s = STATE.presentationSlides[pptIdx];
    if (!s) return;
    document.getElementById('edit-modal-title').textContent = `Edit Modul ${pptIdx + 1}`;
    document.getElementById('edit-modal-body').innerHTML = `
      <form id="slide-edit-form">
        <div class="field"><label>Label Modul</label><input class="input" id="es-tag" value="${esc(s.tag)}" required /></div>
        <div class="field"><label>Judul Utama</label><input class="input" id="es-title" value="${esc(s.title)}" required /></div>
        <div class="field"><label>Subjudul</label><input class="input" id="es-sub" value="${esc(s.subtitle)}" /></div>
        <div class="field"><label>Poin Materi (1 baris = 1 poin)</label><textarea class="input" id="es-bullets" rows="4" required>${(s.bullets || []).join('\n')}</textarea></div>
        <div class="field"><label>Unggah Gambar Modul (Opsional)</label><input type="file" class="input" id="es-file" accept="image/*" /></div>
        <div class="field"><label>Atau Path Gambar</label><input class="input" id="es-img" value="${esc(s.image)}" /></div>
        <div style="display:flex; gap:0.5rem;">
          <button type="submit" class="admin-btn" style="flex:1; padding:0.72rem;">Simpan Modul</button>
          ${STATE.presentationSlides.length > 1 ? `<button type="button" class="admin-btn danger" onclick="deleteActiveSlide()">Hapus</button>` : ''}
        </div>
      </form>
    `;
    document.getElementById('slide-edit-form').onsubmit = async (e) => {
      e.preventDefault();
      let image = document.getElementById('es-img').value.trim() || s.image;
      const file = document.getElementById('es-file').files?.[0];
      if (file) image = await readCompressedImage(file, 900);
      STATE.presentationSlides[pptIdx] = {
        tag: document.getElementById('es-tag').value.trim(),
        title: document.getElementById('es-title').value.trim(),
        subtitle: document.getElementById('es-sub').value.trim(),
        bullets: document.getElementById('es-bullets').value.split('\n').map((x) => x.trim()).filter(Boolean),
        image
      };
      document.getElementById('admin-edit-modal').close();
      saveState();
    };
    document.getElementById('admin-edit-modal').showModal();
  };

  window.addPresentationSlide = function () {
    STATE.presentationSlides.push({
      tag: `MODUL 0${STATE.presentationSlides.length + 1} · MATERI TAMBAHAN`,
      title: 'Materi Edukasi Tambahan ROMTERA',
      subtitle: 'Klik Edit Modul untuk menyesuaikan judul dan isi materi pelatihan.',
      image: 'img/manekin-duo-studio.jpg',
      bullets: ['Poin penjelasan pertama', 'Poin penjelasan kedua', 'Poin evaluasi praktik']
    });
    pptIdx = STATE.presentationSlides.length - 1;
    saveState();
    window.openSlideEditor();
  };

  window.deleteActiveSlide = function () {
    if (STATE.presentationSlides.length <= 1) return;
    STATE.presentationSlides.splice(pptIdx, 1);
    pptIdx = Math.max(0, pptIdx - 1);
    document.getElementById('admin-edit-modal').close();
    saveState();
  };

  /* ==========================================================================
     PAGE 4: GALERI KEGIATAN (MULTI-FOTO PER KEGIATAN + POP-UP LIGHTBOX)
     ========================================================================== */
  function renderGalleryPage() {
    const grid = document.getElementById('gal-grid');
    if (!grid) return;
    grid.innerHTML = STATE.gallery.map((g, idx) => {
      const imgs = getGalleryImages(g);
      const cover = imgs[0] || '';
      const hasMulti = imgs.length > 1;
      return `
        <div class="gal-card ${cover ? 'clickable' : ''}" ${cover ? `role="button" tabindex="0" onclick="openGalleryLightbox(${idx}, 0)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openGalleryLightbox(${idx},0);}"` : ''}>
          <div class="gal-admin-actions admin-only" onclick="event.stopPropagation()">
            <button type="button" class="admin-btn" onclick="openGalleryEditor(${idx})">✎ Edit / Unggah</button>
            ${STATE.gallery.length > 1 ? `<button type="button" class="admin-btn danger" onclick="deleteGalleryItem(${idx})">🗑</button>` : ''}
          </div>
          ${cover ? `
            <span class="gal-count-badge">${hasMulti ? `📷 ${imgs.length} Foto` : '🔍 Perbesar'}</span>
            <img src="${esc(cover)}" alt="${esc(g.caption)}" />
            <div class="gal-overlay">
              <div>
                <span class="font-mono" style="font-size:8.5px; font-weight:800; color:var(--batik-cream); letter-spacing:0.14em; display:block; margin-bottom:2px;">${esc(g.tag || 'DOKUMENTASI')}</span>
                <h4 style="font-size:0.8rem; font-weight:700; color:#fff; line-height:1.35;">${esc(g.caption)}</h4>
                <span class="gal-zoom-hint">Klik untuk perbesar${hasMulti ? ` (${imgs.length} foto)` : ''}</span>
              </div>
            </div>
          ` : `
            <div class="gal-placeholder">
              <div style="font-size:1.75rem; margin-bottom:0.45rem;">📷</div>
              <span class="font-mono" style="font-size:9px; font-weight:800; color:var(--amber-600); letter-spacing:0.12em;">${esc(g.tag || 'TEMPLATE SLOT')}</span>
              <p style="font-size:0.8rem; font-weight:600; margin-top:0.35rem;">${esc(g.caption)}</p>
              <button type="button" class="admin-btn admin-only" style="margin-top:0.75rem;" onclick="openGalleryEditor(${idx})">+ Unggah Foto</button>
            </div>
          `}
        </div>
      `;
    }).join('');
  }

  function renderGalleryLightbox() {
    const item = STATE.gallery[lightboxGalIdx];
    if (!item) return;
    const imgs = getGalleryImages(item);
    if (!imgs.length) return;
    if (lightboxPhotoIdx >= imgs.length) lightboxPhotoIdx = 0;
    if (lightboxPhotoIdx < 0) lightboxPhotoIdx = imgs.length - 1;

    document.getElementById('gal-lb-tag').textContent = item.tag || 'DOKUMENTASI';
    document.getElementById('gal-lb-counter').textContent = `Foto ${lightboxPhotoIdx + 1} dari ${imgs.length}`;
    document.getElementById('gal-lb-img').src = imgs[lightboxPhotoIdx];
    document.getElementById('gal-lb-img').alt = `${item.caption} (${lightboxPhotoIdx + 1})`;
    document.getElementById('gal-lb-cap').textContent = item.caption || '';

    const showNav = imgs.length > 1;
    const prevBtn = document.getElementById('gal-lb-prev');
    const nextBtn = document.getElementById('gal-lb-next');
    const thumbsEl = document.getElementById('gal-lb-thumbs');
    if (prevBtn) prevBtn.style.display = showNav ? 'grid' : 'none';
    if (nextBtn) nextBtn.style.display = showNav ? 'grid' : 'none';

    if (thumbsEl) {
      thumbsEl.style.display = showNav ? 'flex' : 'none';
      thumbsEl.innerHTML = showNav ? imgs.map((src, i) => `
        <button type="button" class="gal-lb-thumb ${i === lightboxPhotoIdx ? 'active' : ''}" onclick="goGalleryLightboxPhoto(${i})" aria-label="Lihat foto ${i + 1}">
          <img src="${esc(src)}" alt="Thumbnail ${i + 1}" />
        </button>
      `).join('') : '';
    }

    const stageEl = document.getElementById('gal-lb-stage');
    if (stageEl && !stageEl.dataset.swipeBound) {
      stageEl.dataset.swipeBound = '1';
      let startX = 0;
      stageEl.addEventListener('touchstart', (e) => {
        if (e.touches?.[0]) startX = e.touches[0].clientX;
      }, { passive: true });
      stageEl.addEventListener('touchend', (e) => {
        if (!e.changedTouches?.[0]) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) {
          if (dx < 0) window.stepGalleryLightbox(1);
          else window.stepGalleryLightbox(-1);
        }
      }, { passive: true });
    }
  }

  window.openGalleryLightbox = function (galIdx, photoIdx = 0) {
    const item = STATE.gallery[galIdx];
    if (!item || !getGalleryImages(item).length) return;
    lightboxGalIdx = galIdx;
    lightboxPhotoIdx = photoIdx;
    renderGalleryLightbox();
    document.getElementById('gallery-lightbox-modal').showModal();
  };

  window.stepGalleryLightbox = function (delta) {
    const item = STATE.gallery[lightboxGalIdx];
    const imgs = getGalleryImages(item);
    if (imgs.length <= 1) return;
    lightboxPhotoIdx = (lightboxPhotoIdx + delta + imgs.length) % imgs.length;
    renderGalleryLightbox();
  };

  window.goGalleryLightboxPhoto = function (photoIdx) {
    lightboxPhotoIdx = photoIdx;
    renderGalleryLightbox();
  };

  window.openGalleryEditor = function (idx) {
    const isNew = idx < 0;
    const item = isNew ? { id: 'gal-' + Date.now(), image: '', images: [], tag: 'DOKUMENTASI • 2026', caption: '' } : STATE.gallery[idx];
    let draftImages = [...getGalleryImages(item)];

    document.getElementById('edit-modal-title').textContent = isNew ? 'Tambah Kegiatan Galeri' : 'Edit / Unggah Foto Kegiatan';
    document.getElementById('edit-modal-body').innerHTML = `
      <form id="gal-edit-form">
        <div class="field"><label>Label / Kategori Kegiatan</label><input class="input" id="eg-tag" value="${esc(item.tag)}" required /></div>
        <div class="field"><label>Keterangan Kegiatan</label><textarea class="input" id="eg-cap" rows="2" required placeholder="Contoh: Pelatihan Bantuan Hidup Dasar di Instansi Mitra">${esc(item.caption)}</textarea></div>
        <div class="field">
          <label>Unggah Foto dari Perangkat (Bisa Pilih Banyak Sekaligus)</label>
          <input type="file" class="input" id="eg-file" accept="image/*" multiple />
        </div>
        <div class="field">
          <label>Tambah dari URL Foto (Opsional)</label>
          <div style="display:flex; gap:0.45rem;">
            <input class="input" id="eg-url" placeholder="https://... atau img/..." style="flex:1;" />
            <button type="button" class="admin-btn secondary" id="eg-add-url-btn" style="background:var(--navy); color:#fff;">+ Tambah</button>
          </div>
        </div>
        <div class="field">
          <label>Daftar Foto Kegiatan (<span id="eg-count">${draftImages.length}</span> foto)</label>
          <div class="gal-edit-thumbs" id="eg-thumbs"></div>
        </div>
        <button type="submit" class="admin-btn" style="width:100%; padding:0.75rem;">Simpan Kegiatan ke Galeri</button>
      </form>
    `;

    function renderEditorThumbs() {
      const box = document.getElementById('eg-thumbs');
      const countEl = document.getElementById('eg-count');
      if (countEl) countEl.textContent = String(draftImages.length);
      if (!box) return;
      if (!draftImages.length) {
        box.innerHTML = '<p style="grid-column:1/-1; font-size:0.75rem; color:var(--stone-500);">Belum ada foto. Unggah 1 atau lebih foto di atas.</p>';
        return;
      }
      box.innerHTML = draftImages.map((src, i) => `
        <div class="gal-edit-thumb-item">
          <img src="${esc(src)}" alt="Foto ${i + 1}" />
          <button type="button" class="gal-edit-thumb-del" title="Hapus foto ini" data-del="${i}">✕</button>
          <button type="button" class="gal-edit-thumb-cover ${i === 0 ? 'is-cover' : ''}" data-cover="${i}">${i === 0 ? 'Sampul' : 'Jadikan Sampul'}</button>
        </div>
      `).join('');

      box.querySelectorAll('[data-del]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute('data-del'));
          draftImages.splice(i, 1);
          renderEditorThumbs();
        };
      });
      box.querySelectorAll('[data-cover]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.getAttribute('data-cover'));
          if (i > 0) {
            const [picked] = draftImages.splice(i, 1);
            draftImages.unshift(picked);
            renderEditorThumbs();
          }
        };
      });
    }

    renderEditorThumbs();

    document.getElementById('eg-file').onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      for (const f of files) {
        const uploaded = await readCompressedImage(f, 960);
        if (uploaded) draftImages.push(uploaded);
      }
      e.target.value = '';
      renderEditorThumbs();
    };

    document.getElementById('eg-add-url-btn').onclick = () => {
      const urlInput = document.getElementById('eg-url');
      const val = urlInput.value.trim();
      if (!val) return;
      draftImages.push(val);
      urlInput.value = '';
      renderEditorThumbs();
    };

    document.getElementById('gal-edit-form').onsubmit = async (e) => {
      e.preventDefault();
      const pendingUrl = document.getElementById('eg-url').value.trim();
      if (pendingUrl) draftImages.push(pendingUrl);
      const updated = {
        id: item.id,
        tag: document.getElementById('eg-tag').value.trim(),
        caption: document.getElementById('eg-cap').value.trim(),
        images: draftImages,
        image: draftImages[0] || ''
      };
      if (isNew) STATE.gallery.push(updated);
      else STATE.gallery[idx] = updated;
      document.getElementById('admin-edit-modal').close();
      saveState();
    };
    document.getElementById('admin-edit-modal').showModal();
  };

  window.deleteGalleryItem = function (idx) {
    if (confirm('Hapus slot galeri ini?')) { STATE.gallery.splice(idx, 1); saveState(); }
  };

  /* ==========================================================================
     PAGE 5: TENTANG KAMI & FAQ
     ========================================================================== */
  function renderTentangPage() {
    document.getElementById('about-desc').textContent = STATE.about.description;
    document.getElementById('about-vision').textContent = STATE.about.vision;
    document.getElementById('about-mission').textContent = STATE.about.mission;
    document.getElementById('about-goals').textContent = STATE.about.goals;

    document.getElementById('system-specs-list').innerHTML = STATE.systemSpecs.map((s) => `
      <div class="spec-box">
        <h4 style="font-size:10.5px; font-weight:800; text-transform:uppercase; color:var(--navy); margin-bottom:2px;">${esc(s.title)}</h4>
        <p style="font-size:0.76rem; color:var(--stone-500);">${esc(s.desc)}</p>
      </div>
    `).join('');

    document.getElementById('faq-list').innerHTML = STATE.faqs.map((f, i) => `
      <div class="faq-item ${openFaqIdx === i ? 'open' : ''}">
        <button type="button" class="faq-q-btn" onclick="toggleFaq(${i})">
          <span style="padding-right:1rem;">${esc(f.q)}</span>
          <span class="faq-chev" style="color:var(--stone-400); font-size:1.1rem;">&rsaquo;</span>
        </button>
        <div class="faq-ans">
          <hr style="border:none; border-top:1px solid #E2E8F0; margin-bottom:0.65rem;" />
          ${esc(f.a)}
        </div>
      </div>
    `).join('');

    document.getElementById('reviews-list').innerHTML = STATE.reviews.map((r) => `
      <div class="rev-card">
        <div style="color:var(--amber-400); font-size:0.875rem; letter-spacing:2px; margin-bottom:0.5rem;">${'★'.repeat(r.rating)}</div>
        <p style="color:var(--stone-700); font-size:0.82rem; font-style:italic; margin-bottom:0.75rem;">“${esc(r.text)}”</p>
        <div style="display:flex; align-items:center; gap:0.7rem; padding-top:0.65rem; border-top:1px solid #E2E8F0;">
          <div style="width:2rem; height:2rem; border-radius:9999px; background:var(--navy); color:#fff; display:grid; place-items:center; font-family:var(--font-serif); font-style:italic; font-weight:700; font-size:0.78rem; flex-shrink:0;">${esc(r.name.charAt(0))}</div>
          <div>
            <h4 style="font-size:0.78rem; font-weight:700; color:var(--navy);">${esc(r.name)}</h4>
            <span class="font-mono" style="font-size:9px; text-transform:uppercase; color:var(--stone-500);">${esc(r.role)}</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  window.toggleFaq = function (i) { openFaqIdx = openFaqIdx === i ? null : i; renderTentangPage(); };

  window.openAboutEditor = function () {
    document.getElementById('edit-modal-title').textContent = 'Edit Profil Usaha (Visi & Misi)';
    document.getElementById('edit-modal-body').innerHTML = `
      <form id="about-edit-form">
        <div class="field"><label>Deskripsi Utama</label><textarea class="input" id="ea-desc" rows="3" required>${esc(STATE.about.description)}</textarea></div>
        <div class="field"><label>Visi Kami</label><textarea class="input" id="ea-vis" rows="2" required>${esc(STATE.about.vision)}</textarea></div>
        <div class="field"><label>Misi Kami</label><textarea class="input" id="ea-mis" rows="2" required>${esc(STATE.about.mission)}</textarea></div>
        <div class="field"><label>Tujuan Utama</label><textarea class="input" id="ea-goal" rows="2" required>${esc(STATE.about.goals)}</textarea></div>
        <button type="submit" class="admin-btn" style="width:100%; padding:0.75rem;">Simpan Perubahan</button>
      </form>
    `;
    document.getElementById('about-edit-form').onsubmit = (e) => {
      e.preventDefault();
      STATE.about = {
        description: document.getElementById('ea-desc').value.trim(),
        vision: document.getElementById('ea-vis').value.trim(),
        mission: document.getElementById('ea-mis').value.trim(),
        goals: document.getElementById('ea-goal').value.trim()
      };
      document.getElementById('admin-edit-modal').close();
      saveState();
    };
    document.getElementById('admin-edit-modal').showModal();
  };

  /* ==========================================================================
     PAGE 6: TIM KAMI & LANYARD ID CARD 3D (INCLUDES AGUNG SEDAYU)
     ========================================================================== */
  window.setTeamMode = function (mode) {
    teamMode = mode;
    document.getElementById('btn-mode-lanyard').classList.toggle('active', mode === 'lanyard');
    document.getElementById('btn-mode-individual').classList.toggle('active', mode === 'individual');
    renderTimPage();
  };

  window.selectMember = function (idx) { memberIdx = idx; renderTimPage(); };

  function renderTimPage() {
    if (memberIdx >= STATE.team.length) memberIdx = 0;
    const m = STATE.team[memberIdx] || STATE.team[0];
    const slot = document.getElementById('lanyard-card-slot');
    if (!slot || !m) return;

    if (teamMode === 'lanyard') {
      slot.innerHTML = `
        <div class="card-group" id="active-tilt-card">
          <div class="lanyard-glare" id="lanyard-glare"></div>
          <div style="flex:1; border-radius:16px; overflow:hidden; position:relative; background:linear-gradient(145deg,#0B1F3A,#143B7D); display:grid; place-items:center;">
            ${STATE.groupPhoto ? `<img src="${esc(STATE.groupPhoto)}" alt="Foto Bersama Tim ROMTERA" style="width:100%;height:100%;object-fit:cover;" />` : `
              <div style="text-align:center; padding:1rem; color:#fff;">
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap; justify-content:center; margin-bottom:0.65rem;">
                  ${STATE.team.map((x) => `<span style="width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,0.14);border:2px solid var(--batik-gold);color:#fff;display:grid;place-items:center;font-weight:800;">${esc(x.name.charAt(0))}</span>`).join('')}
                </div>
                <strong style="font-size:0.88rem; display:block;">Template Foto Bersama Tim ROMTERA</strong>
                <small style="color:#CBD5E1; font-size:0.7rem;">Foto dapat diunggah oleh Admin</small>
              </div>
            `}
            <div style="position:absolute; top:0; inset-inline:0; padding:0.75rem 1rem; background:linear-gradient(to bottom, rgba(0,0,0,0.75), transparent); display:flex; justify-content:space-between; align-items:flex-start; color:#fff;">
              <div>
                <h3 style="font-size:10px; font-weight:900; letter-spacing:0.14em; text-transform:uppercase;">ROMTERA Mannequin</h3>
                <p class="font-mono" style="font-size:7.5px; letter-spacing:0.2em; color:#CBD5E1;">UMP PURWOKERTO</p>
              </div>
              <span class="font-mono" style="font-size:7.5px; font-weight:800; padding:2px 6px; background:var(--batik-gold); color:var(--navy); border-radius:4px;">ALL-ACCESS CREW</span>
            </div>
          </div>
          <div style="height:2.2rem; display:flex; align-items:center; justify-content:space-between; padding:0 1.15rem;">
            <span style="font-size:9px; font-weight:800; letter-spacing:0.2em; color:var(--navy);">● ROMTERA TEAM</span>
            <span class="font-mono" style="font-size:9px; font-weight:600; color:var(--stone-400);">2026 PASS</span>
          </div>
        </div>
      `;
    } else {
      slot.innerHTML = `
        <div class="card-3d" id="active-tilt-card">
          <div class="lanyard-glare" id="lanyard-glare"></div>
          <div class="card-3d-hole"></div>
          <div class="card-3d-body">
            <div style="width:100%; display:flex; align-items:center; justify-content:space-between; margin-bottom:0.9rem;">
              <div style="display:flex; align-items:center; gap:0.35rem;">
                <img src="img/logo-romtera-mark.png" alt="ROMTERA" style="width:18px; height:18px; object-fit:contain;" />
                <span style="font-size:10px; font-weight:900; letter-spacing:0.14em; color:var(--navy);">ROMTERA</span>
              </div>
              <span class="font-mono" style="font-size:7px; font-weight:700; padding:2px 6px; background:var(--navy); color:#fff; border-radius:4px;">CREW PASS</span>
            </div>
            <div style="width:6.25rem; height:6.25rem; border-radius:1rem; overflow:hidden; border:2px solid #E2E8F0; margin-bottom:0.75rem; background:linear-gradient(145deg,#0B1F3A,#1D4ED8); display:grid; place-items:center; color:#FDE68A; font-size:2.25rem; font-weight:800;">
              ${m.avatar ? `<img src="${esc(m.avatar)}" alt="${esc(m.name)}" style="width:100%;height:100%;object-fit:cover;object-position:top center;" />` : esc(m.name.charAt(0).toUpperCase())}
            </div>
            <div style="text-align:center;">
              <h4 style="font-size:14px; font-weight:700; color:var(--navy); line-height:1.25;">${esc(m.name)}</h4>
              <p style="font-size:11px; font-weight:600; font-style:italic; color:var(--stone-500); margin-top:2px;">${esc(m.role)}</p>
            </div>
            <div class="font-mono" style="margin-top:0.65rem; padding:4px 10px; border-radius:6px; font-size:8.5px; font-weight:800; text-transform:uppercase; background:rgba(212,155,53,0.14); color:var(--amber-600); border:1px solid rgba(212,155,53,0.3);">
              ${esc(m.division)}
            </div>
            <div style="flex:1;"></div>
            <div style="width:100%; display:flex; justify-content:space-between; align-items:flex-end; border-top:1px dashed #CBD5E1; padding-top:0.55rem;">
              <div>
                <span class="font-mono" style="font-size:7px; color:var(--stone-400); display:block;">REGISTRATION NO.</span>
                <span class="font-mono" style="font-size:10px; font-weight:700; color:var(--navy);">${esc(m.idNumber)}</span>
              </div>
              <div style="display:flex; flex-direction:column; align-items:flex-end; gap:2px;">
                <svg width="56" height="14" viewBox="0 0 56 14" aria-hidden="true">
                  <rect x="0" y="0" width="2" height="14" fill="#0B1F3A"/>
                  <rect x="4" y="0" width="1" height="14" fill="#0B1F3A"/>
                  <rect x="7" y="0" width="3" height="14" fill="#0B1F3A"/>
                  <rect x="12" y="0" width="1" height="14" fill="#0B1F3A"/>
                  <rect x="15" y="0" width="2" height="14" fill="#0B1F3A"/>
                  <rect x="19" y="0" width="4" height="14" fill="#0B1F3A"/>
                  <rect x="25" y="0" width="1" height="14" fill="#0B1F3A"/>
                  <rect x="28" y="0" width="2" height="14" fill="#0B1F3A"/>
                  <rect x="32" y="0" width="3" height="14" fill="#0B1F3A"/>
                  <rect x="37" y="0" width="1" height="14" fill="#0B1F3A"/>
                  <rect x="40" y="0" width="2" height="14" fill="#0B1F3A"/>
                  <rect x="44" y="0" width="3" height="14" fill="#0B1F3A"/>
                  <rect x="49" y="0" width="1" height="14" fill="#0B1F3A"/>
                  <rect x="52" y="0" width="4" height="14" fill="#0B1F3A"/>
                </svg>
                <span class="font-mono" style="font-size:6.5px; color:var(--stone-400); letter-spacing:0.12em;">SECURE PASS</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    document.getElementById('crew-list').innerHTML = STATE.team.map((item, idx) => `
      <div style="display:flex; gap:0.45rem; align-items:center; margin-bottom:0.65rem;">
        <button type="button" class="crew-btn ${idx === memberIdx ? 'active' : ''}" style="flex:1;" onclick="selectMember(${idx})">
          <div class="crew-bar"></div>
          <div class="crew-avatar">${item.avatar ? `<img src="${esc(item.avatar)}" alt="${esc(item.name)}" />` : esc(item.name.charAt(0).toUpperCase())}</div>
          <div style="flex:1; min-width:0;">
            <h4 style="font-size:0.84rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(item.name)}</h4>
            <p style="font-size:0.7rem; opacity:0.78; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(item.role)}</p>
          </div>
          <span style="font-weight:800;">&rsaquo;</span>
        </button>
        <button type="button" class="admin-btn admin-only" onclick="openMemberEditor(${idx})" title="Edit Anggota">✎</button>
        ${STATE.team.length > 1 ? `<button type="button" class="admin-btn danger admin-only" onclick="deleteMember(${idx})" title="Hapus Anggota">🗑</button>` : ''}
      </div>
    `).join('');

    document.getElementById('bio-card').innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:0.7rem; border-bottom:1px solid #E2E8F0; margin-bottom:0.8rem;">
        <span class="font-mono" style="font-size:10px; text-transform:uppercase; font-weight:800; color:var(--stone-500);">Biodata Lengkap</span>
        <button type="button" class="admin-btn admin-only" onclick="openMemberEditor(${memberIdx})">✎ Edit Profil</button>
      </div>
      <h3 style="font-size:0.82rem; font-weight:800; color:var(--navy); text-transform:uppercase; margin-bottom:0.35rem;">Tentang ${esc(m.name.split(',')[0])}</h3>
      <p style="font-size:0.78rem; color:var(--stone-700); line-height:1.62; margin-bottom:0.95rem;">${esc(m.bio)}</p>
      <span class="font-mono" style="font-size:9px; font-weight:800; text-transform:uppercase; color:var(--stone-500); display:block; margin-bottom:0.45rem;">Kompetensi Teknis</span>
      <div style="display:grid; gap:0.45rem;">
        ${(m.skills || []).map((sk, idx) => {
          const pct = Math.min(100, 85 + idx * 4);
          return `
            <div>
              <div class="font-mono" style="display:flex; justify-content:space-between; font-size:10px; margin-bottom:2px; color:var(--stone-700);">
                <span style="font-weight:600;">${esc(sk)}</span>
                <span style="font-weight:800;">${pct}%</span>
              </div>
              <div class="skill-bar-bg"><div class="skill-bar-fill" style="width:${pct}%;"></div></div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  window.openGroupPhotoEditor = function () {
    document.getElementById('edit-modal-title').textContent = 'Unggah Foto Bersama Tim';
    document.getElementById('edit-modal-body').innerHTML = `
      <form id="group-photo-form">
        <div class="field"><label>Pilih Foto Bersama dari Perangkat</label><input type="file" class="input" id="gp-file" accept="image/*" /></div>
        <div class="field"><label>Atau URL Foto (Kosongkan untuk reset ke template)</label><input class="input" id="gp-url" value="${esc(STATE.groupPhoto || '')}" /></div>
        <button type="submit" class="admin-btn" style="width:100%; padding:0.75rem;">Simpan Foto Bersama</button>
      </form>
    `;
    document.getElementById('group-photo-form').onsubmit = async (e) => {
      e.preventDefault();
      let url = document.getElementById('gp-url').value.trim();
      const file = document.getElementById('gp-file').files?.[0];
      if (file) url = await readCompressedImage(file, 960);
      STATE.groupPhoto = url;
      document.getElementById('admin-edit-modal').close();
      saveState();
    };
    document.getElementById('admin-edit-modal').showModal();
  };

  window.openMemberEditor = function (idx) {
    const isNew = idx < 0;
    const m = isNew ? { id: 'm-' + Date.now(), name: '', role: '', division: '', idNumber: '', avatar: '', bio: '', skills: ['Kolaborasi Tim', 'Edukasi Kesehatan'] } : STATE.team[idx];
    document.getElementById('edit-modal-title').textContent = isNew ? 'Tambah Anggota Tim' : `Edit Profil: ${m.name}`;
    document.getElementById('edit-modal-body').innerHTML = `
      <form id="member-edit-form">
        <div class="field"><label>Nama Lengkap</label><input class="input" id="em-name" value="${esc(m.name)}" required /></div>
        <div class="field"><label>Jabatan / Peran</label><input class="input" id="em-role" value="${esc(m.role)}" required /></div>
        <div class="field"><label>Divisi</label><input class="input" id="em-div" value="${esc(m.division)}" required /></div>
        <div class="field"><label>NIM / NIDN</label><input class="input" id="em-idnum" value="${esc(m.idNumber)}" required /></div>
        <div class="field"><label>Unggah Foto Profil (Opsional)</label><input type="file" class="input" id="em-file" accept="image/*" /></div>
        <div class="field"><label>Atau URL Foto (Kosongkan untuk avatar inisial)</label><input class="input" id="em-avatar" value="${esc(m.avatar)}" /></div>
        <div class="field"><label>Biodata Singkat</label><textarea class="input" id="em-bio" rows="3" required>${esc(m.bio)}</textarea></div>
        <div class="field"><label>Kompetensi (pisahkan dengan koma)</label><input class="input" id="em-skills" value="${esc((m.skills || []).join(', '))}" /></div>
        <button type="submit" class="admin-btn" style="width:100%; padding:0.75rem;">Simpan Profil Anggota</button>
      </form>
    `;
    document.getElementById('member-edit-form').onsubmit = async (e) => {
      e.preventDefault();
      let avatar = document.getElementById('em-avatar').value.trim();
      const file = document.getElementById('em-file').files?.[0];
      if (file) avatar = await readCompressedImage(file, 640);
      const updated = {
        id: m.id,
        name: document.getElementById('em-name').value.trim(),
        role: document.getElementById('em-role').value.trim(),
        division: document.getElementById('em-div').value.trim(),
        idNumber: document.getElementById('em-idnum').value.trim(),
        avatar,
        bio: document.getElementById('em-bio').value.trim(),
        skills: document.getElementById('em-skills').value.split(',').map((s) => s.trim()).filter(Boolean)
      };
      if (isNew) { STATE.team.push(updated); memberIdx = STATE.team.length - 1; }
      else STATE.team[idx] = updated;
      document.getElementById('admin-edit-modal').close();
      saveState();
    };
    document.getElementById('admin-edit-modal').showModal();
  };

  window.deleteMember = function (idx) {
    if (STATE.team.length <= 1) return;
    if (confirm('Hapus anggota tim ini?')) { STATE.team.splice(idx, 1); memberIdx = 0; saveState(); }
  };

  window.handleCardMove = function (e) {
    const stage = document.getElementById('lanyard-stage');
    const card = document.getElementById('active-tilt-card');
    if (!stage || !card) return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const baseRot = teamMode === 'lanyard' ? -1 : 0;
    card.style.animation = 'none';
    card.style.transform = `rotateX(${-y * 20}deg) rotateY(${x * 20}deg) rotate(${baseRot}deg)`;
    const glare = document.getElementById('lanyard-glare');
    if (glare) {
      const gx = Math.round((x + 0.5) * 100);
      const gy = Math.round((y + 0.5) * 100);
      glare.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 42%, transparent 72%)`;
    }
  };

  window.resetCardTilt = function () {
    const card = document.getElementById('active-tilt-card');
    if (!card) return;
    card.style.transform = '';
    card.style.animation = '';
    const glare = document.getElementById('lanyard-glare');
    if (glare) glare.style.background = '';
  };

  /* Update footer WA links dynamically for desktop/mobile direct open */
  function updateFooterWaLinks() {
    document.querySelectorAll('a[href*="whatsapp.com/send"]').forEach((a) => {
      a.href = buildDirectWaLink(a.href);
    });
  }

  /* ==========================================================================
     ROUTER & INIT
     ========================================================================== */
  function renderCurrentPage() {
    syncAuthUI();
    updateFooterWaLinks();
    const page = document.body.dataset.page || 'home';
    if (page === 'home') renderHeroStage();
    if (page === 'produk') renderProdukPage();
    if (page === 'edukasi') renderEdukasiPage();
    if (page === 'galeri') renderGalleryPage();
    if (page === 'tentang') renderTentangPage();
    if (page === 'tim') renderTimPage();
  }

  async function hydrateFromSupabase() {
    if (!window.ROMTERA_DB?.isConfigured()) return;
    try {
      const [session, remoteData] = await Promise.all([
        window.ROMTERA_DB.getSession(),
        window.ROMTERA_DB.fetchSiteData()
      ]);
      if (session) localStorage.setItem(AUTH_KEY, '1');
      else localStorage.removeItem(AUTH_KEY);

      if (remoteData) {
        STATE = mergeState(remoteData);
        cacheLocalState();
      } else if (session) {
        await window.ROMTERA_DB.saveSiteData(STATE);
      }
      syncAuthUI();
      renderCurrentPage();
    } catch (err) {
      console.warn('Supabase init fallback to local state:', err);
    }
  }

  function setupAmbientBackground() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (document.getElementById('bg-particles-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'bg-particles-canvas';
    canvas.className = 'bg-particles-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const isMobile = window.innerWidth < 768 || Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);

    let w = window.innerWidth;
    let h = window.innerHeight;
    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Pre-render tiny 24x24 bokeh sprites once so each frame only runs fast drawImage calls
    const palette = ['rgba(230, 226, 143, ', 'rgba(212, 155, 53, ', 'rgba(147, 197, 253, ', 'rgba(56, 189, 248, '];
    const sprites = palette.map((prefix) => {
      const s = document.createElement('canvas');
      s.width = 24;
      s.height = 24;
      const sctx = s.getContext('2d');
      const g = sctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, `${prefix}0.9)`);
      g.addColorStop(0.45, `${prefix}0.35)`);
      g.addColorStop(1, `${prefix}0)`);
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 24, 24);
      return s;
    });

    const count = isMobile ? 14 : 24;
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 10 + Math.random() * 14,
      vy: 0.22 + Math.random() * 0.34,
      vx: (Math.random() - 0.5) * 0.14,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.28 + Math.random() * 0.38,
      sprite: sprites[Math.floor(Math.random() * sprites.length)]
    }));

    let mouseX = 0;
    let mouseY = 0;
    if (!isMobile) {
      window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / Math.max(1, w) - 0.5) * 18;
        mouseY = (e.clientY / Math.max(1, h) - 0.5) * 18;
      }, { passive: true });
    }

    let t = 0;
    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      t += 0.015;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y -= m.vy;
        m.x += m.vx + Math.sin(t + m.phase) * 0.16;
        if (m.y < -24) { m.y = h + 24; m.x = Math.random() * w; }
        if (m.x < -24) m.x = w + 24;
        if (m.x > w + 24) m.x = -24;

        ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(t * 1.7 + m.phase));
        const half = m.size * 0.5;
        ctx.drawImage(m.sprite, (m.x + mouseX * 0.2 - half) | 0, (m.y + mouseY * 0.2 - half) | 0, m.size, m.size);
      }
      ctx.globalAlpha = 1;
    }
    frame();
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectSharedModals();
    renderCurrentPage();
    setupPageTransitions();
    setupRevealObserver();
    hydrateFromSupabase();

    window.addEventListener('resize', () => {
      if (document.body.dataset.page === 'home') renderHeroStage();
    });
    window.addEventListener('keydown', (e) => {
      const page = document.body.dataset.page;
      if (page === 'home') {
        if (e.key === 'ArrowRight') window.nextHeroSlide();
        if (e.key === 'ArrowLeft') window.prevHeroSlide();
      } else if (page === 'edukasi') {
        if (e.key === 'ArrowRight') window.stepPptSlide(1);
        if (e.key === 'ArrowLeft') window.stepPptSlide(-1);
      } else if (page === 'galeri' && document.getElementById('gallery-lightbox-modal')?.open) {
        if (e.key === 'ArrowRight') window.stepGalleryLightbox(1);
        if (e.key === 'ArrowLeft') window.stepGalleryLightbox(-1);
      }
    });
  });
})();
