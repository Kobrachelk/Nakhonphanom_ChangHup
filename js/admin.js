// ==================== HELPERS ====================
const $ = (id) => document.getElementById(id);
const fmtPrice = (n) => '฿' + Number(n).toLocaleString('th-TH');

function showToast(msg) {
  $('toast-msg').textContent = msg;
  $('toast-box').classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => $('toast-box').classList.add('hidden'), 3200);
}

// ==================== AUTH & SECURITY ====================
const SESSION_KEY = 'nkp_admin_session_v1';
const LOCKOUT_KEY = 'nkp_admin_lockout_v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;

let currentSession = null;
let idleTimer = null;

async function sha256Hex(input) {
  if (window.crypto && window.crypto.subtle) {
    const enc = new TextEncoder().encode(input);
    const buf = await window.crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('เบราว์เซอร์ไม่รองรับ Web Crypto API (กรุณาเปิดผ่าน HTTPS หรือ localhost)');
}

async function hashWithSalt(salt, password) {
  const hex = await sha256Hex(`${salt}:${password}`);
  return `${salt}:${hex}`;
}

async function verifyPassword(storedHash, password) {
  const [salt, expectedHex] = String(storedHash || '').split(':');
  if (!salt || !expectedHex) return false;
  const actualHex = await sha256Hex(`${salt}:${password}`);
  if (actualHex.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < actualHex.length; i++) {
    diff |= actualHex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  }
  return diff === 0;
}

function getLockoutState() {
  try {
    return JSON.parse(localStorage.getItem(LOCKOUT_KEY)) || { fails: 0, lockedUntil: 0 };
  } catch (e) {
    return { fails: 0, lockedUntil: 0 };
  }
}

function setLockoutState(obj) {
  try { localStorage.setItem(LOCKOUT_KEY, JSON.stringify(obj)); } catch (e) {}
}

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const sess = JSON.parse(raw);
    if (!sess || !sess.username || !sess.role || Date.now() > sess.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return sess;
  } catch (e) {
    return null;
  }
}

function saveSession(account) {
  currentSession = {
    username: account.username,
    displayName: account.displayName,
    role: account.role,
    loginAt: Date.now(),
    expiresAt: Date.now() + IDLE_TIMEOUT_MS
  };
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentSession)); } catch (e) {}
  resetIdleTimer();
}

function clearSession() {
  currentSession = null;
  clearTimeout(idleTimer);
  try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
}

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (!currentSession) return;
  currentSession.expiresAt = Date.now() + IDLE_TIMEOUT_MS;
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentSession)); } catch (e) {}
  idleTimer = setTimeout(() => {
    logoutAdmin('หมดเวลาการเชื่อมต่อ (ไม่มีการใช้งาน 30 นาที) กรุณาเข้าสู่ระบบใหม่');
  }, IDLE_TIMEOUT_MS);
}

function applyRolePermissions() {
  if (!currentSession) return;
  const isOwner = currentSession.role === 'owner';
  const badge = $('current-role-badge');
  badge.textContent = isOwner ? `OWNER: ${currentSession.username}` : `ADMIN: ${currentSession.username}`;
  badge.className = isOwner
    ? 'px-2.5 py-1 rounded-full bg-purple-500/25 text-purple-200 font-semibold uppercase tracking-wide'
    : 'px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold uppercase tracking-wide';

  // Only Owner can reset demo data or run manual backup
  $('btn-reset-demo-data').classList.toggle('hidden', !isOwner);
  $('btn-run-backup').classList.toggle('hidden', !isOwner);
  $('rbac-notice-badge').textContent = isOwner
    ? 'Owner: จัดการได้ทุกบัญชีและรีเซ็ตระบบ'
    : 'Admin: เปลี่ยนรหัสผ่านได้เฉพาะบัญชีตัวเอง';

  renderAccountsPanel();
}

function renderAccountsPanel() {
  const list = $('admin-accounts-list');
  const sel = $('pw-target-user');
  if (!list || !sel || !currentSession) return;

  const isOwner = currentSession.role === 'owner';
  const accounts = state.authAccounts || [];
  list.innerHTML = '';
  sel.innerHTML = '';

  accounts.forEach((acc) => {
    const card = document.createElement('div');
    card.className = 'p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2';
    card.innerHTML = `
      <div>
        <div class="font-semibold text-slate-900">${acc.displayName}</div>
        <div class="text-[11px] text-slate-500 font-mono">Username: ${acc.username} • อัปเดต: ${acc.updatedAt}</div>
      </div>
      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${acc.role === 'owner' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}">${acc.role}</span>
    `;
    list.appendChild(card);

    if (isOwner || acc.username === currentSession.username) {
      const opt = document.createElement('option');
      opt.value = acc.username;
      opt.textContent = `${acc.username} (${acc.role.toUpperCase()})`;
      sel.appendChild(opt);
    }
  });
}

function showLoginScreen(errorMsg) {
  $('admin-login-screen').classList.remove('hidden');
  $('admin-app-shell').classList.add('hidden');
  if (errorMsg) {
    $('login-error-box').textContent = errorMsg;
    $('login-error-box').classList.remove('hidden');
  } else {
    $('login-error-box').classList.add('hidden');
  }
  updateLockoutUI();
  lucide.createIcons();
}

