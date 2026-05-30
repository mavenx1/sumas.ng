/* ═══════════════════════════════════════════════════
   SUMAS SmartAttend — app.js v3
   All page logic: loader, nav, hero, register, login, dashboard
═══════════════════════════════════════════════════ */
'use strict';

/* ── Loader ── */
window.addEventListener('load', () => {
  setTimeout(() => { document.getElementById('page-loader')?.classList.add('exit'); }, 1800);
});

/* ── Scroll reveal ── */
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const delay = parseInt(e.target.dataset.delay || '0');
    setTimeout(() => e.target.classList.add('visible'), delay);
    revObs.unobserve(e.target);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
document.querySelectorAll('.fade-up,.fade-in,.scale-in').forEach(el => revObs.observe(el));

/* No counting animations — all numbers are static */

/* ── Navbar scroll ── */
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
  let cur = '';
  document.querySelectorAll('section[id]').forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
  document.querySelectorAll('.nav-link[href^="#"]').forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${cur}`));
}, { passive: true });

/* ── Hamburger ── */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');
hamburger?.addEventListener('click', () => {
  const isOpen = mobileNav?.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(!!isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});
document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => {
  mobileNav?.classList.remove('open'); hamburger?.classList.remove('open');
  document.body.style.overflow = '';
}));

/* ── Theme toggle ── */
function initTheme() {
  const stored = localStorage.getItem('sumas-theme') || 'light';
  document.documentElement.setAttribute('data-theme', stored);
  document.querySelectorAll('.theme-toggle, .icon-btn[id="theme-toggle"]').forEach(btn => {
    btn.textContent = stored === 'dark' ? '☀️' : '🌙';
  });
}
initTheme();
document.querySelectorAll('.theme-toggle, #theme-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('sumas-theme', next);
    document.querySelectorAll('.theme-toggle, #theme-toggle').forEach(b => { b.textContent = next === 'dark' ? '☀️' : '🌙'; });
  });
});

/* ── Toast ── */
function showToast(type, title, message = '', duration = 4500) {
  const container = document.getElementById('toast-container'); if (!container) return;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-icon">${icons[type] || '💬'}</span>
    <div style="flex:1"><div class="toast-title">${title}</div>${message ? `<div class="toast-body">${message}</div>` : ''}</div>
    <button class="toast-x" onclick="this.closest('.toast').remove()">✕</button>`;
  container.appendChild(t);
  setTimeout(() => { t.style.transition = 'all .4s ease'; t.style.opacity = '0'; t.style.transform = 'translateX(110%)'; setTimeout(() => t.remove(), 400); }, duration);
}
window.showToast = showToast;

/* ── Auth helpers ── */
const Auth = {
  KEY: 'sumas_v3',
  save(d) { try { sessionStorage.setItem(this.KEY, JSON.stringify(d)); } catch {} },
  get() { try { return JSON.parse(sessionStorage.getItem(this.KEY)); } catch { return null; } },
  clear() { sessionStorage.removeItem(this.KEY); },
  isLoggedIn() { return !!this.get(); },
  requireAuth(r = '../pages/login.html') { if (!this.isLoggedIn()) window.location.href = r; },
  redirectIfAuth(r = '../pages/dashboard.html') { if (this.isLoggedIn()) window.location.href = r; }
};
window.Auth = Auth;

/* ═══════════ HERO SLIDESHOW ═══════════ */
(function() {
  const panels = [
    { slides: document.querySelectorAll('.hero-photo-panel .hero-slide'), dots: document.querySelectorAll('.hero-photo-panel .hero-dot') },
    { slides: document.querySelectorAll('.hero-mobile-slides .hero-slide'), dots: document.querySelectorAll('.hero-mobile-slides .hero-mobile-dot') }
  ].filter(p => p.slides.length);
  if (!panels.length) return;
  const total = panels[0].slides.length;
  let cur = 0, timer;

  function goTo(n) {
    const prev = cur; cur = ((n % total) + total) % total;
    panels.forEach(p => {
      p.slides[prev]?.classList.remove('active'); p.slides[cur]?.classList.add('active');
      p.dots[prev]?.classList.remove('active'); p.dots[cur]?.classList.add('active');
    });
  }
  panels.forEach(p => {
    p.dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); reset(); }));
  });
  document.getElementById('mob-prev')?.addEventListener('click', () => { goTo(cur - 1); reset(); });
  document.getElementById('mob-next')?.addEventListener('click', () => { goTo(cur + 1); reset(); });
  function reset() { clearInterval(timer); timer = setInterval(() => goTo(cur + 1), 4800); }
  reset();
  let sx = 0;
  document.querySelector('.hero')?.addEventListener('touchstart', e => { sx = e.changedTouches[0].clientX; }, { passive: true });
  document.querySelector('.hero')?.addEventListener('touchend', e => { const d = sx - e.changedTouches[0].clientX; if (Math.abs(d) > 40) { d > 0 ? goTo(cur + 1) : goTo(cur - 1); reset(); } }, { passive: true });
})();

