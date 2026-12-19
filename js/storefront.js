// ==================== HELPERS ====================
const $ = (id) => document.getElementById(id);
const fmtPrice = (n) => '฿' + Number(n).toLocaleString('th-TH');

function showToast(msg) {
  $('toast-msg').textContent = msg;
  $('toast-box').classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => $('toast-box').classList.add('hidden'), 3200);
}

function scrollToSection(id) {
  const el = $(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==================== STOREFRONT RENDERING ====================
function applySeoFromState() {
  if (state.seoPages && state.seoPages.home) {
    $('doc-title').textContent = state.seoPages.home.title;
  }
}

function renderTopTrades() {
  const grid = $('top-trades-grid');
  const dots = $('top-trades-dots');
  if (!grid || !dots) return;

  const pageSize = 4;
  const totalPages = Math.ceil(state.topTrades.length / pageSize);
  const items = state.showAllTopTrades
    ? state.topTrades
    : state.topTrades.slice(state.tradeCarouselPage * pageSize, state.tradeCarouselPage * pageSize + pageSize);

  grid.innerHTML = '';
  items.forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.quickCat = t.cat;
    btn.className = 'bg-white hover:border-blue-500 border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition text-left flex items-center gap-3 tap-target';
    btn.innerHTML = `
      <div class="w-11 h-11 rounded-xl ${t.bg} ${t.text} flex items-center justify-center shrink-0">
        <i data-lucide="${t.icon}" class="w-5 h-5"></i>
      </div>
      <div class="min-w-0">
        <div class="font-semibold text-slate-900 text-sm sm:text-base truncate">${t.cat}</div>
        <div class="text-xs text-slate-500 truncate">${t.sub}</div>
      </div>
    `;
    btn.addEventListener('click', () => {
      $('filter-category').value = t.cat;
      renderCatalog();
      scrollToSection('sec-catalog');
    });
    grid.appendChild(btn);
  });

  dots.innerHTML = '';
  for (let i = 0; i < totalPages; i++) {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = i === state.tradeCarouselPage && !state.showAllTopTrades
      ? 'w-5 h-2 rounded-full bg-blue-600 transition-all'
      : 'w-2 h-2 rounded-full bg-slate-300 hover:bg-slate-400 transition-all';
    d.addEventListener('click', () => {
      state.showAllTopTrades = false;
      state.tradeCarouselPage = i;
      $('btn-trades-toggle-all').textContent = 'แสดงครบทั้ง 13 สายงาน';
      renderTopTrades();
    });
    dots.appendChild(d);
  }

  $('top-trades-status').textContent = state.showAllTopTrades
    ? 'กำลังแสดงครบทั้ง 13 สายงาน'
    : `สลับแสดงอัตโนมัติ (ชุดที่ ${state.tradeCarouselPage + 1}/${totalPages})`;
  lucide.createIcons();
}

function startTradeCarousel() {
  clearInterval(window._tradeCarouselTimer);
  window._tradeCarouselTimer = setInterval(() => {
    if (!state.showAllTopTrades) {
      const totalPages = Math.ceil(state.topTrades.length / 4);
      state.tradeCarouselPage = (state.tradeCarouselPage + 1) % totalPages;
      renderTopTrades();
    }
  }, 4500);
}

function renderNav() {
  const nav = $('storefront-nav');
  const mobile = $('mobile-nav-links');
  nav.innerHTML = '';
  mobile.innerHTML = '';

  state.navItems.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50 transition whitespace-nowrap';
    btn.textContent = item.label;
    btn.addEventListener('click', () => scrollToSection(item.target));
    nav.appendChild(btn);

    const mBtn = document.createElement('button');
    mBtn.type = 'button';
    mBtn.className = 'w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 tap-target';
    mBtn.textContent = item.label;
    mBtn.addEventListener('click', () => {
      $('mobile-menu-panel').classList.add('hidden');
      scrollToSection(item.target);
    });
    mobile.appendChild(mBtn);
  });
}