function showAdminShell() {
  $('admin-login-screen').classList.add('hidden');
  $('admin-app-shell').classList.remove('hidden');
  applyRolePermissions();
  renderAllAdmin();
}

function logoutAdmin(msg) {
  if (currentSession) {
    addLog(`ออกจากระบบ (${currentSession.username})`);
  }
  clearSession();
  $('login-password').value = '';
  showLoginScreen(msg || '');
}

let lockoutTimer = null;
function updateLockoutUI() {
  clearInterval(lockoutTimer);
  const lock = getLockoutState();
  const box = $('login-lockout-box');
  const btn = $('btn-login-submit');
  const render = () => {
    const remaining = Math.ceil((getLockoutState().lockedUntil - Date.now()) / 1000);
    if (remaining > 0) {
      box.textContent = `กรอกรหัสผ่านผิดเกิน ${MAX_FAILED_ATTEMPTS} ครั้ง กรุณารอ ${remaining} วินาทีแล้วลองใหม่`;
      box.classList.remove('hidden');
      btn.disabled = true;
    } else {
      box.classList.add('hidden');
      btn.disabled = false;
      clearInterval(lockoutTimer);
    }
  };
  if (lock.lockedUntil > Date.now()) {
    render();
    lockoutTimer = setInterval(render, 1000);
  } else {
    box.classList.add('hidden');
    btn.disabled = false;
  }
}

function validateStrongPassword(pw) {
  if (pw.length < 8) return 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร';
  if (!/[A-Z]/.test(pw)) return 'รหัสผ่านต้องมีตัวอักษรภาษาอังกฤษพิมพ์ใหญ่ (A-Z) อย่างน้อย 1 ตัว';
  if (!/[a-z]/.test(pw)) return 'รหัสผ่านต้องมีตัวอักษรภาษาอังกฤษพิมพ์เล็ก (a-z) อย่างน้อย 1 ตัว';
  if (!/[0-9]/.test(pw)) return 'รหัสผ่านต้องมีตัวเลข (0-9) อย่างน้อย 1 ตัว';
  return null;
}

function setupAuthEvents() {
  $('btn-toggle-login-pw').addEventListener('click', () => {
    const inp = $('login-password');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  $('admin-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const lock = getLockoutState();
    if (lock.lockedUntil > Date.now()) {
      updateLockoutUI();
      return;
    }
    const errBox = $('login-error-box');
    errBox.classList.add('hidden');

    const uname = $('login-username').value.trim().toLowerCase();
    const pw = $('login-password').value;
    const acc = (state.authAccounts || []).find((a) => a.username.toLowerCase() === uname);

    let ok = false;
    try {
      ok = acc ? await verifyPassword(acc.passwordHash, pw) : false;
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
      return;
    }

    if (!ok) {
      const nextFails = (lock.fails || 0) + 1;
      if (nextFails >= MAX_FAILED_ATTEMPTS) {
        setLockoutState({ fails: 0, lockedUntil: Date.now() + LOCKOUT_MS });
        errBox.classList.add('hidden');
        updateLockoutUI();
      } else {
        setLockoutState({ fails: nextFails, lockedUntil: 0 });
        errBox.textContent = `ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เหลือโอกาสอีก ${MAX_FAILED_ATTEMPTS - nextFails} ครั้ง)`;
        errBox.classList.remove('hidden');
      }
      return;
    }

    setLockoutState({ fails: 0, lockedUntil: 0 });
    saveSession(acc);
    addLog(`เข้าสู่ระบบสำเร็จ (${acc.username} / ${acc.role.toUpperCase()})`);
    showAdminShell();
    showToast(`ยินดีต้อนรับ ${acc.displayName}`);
  });

  $('btn-admin-logout').addEventListener('click', () => logoutAdmin());

  $('change-password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentSession) return;
    const msgBox = $('pw-change-msg');
    const setMsg = (txt, isOk) => {
      msgBox.textContent = txt;
      msgBox.className = isOk
        ? 'md:col-span-4 text-xs font-medium p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700'
        : 'md:col-span-4 text-xs font-medium p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700';
    };

    const targetUsername = $('pw-target-user').value;
    const currentPw = $('pw-current').value;
    const newPw = $('pw-new').value;

    const actor = state.authAccounts.find((a) => a.username === currentSession.username);
    const target = state.authAccounts.find((a) => a.username === targetUsername);
    if (!actor || !target) return setMsg('ไม่พบบัญชีผู้ใช้', false);

    if (currentSession.role !== 'owner' && target.username !== currentSession.username) {
      return setMsg('สิทธิ์ไม่เพียงพอ: Admin เปลี่ยนได้เฉพาะรหัสผ่านของตัวเอง', false);
    }

    const okCurrent = await verifyPassword(actor.passwordHash, currentPw);
    if (!okCurrent) return setMsg('รหัสผ่านปัจจุบันของคุณไม่ถูกต้อง', false);

    const pwErr = validateStrongPassword(newPw);
    if (pwErr) return setMsg(pwErr, false);

    const newSalt = `nkp_${target.username}_${Date.now()}`;
    target.passwordHash = await hashWithSalt(newSalt, newPw);
    target.updatedAt = new Date().toISOString().slice(0, 10);
    saveState(state);
    renderAccountsPanel();
    e.target.reset();
    addLog(`เปลี่ยนรหัสผ่านบัญชี "${target.username}" โดย ${currentSession.username}`);
    setMsg(`เปลี่ยนรหัสผ่านบัญชี ${target.username} สำเร็จแล้ว`, true);
    showToast(`อัปเดตรหัสผ่านบัญชี ${target.username} แล้ว`);
  });

  ['click', 'keydown', 'mousemove'].forEach((evt) => {
    document.addEventListener(evt, () => {
      if (currentSession) resetIdleTimer();
    }, { passive: true });
  });
}