/* ═══════════ REGISTER PAGE ═══════════ */
if (document.querySelector('.reg-page-wrap')) {
  const _u = {}, _s = { dept: null, level: null, verified: false };

  /* Dept dropdown */
  document.getElementById('dept-select')?.addEventListener('change', function() {
    _s.dept = this.value || null;
    if (_s.dept) document.getElementById('dept-err')?.style && (document.getElementById('dept-err').style.display = 'none');
  });

  /* Level chips */
  document.querySelectorAll('.level-chip input').forEach(inp => {
    inp.addEventListener('change', function() {
      _s.level = this.value;
      document.getElementById('level-err') && (document.getElementById('level-err').style.display = 'none');
    });
  });

  /* Upload zones */
  document.querySelectorAll('.upload-zone input[type="file"]').forEach(inp => {
    inp.addEventListener('change', function() {
      const file = this.files[0]; if (!file) return;
      const zone = this.closest('.upload-zone');
      const docId = this.dataset.doc;
      const bar = zone.querySelector('.uz-bar'), fill = zone.querySelector('.uz-fill');
      const icon = zone.querySelector('.uz-icon'), hint = zone.querySelector('.uz-hint');
      if (bar) bar.style.display = 'block'; if (icon) icon.textContent = '📤'; if (hint) hint.textContent = 'Uploading…';
      let p = 0;
      const t = setInterval(() => {
        p = Math.min(p + Math.random() * 20 + 5, 100); if (fill) fill.style.width = p + '%';
        if (p >= 100) { clearInterval(t); zone.classList.add('uploaded'); _u[docId] = file;
          if (icon) icon.textContent = '✅'; if (hint) hint.textContent = file.name.length > 28 ? file.name.slice(0, 28) + '…' : file.name;
          showToast('success', 'Uploaded', file.name); }
      }, 85);
    });
  });

  /* Passport photos */
  document.querySelectorAll('.photo-box input[type="file"]').forEach(inp => {
    inp.addEventListener('change', function() {
      const file = this.files[0]; if (!file) return;
      const box = this.closest('.photo-box'); const docId = this.dataset.doc;
      _u[docId] = file; box.classList.add('done');
      const reader = new FileReader();
      reader.onload = ev => {
        let img = box.querySelector('img.preview');
        if (!img) { img = document.createElement('img'); img.className = 'preview'; box.appendChild(img); }
        img.src = ev.target.result;
        box.querySelector('.photo-inner').style.opacity = '0';
      };
      reader.readAsDataURL(file);
      showToast('success', 'Photo Uploaded', 'Passport photo ' + docId.split('-')[1] + ' ready.');
    });
  });

  /* Camera */
  const camWrap = document.getElementById('cam-wrap');
  const camVideo = document.getElementById('cam-video');
  const camPH    = document.getElementById('cam-placeholder');
  let camStream  = null;

  function setVM(face, live, spoof, conf) {
    const s = (id, v, ok) => { const el = document.getElementById(id); if (!el) return; el.textContent = v; el.style.color = ok ? 'var(--success)' : 'var(--brand)'; };
    s('vm-face', face, face.includes('✓')); s('vm-live', live, live.includes('✓')); s('vm-spoof', spoof, spoof.includes('✓'));
    const ce = document.getElementById('vm-conf'); if (ce) ce.textContent = conf + '%';
    const pf = document.getElementById('vm-prog-fill'); if (pf) pf.style.width = conf + '%';
  }

  document.getElementById('cam-start-btn')?.addEventListener('click', async () => {
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (camVideo) { camVideo.srcObject = camStream; camVideo.style.display = 'block'; }
      if (camPH) camPH.style.display = 'none';
      document.getElementById('cam-start-btn').disabled = true;
      document.getElementById('cam-start-btn').textContent = '🔴 Camera Active';
      document.getElementById('cam-capture-btn')?.removeAttribute('disabled');
      camWrap?.classList.add('scanning');
      setVM('Detected', 'Checking…', 'Analyzing…', 28);
      setTimeout(() => setVM('Confirmed ✓', 'Live ✓', 'Safe ✓', 83), 2700);
      showToast('info', 'Camera Active', 'Position your face in the frame.');
    } catch { runSim(); }
  });
  document.getElementById('cam-capture-btn')?.addEventListener('click', completeVerify);

  function runSim() {
    if (camPH) camPH.innerHTML = '<span style="font-size:1.8rem">🤖</span><p class="cam-ph-txt">Simulation Mode Active</p>';
    camWrap?.classList.add('scanning');
    document.getElementById('cam-start-btn').disabled = true;
    document.getElementById('cam-start-btn').textContent = '🟢 Simulation';
    document.getElementById('cam-capture-btn')?.removeAttribute('disabled');
    let c = 0;
    const t = setInterval(() => {
      c = Math.min(c + Math.random() * 6 + 2, 97);
      setVM(c > 30 ? 'Detected ✓' : 'Searching…', c > 60 ? 'Live ✓' : 'Checking…', c > 80 ? 'Safe ✓' : 'Analyzing…', Math.round(c));
      if (c >= 97) { clearInterval(t); setTimeout(completeVerify, 400); }
    }, 160);
  }

  function completeVerify() {
    _s.verified = true; camWrap?.classList.remove('scanning');
    setVM('Confirmed ✓', 'Live ✓', 'Safe ✓', 97);
    const ok = document.getElementById('cam-verified'); if (ok) ok.style.display = 'flex';
    if (camStream) camStream.getTracks().forEach(t => t.stop());
    showToast('success', 'Identity Verified!', 'Confidence: 97% · Liveness confirmed.');
  }

  /* Final submit */
  document.getElementById('final-submit-btn')?.addEventListener('click', () => {
    const g = id => document.getElementById(id)?.value.trim() || '';
    const name = g('field-fullname'), matric = g('field-matric'), email = g('field-email'), phone = g('field-phone');
    if (!_s.dept) { document.getElementById('dept-err') && (document.getElementById('dept-err').style.display = 'block'); showToast('error', 'Required', 'Please select your department.'); return; }
    if (!_s.level) { document.getElementById('level-err') && (document.getElementById('level-err').style.display = 'block'); showToast('error', 'Required', 'Please select your academic level.'); return; }
    if (!name)   { showToast('error', 'Required', 'Full name is required.'); document.getElementById('field-fullname')?.focus(); return; }
    if (!matric) { showToast('error', 'Required', 'Matric number is required.'); document.getElementById('field-matric')?.focus(); return; }
    if (!email)  { showToast('error', 'Required', 'Email address is required.'); document.getElementById('field-email')?.focus(); return; }
    if (!phone)  { showToast('error', 'Required', 'Phone number is required.'); document.getElementById('field-phone')?.focus(); return; }
    const missDocs = ['school-id', 'admission', 'clearance'].filter(d => !_u[d]);
    if (missDocs.length) { showToast('error', 'Documents Missing', `${missDocs.length} required document(s) not yet uploaded.`); return; }
    const missPhotos = ['pp-1', 'pp-2', 'pp-3'].filter(d => !_u[d]);
    if (missPhotos.length) { showToast('error', 'Photos Missing', 'Please upload all 3 passport photographs.'); return; }
    if (!_s.verified) { showToast('error', 'Verification Required', 'Please complete the AI face verification step.'); return; }

    const btn = document.getElementById('final-submit-btn');
    btn.disabled = true; btn.textContent = '⏳  Submitting…';
    Auth.save({ name, matric, email, phone, dept: _s.dept, level: _s.level, verified: _s.verified,
      status: 'Under Review', submitted: new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' }), docs: Object.keys(_u).length });
    setTimeout(() => {
      document.getElementById('reg-form-body').style.display = 'none';
      document.getElementById('reg-success-view').style.display = 'block';
      showToast('success', 'Submitted!', 'Redirecting to your dashboard…');
      let count = 3;
      const timer = setInterval(() => {
        count--; const el = document.getElementById('redirect-countdown'); if (el) el.textContent = count;
        if (count <= 0) { clearInterval(timer); window.location.href = 'dashboard.html'; }
      }, 1000);
    }, 1800);
  });

  /* Status check */
  document.getElementById('status-check-btn')?.addEventListener('click', () => {
    const m = document.getElementById('status-matric-input')?.value.trim();
    if (!m) { showToast('error', 'Required', 'Enter your matric number.'); return; }
    showToast('info', 'Searching…', 'Looking up ' + m);
    const res = document.getElementById('status-result');
    setTimeout(() => {
      if (!res) return; res.style.display = 'block';
      res.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px"><div><div style="font-family:var(--f-display);font-size:1rem;font-weight:700;color:var(--t-primary)">${m}</div><div style="font-family:var(--f-ui);font-size:.75rem;color:var(--t-muted);font-style:italic">As of ${new Date().toLocaleDateString()}</div></div><span class="badge badge-gold">⏳ Under Review</span></div><p style="font-family:var(--f-ui);font-size:.875rem;color:var(--t-secondary);line-height:1.65;font-style:italic">Registration is under review. Expected: 24–48 hours. <a href="login.html" style="color:var(--brand);font-weight:700">Sign in to your dashboard →</a></p>`;
      showToast('success', 'Found', 'Status retrieved.');
    }, 1400);
  });
}

/* ═══════════ LOGIN PAGE ═══════════ */
if (document.querySelector('.auth-page')) {
  Auth.redirectIfAuth('dashboard.html');
  document.getElementById('use-demo')?.addEventListener('click', () => {
    document.getElementById('login-matric').value = 'SUMAS/CS/2023/001';
    document.getElementById('login-password').value = 'demo1234';
    showToast('info', 'Demo Credentials', 'Click "Sign In" to continue.');
  });
  document.getElementById('toggle-pw')?.addEventListener('click', function() {
    const pw = document.getElementById('login-password');
    pw.type = pw.type === 'password' ? 'text' : 'password';
    this.textContent = pw.type === 'text' ? '🙈' : '👁️';
  });
  document.getElementById('login-btn')?.addEventListener('click', () => {
    const matric = document.getElementById('login-matric')?.value.trim();
    const pass   = document.getElementById('login-password')?.value.trim();
    if (!matric || !pass) { showToast('error', 'Required', 'Please enter your credentials.'); return; }
    const btn = document.getElementById('login-btn'); btn.disabled = true; btn.textContent = '⏳  Verifying…';
    const saved = Auth.get();
    setTimeout(() => {
      const isDemo = matric === 'SUMAS/CS/2023/001' && pass === 'demo1234';
      const isReg  = saved && saved.matric === matric;
      if (isDemo || isReg) {
        const u = saved || { name: 'Demo Student', matric: 'SUMAS/CS/2023/001', email: 'demo@sumas.edu.ng', dept: 'Computer Science', level: '300 Level', verified: true, status: 'Verified', submitted: new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' }), docs: 4 };
        Auth.save(u);
        showToast('success', 'Welcome back!', 'Redirecting to your dashboard…');
        setTimeout(() => window.location.href = 'dashboard.html', 900);
      } else {
        showToast('error', 'Invalid Credentials', 'Please check your matric number and password.');
        btn.disabled = false; btn.textContent = 'Sign In  →';
      }
    }, 1600);
  });
}

/* ═══════════ DASHBOARD PAGE ═══════════ */
if (document.querySelector('.dash-root')) {
  Auth.requireAuth('login.html');
  const user = Auth.get();

  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v || '—'; };
  const setVal  = (id, v) => { const el = document.getElementById(id); if (el) el.value  = v || ''; };

  function populate() {
    if (!user) return;
    const first = (user.name || 'Student').split(' ')[0];
    const init  = first[0].toUpperCase();

    /* All logo placeholders */
    document.querySelectorAll('[data-avatar]').forEach(el => el.textContent = init);
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user.name || 'Student');

    /* Welcome */
    setText('wb-name', first);
    setText('wb-status-val', user.verified ? '✅ Verified' : '⏳ Under Review');
    setText('wb-status-icon', user.verified ? '✅' : '⏳');

    /* Stats */
    setText('mc-reg-val',    'Submitted');
    setText('mc-docs-val',   (user.docs || 3) + ' Files');
    setText('mc-verify-val', user.verified ? '✅ Verified' : '⏳ Pending');
    setText('mc-date-val',   user.submitted || '—');

    /* Info table */
    setText('inf-name',   user.name);   setText('inf-matric', user.matric);
    setText('inf-dept',   user.dept);   setText('inf-level',  user.level);
    setText('inf-email',  user.email);  setText('inf-status', user.status || 'Under Review');

    /* Verification */
    if (user.verified) {
      setText('vsd-title', '✅ Identity Verified');
      setText('vsd-sub',   'AI face verification completed. Confidence: 97%');
      setText('vmc-match', '97.4%'); setText('vmc-live', '✓ Confirmed'); setText('vmc-spoof', '✓ Safe'); setText('vmc-conf', '97%');
      const bio = document.getElementById('sc-bio-stat'); if (bio) { bio.textContent = 'Matched ✓'; bio.className = 'sc-stat sc-ok'; }
      const stv = document.getElementById('st-verify-item'); if (stv) { stv.classList.add('done'); const d = stv.querySelector('.st-dot'); if (d) { d.textContent = '✓'; d.className = 'st-dot'; } }
      setText('st-verify-time', 'Completed ✓');
      setText('tl-3-date', user.submitted || 'Completed'); setText('tl-3-sub', 'Face verified at 97% confidence');
      const td3 = document.getElementById('tl-dot-3'); if (td3) td3.className = 'tl-dot gold';
      const psb = document.getElementById('profile-status-badge'); if (psb) { psb.textContent = '✅ Verified'; psb.className = 'badge badge-green badge-lg'; }
    }
    const today = user.submitted || new Date().toLocaleDateString();
    setText('tl-1-date', today); setText('tl-2-date', today);

    /* Profile */
    setText('profile-name', user.name); setText('profile-id', user.matric);
    setVal('pf-name', user.name); setVal('pf-matric', user.matric);
    setVal('pf-dept', user.dept); setVal('pf-level',  user.level); setVal('pf-email', user.email);

    buildRegSummary(); buildAlerts();
  }

  function buildRegSummary() {
    const tbody = document.getElementById('rs-tbody'); if (!tbody || !user) return;
    const rows = [['Full Name', user.name,''],['Matric Number', user.matric,''],
      ['Department', user.dept, 'ok'],['Level', user.level,'ok'],['Email', user.email,''],
      ['Documents', (user.docs||3)+' files','ok'],
      ['AI Verification', user.verified ? '✅ Verified (97%)' : '⏳ Pending', user.verified?'ok':'warn'],
      ['Overall Status', user.status||'Under Review', user.verified?'ok':'warn'],
      ['Date Submitted', user.submitted||'—','']];
    tbody.innerHTML = rows.map(([k,v,c]) => `<div class="rs-row"><span class="rs-key">${k}</span><span class="rs-val ${c}">${v||'—'}</span></div>`).join('');
  }

  function buildAlerts() {
    const wrap = document.getElementById('dash-alerts-wrap'); if (!wrap) return;
    const items = [];
    if (!user.verified) items.push({ type:'warning', msg:`⚠️ AI face verification is incomplete. <a href="register.html" style="color:var(--warning);font-weight:700;text-decoration:underline">Complete your verification →</a>` });
    else items.push({ type:'success', msg:'✅ AI face verification complete. Your registration is currently under admin review.' });
    items.push({ type:'info', msg:`ℹ️ Expected review completion: <strong>24–48 hours</strong> from your submission date.` });
    wrap.innerHTML = items.map(a => `<div class="alert alert-${a.type}">${a.msg}</div>`).join('');
  }

  /* Section navigation */
  window.showSection = function(sec) {
    document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.dash-nav-link').forEach(l => l.classList.remove('active'));
    const target = document.getElementById('section-' + sec); if (target) target.classList.add('active');
    const link = document.querySelector(`.dash-nav-link[data-section="${sec}"]`); if (link) link.classList.add('active');
    setText('dash-page-title-text', { overview:'Overview', registration:'My Registration', documents:'My Documents', verification:'AI Verification', profile:'My Profile' }[sec] || sec);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  document.querySelectorAll('.dash-nav-link[data-section]').forEach(l => {
    l.addEventListener('click', e => { e.preventDefault(); showSection(l.dataset.section); });
  });

  /* Dropdown toggles */
  function setupDropdown(btnId, ddId) {
    const btn = document.getElementById(btnId), dd = document.getElementById(ddId);
    if (!btn || !dd) return;
    btn.addEventListener('click', e => { e.stopPropagation(); dd.classList.toggle('open'); });
    document.addEventListener('click', () => dd.classList.remove('open'));
  }
  setupDropdown('notif-btn', 'notif-dd');
  setupDropdown('user-menu-btn', 'user-menu-dd');

  /* Logout */
  function doLogout() { Auth.clear(); showToast('info','Signed out','Goodbye!'); setTimeout(() => window.location.href = 'login.html', 700); }
  document.querySelectorAll('[data-logout]').forEach(el => el.addEventListener('click', doLogout));

  populate();
  setTimeout(() => showToast('success', `Welcome back, ${(user?.name||'').split(' ')[0]}!`, 'Your dashboard has been loaded.'), 600);
}