function renderSiteSettings() {
  const cfg = state.siteSettings || {};
  $('site-brand-name').textContent = cfg.siteName || 'รวมช่างนครพนม';
  $('site-brand-subtitle').textContent = cfg.siteSubtitle || '';
  const logoImg = $('site-logo-img');
  const logoIcon = $('site-logo-icon');
  const cleanLogo = safeImageUrl(cfg.logoUrl, '');
  if (cleanLogo) {
    logoImg.src = cleanLogo;
    logoImg.classList.remove('hidden');
    logoIcon.classList.add('hidden');
  } else {
    logoImg.src = '';
    logoImg.classList.add('hidden');
    logoIcon.classList.remove('hidden');
  }
  $('contact-eyebrow').textContent = cfg.contactEyebrow || 'สอบถามประเมินราคาฟรี';
  $('contact-heading').textContent = cfg.contactHeading || 'ติดต่อทีมงาน';
  $('contact-desc').textContent = cfg.contactDesc || '';
  $('contact-line-display').textContent = `${cfg.lineId || '@nkpchang'} (${cfg.lineNote || 'ตอบไวตลอด 24 ชม.'})`;
  $('contact-phone-display').textContent = `${cfg.phone || '042-511-889'} (${cfg.phoneHours || 'ทุกวัน 07:00 - 22:00 น.'})`;
  $('float-line-label').textContent = `Line OA: ${cfg.lineId || '@nkpchang'}`;
  $('float-fb-label').textContent = `Messenger: ${cfg.facebookName || 'รวมช่างนครพนม'}`;
  $('site-footer-text').textContent = cfg.footerText || '';
}

function renderHero() {
  const sec = $('sec-hero');
  if (!state.hero.enabled) {
    sec.classList.add('hidden');
    return;
  }
  sec.classList.remove('hidden');
  $('hero-title').textContent = state.hero.title;
  $('hero-subtitle').textContent = state.hero.subtitle;
  $('hero-cta-text').textContent = state.hero.ctaText;
  if (state.hero.badgeText) $('hero-badge-text').textContent = state.hero.badgeText;
  if (state.hero.image) $('hero-image').src = safeImageUrl(state.hero.image, 'assets/images/hero.jpg');
  if (state.hero.statusText) $('hero-status-text').textContent = state.hero.statusText;
  if (state.hero.promoText) $('hero-promo-text').textContent = state.hero.promoText;
  if (state.hero.stat1Value) $('hero-stat1-val').textContent = state.hero.stat1Value;
  if (state.hero.stat1Label) $('hero-stat1-lbl').textContent = state.hero.stat1Label;
  if (state.hero.stat2Value) $('hero-stat2-val').textContent = state.hero.stat2Value;
  if (state.hero.stat2Label) $('hero-stat2-lbl').textContent = state.hero.stat2Label;
  if (state.hero.stat3Value) $('hero-stat3-val').textContent = state.hero.stat3Value;
  if (state.hero.stat3Label) $('hero-stat3-lbl').textContent = state.hero.stat3Label;
}