function addLog(action) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.';
  const actorName = (typeof currentSession !== 'undefined' && currentSession) ? currentSession.username : 'System';
  state.activityLogs.unshift({ time: timeStr, actor: actorName, action });
  saveState(state);
  renderSecurityTab();
}

// ==================== IMAGE COMPRESSION & SAFE SAVE ====================
const ALLOWED_IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMG_BYTES = 5 * 1024 * 1024; // 5MB

function compressImageFile(file, maxWidth = 640, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('ไม่พบไฟล์รูปภาพ'));
    if (!ALLOWED_IMG_TYPES.includes(file.type)) {
      return reject(new Error('รองรับเฉพาะไฟล์รูปภาพ JPG, PNG หรือ WebP เท่านั้น'));
    }
    if (file.size > MAX_IMG_BYTES) {
      return reject(new Error('ขนาดไฟล์ต้องไม่เกิน 5 MB'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้องหรือเสียหาย'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function safeSave(successMsg) {
  const res = saveState(state);
  if (!res || !res.ok) {
    showToast((res && res.error) || 'บันทึกข้อมูลไม่สำเร็จ กรุณาลองลดขนาดรูปภาพ');
    return false;
  }
  if (successMsg) showToast(successMsg);
  return true;
}

function getCategoryDefaultImg(cat) {
  const map = {
    'ช่างไฟฟ้า': IMAGES.elec, 'ช่างประปา': IMAGES.plumb, 'ช่างแอร์': IMAGES.ac, 'ช่างเชื่อม': IMAGES.weld,
    'ช่างปูน': IMAGES.mason, 'ช่างไม้': IMAGES.carpenter, 'ช่างโครงหลังคา': IMAGES.roof,
    'พ่นปลวกกำจัดแมลง': IMAGES.pest, 'งานตัดต้นไม้': IMAGES.tree, 'ช่างทาสี': IMAGES.paint,
    'ช่างปูกระเบื้อง': IMAGES.tile, 'ล้างเครื่องซักผ้า': IMAGES.washer, 'ล้างถังเก็บน้ำ': IMAGES.tank
  };
  return map[cat] || IMAGES.elec;
}

function renderSiteSettingsInputs() {
  const cfg = state.siteSettings || {};
  $('set-site-name').value = cfg.siteName || '';
  $('set-site-subtitle').value = cfg.siteSubtitle || '';
  $('set-logo-url').value = cfg.logoUrl || '';
  $('set-phone').value = cfg.phone || '';
  $('set-phone-hours').value = cfg.phoneHours || '';
  $('set-line-id').value = cfg.lineId || '';
  $('set-line-note').value = cfg.lineNote || '';
  $('set-fb-name').value = cfg.facebookName || '';
  $('set-contact-eyebrow').value = cfg.contactEyebrow || '';
  $('set-contact-heading').value = cfg.contactHeading || '';
  $('set-contact-desc').value = cfg.contactDesc || '';
  $('set-footer-text').value = cfg.footerText || '';

  const preview = $('adm-logo-preview');
  const icon = $('adm-logo-icon-fallback');
  const url = safeImageUrl(cfg.logoUrl, '');
  if (url) {
    preview.src = url;
    preview.classList.remove('hidden');
    icon.classList.add('hidden');
  } else {
    preview.src = '';
    preview.classList.add('hidden');
    icon.classList.remove('hidden');
  }
}

// ==================== ADMIN RENDERING ====================
function renderAdminNavDragList() {
  const list = $('admin-nav-list');
  list.innerHTML = '';
  state.navItems.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'drag-item flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-move';
    row.draggable = true;
    row.dataset.index = idx;
    row.innerHTML = `
      <div class="flex items-center gap-2.5">
        <i data-lucide="grip-vertical" class="w-4 h-4 text-slate-400"></i>
        <span class="font-medium text-sm text-slate-800">${item.label}</span>
        <span class="text-xs text-slate-400 font-mono">#${item.target}</span>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" data-nav-up="${idx}" class="px-2 py-1 rounded bg-white border border-slate-200 text-xs hover:bg-slate-100">ขึ้น</button>
        <button type="button" data-nav-down="${idx}" class="px-2 py-1 rounded bg-white border border-slate-200 text-xs hover:bg-slate-100">ลง</button>
        <button type="button" data-nav-del="${idx}" class="px-2 py-1 rounded bg-rose-50 text-rose-600 text-xs hover:bg-rose-100">ลบ</button>
      </div>
    `;

    row.addEventListener('dragstart', (e) => {
      row.classList.add('dragging');
      e.dataTransfer.setData('text/plain', idx);
    });
    row.addEventListener('dragend', () => row.classList.remove('dragging'));
    row.addEventListener('dragover', (e) => e.preventDefault());
    row.addEventListener('drop', (e) => {
      e.preventDefault();
      const fromIdx = Number(e.dataTransfer.getData('text/plain'));
      const toIdx = idx;
      if (fromIdx !== toIdx) {
        const [moved] = state.navItems.splice(fromIdx, 1);
        state.navItems.splice(toIdx, 0, moved);
        saveState(state);
        renderAdminNavDragList();
        addLog(`จัดเรียงเมนู "${moved.label}" แบบ Drag & Drop`);
        showToast('อัปเดตลำดับเมนูหน้าเว็บแล้ว');
      }
    });

    list.appendChild(row);
  });
  lucide.createIcons();
}

