/* ==========================================================================
   NhakyraShop — Interactive Storefront, Bootstrap 5 LTE & Auth Session
   ========================================================================== */

(() => {
  'use strict';

  const formatGs = (num) => {
    if (typeof num !== 'number' || Number.isNaN(num)) return 'Gs. 0';
    return 'Gs. ' + Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const getInitials = (name) => {
    const parts = (name || 'U').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'NH';
  };

  const CATEGORY_ICONS = {
    appliances: '<svg class="lte-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>',
    tech: '<svg class="lte-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    auto: '<svg class="lte-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
    tools: '<svg class="lte-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    health: '<svg class="lte-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    outdoor: '<svg class="lte-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>'
  };

  // --- State ---
  const state = {
    activeCategory: 'all',
    activeSubcategory: null,
    openTreeCategory: 'tecnologia',
    searchQuery: '',
    sortBy: 'featured',
    spotlightProductId: 'tps-98045',
    spotlightQty: 1,
    checkoutStep: 1,
    selectedCity: '',
    heroIndex: 0,
    favorites: [],
    cart: [{ id: 'tps-98045', qty: 1 }],
    user: null
  };

  // Restore saved cart, favorites & user session
  try {
    const savedCart = JSON.parse(localStorage.getItem('nhakyra_cart_v1'));
    if (Array.isArray(savedCart) && savedCart.length > 0) {
      state.cart = savedCart.filter(item => PRODUCTS.some(p => p.id === item.id));
    }
    const savedFavs = JSON.parse(localStorage.getItem('nhakyra_favs_v1'));
    if (Array.isArray(savedFavs)) state.favorites = savedFavs;
    const savedUser = JSON.parse(localStorage.getItem('nhakyra_user_v1'));
    if (savedUser && savedUser.name) state.user = savedUser;
  } catch (_) {}

  const saveCart = () => {
    try { localStorage.setItem('nhakyra_cart_v1', JSON.stringify(state.cart)); } catch (_) {}
  };

  const saveUser = (userObj, persist = true) => {
    state.user = userObj;
    try {
      if (userObj && persist) localStorage.setItem('nhakyra_user_v1', JSON.stringify(userObj));
      else if (!userObj) localStorage.removeItem('nhakyra_user_v1');
    } catch (_) {}
  };

  const getCategoryById = (id) => CATEGORIES.find(c => c.id === id);
  const getSubcategoryName = (catId, subId) => {
    const cat = getCategoryById(catId);
    const sub = cat?.subcategories.find(s => s.id === subId);
    return sub ? sub.name : '';
  };

  // --- DOM ---
  const els = {
    appShell: document.getElementById('appShell'),
    lteSidebar: document.getElementById('lteSidebar'),
    sidebarCollapseBtn: document.getElementById('sidebarCollapseBtn'),
    sidebarExpandBtn: document.getElementById('sidebarExpandBtn'),
    lteCategoryTree: document.getElementById('lteCategoryTree'),
    badgeTotalCount: document.getElementById('badgeTotalCount'),
    badgeOffersCount: document.getElementById('badgeOffersCount'),

    globalSearchInput: document.getElementById('globalSearchInput'),
    mobileSearchInput: document.getElementById('mobileSearchInput'),
    searchClearBtn: document.getElementById('searchClearBtn'),

    offersMarqueeTrack: document.getElementById('offersMarqueeTrack'),
    heroSlideStage: document.getElementById('heroSlideStage'),
    heroSlideImg: document.getElementById('heroSlideImg'),
    heroSlideBadge: document.getElementById('heroSlideBadge'),
    heroSlideCat: document.getElementById('heroSlideCat'),
    heroSlideTitle: document.getElementById('heroSlideTitle'),
    heroSlidePrice: document.getElementById('heroSlidePrice'),
    heroSlideOldPrice: document.getElementById('heroSlideOldPrice'),
    heroViewOffersBtn: document.getElementById('heroViewOffersBtn'),
    notifOffersBtn: document.getElementById('notifOffersBtn'),

    spotlightMainImg: document.getElementById('spotlightMainImg'),
    spotlightThumbs: document.getElementById('spotlightThumbs'),
    spotlightCatBadge: document.getElementById('spotlightCatBadge'),
    spotlightRatingBadge: document.getElementById('spotlightRatingBadge'),
    spotlightStockBadge: document.getElementById('spotlightStockBadge'),
    spotlightTitle: document.getElementById('spotlightTitle'),
    spotlightPrice: document.getElementById('spotlightPrice'),
    spotlightOldPrice: document.getElementById('spotlightOldPrice'),
    spotlightDesc: document.getElementById('spotlightDesc'),
    spotlightSpecs: document.getElementById('spotlightSpecs'),
    spotlightQtyMinus: document.getElementById('spotlightQtyMinus'),
    spotlightQtyPlus: document.getElementById('spotlightQtyPlus'),
    spotlightQtyVal: document.getElementById('spotlightQtyVal'),
    spotlightOrderNowBtn: document.getElementById('spotlightOrderNowBtn'),
    spotlightAddCartBtn: document.getElementById('spotlightAddCartBtn'),
    quickCityCheck: document.getElementById('quickCityCheck'),
    quickCoverageResult: document.getElementById('quickCoverageResult'),

    catalogHeading: document.getElementById('catalogHeading'),
    catalogSubtitle: document.getElementById('catalogSubtitle'),
    catalogSortSelect: document.getElementById('catalogSortSelect'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    subcatChips: document.getElementById('subcatChips'),
    productGrid: document.getElementById('productGrid'),

    checkoutForm: document.getElementById('checkoutForm'),
    checkoutCity: document.getElementById('checkoutCity'),
    checkoutNeighborhood: document.getElementById('checkoutNeighborhood'),
    checkoutAddress: document.getElementById('checkoutAddress'),
    checkoutName: document.getElementById('checkoutName'),
    checkoutDoc: document.getElementById('checkoutDoc'),
    checkoutPhone: document.getElementById('checkoutPhone'),
    checkoutEmail: document.getElementById('checkoutEmail'),
    quickCityChips: document.getElementById('quickCityChips'),
    shippingPreviewCard: document.getElementById('shippingPreviewCard'),
    shippingPreviewTitle: document.getElementById('shippingPreviewTitle'),
    shippingPreviewEta: document.getElementById('shippingPreviewEta'),
    shippingPreviewCost: document.getElementById('shippingPreviewCost'),
    geoLocateBtn: document.getElementById('geoLocateBtn'),
    geoLocateLabel: document.getElementById('geoLocateLabel'),
    fachadaInput: document.getElementById('fachadaInput'),
    fachadaFileName: document.getElementById('fachadaFileName'),
    fachadaPreview: document.getElementById('fachadaPreview'),
    facturaOtraToggle: document.getElementById('facturaOtraToggle'),
    facturaFieldsWrap: document.getElementById('facturaFieldsWrap'),
    paymentOptions: document.getElementById('paymentOptions'),
    orderConfirmation: document.getElementById('orderConfirmation'),
    orderConfirmationText: document.getElementById('orderConfirmationText'),
    newOrderResetBtn: document.getElementById('newOrderResetBtn'),

    summaryItemCount: document.getElementById('summaryItemCount'),
    checkoutSummaryList: document.getElementById('checkoutSummaryList'),
    summarySubtotal: document.getElementById('summarySubtotal'),
    summaryShipping: document.getElementById('summaryShipping'),
    summaryTotal: document.getElementById('summaryTotal'),
    mobileSummaryCount: document.getElementById('mobileSummaryCount'),
    mobileSummaryTotal: document.getElementById('mobileSummaryTotal'),
    mobileSummaryList: document.getElementById('mobileSummaryList'),

    topbarCartCount: document.getElementById('topbarCartCount'),
    cartOffcanvas: document.getElementById('cartOffcanvas'),
    cartDrawerList: document.getElementById('cartDrawerList'),
    drawerSubtotal: document.getElementById('drawerSubtotal'),
    drawerProceedBtn: document.getElementById('drawerProceedBtn'),

    // Auth elements
    authModal: document.getElementById('authModal'),
    authTabsBar: document.getElementById('authTabsBar'),
    authGuestArea: document.getElementById('authGuestArea'),
    authUserArea: document.getElementById('authUserArea'),
    userAvatarInitials: document.getElementById('userAvatarInitials'),
    userDisplayName: document.getElementById('userDisplayName'),
    userDropdownFullName: document.getElementById('userDropdownFullName'),
    userDropdownEmail: document.getElementById('userDropdownEmail'),
    userAutofillBtn: document.getElementById('userAutofillBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    recoveryForm: document.getElementById('recoveryForm'),
    openRecoveryBtn: document.getElementById('openRecoveryBtn'),
    backToLoginBtn: document.getElementById('backToLoginBtn'),

    contactForm: document.getElementById('contactForm'),
    toast: document.getElementById('toast')
  };

  // --- Toast ---
  let toastTimer = null;
  const showToast = (message) => {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 3000);
  };

  const hideMobileSidebarIfOpen = () => {
    if (window.innerWidth < 992 && window.bootstrap) {
      const inst = bootstrap.Offcanvas.getInstance(els.lteSidebar);
      inst?.hide();
    }
  };

  // --- Auth Session UI ---
  const applyAuthUI = () => {
    if (state.user) {
      els.authGuestArea.classList.add('d-none');
      els.authUserArea.classList.remove('d-none');
      els.userAvatarInitials.textContent = getInitials(state.user.name);
      els.userDisplayName.textContent = state.user.name.split(' ')[0];
      els.userDropdownFullName.textContent = state.user.name;
      els.userDropdownEmail.textContent = state.user.email || state.user.phone || 'Cuenta verificada';
      prefillCheckoutFromUser(false);
    } else {
      els.authGuestArea.classList.remove('d-none');
      els.authUserArea.classList.add('d-none');
    }
  };

  const prefillCheckoutFromUser = (notify = false) => {
    if (!state.user) return;
    if (state.user.name && !els.checkoutName.value) els.checkoutName.value = state.user.name;
    if (state.user.email && !els.checkoutEmail.value) els.checkoutEmail.value = state.user.email;
    if (state.user.phone && !els.checkoutPhone.value) els.checkoutPhone.value = state.user.phone;
    if (notify) {
      showToast('Tus datos de usuario se completaron en el formulario de envío.');
      document.getElementById('formulario-pedido').scrollIntoView({ behavior: 'smooth' });
    }
  };

  const switchAuthView = (view) => {
    els.loginForm.classList.toggle('d-none', view !== 'login');
    els.loginForm.classList.toggle('d-flex', view === 'login');
    els.registerForm.classList.toggle('d-none', view !== 'register');
    els.registerForm.classList.toggle('d-flex', view === 'register');
    els.recoveryForm.classList.toggle('d-none', view !== 'recovery');
    els.recoveryForm.classList.toggle('d-flex', view === 'recovery');

    els.authTabsBar.classList.toggle('d-none', view === 'recovery');
    els.authTabsBar.classList.toggle('is-register', view === 'register');
    els.authTabsBar.querySelectorAll('.auth-tab-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.authTab === view);
    });

    const titleEl = document.getElementById('authModalLabel');
    const subEl = document.getElementById('authModalSubtitle');
    if (titleEl && subEl) {
      if (view === 'login') {
        titleEl.textContent = 'Bienvenido de nuevo';
        subEl.textContent = 'Ingresá tus credenciales para continuar con tu compra.';
      } else if (view === 'register') {
        titleEl.textContent = 'Creá tu cuenta';
        subEl.textContent = 'Guardá tus datos de envío y comprá en segundos.';
      } else {
        titleEl.textContent = 'Recuperar acceso';
        subEl.textContent = 'Te ayudamos a restablecer tu contraseña de forma segura.';
      }
    }
  };

  // --- Render LTE Category Tree ---
  const renderLteTree = () => {
    const offerCount = PRODUCTS.filter(p => p.offer).length;
    els.badgeTotalCount.textContent = PRODUCTS.length;
    els.badgeOffersCount.textContent = offerCount;

    els.lteCategoryTree.innerHTML = CATEGORIES.map(cat => {
      const catProducts = PRODUCTS.filter(p => p.category === cat.id);
      const isOpen = state.openTreeCategory === cat.id;
      const isCatActive = state.activeCategory === cat.id && !state.activeSubcategory;

      const subsHtml = cat.subcategories.map(sub => {
        const subCount = catProducts.filter(p => p.subcategory === sub.id).length;
        const isSubActive = state.activeCategory === cat.id && state.activeSubcategory === sub.id;
        return `
          <li>
            <button type="button" class="lte-sub-btn ${isSubActive ? 'is-active' : ''}" data-cat="${cat.id}" data-sub="${sub.id}">
              <span>${sub.name}</span>
              <span class="lte-sub-count">${subCount}</span>
            </button>
          </li>
        `;
      }).join('');

      return `
        <li class="lte-tree-item ${isOpen ? 'is-open' : ''}">
          <button type="button" class="lte-nav-btn ${isCatActive ? 'is-active' : ''}" data-toggle-cat="${cat.id}" aria-expanded="${isOpen}">
            ${CATEGORY_ICONS[cat.icon] || ''}
            <span class="lte-nav-label">${cat.name}</span>
            <span class="lte-badge">${catProducts.length}</span>
            <svg class="lte-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <ul class="lte-submenu">
            <div class="lte-submenu-inner">
              <li>
                <button type="button" class="lte-sub-btn ${isCatActive ? 'is-active' : ''}" data-cat="${cat.id}" data-sub="">
                  <span>Ver todo en ${cat.name}</span>
                  <span class="lte-sub-count">${catProducts.length}</span>
                </button>
              </li>
              ${subsHtml}
            </div>
          </ul>
        </li>
      `;
    }).join('');

    document.querySelectorAll('.lte-nav-btn[data-nav]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.nav === state.activeCategory);
    });
  };

  // --- Helper: Reference-Style Product Card Builder ---
  const BADGE_CLASSES = ['is-neon', 'is-red', 'is-neon', 'is-violet'];
  const buildProductCardHtml = (p, idx, isSlide = false) => {
    const cat = getCategoryById(p.category);
    const subName = getSubcategoryName(p.category, p.subcategory);
    const isFav = state.favorites.includes(p.id);
    const badgeClass = BADGE_CLASSES[idx % BADGE_CLASSES.length];
    const discountPct = p.oldPrice ? `-${Math.round((1 - p.price / p.oldPrice) * 100)}%` : 'Destacado';
    const badgeText = idx === 0 && isSlide ? 'Más vendido' : (p.oldPrice ? discountPct : (p.offerLabel || 'Oferta'));

    return `
      <article class="nhk-product-card ${isSlide ? 'offer-slide-card' : ''}">
        <div class="product-media" data-view-product="${p.id}">
          <img src="${p.img}" alt="${p.name}" loading="${isSlide ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer">
          ${p.offer ? `<span class="promo-badge ${badgeClass}">${badgeText}</span>` : ''}
          <button type="button" class="wishlist-btn ${isFav ? 'is-fav' : ''}" data-toggle-fav="${p.id}" aria-label="Guardar en favoritos">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
        </div>
        <div class="p-3 d-flex flex-column gap-2 flex-grow-1">
          <span class="text-uppercase fw-semibold text-secondary" style="font-size:0.68rem;letter-spacing:0.06em;">${isSlide ? (cat ? cat.name : '') : subName}</span>
          <h3 class="h6 fw-bold mb-0 product-title-clamp text-light" style="cursor:pointer;" data-view-product="${p.id}">${p.name}</h3>
          <div class="rating-row">
            <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span class="fw-semibold text-light">${p.rating.toFixed(1)}</span>
            <span>(${p.reviews})</span>
          </div>
          <div class="d-flex align-items-baseline gap-2 flex-wrap mt-auto pt-1">
            <span class="price-current">${formatGs(p.price)}</span>
            ${p.oldPrice ? `<span class="price-old">${formatGs(p.oldPrice)}</span>` : ''}
          </div>
          <div class="d-flex align-items-center gap-2 mt-1">
            <button type="button" class="btn btn-neon btn-sm flex-grow-1 py-2" data-quick-add="${p.id}">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              Agregar
            </button>
            <button type="button" class="card-spec-btn" data-open-spec="${p.id}" title="Ver ficha técnica" aria-label="Ver ficha técnica de ${p.name}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  };

  // --- Animated Hero Banner Showcase ---
  const heroOffers = PRODUCTS.filter(p => p.offer).slice(0, 6);
  let heroTimer = null;

  const renderHeroSlide = (index) => {
    if (!heroOffers.length) return;
    state.heroIndex = (index + heroOffers.length) % heroOffers.length;
    const p = heroOffers[state.heroIndex];
    const cat = getCategoryById(p.category);
    const pct = p.oldPrice ? `-${Math.round((1 - p.price / p.oldPrice) * 100)}%` : '%';

    els.heroSlideImg.style.opacity = '0.25';
    els.heroSlideImg.style.transform = 'scale(0.95)';
    setTimeout(() => {
      els.heroSlideImg.src = p.img;
      els.heroSlideImg.alt = p.name;
      els.heroSlideBadge.textContent = pct;
      els.heroSlideCat.textContent = cat ? cat.name : 'Oferta';
      els.heroSlideTitle.textContent = p.name;
      els.heroSlidePrice.textContent = formatGs(p.price);
      els.heroSlideOldPrice.textContent = p.oldPrice ? formatGs(p.oldPrice) : '';
      els.heroSlideStage.dataset.viewProduct = p.id;
      els.heroSlideImg.style.opacity = '1';
      els.heroSlideImg.style.transform = 'scale(1)';
    }, 150);
  };

  const startHeroAutoplay = () => {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => renderHeroSlide(state.heroIndex + 1), 4500);
  };

  // --- Render Offers Marquee (Two compact GPU-safe groups < 3000px each) ---
  const renderOffersMarquee = () => {
    const offers = PRODUCTS.filter(p => p.offer).slice(0, 10);
    const cardsHtml = offers.map((p, idx) => buildProductCardHtml(p, idx, true)).join('');
    els.offersMarqueeTrack.innerHTML = `
      <div class="marquee-group">${cardsHtml}</div>
      <div class="marquee-group" aria-hidden="true">${cardsHtml}</div>
    `;
  };

  // --- Render Featured Product Spotlight ---
  const renderSpotlight = (productId, scrollIntoView = false) => {
    const product = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0];
    state.spotlightProductId = product.id;
    state.spotlightQty = 1;
    els.spotlightQtyVal.textContent = '1';

    const cat = getCategoryById(product.category);
    const subName = getSubcategoryName(product.category, product.subcategory);
    const gallery = product.gallery && product.gallery.length ? product.gallery : [product.img];

    els.spotlightMainImg.src = gallery[0];
    els.spotlightMainImg.alt = product.name;

    if (gallery.length > 1) {
      els.spotlightThumbs.classList.remove('d-none');
      els.spotlightThumbs.innerHTML = gallery.map((src, idx) => `
        <div class="col-3">
          <button type="button" class="thumb-btn w-100 ${idx === 0 ? 'is-active' : ''}" data-thumb-src="${src}" aria-label="Ver foto ${idx + 1}">
            <img src="${src}" alt="${product.name} vista ${idx + 1}" referrerpolicy="no-referrer">
          </button>
        </div>
      `).join('');
    } else {
      els.spotlightThumbs.classList.add('d-none');
      els.spotlightThumbs.innerHTML = '';
    }

    els.spotlightCatBadge.textContent = `${cat ? cat.name : ''}${subName ? ' · ' + subName : ''}`;
    els.spotlightRatingBadge.textContent = `${product.rating.toFixed(1).replace('.', ',')} (${product.reviews} valoraciones)`;
    els.spotlightStockBadge.textContent = `${product.stock} disponibles`;
    els.spotlightTitle.textContent = product.name;
    els.spotlightPrice.textContent = formatGs(product.price);

    if (product.oldPrice) {
      els.spotlightOldPrice.textContent = formatGs(product.oldPrice);
      els.spotlightOldPrice.classList.remove('d-none');
    } else {
      els.spotlightOldPrice.classList.add('d-none');
    }

    els.spotlightDesc.textContent = product.description;

    const specsEntries = Object.entries(product.specs || {});
    specsEntries.push(['Garantía', product.warranty || '15 días']);
    els.spotlightSpecs.innerHTML = specsEntries.map(([k, v]) => `
      <div class="col-6">
        <div class="text-uppercase text-secondary" style="font-size:0.68rem;letter-spacing:0.05em;">${k}</div>
        <div class="small fw-medium text-light">${v}</div>
      </div>
    `).join('');

    if (scrollIntoView) {
      document.getElementById('producto-destacado').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // --- Render Catalog Grid ---
  const renderCatalog = () => {
    let list = [...PRODUCTS];

    if (state.activeCategory === 'offers') {
      list = list.filter(p => p.offer);
    } else if (state.activeCategory !== 'all') {
      list = list.filter(p => p.category === state.activeCategory);
      if (state.activeSubcategory) list = list.filter(p => p.subcategory === state.activeSubcategory);
    }

    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      list = list.filter(p => {
        const catName = (getCategoryById(p.category)?.name || '').toLowerCase();
        const subName = getSubcategoryName(p.category, p.subcategory).toLowerCase();
        return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || catName.includes(q) || subName.includes(q);
      });
    }

    if (state.sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (state.sortBy === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name, 'es'));

    const isFiltered = state.activeCategory !== 'all' || state.searchQuery.trim().length > 0;
    els.resetFiltersBtn.classList.toggle('d-none', !isFiltered);

    if (state.searchQuery.trim()) {
      els.catalogHeading.textContent = `Resultados para "${state.searchQuery.trim()}"`;
    } else if (state.activeCategory === 'offers') {
      els.catalogHeading.textContent = 'Ofertas del mes';
    } else if (state.activeCategory === 'all') {
      els.catalogHeading.textContent = 'Catálogo completo';
    } else {
      const cat = getCategoryById(state.activeCategory);
      const sub = state.activeSubcategory ? getSubcategoryName(state.activeCategory, state.activeSubcategory) : null;
      els.catalogHeading.textContent = sub ? `${cat.name} — ${sub}` : cat.name;
    }

    els.catalogSubtitle.textContent = `Mostrando ${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;

    if (state.activeCategory !== 'all' && state.activeCategory !== 'offers') {
      const cat = getCategoryById(state.activeCategory);
      els.subcatChips.innerHTML = `
        <button type="button" class="chip-btn ${!state.activeSubcategory ? 'is-active' : ''}" data-chip-sub="">Todos</button>
        ${cat.subcategories.map(s => `<button type="button" class="chip-btn ${state.activeSubcategory === s.id ? 'is-active' : ''}" data-chip-sub="${s.id}">${s.name}</button>`).join('')}
      `;
    } else {
      els.subcatChips.innerHTML = `
        <button type="button" class="chip-btn ${state.activeCategory === 'all' ? 'is-active' : ''}" data-chip-cat="all">Todos (${PRODUCTS.length})</button>
        ${CATEGORIES.map(c => {
          const count = PRODUCTS.filter(p => p.category === c.id).length;
          return `<button type="button" class="chip-btn ${state.activeCategory === c.id ? 'is-active' : ''}" data-chip-cat="${c.id}">${c.name} (${count})</button>`;
        }).join('')}
      `;
    }

    if (list.length === 0) {
      els.productGrid.innerHTML = `
        <div class="col-12">
          <div class="surface-card p-5 text-center">
            <h3 class="h5 fw-bold mb-2">No encontramos productos con ese filtro</h3>
            <p class="small text-secondary mb-3">Probá con otro término de búsqueda o volvé al catálogo completo.</p>
            <button type="button" class="btn btn-emerald" id="emptyResetBtn">Ver catálogo completo</button>
          </div>
        </div>
      `;
      document.getElementById('emptyResetBtn')?.addEventListener('click', resetAllFilters);
      return;
    }

    els.productGrid.innerHTML = list.map((p, idx) => `
      <div class="col">${buildProductCardHtml(p, idx, false)}</div>
    `).join('');
  };

  const resetAllFilters = () => {
    state.activeCategory = 'all';
    state.activeSubcategory = null;
    state.searchQuery = '';
    els.globalSearchInput.value = '';
    els.mobileSearchInput.value = '';
    els.searchClearBtn.classList.remove('is-visible');
    renderLteTree();
    renderCatalog();
  };

  // --- Shipping City Sync ---
  const selectShippingCity = (cityName) => {
    state.selectedCity = cityName;
    els.checkoutCity.value = cityName;
    els.quickCityCheck.value = cityName;
    els.checkoutCity.classList.remove('is-invalid');

    const city = STORE_CONFIG.cities.find(c => c.name === cityName);
    els.quickCityChips.querySelectorAll('.chip-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.quickCity === cityName);
    });

    if (city) {
      els.shippingPreviewCard.classList.add('is-ready');
      els.shippingPreviewTitle.textContent = `Envío a ${city.name} (${city.zone})`;
      els.shippingPreviewEta.textContent = city.delivery;
      els.shippingPreviewCost.textContent = formatGs(city.cost);
      els.quickCoverageResult.style.color = 'var(--emerald-400)';
      els.quickCoverageResult.textContent = `Cubrimos ${city.name}: ${city.delivery} · Costo de envío ${formatGs(city.cost)}.`;
    } else {
      els.shippingPreviewCard.classList.remove('is-ready');
      els.shippingPreviewTitle.textContent = 'Costo de envío según ciudad';
      els.shippingPreviewEta.textContent = 'Elegí tu ciudad arriba para ver el tiempo estimado.';
      els.shippingPreviewCost.textContent = '—';
      els.quickCoverageResult.style.color = '';
      els.quickCoverageResult.textContent = 'Elegí tu localidad para conocer el tiempo y costo estimado de entrega.';
    }
    renderCartAndSummary();
  };

  // --- Cart & Summary ---
  const addToCart = (productId, qty = 1) => {
    const existing = state.cart.find(i => i.id === productId);
    if (existing) existing.qty += qty;
    else state.cart.push({ id: productId, qty });
    saveCart();
    renderCartAndSummary();
    const p = PRODUCTS.find(x => x.id === productId);
    showToast(`Agregado al pedido: ${p ? p.name : 'Producto'}`);
  };

  const updateCartQty = (productId, delta) => {
    const item = state.cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart = state.cart.filter(i => i.id !== productId);
    saveCart();
    renderCartAndSummary();
  };

  const getCartTotals = () => {
    let subtotal = 0;
    let totalItems = 0;
    state.cart.forEach(item => {
      const p = PRODUCTS.find(x => x.id === item.id);
      if (p) {
        subtotal += p.price * item.qty;
        totalItems += item.qty;
      }
    });
    const cityObj = STORE_CONFIG.cities.find(c => c.name === state.selectedCity);
    const shipping = cityObj ? cityObj.cost : 0;
    return { subtotal, shipping, total: subtotal + shipping, totalItems, hasCity: Boolean(cityObj) };
  };

  const renderCartAndSummary = () => {
    const totals = getCartTotals();
    els.topbarCartCount.textContent = totals.totalItems;
    els.summaryItemCount.textContent = `${totals.totalItems} ${totals.totalItems === 1 ? 'artículo' : 'artículos'}`;
    els.summarySubtotal.textContent = formatGs(totals.subtotal);
    els.summaryShipping.textContent = totals.hasCity ? formatGs(totals.shipping) : 'Seleccioná ciudad';
    els.summaryTotal.textContent = formatGs(totals.total);
    els.drawerSubtotal.textContent = formatGs(totals.subtotal);
    els.mobileSummaryCount.textContent = totals.totalItems;
    els.mobileSummaryTotal.textContent = formatGs(totals.total);

    if (state.cart.length === 0) {
      const emptyMarkup = `<div class="p-4 text-center text-secondary small">Tu pedido está vacío. Agregá productos del catálogo.</div>`;
      els.checkoutSummaryList.innerHTML = emptyMarkup;
      els.mobileSummaryList.innerHTML = emptyMarkup;
      els.cartDrawerList.innerHTML = emptyMarkup;
      return;
    }

    const itemsHtml = state.cart.map(item => {
      const p = PRODUCTS.find(x => x.id === item.id);
      if (!p) return '';
      return `
        <div class="summary-item">
          <img src="${p.img}" alt="${p.name}" referrerpolicy="no-referrer">
          <div class="flex-grow-1 min-w-0">
            <div class="small fw-semibold text-light text-truncate">${p.name}</div>
            <div class="small tabular-nums" style="color:var(--emerald-400);">${formatGs(p.price)} × ${item.qty}</div>
          </div>
          <div class="d-flex align-items-center gap-1">
            <button type="button" class="icon-btn" style="width:28px;height:28px;" data-cart-dec="${p.id}" aria-label="Quitar uno">−</button>
            <button type="button" class="icon-btn" style="width:28px;height:28px;" data-cart-inc="${p.id}" aria-label="Sumar uno">+</button>
          </div>
        </div>
      `;
    }).join('');

    els.checkoutSummaryList.innerHTML = itemsHtml;
    els.mobileSummaryList.innerHTML = itemsHtml;
    els.cartDrawerList.innerHTML = itemsHtml;
  };

  const populateCities = () => {
    const opts = STORE_CONFIG.cities.map(c =>
      `<option value="${c.name}">${c.name} (${c.zone}) — ${formatGs(c.cost)}</option>`
    ).join('');
    els.quickCityCheck.insertAdjacentHTML('beforeend', opts);
    els.checkoutCity.insertAdjacentHTML('beforeend', opts);
  };

  // --- Stepper ---
  const setCheckoutStep = (stepNum) => {
    state.checkoutStep = stepNum;
    document.querySelectorAll('.form-step').forEach(step => {
      step.classList.toggle('is-active', Number(step.dataset.step) === stepNum);
    });
    document.querySelectorAll('.step-pill').forEach(pill => {
      const target = Number(pill.dataset.stepTarget);
      pill.classList.toggle('is-active', target === stepNum);
      pill.classList.toggle('is-done', target < stepNum);
    });
  };

  const validateFieldsIn = (container) => {
    let valid = true;
    container.querySelectorAll('[required]').forEach(field => {
      const minLen = Number(field.getAttribute('minlength') || 1);
      const isOk = field.value.trim().length >= minLen;
      field.classList.toggle('is-invalid', !isOk);
      if (!isOk) valid = false;
    });
    return valid;
  };

  // --- Product Technical Datasheet Modal (Ficha Técnica) ---
  let activeSpecProductId = 'tps-98045';
  let activeSpecQty = 1;

  const openProductSpecModal = (productId) => {
    const p = PRODUCTS.find(x => x.id === productId) || PRODUCTS[0];
    activeSpecProductId = p.id;
    activeSpecQty = 1;

    const cat = getCategoryById(p.category);
    const subName = getSubcategoryName(p.category, p.subcategory);
    const gallery = p.gallery && p.gallery.length ? p.gallery : [p.img];

    document.getElementById('specModalCat').textContent = `${cat ? cat.name : ''}${subName ? ' · ' + subName : ''}`;
    document.getElementById('specModalSku').textContent = `SKU: ${p.id.toUpperCase()}`;
    document.getElementById('specModalStock').textContent = `${p.stock} unidades disponibles`;
    document.getElementById('specModalTitle').textContent = p.name;
    document.getElementById('specModalRating').textContent = p.rating.toFixed(1).replace('.', ',');
    document.getElementById('specModalReviews').textContent = `(${p.reviews} valoraciones)`;
    document.getElementById('specModalPrice').textContent = formatGs(p.price);
    document.getElementById('specModalDesc').textContent = p.description;
    document.getElementById('specModalWarrantyPill').textContent = `Garantía ${p.warranty || '15 días'}`;
    document.getElementById('specQtyVal').textContent = '1';

    const oldPriceEl = document.getElementById('specModalOldPrice');
    const savingsEl = document.getElementById('specModalSavings');
    if (p.oldPrice && p.oldPrice > p.price) {
      oldPriceEl.textContent = formatGs(p.oldPrice);
      oldPriceEl.classList.remove('d-none');
      savingsEl.textContent = `Ahorrás ${formatGs(p.oldPrice - p.price)}`;
      savingsEl.classList.remove('d-none');
    } else {
      oldPriceEl.classList.add('d-none');
      savingsEl.classList.add('d-none');
    }

    const mainImg = document.getElementById('specModalImg');
    mainImg.src = gallery[0];
    mainImg.alt = p.name;

    const thumbsEl = document.getElementById('specModalThumbs');
    if (gallery.length > 1) {
      thumbsEl.classList.remove('d-none');
      thumbsEl.innerHTML = gallery.map((src, i) => `
        <div class="col-3">
          <button type="button" class="thumb-btn w-100 ${i === 0 ? 'is-active' : ''}" data-spec-thumb="${src}" aria-label="Vista ${i + 1}">
            <img src="${src}" alt="${p.name} vista ${i + 1}" referrerpolicy="no-referrer">
          </button>
        </div>
      `).join('');
    } else {
      thumbsEl.classList.add('d-none');
      thumbsEl.innerHTML = '';
    }

    const rows = [
      ['Código / SKU', p.id.toUpperCase()],
      ['Categoría', cat ? cat.name : 'General'],
      ['Subcatálogo', subName || 'General'],
      ...Object.entries(p.specs || {}),
      ['Garantía', `${p.warranty || '15 días'} por defectos de fábrica`],
      ['Disponibilidad', `En stock (${p.stock} unidades)`],
      ['Envío', 'Asunción, Gran Asunción y encomiendas a todo Paraguay']
    ];

    document.getElementById('specModalTableBody').innerHTML = rows.map(([k, v]) => `
      <tr>
        <th>${k}</th>
        <td>${v}</td>
      </tr>
    `).join('');

    bootstrap.Modal.getOrCreateInstance(document.getElementById('productSpecModal')).show();
  };

  // --- Bind Events ---
  const bindEvents = () => {
    // Desktop Sidebar Collapse / Expand
    els.sidebarCollapseBtn.addEventListener('click', () => {
      els.appShell.classList.add('sidebar-collapsed');
      els.sidebarExpandBtn.classList.remove('d-none');
      els.sidebarExpandBtn.classList.add('d-lg-inline-flex');
    });
    els.sidebarExpandBtn.addEventListener('click', () => {
      els.appShell.classList.remove('sidebar-collapsed');
      els.sidebarExpandBtn.classList.add('d-none');
      els.sidebarExpandBtn.classList.remove('d-lg-inline-flex');
    });

    // LTE Sidebar Navigation
    els.lteSidebar.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        state.activeCategory = navBtn.dataset.nav;
        state.activeSubcategory = null;
        renderLteTree();
        renderCatalog();
        hideMobileSidebarIfOpen();
        document.getElementById('catalogo-productos').scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const scrollBtn = e.target.closest('[data-scroll]');
      if (scrollBtn) {
        hideMobileSidebarIfOpen();
        document.querySelector(scrollBtn.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const toggleCatBtn = e.target.closest('[data-toggle-cat]');
      if (toggleCatBtn) {
        const catId = toggleCatBtn.dataset.toggleCat;
        if (els.appShell.classList.contains('sidebar-collapsed')) {
          els.appShell.classList.remove('sidebar-collapsed');
          els.sidebarExpandBtn.classList.add('d-none');
        }
        state.openTreeCategory = state.openTreeCategory === catId ? null : catId;
        state.activeCategory = catId;
        state.activeSubcategory = null;
        renderLteTree();
        renderCatalog();
        return;
      }

      const subBtn = e.target.closest('[data-cat]');
      if (subBtn) {
        state.activeCategory = subBtn.dataset.cat;
        state.activeSubcategory = subBtn.dataset.sub || null;
        renderLteTree();
        renderCatalog();
        hideMobileSidebarIfOpen();
        document.getElementById('catalogo-productos').scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Sync Desktop + Mobile Search
    const handleSearch = (val) => {
      state.searchQuery = val;
      els.globalSearchInput.value = val;
      els.mobileSearchInput.value = val;
      els.searchClearBtn.classList.toggle('is-visible', val.length > 0);
      renderCatalog();
    };
    els.globalSearchInput.addEventListener('input', (e) => handleSearch(e.target.value));
    els.mobileSearchInput.addEventListener('input', (e) => handleSearch(e.target.value));
    els.searchClearBtn.addEventListener('click', () => {
      handleSearch('');
      els.globalSearchInput.focus();
    });

    // Global Click Delegation
    document.addEventListener('click', (e) => {
      const openSpec = e.target.closest('[data-open-spec]');
      if (openSpec) {
        e.stopPropagation();
        openProductSpecModal(openSpec.dataset.openSpec);
        return;
      }

      const specThumb = e.target.closest('[data-spec-thumb]');
      if (specThumb) {
        const img = document.getElementById('specModalImg');
        if (img) img.src = specThumb.dataset.specThumb;
        document.querySelectorAll('[data-spec-thumb]').forEach(b => b.classList.remove('is-active'));
        specThumb.classList.add('is-active');
        return;
      }

      const quickAdd = e.target.closest('[data-quick-add]');
      if (quickAdd) {
        e.stopPropagation();
        addToCart(quickAdd.dataset.quickAdd, 1);
        return;
      }

      const favBtn = e.target.closest('[data-toggle-fav]');
      if (favBtn) {
        e.stopPropagation();
        const id = favBtn.dataset.toggleFav;
        if (state.favorites.includes(id)) {
          state.favorites = state.favorites.filter(x => x !== id);
          showToast('Quitado de favoritos.');
        } else {
          state.favorites.push(id);
          showToast('Guardado en favoritos.');
        }
        try { localStorage.setItem('nhakyra_favs_v1', JSON.stringify(state.favorites)); } catch (_) {}
        document.querySelectorAll(`[data-toggle-fav="${id}"]`).forEach(btn => {
          btn.classList.toggle('is-fav', state.favorites.includes(id));
        });
        return;
      }

      const viewProd = e.target.closest('[data-view-product]');
      if (viewProd) {
        renderSpotlight(viewProd.dataset.viewProduct, true);
        return;
      }

      const thumb = e.target.closest('[data-thumb-src]');
      if (thumb) {
        els.spotlightMainImg.style.opacity = '0.35';
        setTimeout(() => {
          els.spotlightMainImg.src = thumb.dataset.thumbSrc;
          els.spotlightMainImg.style.opacity = '1';
        }, 100);
        els.spotlightThumbs.querySelectorAll('.thumb-btn').forEach(b => b.classList.remove('is-active'));
        thumb.classList.add('is-active');
        return;
      }

      const chipCat = e.target.closest('[data-chip-cat]');
      if (chipCat) {
        state.activeCategory = chipCat.dataset.chipCat;
        state.activeSubcategory = null;
        if (state.activeCategory !== 'all') state.openTreeCategory = state.activeCategory;
        renderLteTree();
        renderCatalog();
        return;
      }

      const chipSub = e.target.closest('[data-chip-sub]');
      if (chipSub) {
        state.activeSubcategory = chipSub.dataset.chipSub || null;
        renderLteTree();
        renderCatalog();
        return;
      }

      const quickCity = e.target.closest('[data-quick-city]');
      if (quickCity) {
        selectShippingCity(quickCity.dataset.quickCity);
        return;
      }

      const passToggle = e.target.closest('[data-toggle-pass]');
      if (passToggle) {
        const input = document.getElementById(passToggle.dataset.togglePass);
        if (input) {
          const showing = input.type === 'password';
          input.type = showing ? 'text' : 'password';
          passToggle.innerHTML = showing
            ? '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
            : '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
        }
        return;
      }

      const quickAuth = e.target.closest('[data-quick-auth]');
      if (quickAuth) {
        const provider = quickAuth.dataset.quickAuth;
        saveUser({
          name: provider === 'Google' ? 'Cliente Google' : 'Cliente WhatsApp',
          email: provider === 'Google' ? 'cliente@gmail.com' : '',
          phone: provider === 'WhatsApp' ? '981123456' : ''
        }, true);
        applyAuthUI();
        bootstrap.Modal.getOrCreateInstance(els.authModal).hide();
        showToast(`Sesión iniciada con ${provider}.`);
        return;
      }

      const dec = e.target.closest('[data-cart-dec]');
      if (dec) { updateCartQty(dec.dataset.cartDec, -1); return; }

      const inc = e.target.closest('[data-cart-inc]');
      if (inc) { updateCartQty(inc.dataset.cartInc, 1); return; }
    });

    // Sort & Reset
    els.catalogSortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });
    els.resetFiltersBtn.addEventListener('click', resetAllFilters);

    // Spotlight Controls
    els.spotlightQtyMinus.addEventListener('click', () => {
      if (state.spotlightQty > 1) {
        state.spotlightQty -= 1;
        els.spotlightQtyVal.textContent = String(state.spotlightQty);
      }
    });
    els.spotlightQtyPlus.addEventListener('click', () => {
      state.spotlightQty += 1;
      els.spotlightQtyVal.textContent = String(state.spotlightQty);
    });
    els.spotlightAddCartBtn.addEventListener('click', () => addToCart(state.spotlightProductId, state.spotlightQty));
    document.getElementById('spotlightOpenSpecBtn')?.addEventListener('click', () => openProductSpecModal(state.spotlightProductId));

    // Spec Modal Controls
    document.getElementById('specQtyMinus')?.addEventListener('click', () => {
      if (activeSpecQty > 1) {
        activeSpecQty -= 1;
        document.getElementById('specQtyVal').textContent = String(activeSpecQty);
      }
    });
    document.getElementById('specQtyPlus')?.addEventListener('click', () => {
      activeSpecQty += 1;
      document.getElementById('specQtyVal').textContent = String(activeSpecQty);
    });
    document.getElementById('specAddCartBtn')?.addEventListener('click', () => {
      addToCart(activeSpecProductId, activeSpecQty);
    });
    document.getElementById('specOrderNowBtn')?.addEventListener('click', () => {
      if (!state.cart.some(i => i.id === activeSpecProductId)) {
        addToCart(activeSpecProductId, activeSpecQty);
      }
      bootstrap.Modal.getOrCreateInstance(document.getElementById('productSpecModal')).hide();
      setTimeout(() => {
        document.getElementById('formulario-pedido').scrollIntoView({ behavior: 'smooth' });
      }, 220);
    });
    els.spotlightOrderNowBtn.addEventListener('click', () => {
      if (!state.cart.some(i => i.id === state.spotlightProductId)) {
        addToCart(state.spotlightProductId, state.spotlightQty);
      }
      document.getElementById('formulario-pedido').scrollIntoView({ behavior: 'smooth' });
    });

    // City Selectors
    els.quickCityCheck.addEventListener('change', (e) => selectShippingCity(e.target.value));
    els.checkoutCity.addEventListener('change', (e) => selectShippingCity(e.target.value));

    // Checkout Stepper
    document.querySelectorAll('[data-next-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        const currentEl = document.querySelector(`.form-step[data-step="${state.checkoutStep}"]`);
        if (validateFieldsIn(currentEl)) setCheckoutStep(Number(btn.dataset.nextStep));
      });
    });
    document.querySelectorAll('[data-prev-step]').forEach(btn => {
      btn.addEventListener('click', () => setCheckoutStep(Number(btn.dataset.prevStep)));
    });
    document.querySelectorAll('.step-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const target = Number(pill.dataset.stepTarget);
        const currentEl = document.querySelector(`.form-step[data-step="${state.checkoutStep}"]`);
        if (target < state.checkoutStep || validateFieldsIn(currentEl)) setCheckoutStep(target);
      });
    });

    // Clear invalid on input
    document.addEventListener('input', (e) => {
      if (e.target.classList?.contains('is-invalid') && e.target.value.trim()) {
        e.target.classList.remove('is-invalid');
      }
    });

    // GPS
    els.geoLocateBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        showToast('Tu navegador no soporta geolocalización automática.');
        return;
      }
      els.geoLocateLabel.textContent = 'Obteniendo GPS...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          els.geoLocateLabel.textContent = `GPS listo (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
          showToast('Ubicación GPS guardada correctamente.');
        },
        () => {
          els.geoLocateLabel.textContent = 'Usar mi ubicación';
          showToast('No se pudo obtener el GPS. Podés ingresar tu dirección manualmente.');
        }
      );
    });

    // Fachada Preview
    els.fachadaInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      els.fachadaFileName.textContent = file.name;
      const reader = new FileReader();
      reader.onload = (ev) => {
        els.fachadaPreview.src = ev.target.result;
        els.fachadaPreview.classList.add('is-visible');
      };
      reader.readAsDataURL(file);
    });

    // Factura Switch
    els.facturaOtraToggle.addEventListener('change', (e) => {
      els.facturaFieldsWrap.classList.toggle('is-open', e.target.checked);
    });

    // Payment Radios
    els.paymentOptions.addEventListener('change', () => {
      els.paymentOptions.querySelectorAll('.payment-card').forEach(card => {
        card.classList.toggle('is-selected', card.querySelector('input').checked);
      });
    });

    // Checkout Submit
    els.checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.cart.length === 0) {
        showToast('Agregá al menos un producto antes de confirmar.');
        return;
      }
      const s1 = document.querySelector('.form-step[data-step="1"]');
      const s2 = document.querySelector('.form-step[data-step="2"]');
      if (!validateFieldsIn(s1)) { setCheckoutStep(1); return; }
      if (!validateFieldsIn(s2)) { setCheckoutStep(2); return; }

      const totals = getCartTotals();
      const orderCode = 'NHK-' + Math.floor(100000 + Math.random() * 900000);
      const payment = els.checkoutForm.querySelector('input[name="metodo_pago"]:checked')?.value || 'Contra entrega';

      els.checkoutForm.classList.add('d-none');
      document.querySelector('.stepper-bar').classList.add('d-none');
      els.orderConfirmationText.textContent =
        `Gracias, ${els.checkoutName.value.trim()}. Tu pedido ${orderCode} por ${formatGs(totals.total)} con entrega en ${els.checkoutCity.value} (${els.checkoutNeighborhood.value.trim()}) — ${payment} fue registrado. Te contactaremos al +595 ${els.checkoutPhone.value.trim()}.`;
      els.orderConfirmation.classList.add('is-visible');
      showToast(`Pedido ${orderCode} confirmado.`);
    });

    els.newOrderResetBtn.addEventListener('click', () => {
      els.checkoutForm.reset();
      els.checkoutForm.classList.remove('d-none');
      document.querySelector('.stepper-bar').classList.remove('d-none');
      els.orderConfirmation.classList.remove('is-visible');
      els.facturaFieldsWrap.classList.remove('is-open');
      els.fachadaPreview.classList.remove('is-visible');
      els.fachadaFileName.textContent = 'Subir foto de casa';
      selectShippingCity('');
      setCheckoutStep(1);
    });

    // Cart Drawer Proceed
    els.drawerProceedBtn.addEventListener('click', () => {
      const inst = bootstrap.Offcanvas.getInstance(els.cartOffcanvas);
      inst?.hide();
      setTimeout(() => {
        document.getElementById('formulario-pedido').scrollIntoView({ behavior: 'smooth' });
      }, 220);
    });

    // Contact Form
    els.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateFieldsIn(els.contactForm)) return;
      els.contactForm.reset();
      showToast('Consulta enviada. Te responderemos a la brevedad.');
    });

    // Password strength meter on Register
    document.getElementById('regPass')?.addEventListener('input', (e) => {
      const val = e.target.value;
      const bars = document.getElementById('pwStrengthBars');
      const label = document.getElementById('pwStrengthLabel');
      if (!bars || !label) return;
      let level = 0;
      if (val.length >= 6) level = 1;
      if (val.length >= 8 && /[A-Z0-9]/i.test(val)) level = 2;
      if (val.length >= 10 && /[0-9]/.test(val) && /[A-Z]/.test(val)) level = 3;
      bars.dataset.level = String(level);
      label.textContent = level === 0 ? 'Mínimo 6 caracteres' : level === 1 ? 'Seguridad básica' : level === 2 ? 'Seguridad media' : 'Contraseña fuerte';
    });

    // Auth Modal Tabs & Flows
    els.authTabsBar.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-auth-tab]');
      if (tab) switchAuthView(tab.dataset.authTab);
    });
    els.openRecoveryBtn.addEventListener('click', () => switchAuthView('recovery'));
    els.backToLoginBtn.addEventListener('click', () => switchAuthView('login'));

    els.loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateFieldsIn(els.loginForm)) return;
      const rawId = document.getElementById('loginEmail').value.trim();
      const persist = document.getElementById('rememberSession').checked;
      const isEmail = rawId.includes('@');
      const inferredName = isEmail
        ? rawId.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
        : 'Cliente Nhakyra';

      saveUser({
        name: inferredName,
        email: isEmail ? rawId : '',
        phone: isEmail ? '' : rawId.replace(/\D/g, '')
      }, persist);

      applyAuthUI();
      bootstrap.Modal.getOrCreateInstance(els.authModal).hide();
      els.loginForm.reset();
      showToast(`Bienvenido, ${state.user.name}.`);
    });

    els.registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateFieldsIn(els.registerForm)) return;
      const name = document.getElementById('regName').value.trim();
      const phone = document.getElementById('regPhone').value.trim();
      const email = document.getElementById('regEmail').value.trim();

      saveUser({ name, phone, email }, true);
      applyAuthUI();
      bootstrap.Modal.getOrCreateInstance(els.authModal).hide();
      els.registerForm.reset();
      switchAuthView('login');
      showToast(`Cuenta creada. ¡Bienvenido, ${name}!`);
    });

    els.recoveryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateFieldsIn(els.recoveryForm)) return;
      els.recoveryForm.reset();
      switchAuthView('login');
      showToast('Enviamos las instrucciones de recuperación a tu contacto.');
    });

    els.userAutofillBtn.addEventListener('click', () => prefillCheckoutFromUser(true));
    els.logoutBtn.addEventListener('click', () => {
      saveUser(null);
      applyAuthUI();
      showToast('Cerraste tu sesión correctamente.');
    });

    // Hero Banner Action
    els.heroViewOffersBtn?.addEventListener('click', () => {
      state.activeCategory = 'offers';
      state.activeSubcategory = null;
      renderLteTree();
      renderCatalog();
      document.getElementById('catalogo-productos').scrollIntoView({ behavior: 'smooth' });
    });
    els.notifOffersBtn?.addEventListener('click', () => {
      showToast('17 productos con descuento activo este mes en NhakyraShop.');
    });
  };

  // --- Scroll Reveal ---
  const initScrollReveal = () => {
    const targets = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    targets.forEach(el => obs.observe(el));
  };

  // --- Init ---
  populateCities();
  renderLteTree();
  renderHeroSlide(0);
  startHeroAutoplay();
  renderOffersMarquee();
  renderSpotlight(state.spotlightProductId, false);
  renderCatalog();
  renderCartAndSummary();
  applyAuthUI();
  bindEvents();
  initScrollReveal();
})();