function renderCatalog() {
  const grid = $('catalog-grid');
  const catFilter = $('filter-category').value;
  const priceFilter = $('filter-price').value;
  const sortBy = $('filter-sort').value;
  const q = $('global-search-input').value.trim().toLowerCase();

  let list = state.services.filter((s) => {
    if (catFilter !== 'all' && s.category !== catFilter) return false;
    const effPrice = s.promoPrice || s.price;
    if (priceFilter === 'under1000' && effPrice >= 1000) return false;
    if (priceFilter === '1000to2500' && (effPrice < 1000 || effPrice > 2500)) return false;
    if (priceFilter === 'over2500' && effPrice <= 2500) return false;
    if (q && !(s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q))) return false;
    return true;
  });

  if (sortBy === 'price-asc') list.sort((a, b) => (a.promoPrice || a.price) - (b.promoPrice || b.price));
  if (sortBy === 'price-desc') list.sort((a, b) => (b.promoPrice || b.price) - (a.promoPrice || a.price));

  $('catalog-result-count').textContent = `แสดง ${list.length} บริการ`;
  grid.innerHTML = '';

  if (list.length === 0) {
    grid.innerHTML = `<div class="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500">ไม่พบบริการที่ตรงกับเงื่อนไขการค้นหา</div>`;
    return;
  }

  list.forEach((s) => {
    const effPrice = s.promoPrice || s.price;
    const card = document.createElement('div');
    card.className = 'bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col';
    card.innerHTML = `
      <div class="relative h-44 bg-slate-100">
        <img src="${safeImageUrl(s.image, IMAGES.elec)}" alt="${escapeHtml(s.name)}" class="w-full h-full object-cover" />
        <span class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-medium">${s.category}</span>
        ${s.promoPrice ? `<span class="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold">โปรโมชัน</span>` : ''}
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 class="font-bold text-slate-900 text-sm leading-snug line-clamp-2">${s.name}</h3>
          <p class="text-xs text-slate-500 mt-1 line-clamp-2">${s.desc}</p>
        </div>
        <div class="space-y-2.5">
          <div class="flex items-baseline justify-between gap-1">
            <div>
              <span class="text-[11px] text-slate-500 mr-0.5">เริ่มต้น</span>
              <span class="text-lg font-bold text-blue-600">${fmtPrice(effPrice)}</span>
              ${s.promoPrice ? `<span class="text-xs text-slate-400 line-through ml-1">${fmtPrice(s.price)}</span>` : ''}
            </div>
            <span class="text-[11px] text-emerald-600 font-medium shrink-0">ว่างวันนี้ ${s.stock} คิว</span>
          </div>
          <div class="text-[11px] text-slate-400">*ราคาอาจปรับตามขนาดพื้นที่และหน้างานจริง</div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" data-detail-id="${s.id}" class="px-3 py-2 rounded-xl border ${state.expandedServiceIds[s.id] ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 hover:bg-slate-50 text-slate-700'} text-xs font-semibold tap-target">${state.expandedServiceIds[s.id] ? 'ซ่อนรายละเอียด' : 'รายละเอียด'}</button>
            <button type="button" data-quick-add="${s.id}" class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold tap-target">+ จองเลย</button>
          </div>
          ${state.expandedServiceIds[s.id] ? `
            <div class="pt-3 mt-1 border-t border-slate-100 space-y-2.5 text-xs">
              <div class="text-slate-600 leading-relaxed">${s.desc}</div>
              <div>
                <div class="font-semibold text-slate-700 mb-1">เลือกขนาด / ประเภทงาน:</div>
                <div class="flex flex-wrap gap-1.5">
                  ${s.variants.map((v) => {
                    const activeV = (state.selectedVariants[s.id] || s.variants[0]) === v;
                    return `<button type="button" data-pick-variant="${s.id}:::${v}" class="px-2.5 py-1.5 rounded-lg border text-[11px] font-medium ${activeV ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}">${v}</button>`;
                  }).join('')}
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
  lucide.createIcons();
}

function renderBlogs() {
  const grid = $('blog-grid');
  const q = $('global-search-input').value.trim().toLowerCase();
  const filtered = state.articles.filter((a) => !q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q));
  grid.innerHTML = '';

  filtered.forEach((a) => {
    const card = document.createElement('article');
    card.className = 'bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col';
    card.innerHTML = `
      <img src="${safeImageUrl(a.image, IMAGES.elec)}" alt="${escapeHtml(a.title)}" class="w-full h-44 object-cover" />
      <div class="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span class="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">${a.category}</span>
            <span>${a.date}</span>
          </div>
          <h3 class="font-bold text-slate-900 text-base leading-snug">${a.title}</h3>
          <p class="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">${a.content}</p>
        </div>
        <button type="button" data-read-art="${a.id}" class="text-left text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 tap-target">
          <span>อ่านบทความเต็ม</span>
          <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
  lucide.createIcons();
}

function renderCart() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  $('cart-count-badge').textContent = totalQty;
  const container = $('cart-items-container');
  container.innerHTML = '';

  if (state.cart.length === 0) {
    container.innerHTML = `<div class="text-center py-12 text-slate-400 text-sm">ยังไม่มีบริการในตะกร้า</div>`;
    $('cart-total-amount').textContent = '฿0';
    $('btn-start-checkout').disabled = true;
    return;
  }

  $('btn-start-checkout').disabled = false;
  let total = 0;
  state.cart.forEach((item, idx) => {
    total += item.price * item.qty;
    const row = document.createElement('div');
    row.className = 'p-3 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3';
    row.innerHTML = `
      <div class="min-w-0">
        <div class="font-semibold text-sm text-slate-900 truncate">${item.name}</div>
        <div class="text-xs text-slate-500">${item.variant} • ${fmtPrice(item.price)}</div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button type="button" data-cart-dec="${idx}" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-sm">-</button>
        <span class="text-sm font-semibold w-5 text-center">${item.qty}</span>
        <button type="button" data-cart-inc="${idx}" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-sm">+</button>
      </div>
    `;
    container.appendChild(row);
  });
  $('cart-total-amount').textContent = fmtPrice(total);
  $('chk-pay-amount').textContent = fmtPrice(total);
}

function renderMemberSection() {
  if (!state.user) {
    $('member-guest-banner').classList.remove('hidden');
    $('member-logged-in-panel').classList.add('hidden');
    $('auth-header-label').textContent = 'เข้าสู่ระบบ';
    $('auth-mobile-label').textContent = 'เข้าสู่ระบบ / สมัครสมาชิก';
    return;
  }
  $('member-guest-banner').classList.add('hidden');
  $('member-logged-in-panel').classList.remove('hidden');
  $('auth-header-label').textContent = state.user.name;
  $('auth-mobile-label').textContent = state.user.name;
  $('member-name').textContent = state.user.name;
  $('member-meta').textContent = `กลุ่ม: ลูกค้าประจำ • ล็อกอินผ่าน ${state.user.provider}`;

  const list = $('member-orders-list');
  list.innerHTML = '';
  state.orders.forEach((o) => {
    const card = document.createElement('div');
    card.className = 'bg-white/10 border border-white/15 rounded-2xl p-4 space-y-1 text-sm';
    card.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="font-bold text-amber-300">${o.id}</span>
        <span class="px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 text-xs font-medium">${o.status}</span>
      </div>
      <div class="text-white font-medium">${o.items}</div>
      <div class="text-xs text-slate-300">${o.date} • ยอด ${fmtPrice(o.total)} (${o.paymentMethod})</div>
    `;
    list.appendChild(card);
  });
}