function renderAdminHeroInputs() {
  $('hero-active-toggle').checked = state.hero.enabled;
  $('admin-hero-title').value = state.hero.title || '';
  $('admin-hero-subtitle').value = state.hero.subtitle || '';
  $('admin-hero-cta').value = state.hero.ctaText || '';
  $('admin-hero-target').value = state.hero.ctaTarget || 'sec-catalog';
  $('admin-hero-start').value = state.hero.startDate || '';
  $('admin-hero-end').value = state.hero.endDate || '';
  $('admin-hero-image-url').value = state.hero.image || 'assets/images/hero.jpg';
  $('adm-hero-img-preview').src = safeImageUrl(state.hero.image, 'assets/images/hero.jpg');
  $('admin-hero-badge').value = state.hero.badgeText || '';
  $('admin-hero-status').value = state.hero.statusText || '';
  $('admin-hero-promo').value = state.hero.promoText || '';
  $('admin-stat1-val').value = state.hero.stat1Value || '';
  $('admin-stat1-lbl').value = state.hero.stat1Label || '';
  $('admin-stat2-val').value = state.hero.stat2Value || '';
  $('admin-stat2-lbl').value = state.hero.stat2Label || '';
  $('admin-stat3-val').value = state.hero.stat3Value || '';
  $('admin-stat3-lbl').value = state.hero.stat3Label || '';
  $('preview-hero-title').textContent = state.hero.title || '';
  $('preview-hero-cta').textContent = state.hero.ctaText || '';
}

function renderAdminBlogs() {
  const list = $('admin-blog-list');
  list.innerHTML = '';
  state.articles.forEach((a, idx) => {
    const row = document.createElement('div');
    row.className = 'p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-sm';
    row.innerHTML = `
      <div>
        <div class="font-semibold text-slate-900">${a.title}</div>
        <div class="text-xs text-slate-500">${a.category} • ${a.date} • <span class="text-emerald-600 font-medium">${a.status}</span></div>
      </div>
      <div class="flex gap-1.5">
        <button type="button" data-edit-art="${idx}" class="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100">แก้ไข</button>
        <button type="button" data-del-art="${idx}" class="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-medium hover:bg-rose-100">ลบ</button>
      </div>
    `;
    list.appendChild(row);
  });
}

function renderAdminServices() {
  const tbody = $('admin-services-tbody');
  tbody.innerHTML = '';
  state.services.forEach((s, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="p-3 font-medium text-slate-900"><div class="flex items-center gap-2"><img src="${safeImageUrl(s.image, IMAGES.elec)}" alt="" class="w-10 h-8 object-cover rounded border shrink-0" /><span>${escapeHtml(s.name)}</span></div></td>
      <td class="p-3"><span class="px-2 py-0.5 rounded-full bg-slate-100 text-xs">${s.category}</span></td>
      <td class="p-3 text-xs">${fmtPrice(s.price)} ${s.promoPrice ? `/ <strong class="text-amber-600">${fmtPrice(s.promoPrice)}</strong>` : ''}</td>
      <td class="p-3">${s.stock} ทีม</td>
      <td class="p-3">
        <div class="flex gap-1">
          <button type="button" data-edit-svc="${idx}" class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs hover:bg-blue-100">แก้ไข</button>
          <button type="button" data-del-svc="${idx}" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs hover:bg-rose-100">ลบ</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAdminOrders() {
  const tbody = $('admin-orders-tbody');
  tbody.innerHTML = '';
  let revenue = 0;
  let pendingCount = 0;

  state.orders.forEach((o, idx) => {
    revenue += o.total;
    if (o.status === 'รอตรวจสอบสลิป') pendingCount++;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="p-3 font-bold text-blue-600">${o.id}<div class="text-[11px] font-normal text-slate-400">${o.slipRef}</div></td>
      <td class="p-3 text-xs"><strong>${o.customer}</strong><div class="text-slate-500">${o.address}</div></td>
      <td class="p-3 text-xs">${o.items}</td>
      <td class="p-3 font-semibold">${fmtPrice(o.total)}<div class="text-[11px] font-normal text-slate-500">${o.paymentMethod}</div></td>
      <td class="p-3">
        <select data-order-status="${idx}" class="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white">
          <option ${o.status === 'รอตรวจสอบสลิป' ? 'selected' : ''}>รอตรวจสอบสลิป</option>
          <option ${o.status === 'ยืนยันคิวช่างแล้ว' ? 'selected' : ''}>ยืนยันคิวช่างแล้ว</option>
          <option ${o.status === 'ช่างกำลังเดินทาง' ? 'selected' : ''}>ช่างกำลังเดินทาง</option>
          <option ${o.status === 'เสร็จสิ้น' ? 'selected' : ''}>เสร็จสิ้น</option>
        </select>
      </td>
      <td class="p-3">
        <button type="button" data-print-order="${idx}" class="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs hover:bg-slate-800">พิมพ์ใบปะหน้า</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  $('kpi-total-revenue').textContent = fmtPrice(revenue);
  $('admin-order-badge').textContent = pendingCount;
}

function renderAdminInbox() {
  const list = $('admin-inbox-list');
  list.innerHTML = '';
  state.inquiries.forEach((inq, idx) => {
    const card = document.createElement('div');
    card.className = 'p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3';
    card.innerHTML = `
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="font-bold text-sm text-slate-900">${inq.name}</span>
          <span class="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-medium">${inq.trade}</span>
          <span class="text-xs text-slate-400">${inq.date}</span>
        </div>
        <div class="text-xs text-slate-700">${inq.message}</div>
        <div class="text-xs text-slate-500">ติดต่อ: ${inq.phone}</div>
      </div>
      <button type="button" data-reply-inq="${idx}" class="px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 ${inq.replied ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-600 text-white hover:bg-blue-700'}">
        ${inq.replied ? '✓ ตอบกลับแล้ว' : 'ทำเครื่องหมายว่าตอบแล้ว'}
      </button>
    `;
    list.appendChild(card);
  });
}

function renderAdminMembers() {
  const seg = $('admin-member-filter').value;
  const list = $('admin-members-list');
  list.innerHTML = '';
  state.members
    .filter((m) => seg === 'all' || m.segment === seg)
    .forEach((m) => {
      const row = document.createElement('div');
      row.className = 'py-3 flex items-center justify-between text-sm';
      row.innerHTML = `
        <div>
          <div class="font-semibold text-slate-900">${m.name}</div>
          <div class="text-xs text-slate-500">ช่องทาง: ${m.channel} • จองแล้ว ${m.ordersCount} ครั้ง</div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">${m.segment}</span>
      `;
      list.appendChild(row);
    });
}

function renderSecurityTab() {
  const bList = $('backup-list');
  bList.innerHTML = '';
  state.backups.forEach((b) => {
    const div = document.createElement('div');
    div.className = 'p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between';
    div.innerHTML = `<span><strong>${b.id}</strong> • ${b.time} (${b.size})</span><span class="text-emerald-600 font-medium">${b.status}</span>`;
    bList.appendChild(div);
  });

  const logList = $('activity-log-list');
  logList.innerHTML = '';
  state.activityLogs.forEach((l) => {
    const div = document.createElement('div');
    div.className = 'p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2';
    div.innerHTML = `<span class="text-slate-400 font-mono shrink-0">${l.time}</span><span class="font-semibold text-blue-700">${l.actor}:</span><span class="text-slate-700">${l.action}</span>`;
    logList.appendChild(div);
  });
}

function renderSeoFields() {
  const key = $('seo-page-select').value;
  const data = state.seoPages[key];
  $('seo-title-input').value = data.title;
  $('seo-slug-input').value = data.slug;
  $('seo-desc-input').value = data.desc;
  $('seo-kw-input').value = data.kw;
  $('seo-preview-title').textContent = data.title;
  $('seo-preview-slug').textContent = data.slug;
  $('seo-preview-desc').textContent = data.desc;
}

let trafficChart, tradesChart;
function initCharts() {
  if (trafficChart) trafficChart.destroy();
  if (tradesChart) tradesChart.destroy();

  const ctx1 = $('chart-traffic').getContext('2d');
  trafficChart = new Chart(ctx1, {
    type: 'line',
    data: {
      labels: ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'],
      datasets: [{
        label: 'ผู้เข้าชม (คน)',
        data: [420, 510, 490, 620, 740, 910, 860],
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.35
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  const ctx2 = $('chart-trades').getContext('2d');
  tradesChart = new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: ['ช่างแอร์', 'ช่างไฟฟ้า', 'ช่างประปา', 'ช่างเชื่อม'],
      datasets: [{
        data: [42, 26, 20, 12],
        backgroundColor: ['#4f46e5', '#f59e0b', '#0ea5e9', '#e11d48']
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

function setupAdminEvents() {
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-admin-tab]').forEach((b) => {
        b.className = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium text-slate-700 hover:bg-slate-50 text-left';
      });
      btn.className = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-medium bg-blue-50 text-blue-700 text-left';
      document.querySelectorAll('.admin-panel').forEach((p) => p.classList.add('hidden'));
      $('admin-tab-' + btn.dataset.adminTab).classList.remove('hidden');
      if (btn.dataset.adminTab === 'dashboard') initCharts();
    });
  });

  $('btn-reset-demo-data').addEventListener('click', () => {
    if (!currentSession || currentSession.role !== 'owner') return showToast('เฉพาะ Owner เท่านั้นที่รีเซ็ตระบบได้');
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = cloneDefaultState();
    renderAllAdmin();
    showToast('รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นแล้ว');
  });

  $('btn-add-nav').addEventListener('click', () => {
    const val = $('new-nav-label').value.trim();
    if (!val) return;
    state.navItems.push({ id: 'nav' + Date.now(), label: val, target: 'sec-catalog' });
    $('new-nav-label').value = '';
    saveState(state);
    renderAdminNavDragList();
    addLog(`เพิ่มเมนู "${val}"`);
  });

  $('admin-nav-list').addEventListener('click', (e) => {
    const up = e.target.closest('[data-nav-up]');
    const dn = e.target.closest('[data-nav-down]');
    const del = e.target.closest('[data-nav-del]');
    if (up) {
      const i = Number(up.dataset.navUp);
      if (i > 0) {
        [state.navItems[i - 1], state.navItems[i]] = [state.navItems[i], state.navItems[i - 1]];
        saveState(state);
        renderAdminNavDragList();
      }
    }
    if (dn) {
      const i = Number(dn.dataset.navDown);
      if (i < state.navItems.length - 1) {
        [state.navItems[i + 1], state.navItems[i]] = [state.navItems[i], state.navItems[i + 1]];
        saveState(state);
        renderAdminNavDragList();
      }
    }
    if (del) {
      const i = Number(del.dataset.navDel);
      const removed = state.navItems.splice(i, 1);
      saveState(state);
      renderAdminNavDragList();
      addLog(`ลบเมนู "${removed[0].label}"`);
    }
  });

  // Site Settings file upload & save
  $('set-logo-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 200, 0.85);
      $('set-logo-url').value = dataUrl;
      $('adm-logo-preview').src = dataUrl;
      $('adm-logo-preview').classList.remove('hidden');
      $('adm-logo-icon-fallback').classList.add('hidden');
      showToast('บีบอัดรูปโลโก้เรียบร้อย กดบันทึกเพื่อนำไปแสดงหน้าเว็บ');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('btn-clear-logo').addEventListener('click', () => {
    $('set-logo-url').value = '';
    $('set-logo-file').value = '';
    $('adm-logo-preview').src = '';
    $('adm-logo-preview').classList.add('hidden');
    $('adm-logo-icon-fallback').classList.remove('hidden');
  });
  $('btn-save-site-settings').addEventListener('click', () => {
    state.siteSettings = {
      siteName: $('set-site-name').value.trim() || 'รวมช่างนครพนม',
      siteSubtitle: $('set-site-subtitle').value.trim(),
      logoUrl: safeImageUrl($('set-logo-url').value.trim(), ''),
      phone: $('set-phone').value.trim(),
      phoneHours: $('set-phone-hours').value.trim(),
      lineId: $('set-line-id').value.trim(),
      lineNote: $('set-line-note').value.trim(),
      facebookName: $('set-fb-name').value.trim(),
      contactEyebrow: $('set-contact-eyebrow').value.trim(),
      contactHeading: $('set-contact-heading').value.trim(),
      contactDesc: $('set-contact-desc').value.trim(),
      footerText: $('set-footer-text').value.trim()
    };
    if (safeSave('บันทึกข้อมูลเว็บไซต์ โลโก้ และช่องทางติดต่อเรียบร้อยแล้ว')) {
      renderSiteSettingsInputs();
      addLog('อัปเดตข้อมูลเว็บไซต์ โลโก้ เบอร์โทร และ LINE');
    }
  });

  // Hero Image upload & save
  $('admin-hero-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 960, 0.76);
      $('admin-hero-image-url').value = dataUrl;
      $('adm-hero-img-preview').src = dataUrl;
      showToast('บีบอัดรูปแบนเนอร์แล้ว กดบันทึกเพื่ออัปเดตหน้าเว็บ');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('admin-hero-image-url').addEventListener('input', () => {
    $('adm-hero-img-preview').src = safeImageUrl($('admin-hero-image-url').value, 'assets/images/hero.jpg');
  });
  $('btn-save-hero').addEventListener('click', () => {
    state.hero.enabled = $('hero-active-toggle').checked;
    state.hero.title = $('admin-hero-title').value;
    state.hero.subtitle = $('admin-hero-subtitle').value;
    state.hero.ctaText = $('admin-hero-cta').value;
    state.hero.ctaTarget = $('admin-hero-target').value;
    state.hero.startDate = $('admin-hero-start').value;
    state.hero.endDate = $('admin-hero-end').value;
    state.hero.image = safeImageUrl($('admin-hero-image-url').value.trim(), 'assets/images/hero.jpg');
    state.hero.badgeText = $('admin-hero-badge').value;
    state.hero.statusText = $('admin-hero-status').value;
    state.hero.promoText = $('admin-hero-promo').value;
    state.hero.stat1Value = $('admin-stat1-val').value;
    state.hero.stat1Label = $('admin-stat1-lbl').value;
    state.hero.stat2Value = $('admin-stat2-val').value;
    state.hero.stat2Label = $('admin-stat2-lbl').value;
    state.hero.stat3Value = $('admin-stat3-val').value;
    state.hero.stat3Label = $('admin-stat3-lbl').value;
    if (safeSave('บันทึกแบนเนอร์และซิงค์หน้าเว็บลูกค้าแล้ว')) {
      renderAdminHeroInputs();
      addLog('อัปเดตแบนเนอร์หลัก รูปภาพ และสถิติหน้าแรก');
    }
  });

  document.querySelectorAll('.preview-size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preview-size-btn').forEach((b) => {
        b.className = 'preview-size-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600';
      });
      btn.className = 'preview-size-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white shadow text-blue-600';
      $('preview-viewport-frame').style.width = btn.dataset.previewSize;
      $('preview-width-label').textContent = btn.textContent;
    });
  });

  document.querySelectorAll('[data-fmt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const area = $('cms-content');
      const map = { bold: '**ข้อความตัวหนา** ', italic: '_ข้อความตัวเอียง_ ', h3: '\n### หัวข้อย่อย\n', ul: '\n• รายการย่อย\n', video: '\n[วิดีโอสาธิตการทำงานช่าง]\n' };
      area.value += map[btn.dataset.fmt] || '';
      area.focus();
    });
  });

  $('cms-img-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 560, 0.74);
      $('cms-img-url').value = dataUrl;
      $('cms-img-preview').src = dataUrl;
      showToast('บีบอัดรูปบทความเรียบร้อย');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('cms-img-url').addEventListener('input', () => {
    $('cms-img-preview').src = safeImageUrl($('cms-img-url').value, getCategoryDefaultImg($('cms-cat').value));
  });
  $('btn-cancel-edit-article').addEventListener('click', () => {
    $('cms-edit-id').value = '';
    $('cms-title').value = '';
    $('cms-content').value = '';
    $('cms-img-url').value = '';
    $('cms-img-file').value = '';
    $('btn-cancel-edit-article').classList.add('hidden');
  });
  $('btn-publish-article').addEventListener('click', () => {
    const title = $('cms-title').value.trim();
    const content = $('cms-content').value.trim();
    if (!title || !content) return showToast('กรุณากรอกหัวข้อและเนื้อหาบทความ');
    const cat = $('cms-cat').value;
    const imgUrl = safeImageUrl($('cms-img-url').value.trim(), getCategoryDefaultImg(cat));
    const editId = $('cms-edit-id').value;
    if (editId) {
      const idx = state.articles.findIndex((a) => a.id === editId);
      if (idx !== -1) {
        state.articles[idx] = Object.assign({}, state.articles[idx], {
          title, category: cat, date: $('cms-date').value, image: imgUrl, content
        });
        addLog(`แก้ไขบทความ "${title}"`);
      }
    } else {
      state.articles.unshift({
        id: 'art' + Date.now(), title, category: cat, date: $('cms-date').value,
        status: 'เผยแพร่แล้ว', image: imgUrl, content
      });
      addLog(`เผยแพร่บทความใหม่ "${title}"`);
    }
    if (safeSave(editId ? 'บันทึกการแก้ไขบทความแล้ว' : 'เผยแพร่บทความขึ้นหน้าเว็บลูกค้าแล้ว')) {
      $('btn-cancel-edit-article').click();
      renderAdminBlogs();
    }
  });
  $('admin-blog-list').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit-art]');
    const del = e.target.closest('[data-del-art]');
    if (edit) {
      const art = state.articles[Number(edit.dataset.editArt)];
      $('cms-edit-id').value = art.id;
      $('cms-title').value = art.title;
      $('cms-cat').value = art.category;
      $('cms-date').value = art.date;
      $('cms-content').value = art.content;
      $('cms-img-url').value = art.image || '';
      $('cms-img-preview').src = safeImageUrl(art.image, getCategoryDefaultImg(art.category));
      $('btn-cancel-edit-article').classList.remove('hidden');
      $('cms-title').focus();
    }
    if (del) {
      state.articles.splice(Number(del.dataset.delArt), 1);
      safeSave('ลบบทความเรียบร้อย');
      renderAdminBlogs();
      addLog('ลบบทความจากระบบ CMS');
    }
  });

  $('svc-img-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 560, 0.74);
      $('svc-img-url').value = dataUrl;
      $('svc-img-preview').src = dataUrl;
      showToast('บีบอัดรูปบริการเรียบร้อย');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('svc-img-url').addEventListener('input', () => {
    $('svc-img-preview').src = safeImageUrl($('svc-img-url').value, getCategoryDefaultImg($('svc-cat').value));
  });
  $('btn-cancel-edit-service').addEventListener('click', () => {
    $('svc-edit-id').value = '';
    $('svc-name').value = '';
    $('svc-price').value = '';
    $('svc-promo').value = '';
    $('svc-variants').value = '';
    $('svc-desc').value = '';
    $('svc-img-url').value = '';
    $('svc-img-file').value = '';
    $('btn-cancel-edit-service').classList.add('hidden');
  });
  $('btn-add-service').addEventListener('click', () => {
    const name = $('svc-name').value.trim();
    const price = Number($('svc-price').value);
    if (!name || !price) return showToast('กรุณากรอกชื่อบริการและราคาปกติ');
    const cat = $('svc-cat').value;
    const variantsRaw = $('svc-variants').value.trim();
    const imgUrl = safeImageUrl($('svc-img-url').value.trim(), getCategoryDefaultImg(cat));
    const descVal = $('svc-desc').value.trim() || 'บริการมาตรฐานจากทีมงานรวมช่างนครพนม รับประกันผลงานตามเงื่อนไข';
    const editId = $('svc-edit-id').value;
    const payload = {
      name,
      category: cat,
      price,
      promoPrice: $('svc-promo').value ? Number($('svc-promo').value) : null,
      stock: Number($('svc-stock').value) || 5,
      variants: variantsRaw ? variantsRaw.split(',').map((v) => v.trim()).filter(Boolean) : ['มาตรฐาน'],
      image: imgUrl,
      desc: descVal
    };
    if (editId) {
      const idx = state.services.findIndex((s) => s.id === editId);
      if (idx !== -1) {
        state.services[idx] = Object.assign({}, state.services[idx], payload);
        addLog(`แก้ไขบริการ "${name}"`);
      }
    } else {
      state.services.unshift(Object.assign({ id: 'svc' + Date.now() }, payload));
      addLog(`เพิ่มบริการใหม่ "${name}"`);
    }
    if (safeSave(editId ? 'บันทึกการแก้ไขบริการแล้ว' : 'เพิ่มบริการใหม่ลงหน้าเว็บลูกค้าเรียบร้อย')) {
      $('btn-cancel-edit-service').click();
      renderAdminServices();
    }
  });
  $('admin-services-tbody').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit-svc]');
    const del = e.target.closest('[data-del-svc]');
    if (edit) {
      const s = state.services[Number(edit.dataset.editSvc)];
      $('svc-edit-id').value = s.id;
      $('svc-name').value = s.name;
      $('svc-cat').value = s.category;
      $('svc-variants').value = (s.variants || []).join(', ');
      $('svc-price').value = s.price;
      $('svc-promo').value = s.promoPrice || '';
      $('svc-stock').value = s.stock;
      $('svc-desc').value = s.desc || '';
      $('svc-img-url').value = s.image || '';
      $('svc-img-preview').src = safeImageUrl(s.image, getCategoryDefaultImg(s.category));
      $('btn-cancel-edit-service').classList.remove('hidden');
      $('svc-name').focus();
    }
    if (del) {
      state.services.splice(Number(del.dataset.delSvc), 1);
      safeSave('ลบบริการเรียบร้อย');
      renderAdminServices();
      addLog('ลบบริการออกจากแคตตาล็อก');
    }
  });

  $('admin-orders-tbody').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-order-status]');
    if (sel) {
      const o = state.orders[Number(sel.dataset.orderStatus)];
      o.status = sel.value;
      saveState(state);
      renderAdminOrders();
      addLog(`อัปเดตสถานะออเดอร์ ${o.id} เป็น "${o.status}"`);
      showToast(`อัปเดตสถานะ ${o.id} เป็น "${o.status}" แล้ว`);
    }
  });

  $('admin-orders-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-print-order]');
    if (!btn) return;
    const o = state.orders[Number(btn.dataset.printOrder)];
    $('lbl-order-id').textContent = o.id;
    $('lbl-customer').textContent = o.customer;
    $('lbl-address').textContent = o.address;
    $('lbl-items').textContent = o.items;
    $('lbl-payment').textContent = `${fmtPrice(o.total)} (${o.paymentMethod})`;
    $('label-modal').classList.remove('hidden');
  });
  $('btn-close-label').addEventListener('click', () => $('label-modal').classList.add('hidden'));
  $('btn-print-label').addEventListener('click', () => {
    window.print();
    addLog(`พิมพ์ใบปะหน้าออเดอร์ ${$('lbl-order-id').textContent}`);
  });

  $('admin-inbox-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reply-inq]');
    if (btn) {
      const inq = state.inquiries[Number(btn.dataset.replyInq)];
      inq.replied = true;
      saveState(state);
      renderAdminInbox();
      addLog(`ตอบกลับข้อความลูกค้า ${inq.name}`);
    }
  });

  $('admin-member-filter').addEventListener('change', renderAdminMembers);
  $('btn-send-segment-promo').addEventListener('click', () => {
    const seg = $('admin-member-filter').value;
    addLog(`ส่งคูปองส่วนลดไปยังกลุ่ม "${seg}"`);
    showToast(`ส่งโปรโมชันไปยังกลุ่ม ${seg} เรียบร้อยแล้ว`);
  });

  $('btn-run-backup').addEventListener('click', () => {
    if (!currentSession || currentSession.role !== 'owner') return showToast('เฉพาะ Owner เท่านั้นที่สำรองข้อมูลได้');
    const id = 'BKP-0' + (state.backups.length + 1);
    state.backups.unshift({ id, time: 'เมื่อสักครู่', size: '14.5 MB', status: 'สำรองข้อมูลสำเร็จ' });
    saveState(state);
    renderSecurityTab();
    addLog(`สำรองข้อมูลระบบ (${id})`);
    showToast('สำรองข้อมูลฐานระบบสำเร็จ');
  });

  $('seo-page-select').addEventListener('change', renderSeoFields);
  $('btn-save-seo').addEventListener('click', () => {
    const key = $('seo-page-select').value;
    state.seoPages[key] = {
      title: $('seo-title-input').value,
      slug: $('seo-slug-input').value,
      desc: $('seo-desc-input').value,
      kw: $('seo-kw-input').value
    };
    saveState(state);
    renderSeoFields();
    addLog(`อัปเดต SEO หน้า ${key}`);
    showToast('บันทึกข้อมูล SEO และซิงค์หน้าเว็บลูกค้าแล้ว');
  });

  // Live sync when customer submits order/contact in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = loadState();
      renderAllAdmin();
    }
  });
}

function renderAllAdmin() {
  renderSiteSettingsInputs();
  renderAdminNavDragList();
  renderAdminHeroInputs();
  renderAdminBlogs();
  renderAdminServices();
  renderAdminOrders();
  renderAdminInbox();
  renderAdminMembers();
  renderSecurityTab();
  renderSeoFields();
  initCharts();
  lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', () => {
  setupAuthEvents();
  setupAdminEvents();
  currentSession = loadSession();
  if (currentSession) {
    resetIdleTimer();
    showAdminShell();
  } else {
    showLoginScreen();
  }
});