function addToCart(svc, variant) {
  const price = svc.promoPrice || svc.price;
  const existing = state.cart.find((c) => c.id === svc.id && c.variant === variant);
  if (existing) existing.qty++;
  else state.cart.push({ id: svc.id, name: svc.name, variant, price, qty: 1 });
  saveState(state);
  renderCart();
  showToast(`เพิ่ม "${svc.name}" ลงตะกร้าแล้ว`);
}

function setCheckoutStep(step) {
  state.checkoutStep = step;
  [1, 2, 3].forEach((n) => {
    $('checkout-step-' + n).classList.toggle('hidden', n !== step);
    $('step-ind-' + n).className = n <= step
      ? 'py-2 rounded-xl bg-blue-600 text-white'
      : 'py-2 rounded-xl bg-slate-100 text-slate-500';
  });
}

function setupEvents() {
  $('btn-mobile-menu').addEventListener('click', () => {
    $('mobile-menu-panel').classList.toggle('hidden');
  });

  $('hero-cta-primary').addEventListener('click', () => scrollToSection(state.hero.ctaTarget));
  document.querySelectorAll('[data-nav-target]').forEach((btn) => {
    btn.addEventListener('click', () => scrollToSection(btn.dataset.navTarget));
  });

  $('global-search-input').addEventListener('input', () => {
    renderCatalog();
    renderBlogs();
  });
  $('filter-category').addEventListener('change', renderCatalog);
  $('filter-price').addEventListener('change', renderCatalog);
  $('filter-sort').addEventListener('change', renderCatalog);
  $('btn-reset-filters').addEventListener('click', () => {
    $('filter-category').value = 'all';
    $('filter-price').value = 'all';
    $('filter-sort').value = 'popular';
    $('global-search-input').value = '';
    renderCatalog();
    renderBlogs();
  });

  $('catalog-grid').addEventListener('click', (e) => {
    const detailBtn = e.target.closest('[data-detail-id]');
    const varBtn = e.target.closest('[data-pick-variant]');
    const addBtn = e.target.closest('[data-quick-add]');
    if (detailBtn) {
      const id = detailBtn.dataset.detailId;
      state.expandedServiceIds[id] = !state.expandedServiceIds[id];
      renderCatalog();
    }
    if (varBtn) {
      const [id, v] = varBtn.dataset.pickVariant.split(':::');
      state.selectedVariants[id] = v;
      renderCatalog();
    }
    if (addBtn) {
      const svc = state.services.find((s) => s.id === addBtn.dataset.quickAdd);
      if (svc) addToCart(svc, state.selectedVariants[svc.id] || svc.variants[0]);
    }
  });

  $('btn-trades-prev').addEventListener('click', () => {
    const totalPages = Math.ceil(state.topTrades.length / 4);
    state.showAllTopTrades = false;
    state.tradeCarouselPage = (state.tradeCarouselPage - 1 + totalPages) % totalPages;
    $('btn-trades-toggle-all').textContent = 'แสดงครบทั้ง 13 สายงาน';
    renderTopTrades();
  });
  $('btn-trades-next').addEventListener('click', () => {
    const totalPages = Math.ceil(state.topTrades.length / 4);
    state.showAllTopTrades = false;
    state.tradeCarouselPage = (state.tradeCarouselPage + 1) % totalPages;
    $('btn-trades-toggle-all').textContent = 'แสดงครบทั้ง 13 สายงาน';
    renderTopTrades();
  });
  $('btn-trades-toggle-all').addEventListener('click', () => {
    state.showAllTopTrades = !state.showAllTopTrades;
    $('btn-trades-toggle-all').textContent = state.showAllTopTrades ? 'สลับแสดงทีละชุด (4 สายงาน)' : 'แสดงครบทั้ง 13 สายงาน';
    renderTopTrades();
  });

  $('btn-close-svc-modal').addEventListener('click', () => $('service-modal').classList.add('hidden'));
  $('btn-svc-modal-add').addEventListener('click', () => {
    const svc = state.services.find((s) => s.id === state.selectedServiceId);
    if (svc) {
      addToCart(svc, state.selectedVariant || svc.variants[0]);
      $('service-modal').classList.add('hidden');
    }
  });

  $('blog-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-read-art]');
    if (!btn) return;
    const art = state.articles.find((a) => a.id === btn.dataset.readArt);
    if (!art) return;
    $('art-modal-cat').textContent = art.category;
    $('art-modal-title').textContent = art.title;
    $('art-modal-date').textContent = 'เผยแพร่เมื่อ ' + art.date;
    $('art-modal-img').src = art.image;
    $('art-modal-body').textContent = art.content;
    $('article-modal').classList.remove('hidden');
  });
  $('btn-close-art-modal').addEventListener('click', () => $('article-modal').classList.add('hidden'));
  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', () => showToast(`แชร์บทความไปยัง ${btn.dataset.share} เรียบร้อยแล้ว`));
  });

  $('btn-open-cart').addEventListener('click', () => $('cart-drawer').classList.remove('hidden'));
  $('btn-close-cart').addEventListener('click', () => $('cart-drawer').classList.add('hidden'));
  $('cart-items-container').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-cart-inc]');
    const dec = e.target.closest('[data-cart-dec]');
    if (inc) {
      state.cart[Number(inc.dataset.cartInc)].qty++;
      saveState(state);
      renderCart();
    }
    if (dec) {
      const i = Number(dec.dataset.cartDec);
      state.cart[i].qty--;
      if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
      saveState(state);
      renderCart();
    }
  });

  $('btn-start-checkout').addEventListener('click', () => {
    $('cart-drawer').classList.add('hidden');
    setCheckoutStep(1);
    $('checkout-modal').classList.remove('hidden');
  });
  $('btn-close-checkout').addEventListener('click', () => $('checkout-modal').classList.add('hidden'));
  $('btn-chk-next-1').addEventListener('click', () => setCheckoutStep(2));
  $('btn-chk-back-2').addEventListener('click', () => setCheckoutStep(1));
  document.querySelectorAll('.pay-method-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pay-method-btn').forEach((b) => {
        b.className = 'pay-method-btn p-3 rounded-xl border border-slate-200 font-medium text-slate-700';
      });
      btn.className = 'pay-method-btn p-3 rounded-xl border-2 border-blue-600 bg-blue-50 font-semibold text-blue-700';
      state.paymentMethod = btn.dataset.payMethod;
    });
  });

  $('btn-chk-confirm').addEventListener('click', () => {
    const total = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const itemsText = state.cart.map((i) => `${i.name} (${i.variant}) x${i.qty}`).join(', ');
    const newId = 'ORD-' + (1001 + state.orders.length);
    state.orders.unshift({
      id: newId,
      customer: $('chk-name').value || 'ลูกค้าทั่วไป',
      address: $('chk-address').value,
      items: itemsText,
      total,
      paymentMethod: state.paymentMethod,
      slipRef: 'SLP-' + $('chk-slip-ref').textContent,
      status: 'รอตรวจสอบสลิป',
      date: '2026-12-15 (ใหม่)'
    });
    state.cart = [];
    saveState(state);
    renderCart();
    renderMemberSection();
    $('chk-success-id').textContent = newId;
    setCheckoutStep(3);
  });
  $('btn-chk-done').addEventListener('click', () => $('checkout-modal').classList.add('hidden'));

  const openAuth = () => $('auth-modal').classList.remove('hidden');
  $('btn-auth-header').addEventListener('click', () => {
    if (state.user) scrollToSection('sec-member');
    else openAuth();
  });
  $('btn-auth-mobile').addEventListener('click', () => {
    $('mobile-menu-panel').classList.add('hidden');
    if (state.user) scrollToSection('sec-member');
    else openAuth();
  });
  $('btn-open-auth-from-section').addEventListener('click', openAuth);
  $('btn-close-auth').addEventListener('click', () => $('auth-modal').classList.add('hidden'));
  document.querySelectorAll('[data-social-login]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.user = { name: 'คุณสมชาย ใจดี', provider: btn.dataset.socialLogin };
      saveState(state);
      $('auth-modal').classList.add('hidden');
      renderMemberSection();
      showToast(`เข้าสู่ระบบผ่าน ${btn.dataset.socialLogin} สำเร็จ`);
    });
  });
  $('btn-logout').addEventListener('click', () => {
    state.user = null;
    saveState(state);
    renderMemberSection();
    showToast('ออกจากระบบแล้ว');
  });

  $('contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const errBox = $('contact-form-error');
    const nameVal = $('contact-name').value.trim();
    const phoneVal = $('contact-phone').value.trim();
    const msgVal = $('contact-message').value.trim();

    if (nameVal.length < 2) {
      errBox.textContent = 'กรุณากรอกชื่อ-นามสกุล อย่างน้อย 2 ตัวอักษร';
      errBox.classList.remove('hidden');
      return;
    }
    if (phoneVal.length < 6) {
      errBox.textContent = 'กรุณากรอกเบอร์โทรศัพท์หรือ Line ID ให้ถูกต้อง (อย่างน้อย 6 ตัวอักษร)';
      errBox.classList.remove('hidden');
      return;
    }
    if (msgVal.length < 5) {
      errBox.textContent = 'กรุณาระบุรายละเอียดหน้างานเพิ่มเติม';
      errBox.classList.remove('hidden');
      return;
    }

    errBox.classList.add('hidden');
    state.inquiries.unshift({
      id: 'INQ-' + (state.inquiries.length + 1),
      name: nameVal,
      phone: phoneVal,
      trade: $('contact-trade').value,
      message: msgVal,
      date: 'เมื่อสักครู่',
      replied: false
    });
    saveState(state);
    e.target.reset();
    showToast('ส่งข้อความสำเร็จ! แจ้งเตือนไปยังทีมช่างแล้ว');
  });

  $('btn-float-toggle').addEventListener('click', () => {
    const menu = $('floating-quick-menu');
    menu.classList.toggle('hidden');
    menu.classList.toggle('flex');
  });
  $('btn-float-line').addEventListener('click', () => showToast(`กำลังเปิด Line OA: ${(state.siteSettings && state.siteSettings.lineId) || '@nkpchang'}`));
  $('btn-float-fb').addEventListener('click', () => showToast(`กำลังเปิด Facebook Messenger: ${(state.siteSettings && state.siteSettings.facebookName) || 'รวมช่างนครพนม'}`));
  $('btn-float-bot').addEventListener('click', () => {
    $('chatbot-window').classList.remove('hidden');
    $('floating-quick-menu').classList.add('hidden');
    $('floating-quick-menu').classList.remove('flex');
  });
  $('btn-close-chat').addEventListener('click', () => $('chatbot-window').classList.add('hidden'));

  const sendChat = (text) => {
    if (!text.trim()) return;
    const box = $('chat-messages');
    box.innerHTML += `<div class="bg-blue-600 text-white rounded-xl rounded-tr-none p-2.5 ml-auto max-w-[85%]">${escapeHtml(text)}</div>`;
    let reply = 'ขอบคุณที่สอบถามครับ ทีมงานช่างพร้อมให้บริการ กดดูแพ็กเกจในหน้าเว็บหรือส่งเบอร์โทรไว้ได้เลยครับ';
    if (text.includes('แอร์')) reply = 'โปรล้างแอร์ติดผนังตอนนี้เริ่มต้นเพียง ฿590 (จากปกติ ฿750) จองคิวได้ทันทีครับ!';
    if (text.includes('คิว')) reply = 'วันนี้มีช่างในพื้นที่ อ.เมืองนครพนม และอำเภอใกล้เคียง สแตนด์บายพร้อมออกหน้างานใน 60 นาทีครับ';
    if (text.includes('ประกัน')) reply = 'งานซ่อมทุกประเภทรับประกันผลงานสูงสุด 90 วัน และงานติดตั้งแอร์ใหม่รับประกัน 1 ปีครับ';
    setTimeout(() => {
      box.innerHTML += `<div class="bg-white border border-slate-200 rounded-xl rounded-tl-none p-2.5 text-slate-700 max-w-[85%]">${reply}</div>`;
      box.scrollTop = box.scrollHeight;
    }, 300);
    box.scrollTop = box.scrollHeight;
  };

  document.querySelectorAll('[data-chat-quick]').forEach((b) => {
    b.addEventListener('click', () => sendChat(b.dataset.chatQuick));
  });
  $('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    sendChat($('chat-input').value);
    $('chat-input').value = '';
  });

  // Live sync when Admin updates data in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = loadState();
      applySeoFromState();
      renderNav();
      renderSiteSettings();
  renderHero();
      renderTopTrades();
      renderCatalog();
      renderBlogs();
      renderCart();
      renderMemberSection();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupEvents();
  applySeoFromState();
  renderNav();
  renderSiteSettings();
  renderHero();
  renderTopTrades();
  startTradeCarousel();
  renderCatalog();
  renderBlogs();
  renderCart();
  renderMemberSection();
  lucide.createIcons();
});
