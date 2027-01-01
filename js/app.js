/* ============================================================
   VentasRD — Main Application Controller
   ============================================================ */
(function () {
  'use strict';

  const Store = window.VentasStore;
  const WA = window.VentasWhatsApp;
  const QR = window.VentasQR;

  // ---- Icons (clean inline Lucide-style SVGs) ----
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
    pos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14h1v1h-1zM14 20h1v1h-1zM17 17h4v4h-4z"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5M8 9h2"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.42 1.3-1.96 1.38-.5.08-1.13.11-1.83-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.55c.18 0 .42-.07.65.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.14-.3.3-.13.59.17.29.77 1.27 1.65 2.06 1.13 1.01 2.09 1.32 2.38 1.47.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4m0 0L3 8m4-4 4 4M17 8v12m0 0 4-4m-4 4-4-4"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'
  };

  // ---- UI State ----
  const ui = {
    view: 'dashboard',
    // POS
    posSearch: '',
    posCategory: 'Todas',
    cart: [],
    cartCustomerName: '',
    cartCustomerPhone: '',
    cartCustomerDoc: '',
    cartApplyItbis: Store.getState().settings.applyItbisDefault,
    cartDiscount: 0,
    cartPaymentMethod: 'Efectivo',
    cartAmountReceived: '',
    cartNote: '',
    cartQuoteId: null,
    // Inventory
    invSearch: '',
    invCategory: 'Todas',
    invLowOnly: false,
    invTab: 'products', // 'products' | 'movements'
    // Quotes
    quoteSearch: '',
    quoteStatus: 'Todas',
    // Sales
    salesSearch: '',
    // Profit (separate private section)
    profitRange: 'month', // 'today' | 'week' | 'month' | 'all'
    profitHidden: false,
    // Scanner
    scanMode: 'sell', // 'sell' | 'restock'
    scanStatus: 'idle',
    scanMessage: 'Pulsa "Iniciar cámara" o usa un lector USB / código manual.',
    scanHistory: []
  };

  let scannerCtrl = null;
  let deferredInstallPrompt = null;
  let linkedFileHandle = null;
  let linkedFileName = '';

  async function writeToLinkedFile() {
    if (!linkedFileHandle) return;
    try {
      const writable = await linkedFileHandle.createWritable();
      await writable.write(Store.exportBackupJson());
      await writable.close();
    } catch (err) {
      console.warn('No se pudo actualizar archivo vinculado:', err);
    }
  }

  Store.subscribe(() => {
    if (linkedFileHandle) writeToLinkedFile();
  });

  // ---- Utilities ----
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, type = 'info') {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(14px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function isToday(iso) {
    if (!iso) return false;
    return new Date(iso).toDateString() === new Date().toDateString();
  }

  function isSameMonth(iso) {
    if (!iso) return false;
    const d = new Date(iso);
    const n = new Date();
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
  }

  // ---- Modal Manager ----
  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  }

  function openModal({ title, bodyHtml, footerHtml = '', size = '', onMount = null }) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" id="active-modal-backdrop">
        <div class="modal ${size}" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>${title}</h3>
            <button class="btn btn-ghost icon-btn" id="modal-close-x" aria-label="Cerrar">${ICONS.x}</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    document.getElementById('modal-close-x').addEventListener('click', closeModal);
    document.getElementById('active-modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'active-modal-backdrop') closeModal();
    });
    if (onMount) onMount(root);
  }

  function printHtml(html) {
    const printRoot = document.getElementById('print-root');
    printRoot.innerHTML = html;
    setTimeout(() => {
      window.print();
    }, 100);
  }

  // ---- Navigation Setup ----
  const VIEW_META = {
    dashboard: { title: 'Resumen', subtitle: 'Estado diario de ventas, inventario y cotizaciones' },
    pos: { title: 'Punto de Venta (POS)', subtitle: 'Cobra rápido, calcula devuelta y envía recibos por WhatsApp' },
    scanner: { title: 'Escáner de Códigos QR', subtitle: 'Agrega inventario o cobra productos escaneando el código QR' },
    inventory: { title: 'Inventario', subtitle: 'Control de existencias, alertas y etiquetas QR imprimibles' },
    quotes: { title: 'Cotizaciones', subtitle: 'Crea presupuestos, envíalos por WhatsApp o conviértelos en venta' },
    sales: { title: 'Historial de Ventas', subtitle: 'Comprobantes emitidos, reenvíos y anulaciones' },
    profit: { title: 'Ganancias', subtitle: 'Estimado ganado, costos y márgenes (apartado independiente)' },
    settings: { title: 'Backup y Ajustes', subtitle: 'Copias de seguridad, restauración, ITBIS y datos del negocio' }
  };

  function navigate(view) {
    if (ui.view === 'scanner' && view !== 'scanner' && scannerCtrl) {
      scannerCtrl.stop();
      scannerCtrl = null;
      ui.scanStatus = 'idle';
    }
    ui.view = view;
    renderAll();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderNav() {
    const st = Store.getState();
    const lowCount = Store.getLowStockProducts().length;
    const cartCount = ui.cart.reduce((a, i) => a + i.qty, 0);
    const pendingQuotes = st.quotes.filter((q) => q.status === 'Pendiente').length;

    document.getElementById('sidebar-business-name').textContent = st.settings.businessName || 'Mi Negocio RD';
    const flagEl = document.getElementById('sidebar-flag-icon');
    if (flagEl) flagEl.style.display = st.settings.showFlagIcon !== false ? 'block' : 'none';

    const items = [
      { id: 'dashboard', label: 'Resumen', icon: ICONS.home },
      { id: 'pos', label: 'Punto de Venta', icon: ICONS.pos, badge: cartCount > 0 ? cartCount : 0, badgeCls: 'blue' },
      { id: 'scanner', label: 'Escáner QR', icon: ICONS.qr },
      { id: 'inventory', label: 'Inventario', icon: ICONS.box, badge: lowCount > 0 ? lowCount : 0, badgeCls: '' },
      { id: 'quotes', label: 'Cotizaciones', icon: ICONS.quote, badge: pendingQuotes > 0 ? pendingQuotes : 0, badgeCls: 'blue' },
      { id: 'sales', label: 'Historial Ventas', icon: ICONS.receipt },
      { id: 'profit', label: 'Ganancias', icon: ICONS.trend },
      { id: 'settings', label: 'Backup y Ajustes', icon: ICONS.settings }
    ];

    document.getElementById('sidebar-nav').innerHTML = items.map((it) => `
      <button class="nav-item ${ui.view === it.id ? 'active' : ''}" data-nav="${it.id}">
        ${it.icon}
        <span>${it.label}</span>
        ${it.badge ? `<span class="nav-badge ${it.badgeCls}">${it.badge}</span>` : ''}
      </button>
    `).join('');

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    // Mobile bottom bar
    const bottomItems = [
      { id: 'dashboard', label: 'Inicio', icon: ICONS.home },
      { id: 'pos', label: 'POS', icon: ICONS.pos, badge: cartCount },
      { id: 'scanner', label: 'QR', icon: ICONS.qr, center: true },
      { id: 'inventory', label: 'Stock', icon: ICONS.box, badge: lowCount },
      { id: 'quotes', label: 'Cotiz.', icon: ICONS.quote }
    ];
    document.getElementById('bottom-nav').innerHTML = bottomItems.map((it) => `
      <button class="bottom-nav-btn ${it.center ? 'qr-center' : ''} ${ui.view === it.id ? 'active' : ''}" data-bnav="${it.id}">
        ${it.icon}
        <span>${it.label}</span>
        ${!it.center && it.badge > 0 ? `<span class="mini-badge">${it.badge}</span>` : ''}
      </button>
    `).join('');

    document.querySelectorAll('[data-bnav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.bnav));
    });
  }

  function renderTopbar() {
    const meta = VIEW_META[ui.view] || VIEW_META.dashboard;
    document.getElementById('page-title').textContent = meta.title;
    document.getElementById('page-subtitle').textContent = meta.subtitle;

    const actions = document.getElementById('topbar-actions');
    if (ui.view === 'dashboard') {
      actions.innerHTML = `
        <button class="btn btn-outline btn-sm hide-sm" id="tb-go-scanner">${ICONS.qr} Escanear QR</button>
        <button class="btn btn-primary btn-sm" id="tb-go-pos">${ICONS.pos} Nueva Venta</button>
      `;
    } else if (ui.view === 'inventory') {
      actions.innerHTML = `
        <button class="btn btn-outline btn-sm hide-sm" id="tb-qr-sheet">${ICONS.print} Etiquetas QR</button>
        <button class="btn btn-primary btn-sm" id="tb-new-prod">${ICONS.plus} Nuevo Producto</button>
      `;
    } else if (ui.view === 'quotes') {
      actions.innerHTML = `
        <button class="btn btn-primary btn-sm" id="tb-new-quote">${ICONS.plus} Nueva Cotización</button>
      `;
    } else if (ui.view === 'pos') {
      actions.innerHTML = `
        <button class="btn btn-danger btn-sm" id="tb-pos-qr">${ICONS.qr} Escanear QR</button>
      `;
    } else if (ui.view === 'sales') {
      actions.innerHTML = `
        <button class="btn btn-wa btn-sm" id="tb-sales-wa">${ICONS.wa} Resumen Hoy</button>
      `;
    } else if (ui.view === 'profit') {
      actions.innerHTML = `
        <button class="btn btn-outline btn-sm" id="tb-profit-toggle">${ICONS.eye} ${ui.profitHidden ? 'Mostrar' : 'Ocultar'}</button>
        <button class="btn btn-wa btn-sm hide-sm" id="tb-profit-wa">${ICONS.wa} Reporte</button>
      `;
    } else {
      actions.innerHTML = `<button class="btn btn-outline btn-sm" id="tb-go-settings-pos">${ICONS.pos} Ir a POS</button>`;
    }

    // Add mobile menu button so phone users can reach Ventas, Ganancias, and Backup/Ajustes
    actions.insertAdjacentHTML('beforeend', `<button class="btn btn-outline btn-sm icon-btn" id="tb-more-menu" title="Más secciones">${ICONS.menu}</button>`);

    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bind('tb-go-scanner', () => { ui.scanMode = 'sell'; navigate('scanner'); });
    bind('tb-go-pos', () => navigate('pos'));
    bind('tb-qr-sheet', () => openQrSheetModal());
    bind('tb-new-prod', () => openProductModal());
    bind('tb-new-quote', () => openQuoteModal());
    bind('tb-pos-qr', () => { ui.scanMode = 'sell'; navigate('scanner'); });
    bind('tb-sales-wa', () => sendDailySummaryWhatsApp());
    bind('tb-profit-toggle', () => { ui.profitHidden = !ui.profitHidden; renderAll(); });
    bind('tb-profit-wa', () => sendProfitReportWhatsApp());
    bind('tb-go-settings-pos', () => navigate('pos'));
    bind('tb-more-menu', () => openMoreMenuModal());
  }

  function openMoreMenuModal() {
    openModal({
      title: 'Más secciones',
      size: 'modal-sm',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:8px">
          <button class="btn btn-outline btn-block" style="justify-content:flex-start" data-mm="sales">${ICONS.receipt} Historial de Ventas</button>
          <button class="btn btn-outline btn-block" style="justify-content:flex-start" data-mm="profit">${ICONS.trend} Ganancias (Estimado ganado)</button>
          <button class="btn btn-outline btn-block" style="justify-content:flex-start" data-mm="settings">${ICONS.settings} Backup, Restauración y Ajustes</button>
          <hr style="border:0;border-top:1px solid var(--border);margin:4px 0">
          <button class="btn btn-wa btn-block" style="justify-content:flex-start" id="mm-wa-summary">${ICONS.wa} Enviar resumen del día</button>
        </div>
      `,
      onMount: (root) => {
        root.querySelectorAll('[data-mm]').forEach((b) => {
          b.addEventListener('click', () => { closeModal(); navigate(b.dataset.mm); });
        });
        document.getElementById('mm-wa-summary').addEventListener('click', () => {
          closeModal();
          sendDailySummaryWhatsApp();
        });
      }
    });
  }

  function sendDailySummaryWhatsApp() {
    const st = Store.getState();
    const todaySales = st.sales.filter((s) => isToday(s.date));
    const msg = WA.formatDailySummaryMessage(todaySales, st.settings);
    WA.shareOrWhatsApp('', `Resumen del día — ${st.settings.businessName}`, msg);
  }

  // ---- View: Dashboard ----
  function renderDashboard(root) {
    const st = Store.getState();
    const fmt = (n) => Store.formatMoney(n);
    const activeSales = st.sales.filter((s) => s.status !== 'Anulada');
    const todaySales = activeSales.filter((s) => isToday(s.date));
    const monthSales = activeSales.filter((s) => isSameMonth(s.date));

    const todayTotal = todaySales.reduce((a, s) => a + s.total, 0);
    const monthTotal = monthSales.reduce((a, s) => a + s.total, 0);
    const invValue = st.products.reduce((a, p) => a + (p.price * p.stock), 0);
    const lowProducts = Store.getLowStockProducts();
    const pendingQuotes = st.quotes.filter((q) => q.status === 'Pendiente');
    const pendingQuoteSum = pendingQuotes.reduce((a, q) => a + q.total, 0);

    // Build last 7 days chart
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      const sum = activeSales
        .filter((s) => new Date(s.date).toDateString() === key)
        .reduce((a, s) => a + s.total, 0);
      days.push({
        label: d.toLocaleDateString('es-DO', { weekday: 'short' }).replace('.', ''),
        sum,
        today: i === 0
      });
    }
    const maxDay = Math.max(100, ...days.map((x) => x.sum));

    root.innerHTML = `
      <div class="quick-actions">
        <button class="quick-action-card" id="qa-pos">
          <div class="qa-icon blue">${ICONS.pos}</div>
          <div>
            <div class="qa-title">Nueva Venta</div>
            <div class="qa-desc">Cobrar productos</div>
          </div>
        </button>
        <button class="quick-action-card" id="qa-qr-sell">
          <div class="qa-icon red">${ICONS.qr}</div>
          <div>
            <div class="qa-title">Escanear QR</div>
            <div class="qa-desc">Agregar o cobrar stock</div>
          </div>
        </button>
        <button class="quick-action-card" id="qa-quote">
          <div class="qa-icon amber">${ICONS.quote}</div>
          <div>
            <div class="qa-title">Nueva Cotización</div>
            <div class="qa-desc">Enviar por WhatsApp</div>
          </div>
        </button>
        <button class="quick-action-card" id="qa-prod">
          <div class="qa-icon green">${ICONS.box}</div>
          <div>
            <div class="qa-title">Nuevo Producto</div>
            <div class="qa-desc">Generar SKU y QR</div>
          </div>
        </button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label"><span>Ventas de hoy</span><span class="badge badge-blue">${todaySales.length} fac.</span></div>
          <div class="kpi-value tabular">${fmt(todayTotal)}</div>
          <div class="kpi-sub">Facturado en el día actual</div>
        </div>
        <div class="kpi-card green">
          <div class="kpi-label"><span>Ventas del mes</span><span class="badge badge-green">${monthSales.length} fac.</span></div>
          <div class="kpi-value tabular">${fmt(monthTotal)}</div>
          <div class="kpi-sub">Acumulado del mes en curso</div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label"><span>Cotizaciones pendientes</span><span class="badge badge-amber">${pendingQuotes.length}</span></div>
          <div class="kpi-value tabular">${fmt(pendingQuoteSum)}</div>
          <div class="kpi-sub">Por confirmar o convertir</div>
        </div>
        <div class="kpi-card red">
          <div class="kpi-label"><span>Valor inventario</span><span class="badge ${lowProducts.length ? 'badge-red' : 'badge-green'}">${lowProducts.length} bajo</span></div>
          <div class="kpi-value tabular">${fmt(invValue)}</div>
          <div class="kpi-sub">${st.products.length} productos registrados</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Ventas últimos 7 días</h3>
            <button class="btn btn-wa btn-sm" id="dash-wa-summary">${ICONS.wa} Enviar resumen</button>
          </div>
          <div class="card-body">
            <div class="bar-chart">
              ${days.map((d) => {
                const pct = d.sum > 0 ? Math.max(6, Math.round((d.sum / maxDay) * 100)) : 2;
                const shortVal = d.sum >= 1000 ? `${(d.sum / 1000).toFixed(1)}k` : Math.round(d.sum);
                return `
                  <div class="bar-col ${d.today ? 'today' : ''}">
                    <div class="bar-val tabular">${d.sum > 0 ? shortVal : '0'}</div>
                    <div class="bar-track"><div class="bar-fill" style="height:${pct}%"></div></div>
                    <div class="bar-lbl">${esc(d.label)}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Alertas de stock bajo</h3>
            <button class="btn btn-outline btn-sm" id="dash-wa-low">${ICONS.wa} Alertar</button>
          </div>
          <div class="card-body">
            ${lowProducts.length === 0 ? `
              <div class="empty-state" style="padding:20px 10px">
                <p>¡Excelente! Todo tu inventario está por encima del stock mínimo.</p>
              </div>
            ` : lowProducts.slice(0, 6).map((p) => `
              <div class="scan-log-item">
                <div style="min-width:0">
                  <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div>
                  <div style="font-size:11.5px;color:var(--rd-red);font-weight:600">Quedan ${p.stock} ${esc(p.unit)} (mín. ${p.minStock})</div>
                </div>
                <button class="btn btn-outline btn-sm" data-dash-restock="${p.id}">+ Reponer</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:18px">
        <div class="card-header">
          <h3 class="card-title">Ventas recientes</h3>
          <button class="btn btn-ghost btn-sm" id="dash-see-sales">Ver todas →</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Factura</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Pago</th>
                <th class="num-col">Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${st.sales.slice(0, 5).map((s) => `
                <tr>
                  <td><strong>${esc(s.number)}</strong> ${s.status === 'Anulada' ? '<span class="badge badge-red">Anulada</span>' : ''}</td>
                  <td>${Store.formatDateTime(s.date)}</td>
                  <td>${esc(s.customerName)}</td>
                  <td><span class="badge badge-gray">${esc(s.paymentMethod)}</span></td>
                  <td class="num-col"><strong>${fmt(s.total)}</strong></td>
                  <td>
                    <div class="table-actions">
                      <button class="btn btn-outline btn-sm" data-view-sale="${s.id}">${ICONS.eye} Ver</button>
                      <button class="btn btn-wa btn-sm" data-wa-sale="${s.id}">${ICONS.wa}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px">Aún no hay ventas registradas.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('qa-pos').addEventListener('click', () => navigate('pos'));
    document.getElementById('qa-qr-sell').addEventListener('click', () => navigate('scanner'));
    document.getElementById('qa-quote').addEventListener('click', () => openQuoteModal());
    document.getElementById('qa-prod').addEventListener('click', () => openProductModal());
    document.getElementById('dash-wa-summary').addEventListener('click', sendDailySummaryWhatsApp);
    document.getElementById('dash-see-sales').addEventListener('click', () => navigate('sales'));
    document.getElementById('dash-wa-low').addEventListener('click', () => {
      const msg = WA.formatLowStockMessage(lowProducts, st.settings);
      WA.shareOrWhatsApp('', 'Alerta de inventario bajo', msg);
    });
    root.querySelectorAll('[data-dash-restock]').forEach((b) => {
      b.addEventListener('click', () => openStockModal(b.dataset.dashRestock));
    });
    root.querySelectorAll('[data-view-sale]').forEach((b) => {
      b.addEventListener('click', () => openSaleReceiptModal(b.dataset.viewSale));
    });
    root.querySelectorAll('[data-wa-sale]').forEach((b) => {
      b.addEventListener('click', () => {
        const s = st.sales.find((x) => x.id === b.dataset.waSale);
        if (s) WA.shareOrWhatsApp(s.customerPhone, `Recibo ${s.number}`, WA.formatSaleMessage(s, st.settings));
      });
    });
  }

  // ---- Cart Helpers ----
  function addProductToCart(product, qty = 1) {
    if (!product) return false;
    if (product.stock <= 0) {
      showToast(`"${product.name}" está agotado.`, 'warning');
      return false;
    }
    const existing = ui.cart.find((i) => i.productId === product.id);
    if (existing) {
      if (existing.qty + qty > product.stock) {
        showToast(`Solo quedan ${product.stock} ${product.unit} en inventario.`, 'warning');
        return false;
      }
      existing.qty += qty;
    } else {
      ui.cart.push({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        unitPrice: product.price,
        cost: product.cost,
        qty: Math.min(qty, product.stock),
        maxStock: product.stock,
        taxable: product.taxable !== false
      });
    }
    renderNav();
    return true;
  }

  function clearCart() {
    ui.cart = [];
    ui.cartCustomerName = '';
    ui.cartCustomerPhone = '';
    ui.cartCustomerDoc = '';
    ui.cartDiscount = 0;
    ui.cartAmountReceived = '';
    ui.cartNote = '';
    ui.cartQuoteId = null;
    ui.cartApplyItbis = Store.getState().settings.applyItbisDefault;
    renderNav();
  }

  // ---- View: POS ----
  function renderPos(root) {
    const st = Store.getState();
    const fmt = (n) => Store.formatMoney(n);
    const categories = Store.getCategories();

    const filtered = st.products.filter((p) => {
      const matchCat = ui.posCategory === 'Todas' || p.category === ui.posCategory;
      const q = ui.posSearch.trim().toLowerCase();
      const matchQ = !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.qrCode || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    const totals = Store.computeTotals(ui.cart, ui.cartApplyItbis, st.settings.itbisRate, ui.cartDiscount);
    const received = ui.cartAmountReceived === '' ? totals.total : Number(ui.cartAmountReceived || 0);
    const change = ui.cartPaymentMethod === 'Efectivo' ? Math.max(0, Store.round2(received - totals.total)) : 0;

    root.innerHTML = `
      <div class="pos-layout">
        <div>
          <div class="toolbar">
            <div class="search-wrap">
              ${ICONS.search}
              <input class="input" id="pos-search-input" type="search" placeholder="Buscar por nombre, SKU o escanear QR + Enter..." value="${esc(ui.posSearch)}">
            </div>
            <button class="btn btn-outline" id="pos-open-qr">${ICONS.qr} Escanear</button>
          </div>

          <div class="chip-row" style="margin-bottom:14px">
            ${categories.map((cat) => `
              <button class="chip ${ui.posCategory === cat ? 'active' : ''}" data-pos-cat="${esc(cat)}">${esc(cat)}</button>
            `).join('')}
          </div>

          ${filtered.length === 0 ? `
            <div class="card"><div class="empty-state">${ICONS.box}<p>No se encontraron productos.</p></div></div>
          ` : `
            <div class="product-grid">
              ${filtered.map((p) => {
                const stockBadge = p.stock <= 0
                  ? `<span class="badge badge-red">Agotado</span>`
                  : p.stock <= p.minStock
                    ? `<span class="badge badge-amber">${p.stock} ${esc(p.unit)}</span>`
                    : `<span class="badge badge-green">${p.stock} ${esc(p.unit)}</span>`;
                return `
                  <div class="product-card ${p.stock <= 0 ? 'out-of-stock' : ''}" data-pos-add="${p.id}">
                    <div class="pc-top">
                      <span class="pc-cat">${esc(p.category)}</span>
                      ${stockBadge}
                    </div>
                    <div class="pc-name">${esc(p.name)}</div>
                    <div class="pc-sku">${esc(p.sku)}</div>
                    <div class="pc-bottom">
                      <span class="pc-price tabular">${fmt(p.price)}</span>
                      <span class="btn btn-primary btn-sm" style="padding:5px 8px">${ICONS.plus}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <aside class="cart-panel" aria-label="Carrito de venta">
          <div class="cart-header">
            <h3>${ICONS.pos} Carrito (${ui.cart.reduce((a, i) => a + i.qty, 0)})</h3>
            ${ui.cart.length ? `<button class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;padding:4px 9px" id="cart-clear-btn">Vaciar</button>` : ''}
          </div>

          <div class="cart-items">
            ${ui.cart.length === 0 ? `
              <div class="empty-state" style="padding:26px 10px">
                ${ICONS.pos}
                <p>Toca productos o escanea un código QR para cobrar.</p>
              </div>
            ` : ui.cart.map((item, idx) => `
              <div class="cart-item">
                <div>
                  <div class="ci-name">${esc(item.name)}</div>
                  <div class="ci-meta tabular">${fmt(item.unitPrice)} × ${item.qty} = <strong>${fmt(item.unitPrice * item.qty)}</strong></div>
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                  <div class="qty-ctrl">
                    <button data-ci-dec="${idx}">−</button>
                    <span>${item.qty}</span>
                    <button data-ci-inc="${idx}">+</button>
                  </div>
                  <button class="btn btn-ghost icon-btn" style="color:var(--rd-red);width:26px;height:26px" data-ci-del="${idx}">${ICONS.x}</button>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="cart-footer">
            <div class="form-grid" style="gap:8px">
              <div class="form-group">
                <input class="input" id="cart-cust-name" placeholder="Cliente (opcional)" value="${esc(ui.cartCustomerName)}">
              </div>
              <div class="form-group">
                <input class="input" id="cart-cust-phone" placeholder="WhatsApp 809..." value="${esc(ui.cartCustomerPhone)}">
              </div>
            </div>

            <div class="form-grid" style="gap:8px">
              <div class="form-group">
                <select class="select" id="cart-pay-method">
                  ${['Efectivo', 'Transferencia', 'Tarjeta', 'Crédito'].map((m) => `
                    <option value="${m}" ${ui.cartPaymentMethod === m ? 'selected' : ''}>${m}</option>
                  `).join('')}
                </select>
              </div>
              <div class="form-group">
                <input class="input tabular" id="cart-discount" type="number" min="0" step="0.01" placeholder="Desc. RD$" value="${ui.cartDiscount || ''}">
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <label class="checkbox-row">
                <input type="checkbox" id="cart-itbis-chk" ${ui.cartApplyItbis ? 'checked' : ''}>
                Aplicar ITBIS (${st.settings.itbisRate}%)
              </label>
              ${ui.cartQuoteId ? `<span class="badge badge-amber">Desde cotiz.</span>` : ''}
            </div>

            ${ui.cartPaymentMethod === 'Efectivo' ? `
              <div style="display:flex;align-items:center;gap:8px">
                <span class="form-label" style="white-space:nowrap">Recibido:</span>
                <input class="input tabular" id="cart-received" type="number" min="0" step="0.01" placeholder="${totals.total.toFixed(2)}" value="${esc(ui.cartAmountReceived)}">
                <div style="white-space:nowrap;font-size:12px;text-align:right">
                  <div style="color:var(--text-muted)">Devuelta</div>
                  <strong class="tabular" style="color:var(--wa-green)">${fmt(change)}</strong>
                </div>
              </div>
            ` : ''}

            <div class="totals-box">
              <div class="totals-row"><span>Subtotal</span><span class="tabular">${fmt(totals.subtotal)}</span></div>
              ${totals.discount > 0 ? `<div class="totals-row"><span>Descuento</span><span class="tabular">-${fmt(totals.discount)}</span></div>` : ''}
              ${ui.cartApplyItbis ? `<div class="totals-row"><span>ITBIS (${st.settings.itbisRate}%)</span><span class="tabular">${fmt(totals.tax)}</span></div>` : ''}
              <div class="totals-row grand"><span>TOTAL</span><span class="tabular">${fmt(totals.total)}</span></div>
            </div>

            <button class="btn btn-primary btn-lg btn-block" id="cart-checkout-btn" ${ui.cart.length === 0 ? 'disabled' : ''}>
              ${ICONS.check} Cobrar y Emitir Recibo
            </button>
            <button class="btn btn-outline btn-sm btn-block" id="cart-to-quote-btn" ${ui.cart.length === 0 ? 'disabled' : ''}>
              ${ICONS.quote} Guardar como Cotización
            </button>
          </div>
        </aside>
      </div>
    `;

    // Bind events
    const searchEl = document.getElementById('pos-search-input');
    searchEl.addEventListener('input', (e) => {
      ui.posSearch = e.target.value;
      renderPos(root);
      const nextEl = document.getElementById('pos-search-input');
      nextEl.focus();
      nextEl.setSelectionRange(ui.posSearch.length, ui.posSearch.length);
    });
    searchEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && ui.posSearch.trim()) {
        const found = Store.findProductByCode(ui.posSearch.trim());
        if (found) {
          if (addProductToCart(found, 1)) {
            QR.beep(true);
            showToast(`Agregado: ${found.name}`, 'success');
          }
          ui.posSearch = '';
          renderPos(root);
          document.getElementById('pos-search-input').focus();
        }
      }
    });

    document.getElementById('pos-open-qr').addEventListener('click', () => {
      ui.scanMode = 'sell';
      navigate('scanner');
    });

    root.querySelectorAll('[data-pos-cat]').forEach((b) => {
      b.addEventListener('click', () => { ui.posCategory = b.dataset.posCat; renderPos(root); });
    });

    root.querySelectorAll('[data-pos-add]').forEach((card) => {
      card.addEventListener('click', () => {
        const p = st.products.find((x) => x.id === card.dataset.posAdd);
        if (addProductToCart(p, 1)) {
          showToast(`+1 ${p.name}`, 'success');
          renderPos(root);
        }
      });
    });

    const clearBtn = document.getElementById('cart-clear-btn');
    if (clearBtn) clearBtn.addEventListener('click', () => { clearCart(); renderPos(root); });

    root.querySelectorAll('[data-ci-inc]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = ui.cart[Number(b.dataset.ciInc)];
        const prod = st.products.find((p) => p.id === item.productId);
        if (prod && item.qty + 1 > prod.stock) {
          showToast(`Stock máximo alcanzado (${prod.stock}).`, 'warning');
          return;
        }
        item.qty += 1;
        renderNav();
        renderPos(root);
      });
    });
    root.querySelectorAll('[data-ci-dec]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.ciDec);
        ui.cart[idx].qty -= 1;
        if (ui.cart[idx].qty <= 0) ui.cart.splice(idx, 1);
        renderNav();
        renderPos(root);
      });
    });
    root.querySelectorAll('[data-ci-del]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.cart.splice(Number(b.dataset.ciDel), 1);
        renderNav();
        renderPos(root);
      });
    });

    document.getElementById('cart-cust-name').addEventListener('input', (e) => { ui.cartCustomerName = e.target.value; });
    document.getElementById('cart-cust-phone').addEventListener('input', (e) => { ui.cartCustomerPhone = e.target.value; });
    document.getElementById('cart-pay-method').addEventListener('change', (e) => {
      ui.cartPaymentMethod = e.target.value;
      renderPos(root);
    });
    document.getElementById('cart-discount').addEventListener('input', (e) => {
      ui.cartDiscount = Math.max(0, Number(e.target.value || 0));
      renderPos(root);
      const d = document.getElementById('cart-discount');
      d.focus();
    });
    document.getElementById('cart-itbis-chk').addEventListener('change', (e) => {
      ui.cartApplyItbis = e.target.checked;
      renderPos(root);
    });
    const recEl = document.getElementById('cart-received');
    if (recEl) {
      recEl.addEventListener('input', (e) => {
        ui.cartAmountReceived = e.target.value;
        const tot = Store.computeTotals(ui.cart, ui.cartApplyItbis, st.settings.itbisRate, ui.cartDiscount).total;
        const val = e.target.value === '' ? tot : Number(e.target.value || 0);
        const ch = Math.max(0, Store.round2(val - tot));
        const strong = recEl.parentElement.querySelector('strong');
        if (strong) strong.textContent = fmt(ch);
      });
    }

    document.getElementById('cart-checkout-btn').addEventListener('click', () => {
      if (ui.cart.length === 0) return;
      const tot = Store.computeTotals(ui.cart, ui.cartApplyItbis, st.settings.itbisRate, ui.cartDiscount);
      const rec = ui.cartAmountReceived === '' ? tot.total : Number(ui.cartAmountReceived || 0);
      if (ui.cartPaymentMethod === 'Efectivo' && rec < tot.total) {
        showToast('El monto recibido es menor que el total a pagar.', 'error');
        return;
      }
      const sale = Store.createSale({
        items: ui.cart,
        customerName: ui.cartCustomerName,
        customerPhone: ui.cartCustomerPhone,
        customerDoc: ui.cartCustomerDoc,
        paymentMethod: ui.cartPaymentMethod,
        amountReceived: rec,
        discount: ui.cartDiscount,
        applyItbis: ui.cartApplyItbis,
        itbisRate: st.settings.itbisRate,
        note: ui.cartNote,
        quoteId: ui.cartQuoteId
      });
      QR.beep(true);
      clearCart();
      showToast(`Venta ${sale.number} completada.`, 'success');
      renderAll();
      openSaleReceiptModal(sale.id);
    });

    document.getElementById('cart-to-quote-btn').addEventListener('click', () => {
      if (ui.cart.length === 0) return;
      openQuoteModal(null, {
        customerName: ui.cartCustomerName,
        customerPhone: ui.cartCustomerPhone,
        applyItbis: ui.cartApplyItbis,
        discount: ui.cartDiscount,
        items: ui.cart.map((i) => ({ ...i }))
      });
    });
  }

  // ---- View: QR Scanner ----
  function handleQrCodeScanned(rawCode) {
    const code = String(rawCode || '').trim();
    if (!code) return;
    const product = Store.findProductByCode(code);

    if (ui.scanMode === 'sell') {
      if (!product) {
        QR.beep(false);
        ui.scanHistory.unshift({ time: new Date().toLocaleTimeString('es-DO'), code, label: 'No encontrado', ok: false });
        showToast(`Código no encontrado: ${code}`, 'error');
        renderScannerLogAndCart();
        return;
      }
      const added = addProductToCart(product, 1);
      QR.beep(added);
      ui.scanHistory.unshift({
        time: new Date().toLocaleTimeString('es-DO'),
        code: product.sku,
        label: added ? `Agregado al carrito: ${product.name}` : `Sin stock: ${product.name}`,
        ok: added
      });
      if (added) showToast(`+1 ${product.name} al carrito`, 'success');
      renderScannerLogAndCart();
    } else {
      // Restock mode
      if (!product) {
        QR.beep(false);
        ui.scanHistory.unshift({ time: new Date().toLocaleTimeString('es-DO'), code, label: 'Nuevo código QR detectado', ok: false });
        renderScannerLogAndCart();
        openModal({
          title: 'Código QR no registrado',
          size: 'modal-sm',
          bodyHtml: `
            <p style="margin-top:0">El código <strong>${esc(code)}</strong> no existe aún en tu inventario. ¿Deseas crear un producto nuevo con este QR?</p>
          `,
          footerHtml: `
            <button class="btn btn-outline" id="qr-new-cancel">Cancelar</button>
            <button class="btn btn-primary" id="qr-new-create">${ICONS.plus} Crear producto</button>
          `,
          onMount: () => {
            document.getElementById('qr-new-cancel').addEventListener('click', closeModal);
            document.getElementById('qr-new-create').addEventListener('click', () => {
              closeModal();
              openProductModal(null, code);
            });
          }
        });
        return;
      }
      QR.beep(true);
      ui.scanHistory.unshift({
        time: new Date().toLocaleTimeString('es-DO'),
        code: product.sku,
        label: `Listo para reponer: ${product.name}`,
        ok: true
      });
      renderScannerLogAndCart();
      openStockModal(product.id, 'add', 'Entrada mediante escáner QR');
    }
  }

  function renderScannerLogAndCart() {
    const logEl = document.getElementById('scan-log-list');
    if (logEl) {
      logEl.innerHTML = ui.scanHistory.slice(0, 8).map((h) => `
        <div class="scan-log-item">
          <div style="min-width:0">
            <div style="font-weight:700;font-size:12.5px;color:${h.ok ? 'var(--text)' : 'var(--rd-red)'}">${esc(h.label)}</div>
            <div style="font-size:11px;color:var(--text-light)">${esc(h.code)} · ${esc(h.time)}</div>
          </div>
          <span class="badge ${h.ok ? 'badge-green' : 'badge-red'}">${h.ok ? 'OK' : '!'}</span>
        </div>
      `).join('') || '<p style="color:var(--text-muted);font-size:12.5px;margin:0">Los códigos escaneados aparecerán aquí.</p>';
    }

    const cartBox = document.getElementById('scanner-cart-box');
    if (cartBox) {
      const st = Store.getState();
      const fmt = (n) => Store.formatMoney(n);
      const count = ui.cart.reduce((a, i) => a + i.qty, 0);
      const totals = Store.computeTotals(ui.cart, ui.cartApplyItbis, st.settings.itbisRate, ui.cartDiscount);
      cartBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <strong>Carrito actual (${count} art.)</strong>
          <strong class="tabular" style="color:var(--rd-blue);font-size:16px">${fmt(totals.total)}</strong>
        </div>
        <button class="btn btn-primary btn-block" id="scanner-go-checkout" ${count === 0 ? 'disabled' : ''}>
          ${ICONS.pos} Ir a Cobrar
        </button>
      `;
      const btn = document.getElementById('scanner-go-checkout');
      if (btn) btn.addEventListener('click', () => navigate('pos'));
    }
  }

  function renderScanner(root) {
    const st = Store.getState();
    const isCamRunning = scannerCtrl && scannerCtrl.running;

    root.innerHTML = `
      <div class="mode-switch">
        <button class="mode-btn sell ${ui.scanMode === 'sell' ? 'active' : ''}" id="mode-sell">
          <div class="qa-icon blue">${ICONS.pos}</div>
          <div>
            <strong>Cobrar / Vender</strong>
            <span>Cada QR escaneado se agrega al carrito</span>
          </div>
        </button>
        <button class="mode-btn restock ${ui.scanMode === 'restock' ? 'active' : ''}" id="mode-restock">
          <div class="qa-icon green">${ICONS.box}</div>
          <div>
            <strong>Agregar / Reponer Inventario</strong>
            <span>Suma stock o crea un producto nuevo</span>
          </div>
        </button>
      </div>

      <div class="scanner-layout">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${ICONS.camera} Cámara / Lector QR</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <label class="btn btn-outline btn-sm" style="cursor:pointer">
                ${ICONS.upload} Subir foto QR
                <input type="file" accept="image/*" capture="environment" id="qr-file-input" hidden>
              </label>
              <button class="btn ${isCamRunning ? 'btn-danger' : 'btn-primary'} btn-sm" id="btn-toggle-cam">
                ${ICONS.camera} ${isCamRunning ? 'Detener cámara' : 'Iniciar cámara'}
              </button>
            </div>
          </div>
          <div class="card-body">
            <div class="camera-stage">
              <video id="qr-video" playsinline muted style="display:${isCamRunning ? 'block' : 'none'}"></video>
              <canvas id="qr-canvas" style="display:none"></canvas>
              ${isCamRunning ? `<div class="scanner-reticle"><div class="scanner-line"></div></div>` : `
                <div class="camera-placeholder">
                  ${ICONS.qr}
                  <p style="margin:6px 0 0;font-size:13px">${esc(ui.scanMessage)}</p>
                </div>
              `}
            </div>
            <div id="cam-status-bar" style="margin-top:10px;font-size:12.5px;color:var(--text-muted)">
              ${esc(ui.scanMessage)}
            </div>

            <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border)">
              <label class="form-label" for="manual-qr-input">Lector USB / Bluetooth o entrada manual de código QR / SKU</label>
              <div style="display:flex;gap:8px;margin-top:6px">
                <input class="input" id="manual-qr-input" placeholder="Ej: VRD:CAF-001 o CAF-001" autocomplete="off">
                <button class="btn btn-primary" id="manual-qr-btn">Procesar</button>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          ${ui.scanMode === 'sell' ? `<div class="card"><div class="card-body" id="scanner-cart-box"></div></div>` : ''}

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Actividad reciente</h3>
              ${ui.scanHistory.length ? '<button class="btn btn-ghost btn-sm" id="clear-scan-log">Limpiar</button>' : ''}
            </div>
            <div class="card-body" id="scan-log-list"></div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Probar con productos (clic rápido)</h3>
            </div>
            <div class="card-body">
              <p style="font-size:12px;color:var(--text-muted);margin:0 0 10px">Toca cualquiera de estos códigos QR reales para probar el modo <strong>${ui.scanMode === 'sell' ? 'Cobrar' : 'Reponer stock'}</strong> al instante:</p>
              <div class="qr-test-strip">
                ${st.products.slice(0, 6).map((p) => {
                  const svg = QR.renderSvg(p.qrCode || p.sku, { size: 70, margin: 2 });
                  return `
                    <button class="qr-test-chip" data-sim-qr="${esc(p.qrCode || p.sku)}">
                      ${svg}
                      <strong>${esc(p.name)}</strong>
                      <small>${esc(p.sku)} · Stock ${p.stock}</small>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    renderScannerLogAndCart();

    document.getElementById('mode-sell').addEventListener('click', () => { ui.scanMode = 'sell'; renderScanner(root); });
    document.getElementById('mode-restock').addEventListener('click', () => { ui.scanMode = 'restock'; renderScanner(root); });

    const toggleCamBtn = document.getElementById('btn-toggle-cam');
    toggleCamBtn.addEventListener('click', async () => {
      if (scannerCtrl && scannerCtrl.running) {
        scannerCtrl.stop();
        scannerCtrl = null;
        ui.scanStatus = 'idle';
        ui.scanMessage = 'Cámara detenida.';
        renderScanner(root);
        return;
      }
      const video = document.getElementById('qr-video');
      const canvas = document.getElementById('qr-canvas');
      video.style.display = 'block';
      const placeholder = root.querySelector('.camera-placeholder');
      if (placeholder) placeholder.style.display = 'none';
      const stage = root.querySelector('.camera-stage');
      if (!stage.querySelector('.scanner-reticle')) {
        stage.insertAdjacentHTML('beforeend', '<div class="scanner-reticle"><div class="scanner-line"></div></div>');
      }
      toggleCamBtn.className = 'btn btn-danger btn-sm';
      toggleCamBtn.innerHTML = `${ICONS.camera} Detener cámara`;

      scannerCtrl = new QR.QrScannerController(
        video,
        canvas,
        (decoded) => handleQrCodeScanned(decoded),
        (status, msg) => {
          ui.scanStatus = status;
          ui.scanMessage = msg;
          const bar = document.getElementById('cam-status-bar');
          if (bar) {
            bar.textContent = msg;
            bar.style.color = status === 'error' ? 'var(--rd-red)' : status === 'active' ? 'var(--wa-green)' : 'var(--amber)';
          }
          if (status === 'error') {
            toggleCamBtn.className = 'btn btn-primary btn-sm';
            toggleCamBtn.innerHTML = `${ICONS.camera} Iniciar cámara`;
          }
        }
      );
      await scannerCtrl.start();
    });

    document.getElementById('qr-file-input').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        showToast('Leyendo código QR de la imagen...', 'info');
        const result = await QR.decodeImageFile(file);
        if (result) handleQrCodeScanned(result);
        else showToast('No se detectó un código QR claro en la imagen.', 'warning');
      } catch (err) {
        showToast('Error leyendo la imagen.', 'error');
      }
      e.target.value = '';
    });

    const manualInput = document.getElementById('manual-qr-input');
    const submitManual = () => {
      const val = manualInput.value.trim();
      if (!val) return;
      handleQrCodeScanned(val);
      manualInput.value = '';
      manualInput.focus();
    };
    document.getElementById('manual-qr-btn').addEventListener('click', submitManual);
    manualInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitManual(); });

    const clearLog = document.getElementById('clear-scan-log');
    if (clearLog) clearLog.addEventListener('click', () => { ui.scanHistory = []; renderScannerLogAndCart(); });

    root.querySelectorAll('[data-sim-qr]').forEach((b) => {
      b.addEventListener('click', () => handleQrCodeScanned(b.dataset.simQr));
    });
  }

  // ---- View: Inventory ----
  function renderInventory(root) {
    const st = Store.getState();
    const fmt = (n) => Store.formatMoney(n);
    const categories = Store.getCategories();

    const filtered = st.products.filter((p) => {
      const matchCat = ui.invCategory === 'Todas' || p.category === ui.invCategory;
      const matchLow = !ui.invLowOnly || Number(p.stock) <= Number(p.minStock);
      const q = ui.invSearch.trim().toLowerCase();
      const matchQ = !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.qrCode || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return matchCat && matchLow && matchQ;
    });

    const lowCount = Store.getLowStockProducts().length;

    root.innerHTML = `
      <div class="toolbar" style="justify-content:space-between">
        <div class="chip-row">
          <button class="chip ${ui.invTab === 'products' ? 'active' : ''}" id="inv-tab-products">Productos (${st.products.length})</button>
          <button class="chip ${ui.invTab === 'movements' ? 'active' : ''}" id="inv-tab-movements">Movimientos (${st.movements.length})</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-outline btn-sm" id="inv-export-csv">${ICONS.download} Exportar CSV</button>
          <button class="btn btn-outline btn-sm" id="inv-qr-sheet">${ICONS.print} Etiquetas QR</button>
          <button class="btn btn-wa btn-sm" id="inv-wa-low">${ICONS.wa} Alerta bajo (${lowCount})</button>
        </div>
      </div>

      ${ui.invTab === 'movements' ? `
        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Tipo</th>
                  <th class="num-col">Cantidad</th>
                  <th class="num-col">Stock final</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody>
                ${st.movements.map((m) => `
                  <tr>
                    <td>${Store.formatDateTime(m.date)}</td>
                    <td><strong>${esc(m.productName)}</strong></td>
                    <td><span class="badge ${m.delta >= 0 ? 'badge-green' : 'badge-red'}">${esc(m.type)}</span></td>
                    <td class="num-col" style="font-weight:700;color:${m.delta >= 0 ? 'var(--wa-green)' : 'var(--rd-red)'}">${m.delta >= 0 ? '+' : ''}${m.delta}</td>
                    <td class="num-col">${m.afterStock}</td>
                    <td>${esc(m.reason)}</td>
                  </tr>
                `).join('') || '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted)">Sin movimientos aún.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="toolbar">
          <div class="search-wrap">
            ${ICONS.search}
            <input class="input" id="inv-search-input" type="search" placeholder="Buscar producto, SKU, QR o categoría..." value="${esc(ui.invSearch)}">
          </div>
          <select class="select" id="inv-cat-select" style="width:auto;min-width:150px">
            ${categories.map((c) => `<option value="${esc(c)}" ${ui.invCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          <label class="checkbox-row" style="padding:0 6px">
            <input type="checkbox" id="inv-low-chk" ${ui.invLowOnly ? 'checked' : ''}>
            Solo stock bajo (${lowCount})
          </label>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>SKU / QR</th>
                  <th>Categoría</th>
                  <th class="num-col">Costo</th>
                  <th class="num-col">Precio Venta</th>
                  <th class="num-col">Stock</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((p) => {
                  const badge = p.stock <= 0
                    ? 'badge-red'
                    : p.stock <= p.minStock ? 'badge-amber' : 'badge-green';
                  return `
                    <tr>
                      <td>
                        <strong>${esc(p.name)}</strong>
                        <div style="font-size:11px;color:var(--text-light)">${p.taxable ? `ITBIS ${st.settings.itbisRate}%` : 'Exento ITBIS'} · ${esc(p.unit)}</div>
                      </td>
                      <td>
                        <div style="font-family:ui-monospace,monospace;font-size:12px;font-weight:700">${esc(p.sku)}</div>
                        <div style="font-size:10.5px;color:var(--text-light)">${esc(p.qrCode || p.sku)}</div>
                      </td>
                      <td><span class="badge badge-gray">${esc(p.category)}</span></td>
                      <td class="num-col">${fmt(p.cost)}</td>
                      <td class="num-col"><strong>${fmt(p.price)}</strong></td>
                      <td class="num-col"><span class="badge ${badge}">${p.stock} ${esc(p.unit)}</span></td>
                      <td>
                        <div class="table-actions">
                          <button class="btn btn-outline btn-sm" data-stock-btn="${p.id}" title="Reponer o ajustar stock">${ICONS.swap}</button>
                          <button class="btn btn-outline btn-sm" data-qr-btn="${p.id}" title="Ver / Imprimir QR">${ICONS.qr}</button>
                          <button class="btn btn-wa btn-sm" data-wa-prod="${p.id}" title="Compartir por WhatsApp">${ICONS.wa}</button>
                          <button class="btn btn-outline btn-sm" data-edit-prod="${p.id}" title="Editar">${ICONS.edit}</button>
                          <button class="btn btn-soft-danger btn-sm" data-del-prod="${p.id}" title="Eliminar">${ICONS.trash}</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') || '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted)">No hay productos que coincidan.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;

    document.getElementById('inv-tab-products').addEventListener('click', () => { ui.invTab = 'products'; renderInventory(root); });
    document.getElementById('inv-tab-movements').addEventListener('click', () => { ui.invTab = 'movements'; renderInventory(root); });
    document.getElementById('inv-export-csv').addEventListener('click', () => {
      downloadFile('inventario-ventasrd.csv', Store.exportInventoryCsv(), 'text/csv;charset=utf-8;');
      showToast('Inventario exportado en CSV.', 'success');
    });
    document.getElementById('inv-qr-sheet').addEventListener('click', () => openQrSheetModal());
    document.getElementById('inv-wa-low').addEventListener('click', () => {
      const msg = WA.formatLowStockMessage(Store.getLowStockProducts(), st.settings);
      WA.shareOrWhatsApp('', 'Alerta de stock bajo', msg);
    });

    if (ui.invTab === 'products') {
      const s = document.getElementById('inv-search-input');
      s.addEventListener('input', (e) => {
        ui.invSearch = e.target.value;
        renderInventory(root);
        const n = document.getElementById('inv-search-input');
        n.focus();
        n.setSelectionRange(ui.invSearch.length, ui.invSearch.length);
      });
      document.getElementById('inv-cat-select').addEventListener('change', (e) => { ui.invCategory = e.target.value; renderInventory(root); });
      document.getElementById('inv-low-chk').addEventListener('change', (e) => { ui.invLowOnly = e.target.checked; renderInventory(root); });

      root.querySelectorAll('[data-stock-btn]').forEach((b) => b.addEventListener('click', () => openStockModal(b.dataset.stockBtn)));
      root.querySelectorAll('[data-qr-btn]').forEach((b) => b.addEventListener('click', () => openProductQrModal(b.dataset.qrBtn)));
      root.querySelectorAll('[data-wa-prod]').forEach((b) => b.addEventListener('click', () => {
        const p = st.products.find((x) => x.id === b.dataset.waProd);
        if (p) WA.shareOrWhatsApp('', p.name, WA.formatProductMessage(p, st.settings));
      }));
      root.querySelectorAll('[data-edit-prod]').forEach((b) => b.addEventListener('click', () => openProductModal(b.dataset.editProd)));
      root.querySelectorAll('[data-del-prod]').forEach((b) => b.addEventListener('click', () => {
        const p = st.products.find((x) => x.id === b.dataset.delProd);
        if (p && confirm(`¿Eliminar "${p.name}" del inventario?`)) {
          Store.deleteProduct(p.id);
          showToast('Producto eliminado.', 'info');
          renderAll();
        }
      }));
    }
  }

  // ---- View: Quotes ----
  function renderQuotes(root) {
    const st = Store.getState();
    const fmt = (n) => Store.formatMoney(n);
    const statuses = ['Todas', 'Pendiente', 'Aceptada', 'Convertida', 'Rechazada'];

    const filtered = st.quotes.filter((q) => {
      const mS = ui.quoteStatus === 'Todas' || q.status === ui.quoteStatus;
      const txt = ui.quoteSearch.trim().toLowerCase();
      const mT = !txt || q.number.toLowerCase().includes(txt) || q.customerName.toLowerCase().includes(txt);
      return mS && mT;
    });

    const badgeClass = (status) => {
      if (status === 'Convertida') return 'badge-green';
      if (status === 'Aceptada') return 'badge-blue';
      if (status === 'Rechazada') return 'badge-red';
      return 'badge-amber';
    };

    root.innerHTML = `
      <div class="toolbar">
        <div class="search-wrap">
          ${ICONS.search}
          <input class="input" id="quote-search" type="search" placeholder="Buscar por número o cliente..." value="${esc(ui.quoteSearch)}">
        </div>
        <div class="chip-row">
          ${statuses.map((s) => `<button class="chip ${ui.quoteStatus === s ? 'active' : ''}" data-qs="${s}">${s}</button>`).join('')}
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Válida hasta</th>
                <th>Estado</th>
                <th class="num-col">Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((q) => `
                <tr>
                  <td><strong>${esc(q.number)}</strong></td>
                  <td>
                    <strong>${esc(q.customerName)}</strong>
                    ${q.customerPhone ? `<div style="font-size:11px;color:var(--text-light)">${esc(q.customerPhone)}</div>` : ''}
                  </td>
                  <td>${Store.formatDate(q.date)}</td>
                  <td>${Store.formatDate(q.validUntil)}</td>
                  <td><span class="badge ${badgeClass(q.status)}">${esc(q.status)}</span></td>
                  <td class="num-col"><strong>${fmt(q.total)}</strong></td>
                  <td>
                    <div class="table-actions">
                      <button class="btn btn-outline btn-sm" data-qv="${q.id}" title="Ver / Imprimir">${ICONS.eye}</button>
                      <button class="btn btn-wa btn-sm" data-qw="${q.id}" title="Enviar por WhatsApp">${ICONS.wa}</button>
                      ${q.status !== 'Convertida' ? `
                        <button class="btn btn-primary btn-sm" data-qc="${q.id}" title="Convertir a venta">Vender</button>
                        <button class="btn btn-outline btn-sm" data-qe="${q.id}" title="Editar">${ICONS.edit}</button>
                      ` : ''}
                      <button class="btn btn-soft-danger btn-sm" data-qd="${q.id}" title="Eliminar">${ICONS.trash}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted)">Aún no hay cotizaciones registradas.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const s = document.getElementById('quote-search');
    s.addEventListener('input', (e) => {
      ui.quoteSearch = e.target.value;
      renderQuotes(root);
      const n = document.getElementById('quote-search');
      n.focus();
      n.setSelectionRange(ui.quoteSearch.length, ui.quoteSearch.length);
    });
    root.querySelectorAll('[data-qs]').forEach((b) => b.addEventListener('click', () => { ui.quoteStatus = b.dataset.qs; renderQuotes(root); }));
    root.querySelectorAll('[data-qv]').forEach((b) => b.addEventListener('click', () => openQuoteViewModal(b.dataset.qv)));
    root.querySelectorAll('[data-qw]').forEach((b) => b.addEventListener('click', () => {
      const q = st.quotes.find((x) => x.id === b.dataset.qw);
      if (q) WA.shareOrWhatsApp(q.customerPhone, `Cotización ${q.number}`, WA.formatQuoteMessage(q, st.settings));
    }));
    root.querySelectorAll('[data-qc]').forEach((b) => b.addEventListener('click', () => convertQuoteToCart(b.dataset.qc)));
    root.querySelectorAll('[data-qe]').forEach((b) => b.addEventListener('click', () => openQuoteModal(b.dataset.qe)));
    root.querySelectorAll('[data-qd]').forEach((b) => b.addEventListener('click', () => {
      if (confirm('¿Eliminar esta cotización?')) {
        Store.deleteQuote(b.dataset.qd);
        showToast('Cotización eliminada.', 'info');
        renderAll();
      }
    }));
  }

  function convertQuoteToCart(quoteId) {
    const st = Store.getState();
    const q = st.quotes.find((x) => x.id === quoteId);
    if (!q) return;
    ui.cart = q.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      sku: i.sku,
      qty: i.qty,
      unitPrice: i.unitPrice,
      cost: i.cost || 0,
      taxable: i.taxable !== false
    }));
    ui.cartCustomerName = q.customerName;
    ui.cartCustomerPhone = q.customerPhone || '';
    ui.cartCustomerDoc = q.customerDoc || '';
    ui.cartApplyItbis = q.applyItbis;
    ui.cartDiscount = q.discount || 0;
    ui.cartNote = q.note || '';
    ui.cartQuoteId = q.id;
    showToast(`Cotización ${q.number} cargada en el Punto de Venta.`, 'success');
    navigate('pos');
  }

  // ---- View: Sales History ----
  function renderSales(root) {
    const st = Store.getState();
    const fmt = (n) => Store.formatMoney(n);
    const q = ui.salesSearch.trim().toLowerCase();

    const filtered = st.sales.filter((s) =>
      !q ||
      s.number.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.items.some((i) => i.name.toLowerCase().includes(q))
    );

    const active = filtered.filter((s) => s.status !== 'Anulada');
    const totalSum = active.reduce((a, s) => a + s.total, 0);
    const avgTicket = active.length ? totalSum / active.length : 0;
    const totalItemsSold = active.reduce((acc, s) => acc + s.items.reduce((c, i) => c + Number(i.qty || 0), 0), 0);

    root.innerHTML = `
      <div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
        <div class="kpi-card">
          <div class="kpi-label"><span>Total vendido</span><span class="badge badge-blue">${active.length} ventas</span></div>
          <div class="kpi-value tabular">${fmt(totalSum)}</div>
        </div>
        <div class="kpi-card green">
          <div class="kpi-label"><span>Artículos vendidos</span></div>
          <div class="kpi-value tabular">${totalItemsSold}</div>
          <div class="kpi-sub">Unidades despachadas</div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label"><span>Ticket promedio</span></div>
          <div class="kpi-value tabular">${fmt(avgTicket)}</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="search-wrap">
          ${ICONS.search}
          <input class="input" id="sales-search" type="search" placeholder="Buscar por factura, cliente o producto..." value="${esc(ui.salesSearch)}">
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Factura</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Artículos</th>
                <th>Pago</th>
                <th class="num-col">Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((s) => `
                <tr style="${s.status === 'Anulada' ? 'opacity:0.55' : ''}">
                  <td><strong>${esc(s.number)}</strong> ${s.status === 'Anulada' ? '<span class="badge badge-red">Anulada</span>' : ''}</td>
                  <td>${Store.formatDateTime(s.date)}</td>
                  <td>
                    <strong>${esc(s.customerName)}</strong>
                    ${s.customerPhone ? `<div style="font-size:11px;color:var(--text-light)">${esc(s.customerPhone)}</div>` : ''}
                  </td>
                  <td>${s.items.reduce((a, i) => a + i.qty, 0)} art.</td>
                  <td><span class="badge badge-gray">${esc(s.paymentMethod)}</span></td>
                  <td class="num-col"><strong>${fmt(s.total)}</strong></td>
                  <td>
                    <div class="table-actions">
                      <button class="btn btn-outline btn-sm" data-sv="${s.id}">${ICONS.eye} Ver</button>
                      <button class="btn btn-wa btn-sm" data-sw="${s.id}" title="Enviar por WhatsApp">${ICONS.wa}</button>
                      ${s.status !== 'Anulada' ? `<button class="btn btn-soft-danger btn-sm" data-sa="${s.id}">Anular</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted)">No hay ventas registradas.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const sEl = document.getElementById('sales-search');
    sEl.addEventListener('input', (e) => {
      ui.salesSearch = e.target.value;
      renderSales(root);
      const n = document.getElementById('sales-search');
      n.focus();
      n.setSelectionRange(ui.salesSearch.length, ui.salesSearch.length);
    });
    root.querySelectorAll('[data-sv]').forEach((b) => b.addEventListener('click', () => openSaleReceiptModal(b.dataset.sv)));
    root.querySelectorAll('[data-sw]').forEach((b) => b.addEventListener('click', () => {
      const s = st.sales.find((x) => x.id === b.dataset.sw);
      if (s) WA.shareOrWhatsApp(s.customerPhone, `Recibo ${s.number}`, WA.formatSaleMessage(s, st.settings));
    }));
    root.querySelectorAll('[data-sa]').forEach((b) => b.addEventListener('click', () => {
      const s = st.sales.find((x) => x.id === b.dataset.sa);
      if (s && confirm(`¿Anular la venta ${s.number}? Los productos volverán al inventario.`)) {
        Store.voidSale(s.id);
        showToast(`Venta ${s.number} anulada y stock restaurado.`, 'info');
        renderAll();
      }
    }));
  }

  // ---- View: Profit (Dedicated separate section for estimated earnings) ----
  function filterSalesByRange(sales, range) {
    const active = sales.filter((s) => s.status !== 'Anulada');
    if (range === 'today') return active.filter((s) => isToday(s.date));
    if (range === 'week') {
      const cutoff = Date.now() - 7 * 86400000;
      return active.filter((s) => new Date(s.date).getTime() >= cutoff);
    }
    if (range === 'month') return active.filter((s) => isSameMonth(s.date));
    return active;
  }

  function computeProfitStats(salesList, products) {
    let revenue = 0;
    let cost = 0;
    let taxCollected = 0;
    const byProduct = new Map();
    const byCategory = new Map();
    const prodMap = new Map(products.map((p) => [p.id, p]));

    for (const s of salesList) {
      const netSale = Number(s.subtotal || 0) - Number(s.discount || 0);
      revenue += netSale;
      taxCollected += Number(s.tax || 0);
      const discRatio = Number(s.subtotal || 0) > 0 ? netSale / Number(s.subtotal) : 1;

      for (const item of s.items || []) {
        const qty = Number(item.qty || 0);
        const lineRev = Number(item.unitPrice || 0) * qty * discRatio;
        const lineCost = Number(item.cost || 0) * qty;
        cost += lineCost;

        const pKey = item.productId || item.name;
        const curP = byProduct.get(pKey) || { name: item.name, sku: item.sku || '', qty: 0, rev: 0, cost: 0 };
        curP.qty += qty;
        curP.rev += lineRev;
        curP.cost += lineCost;
        byProduct.set(pKey, curP);

        const prod = item.productId ? prodMap.get(item.productId) : null;
        const cat = prod ? (prod.category || 'General') : 'Otros';
        const curC = byCategory.get(cat) || { category: cat, qty: 0, rev: 0, cost: 0 };
        curC.qty += qty;
        curC.rev += lineRev;
        curC.cost += lineCost;
        byCategory.set(cat, curC);
      }
    }

    const profit = revenue - cost;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    const topProducts = Array.from(byProduct.values())
      .map((x) => ({ ...x, profit: x.rev - x.cost, margin: x.rev > 0 ? ((x.rev - x.cost) / x.rev) * 100 : 0 }))
      .sort((a, b) => b.profit - a.profit);
    const categories = Array.from(byCategory.values())
      .map((x) => ({ ...x, profit: x.rev - x.cost, margin: x.rev > 0 ? ((x.rev - x.cost) / x.rev) * 100 : 0 }))
      .sort((a, b) => b.profit - a.profit);

    return { revenue, cost, profit, margin, taxCollected, count: salesList.length, topProducts, categories };
  }

  function sendProfitReportWhatsApp() {
    const st = Store.getState();
    const list = filterSalesByRange(st.sales, ui.profitRange);
    const stats = computeProfitStats(list, st.products);
    const fmt = (n) => Store.formatMoney(n);
    const labels = { today: 'Hoy', week: 'Últimos 7 días', month: 'Este mes', all: 'Histórico total' };
    const lines = [
      `🇩🇴 *${st.settings.businessName}*`,
      `*REPORTE DE GANANCIAS (${labels[ui.profitRange]})*`,
      '──────────────────────',
      `Ventas contabilizadas: *${stats.count}*`,
      `Ingresos netos (sin ITBIS): ${fmt(stats.revenue)}`,
      `Costo estimado mercancía: ${fmt(stats.cost)}`,
      `*GANANCIA ESTIMADA: ${fmt(stats.profit)}*`,
      `Margen promedio: *${stats.margin.toFixed(1)}%*`,
      `ITBIS recaudado: ${fmt(stats.taxCollected)}`
    ];
    if (stats.topProducts.length) {
      lines.push('', '*Productos más rentables:*');
      stats.topProducts.slice(0, 5).forEach((p) => {
        lines.push(`• ${p.name} (${p.qty}): *${fmt(p.profit)}*`);
      });
    }
    WA.shareOrWhatsApp('', `Reporte de ganancias — ${st.settings.businessName}`, lines.join('\n'));
  }

  function renderProfit(root) {
    const st = Store.getState();
    const mask = (text) => (ui.profitHidden ? '••••••' : text);
    const fmt = (n) => mask(Store.formatMoney(n));
    const pct = (n) => mask(`${n.toFixed(1)}%`);

    const filtered = filterSalesByRange(st.sales, ui.profitRange);
    const stats = computeProfitStats(filtered, st.products);
    const todayProfit = computeProfitStats(filterSalesByRange(st.sales, 'today'), st.products).profit;
    const ranges = [
      { id: 'today', label: 'Hoy' },
      { id: 'week', label: '7 días' },
      { id: 'month', label: 'Este mes' },
      { id: 'all', label: 'Todo' }
    ];

    root.innerHTML = `
      <div class="toolbar" style="justify-content:space-between">
        <div class="chip-row">
          ${ranges.map((r) => `<button class="chip ${ui.profitRange === r.id ? 'active' : ''}" data-pr-range="${r.id}">${r.label}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-outline btn-sm" id="pr-toggle-hide">${ICONS.eye} ${ui.profitHidden ? 'Mostrar cifras' : 'Ocultar cifras'}</button>
          <button class="btn btn-outline btn-sm" id="pr-csv">${ICONS.download} CSV</button>
          <button class="btn btn-wa btn-sm" id="pr-wa">${ICONS.wa} Enviar reporte</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card green">
          <div class="kpi-label"><span>Estimado ganado</span><span class="badge badge-green">${stats.count} ventas</span></div>
          <div class="kpi-value tabular">${fmt(stats.profit)}</div>
          <div class="kpi-sub">Hoy: ${fmt(todayProfit)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Ingresos netos</span></div>
          <div class="kpi-value tabular">${fmt(stats.revenue)}</div>
          <div class="kpi-sub">Después de descuentos, sin ITBIS</div>
        </div>
        <div class="kpi-card red">
          <div class="kpi-label"><span>Costo mercancía</span></div>
          <div class="kpi-value tabular">${fmt(stats.cost)}</div>
          <div class="kpi-sub">Según costo unitario registrado</div>
        </div>
        <div class="kpi-card amber">
          <div class="kpi-label"><span>Margen promedio</span></div>
          <div class="kpi-value tabular">${pct(stats.margin)}</div>
          <div class="kpi-sub">ITBIS cobrado: ${fmt(stats.taxCollected)}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Ganancia por producto</h3></div>
          <div class="table-wrap">
            <table class="data-table" style="min-width:500px">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th class="num-col">Cant.</th>
                  <th class="num-col">Venta neta</th>
                  <th class="num-col">Costo</th>
                  <th class="num-col">Ganancia</th>
                  <th class="num-col">Margen</th>
                </tr>
              </thead>
              <tbody>
                ${stats.topProducts.map((p) => `
                  <tr>
                    <td><strong>${esc(p.name)}</strong></td>
                    <td class="num-col">${p.qty}</td>
                    <td class="num-col">${fmt(p.rev)}</td>
                    <td class="num-col">${fmt(p.cost)}</td>
                    <td class="num-col" style="color:var(--wa-green);font-weight:700">${fmt(p.profit)}</td>
                    <td class="num-col"><span class="badge badge-blue">${pct(p.margin)}</span></td>
                  </tr>
                `).join('') || '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted)">Sin ventas en este período.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3 class="card-title">Ganancia por categoría</h3></div>
          <div class="table-wrap">
            <table class="data-table" style="min-width:340px">
              <thead>
                <tr>
                  <th>Categoría</th>
                  <th class="num-col">Unid.</th>
                  <th class="num-col">Ganancia</th>
                  <th class="num-col">Margen</th>
                </tr>
              </thead>
              <tbody>
                ${stats.categories.map((c) => `
                  <tr>
                    <td><strong>${esc(c.category)}</strong></td>
                    <td class="num-col">${c.qty}</td>
                    <td class="num-col" style="color:var(--wa-green);font-weight:700">${fmt(c.profit)}</td>
                    <td class="num-col">${pct(c.margin)}</td>
                  </tr>
                `).join('') || '<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--text-muted)">Sin datos aún.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p style="font-size:12px;color:var(--text-light);margin-top:12px">
        Nota: este estimado se calcula como <strong>(precio neto de venta − descuento) − costo de compra</strong> de cada producto vendido, sin incluir ITBIS. Esta información solo aparece aquí y no en la pantalla principal ni en el historial de ventas.
      </p>
    `;

    root.querySelectorAll('[data-pr-range]').forEach((b) => {
      b.addEventListener('click', () => { ui.profitRange = b.dataset.prRange; renderProfit(root); });
    });
    document.getElementById('pr-toggle-hide').addEventListener('click', () => {
      ui.profitHidden = !ui.profitHidden;
      renderAll();
    });
    document.getElementById('pr-wa').addEventListener('click', sendProfitReportWhatsApp);
    document.getElementById('pr-csv').addEventListener('click', () => {
      const headers = ['Producto', 'SKU', 'Cantidad', 'Venta Neta', 'Costo', 'Ganancia', 'Margen %'];
      const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = stats.topProducts.map((p) =>
        [p.name, p.sku, p.qty, p.rev.toFixed(2), p.cost.toFixed(2), p.profit.toFixed(2), p.margin.toFixed(1)].map(escCsv).join(',')
      );
      downloadFile(`ganancias-ventasrd-${ui.profitRange}.csv`, '\uFEFF' + [headers.map(escCsv).join(','), ...rows].join('\r\n'), 'text/csv;charset=utf-8;');
      showToast('Reporte de ganancias exportado en CSV.', 'success');
    });
  }

  // ---- View: Settings ----
  function renderSettings(root) {
    const s = Store.getState().settings;
    root.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Datos del Negocio y Facturación</h3>
          </div>
          <form class="card-body" id="settings-form">
            <div class="form-grid">
              <div class="form-group full">
                <label class="form-label">Nombre del negocio</label>
                <input class="input" name="businessName" value="${esc(s.businessName)}" required>
              </div>
              <div class="form-group full">
                <label class="form-label">Eslogan / descripción corta</label>
                <input class="input" name="slogan" value="${esc(s.slogan)}">
              </div>
              <div class="form-group">
                <label class="form-label">RNC / Cédula</label>
                <input class="input" name="rnc" placeholder="Ej: 1-01-12345-6" value="${esc(s.rnc)}">
              </div>
              <div class="form-group">
                <label class="form-label">Teléfono / WhatsApp</label>
                <input class="input" name="phone" placeholder="809-555-0100" value="${esc(s.phone)}">
              </div>
              <div class="form-group full">
                <label class="form-label">Dirección</label>
                <input class="input" name="address" value="${esc(s.address)}">
              </div>
              <div class="form-group">
                <label class="form-label">Símbolo de moneda</label>
                <input class="input" name="currency" value="${esc(s.currency)}">
              </div>
              <div class="form-group">
                <label class="form-label">Tasa de ITBIS (%)</label>
                <input class="input" name="itbisRate" type="number" step="0.1" min="0" value="${esc(s.itbisRate)}">
              </div>
              <div class="form-group">
                <label class="form-label">Prefijo de Factura</label>
                <input class="input" name="invoicePrefix" value="${esc(s.invoicePrefix)}">
              </div>
              <div class="form-group">
                <label class="form-label">Prefijo de Cotización</label>
                <input class="input" name="quotePrefix" value="${esc(s.quotePrefix)}">
              </div>
              <div class="form-group full">
                <label class="form-label">Mensaje al pie del recibo</label>
                <textarea class="textarea" name="receiptFooter">${esc(s.receiptFooter)}</textarea>
              </div>
              <div class="form-group full">
                <label class="checkbox-row">
                  <input type="checkbox" name="applyItbisDefault" ${s.applyItbisDefault ? 'checked' : ''}>
                  Aplicar ITBIS automáticamente en nuevas ventas
                </label>
              </div>
              <div class="form-group full">
                <label class="checkbox-row">
                  <input type="checkbox" name="showFlagIcon" ${s.showFlagIcon !== false ? 'checked' : ''}>
                  Mostrar icono de la bandera dominicana en el encabezado
                </label>
              </div>
            </div>
            <div style="margin-top:16px">
              <button type="submit" class="btn btn-primary">${ICONS.check} Guardar configuración</button>
            </div>
          </form>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Icono de la App & Instalación</h3></div>
            <div class="card-body" style="display:flex;align-items:center;gap:14px">
              <img src="./icons/icon-192.png?v=2" alt="Icono Bandera Dominicana" style="width:68px;height:68px;border-radius:16px;box-shadow:var(--shadow-sm)">
              <div>
                <div style="font-weight:800;font-size:15px;color:var(--rd-blue)">VentasRD</div>
                <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px">Icono oficial con la bandera de la República Dominicana. Instalable en Android, iPhone y PC.</div>
                ${deferredInstallPrompt ? `<button class="btn btn-primary btn-sm" id="btn-install-pwa">Instalar aplicación</button>` : `<span class="badge badge-blue">Listo como PWA</span>`}
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">Portabilidad y Datos en el Dispositivo</h3></div>
            <div class="card-body" style="display:flex;flex-direction:column;gap:10px">
              <div id="storage-status-box" style="padding:10px 12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:10px;font-size:12px;color:var(--text-muted)">
                Verificando almacenamiento del dispositivo...
              </div>
              ${linkedFileName ? `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:var(--wa-green-soft);border:1px solid #bbf7d0;border-radius:10px;font-size:12px">
                  <span>Auto-guardando en: <strong>${esc(linkedFileName)}</strong></span>
                  <button class="btn btn-ghost btn-sm" id="btn-unlink-file">Desvincular</button>
                </div>
              ` : ''}
              <button class="btn btn-primary btn-block" id="btn-link-file">${ICONS.download} Vincular / Guardar archivo en PC o USB (.json)</button>
              <button class="btn btn-outline btn-block" id="btn-backup-export">${ICONS.download} Descargar respaldo rápido (JSON)</button>
              <label class="btn btn-outline btn-block" style="cursor:pointer">
                ${ICONS.upload} Abrir / Restaurar archivo de datos (JSON)
                <input type="file" accept="application/json" id="btn-backup-import" hidden>
              </label>
              <button class="btn btn-outline btn-block" id="btn-restore-idb">Recuperar copia espejo local (IndexedDB)</button>
              <button class="btn btn-outline btn-block" id="btn-csv-export">${ICONS.download} Exportar inventario (CSV / Excel)</button>
              <hr style="border:0;border-top:1px solid var(--border);margin:6px 0">
              <button class="btn btn-outline btn-block" id="btn-reset-demo">Cargar datos de ejemplo</button>
              <button class="btn btn-soft-danger btn-block" id="btn-clear-all">${ICONS.trash} Borrar todos los datos</button>
              <p style="font-size:11.5px;color:var(--text-light);margin:4px 0 0">Todo se guarda en este dispositivo (<code>localStorage</code> + copia espejo <code>IndexedDB</code>). Para llevar tus datos a otro equipo o celular, usa el archivo JSON o vincula una memoria USB.</p>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.updateSettings({
        businessName: fd.get('businessName').trim(),
        slogan: fd.get('slogan').trim(),
        rnc: fd.get('rnc').trim(),
        phone: fd.get('phone').trim(),
        address: fd.get('address').trim(),
        currency: fd.get('currency').trim() || 'RD$',
        itbisRate: Number(fd.get('itbisRate') || 0),
        invoicePrefix: fd.get('invoicePrefix').trim() || 'FAC',
        quotePrefix: fd.get('quotePrefix').trim() || 'COT',
        receiptFooter: fd.get('receiptFooter').trim(),
        applyItbisDefault: fd.get('applyItbisDefault') === 'on',
        showFlagIcon: fd.get('showFlagIcon') === 'on'
      });
      showToast('Configuración guardada.', 'success');
      renderAll();
    });

    const installBtn = document.getElementById('btn-install-pwa');
    if (installBtn && deferredInstallPrompt) {
      installBtn.addEventListener('click', async () => {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        renderSettings(root);
      });
    }

    // Populate live device storage diagnostics
    Store.getStorageInfo().then((info) => {
      const box = document.getElementById('storage-status-box');
      if (!box) return;
      const kb = (info.bytes / 1024).toFixed(1);
      const savedTxt = info.lastSavedAt ? Store.formatDateTime(info.lastSavedAt) : 'Aún sin cambios';
      const persistBadge = info.persisted
        ? '<span class="badge badge-green">Protegido</span>'
        : '<span class="badge badge-amber">Estándar</span>';
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <strong>Almacenamiento local</strong>
          ${persistBadge}
        </div>
        <div>Tamaño actual: <strong>${kb} KB</strong> · Último guardado: ${esc(savedTxt)}</div>
        <div>Copia espejo IndexedDB: <strong>${info.hasIdbBackup ? 'Activa' : 'Pendiente'}</strong></div>
      `;
    });

    const unlinkBtn = document.getElementById('btn-unlink-file');
    if (unlinkBtn) {
      unlinkBtn.addEventListener('click', () => {
        linkedFileHandle = null;
        linkedFileName = '';
        showToast('Archivo desvinculado. Los datos siguen guardados en el dispositivo.', 'info');
        renderSettings(root);
      });
    }

    document.getElementById('btn-link-file').addEventListener('click', async () => {
      if (typeof window.showSaveFilePicker === 'function') {
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName: 'datos-ventasrd.json',
            types: [{ description: 'Datos VentasRD (JSON)', accept: { 'application/json': ['.json'] } }]
          });
          linkedFileHandle = handle;
          linkedFileName = handle.name || 'datos-ventasrd.json';
          await writeToLinkedFile();
          showToast(`Auto-guardado activado en ${linkedFileName}`, 'success');
          renderSettings(root);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      // Fallback for browsers without File System Access API
      const dateTag = new Date().toISOString().slice(0, 10);
      downloadFile(`datos-ventasrd-${dateTag}.json`, Store.exportBackupJson(), 'application/json');
      showToast('Archivo JSON guardado en tus descargas.', 'success');
    });

    document.getElementById('btn-restore-idb').addEventListener('click', async () => {
      try {
        await Store.restoreFromIdbMirror();
        showToast('Datos restaurados desde la copia espejo IndexedDB.', 'success');
        renderAll();
      } catch (err) {
        showToast(err.message || 'No hay copia espejo disponible.', 'warning');
      }
    });

    document.getElementById('btn-backup-export').addEventListener('click', () => {
      const dateTag = new Date().toISOString().slice(0, 10);
      downloadFile(`respaldo-ventasrd-${dateTag}.json`, Store.exportBackupJson(), 'application/json');
      showToast('Respaldo JSON descargado.', 'success');
    });

    document.getElementById('btn-backup-import').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const preview = JSON.parse(text);
        if (!preview || !Array.isArray(preview.products)) {
          throw new Error('Archivo inválido');
        }
        const bName = preview.settings?.businessName || 'Sin nombre';
        const pCount = preview.products.length;
        const sCount = Array.isArray(preview.sales) ? preview.sales.length : 0;
        const qCount = Array.isArray(preview.quotes) ? preview.quotes.length : 0;

        openModal({
          title: 'Confirmar restauración de backup',
          size: 'modal-sm',
          bodyHtml: `
            <p style="margin-top:0;font-size:13px">Vas a restaurar el archivo <strong>${esc(file.name)}</strong>. Esto reemplazará los datos actuales en este dispositivo.</p>
            <div style="padding:12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;font-size:13px;display:flex;flex-direction:column;gap:4px">
              <div><strong>Negocio:</strong> ${esc(bName)}</div>
              <div><strong>Productos:</strong> ${pCount}</div>
              <div><strong>Ventas:</strong> ${sCount}</div>
              <div><strong>Cotizaciones:</strong> ${qCount}</div>
            </div>
          `,
          footerHtml: `
            <button class="btn btn-outline" id="bk-cancel">Cancelar</button>
            <button class="btn btn-primary" id="bk-confirm">${ICONS.check} Restaurar ahora</button>
          `,
          onMount: () => {
            document.getElementById('bk-cancel').addEventListener('click', closeModal);
            document.getElementById('bk-confirm').addEventListener('click', () => {
              Store.importBackupJson(text);
              clearCart();
              closeModal();
              showToast('Backup restaurado correctamente.', 'success');
              renderAll();
            });
          }
        });
      } catch (err) {
        showToast('El archivo no es un backup JSON válido.', 'error');
      }
      e.target.value = '';
    });

    document.getElementById('btn-csv-export').addEventListener('click', () => {
      downloadFile('inventario-ventasrd.csv', Store.exportInventoryCsv(), 'text/csv;charset=utf-8;');
      showToast('CSV exportado.', 'success');
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      if (confirm('¿Restaurar los datos de ejemplo? Esto reemplazará los datos actuales.')) {
        Store.resetSeedData();
        clearCart();
        showToast('Datos de ejemplo restaurados.', 'success');
        renderAll();
      }
    });

    document.getElementById('btn-clear-all').addEventListener('click', () => {
      if (confirm('¿Seguro que deseas borrar TODOS los productos, ventas y cotizaciones?')) {
        Store.clearAllData();
        clearCart();
        showToast('Datos eliminados.', 'info');
        renderAll();
      }
    });
  }

  // ---- Modals: Product Form ----
  function openProductModal(productId = null, presetQr = '') {
    const st = Store.getState();
    const existing = productId ? st.products.find((p) => p.id === productId) : null;
    const p = existing || {
      name: '', sku: '', qrCode: presetQr || '', category: 'General', unit: 'und',
      cost: '', price: '', stock: 0, minStock: 5, taxable: true
    };

    openModal({
      title: existing ? 'Editar producto' : 'Nuevo producto',
      bodyHtml: `
        <form id="prod-form">
          <div class="form-grid">
            <div class="form-group full">
              <label class="form-label">Nombre del producto *</label>
              <input class="input" name="name" required value="${esc(p.name)}" placeholder="Ej: Cemento Titán 42.5 kg">
            </div>
            <div class="form-group">
              <label class="form-label">SKU (vacío = automático)</label>
              <input class="input" name="sku" value="${esc(p.sku)}" placeholder="Ej: CEM-001">
            </div>
            <div class="form-group">
              <label class="form-label">Código QR (vacío = VRD:SKU)</label>
              <input class="input" name="qrCode" value="${esc(p.qrCode)}" placeholder="Ej: VRD:CEM-001">
            </div>
            <div class="form-group">
              <label class="form-label">Categoría</label>
              <input class="input" name="category" list="cat-list" value="${esc(p.category)}">
              <datalist id="cat-list">
                ${Store.getCategories().filter((c) => c !== 'Todas').map((c) => `<option value="${esc(c)}">`).join('')}
              </datalist>
            </div>
            <div class="form-group">
              <label class="form-label">Unidad</label>
              <select class="select" name="unit">
                ${['und', 'libra', 'kg', 'caja', 'funda', 'botella', 'galón', 'metro', 'paquete', 'servicio'].map((u) => `
                  <option value="${u}" ${p.unit === u ? 'selected' : ''}>${u}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Costo de compra (${esc(st.settings.currency)})</label>
              <input class="input tabular" name="cost" type="number" min="0" step="0.01" value="${esc(p.cost)}">
            </div>
            <div class="form-group">
              <label class="form-label">Precio de venta (${esc(st.settings.currency)}) *</label>
              <input class="input tabular" name="price" type="number" min="0" step="0.01" required value="${esc(p.price)}">
            </div>
            <div class="form-group">
              <label class="form-label">Stock actual</label>
              <input class="input tabular" name="stock" type="number" min="0" step="1" value="${esc(p.stock)}">
            </div>
            <div class="form-group">
              <label class="form-label">Stock mínimo (alerta)</label>
              <input class="input tabular" name="minStock" type="number" min="0" step="1" value="${esc(p.minStock)}">
            </div>
            <div class="form-group full">
              <label class="checkbox-row">
                <input type="checkbox" name="taxable" ${p.taxable !== false ? 'checked' : ''}>
                Este producto paga ITBIS (${st.settings.itbisRate}%)
              </label>
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="prod-cancel">Cancelar</button>
        <button class="btn btn-primary" id="prod-save">${ICONS.check} ${existing ? 'Guardar cambios' : 'Crear producto'}</button>
      `,
      onMount: () => {
        document.getElementById('prod-cancel').addEventListener('click', closeModal);
        document.getElementById('prod-save').addEventListener('click', () => {
          const form = document.getElementById('prod-form');
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const saved = Store.upsertProduct({
            id: existing ? existing.id : null,
            name: fd.get('name'),
            sku: fd.get('sku'),
            qrCode: fd.get('qrCode'),
            category: fd.get('category'),
            unit: fd.get('unit'),
            cost: fd.get('cost'),
            price: fd.get('price'),
            stock: fd.get('stock'),
            minStock: fd.get('minStock'),
            taxable: fd.get('taxable') === 'on'
          });
          closeModal();
          showToast(existing ? 'Producto actualizado.' : `Producto "${saved.name}" creado con QR.`, 'success');
          renderAll();
        });
      }
    });
  }

  // ---- Modal: Quick Stock Adjust / Restock ----
  function openStockModal(productId, defaultMode = 'add', defaultReason = '') {
    const p = Store.getState().products.find((x) => x.id === productId);
    if (!p) return;

    openModal({
      title: 'Ajustar / Reponer Stock',
      size: 'modal-sm',
      bodyHtml: `
        <div style="margin-bottom:14px;padding:12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:12px">
          <div style="font-weight:800;font-size:15px">${esc(p.name)}</div>
          <div style="font-size:12px;color:var(--text-muted)">SKU: ${esc(p.sku)} · Stock actual: <strong>${p.stock} ${esc(p.unit)}</strong></div>
        </div>
        <div class="form-grid" style="grid-template-columns:1fr">
          <div class="form-group">
            <label class="form-label">Operación</label>
            <select class="select" id="stk-mode">
              <option value="add" ${defaultMode === 'add' ? 'selected' : ''}>+ Agregar / Reponer inventario</option>
              <option value="sub" ${defaultMode === 'sub' ? 'selected' : ''}>− Descontar salida / merma</option>
              <option value="set" ${defaultMode === 'set' ? 'selected' : ''}>= Fijar conteo exacto</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Cantidad</label>
            <input class="input tabular" id="stk-qty" type="number" min="0" value="1" style="font-size:18px;font-weight:700">
            <div class="chip-row" style="margin-top:6px">
              ${[1, 5, 10, 24].map((n) => `<button type="button" class="chip" data-stk-quick="${n}">+${n}</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Motivo / Nota</label>
            <input class="input" id="stk-reason" value="${esc(defaultReason)}" placeholder="Ej: Compra proveedor, conteo físico...">
          </div>
        </div>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="stk-cancel">Cancelar</button>
        <button class="btn btn-primary" id="stk-save">${ICONS.check} Aplicar cambio</button>
      `,
      onMount: (root) => {
        document.getElementById('stk-cancel').addEventListener('click', closeModal);
        root.querySelectorAll('[data-stk-quick]').forEach((b) => {
          b.addEventListener('click', () => {
            document.getElementById('stk-mode').value = 'add';
            document.getElementById('stk-qty').value = b.dataset.stkQuick;
          });
        });
        document.getElementById('stk-save').addEventListener('click', () => {
          const mode = document.getElementById('stk-mode').value;
          const qty = Number(document.getElementById('stk-qty').value || 0);
          const reason = document.getElementById('stk-reason').value.trim();
          const res = Store.adjustStock(p.id, mode, qty, reason);
          closeModal();
          if (res) showToast(`Stock actualizado: ${res.prev} → ${res.next} ${p.unit}`, 'success');
          renderAll();
        });
      }
    });
  }

  // ---- Modal: Single Product QR Code ----
  function openProductQrModal(productId) {
    const st = Store.getState();
    const p = st.products.find((x) => x.id === productId);
    if (!p) return;
    const code = p.qrCode || p.sku;
    const svg = QR.renderSvg(code, { size: 220, margin: 3 });

    openModal({
      title: 'Código QR del Producto',
      size: 'modal-sm',
      bodyHtml: `
        <div class="qr-label-card" style="border-style:solid;padding:18px">
          <div class="qr-label-store">${esc(st.settings.businessName)}</div>
          <div style="margin:10px auto">${svg}</div>
          <div class="qr-label-name" style="font-size:14px">${esc(p.name)}</div>
          <div class="qr-label-price" style="font-size:18px;margin-top:4px">${Store.formatMoney(p.price)}</div>
          <div class="qr-label-sku">${esc(code)}</div>
        </div>
      `,
      footerHtml: `
        <button class="btn btn-wa" id="pqr-wa">${ICONS.wa} Enviar ficha</button>
        <button class="btn btn-outline" id="pqr-dl">${ICONS.download} Descargar SVG</button>
        <button class="btn btn-primary" id="pqr-print">${ICONS.print} Imprimir</button>
      `,
      onMount: () => {
        document.getElementById('pqr-wa').addEventListener('click', () => {
          WA.shareOrWhatsApp('', p.name, WA.formatProductMessage(p, st.settings));
        });
        document.getElementById('pqr-dl').addEventListener('click', () => {
          downloadFile(`QR-${p.sku}.svg`, svg, 'image/svg+xml');
          showToast('QR descargado.', 'success');
        });
        document.getElementById('pqr-print').addEventListener('click', () => {
          printHtml(`<div class="qr-label-card" style="width:240px;margin:20px auto;border:1px solid #000">${document.querySelector('#active-modal-backdrop .qr-label-card').innerHTML}</div>`);
        });
      }
    });
  }

  // ---- Modal: Printable QR Label Sheet ----
  function openQrSheetModal() {
    const st = Store.getState();
    const cards = st.products.map((p) => {
      const code = p.qrCode || p.sku;
      return `
        <div class="qr-label-card">
          <div class="qr-label-store">${esc(st.settings.businessName)}</div>
          ${QR.renderSvg(code, { size: 120, margin: 2 })}
          <div class="qr-label-name">${esc(p.name)}</div>
          <div class="qr-label-price tabular">${Store.formatMoney(p.price)}</div>
          <div class="qr-label-sku">${esc(code)}</div>
        </div>
      `;
    }).join('');

    openModal({
      title: 'Hoja de Etiquetas QR Imprimibles',
      size: 'modal-lg',
      bodyHtml: `
        <p style="margin-top:0;font-size:12.5px;color:var(--text-muted)">Imprime y pega estas etiquetas en tus productos para escanearlos al cobrar o reponer inventario.</p>
        <div class="qr-sheet-grid" id="qr-sheet-content">${cards}</div>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="qrs-close">Cerrar</button>
        <button class="btn btn-primary" id="qrs-print">${ICONS.print} Imprimir todas las etiquetas</button>
      `,
      onMount: () => {
        document.getElementById('qrs-close').addEventListener('click', closeModal);
        document.getElementById('qrs-print').addEventListener('click', () => {
          printHtml(`<div class="qr-sheet-grid">${document.getElementById('qr-sheet-content').innerHTML}</div>`);
        });
      }
    });
  }

  // ---- Modal: Sale Receipt (View / Print / WhatsApp) ----
  function openSaleReceiptModal(saleId) {
    const st = Store.getState();
    const s = st.sales.find((x) => x.id === saleId);
    if (!s) return;
    const fmt = (n) => Store.formatMoney(n);
    const waText = WA.formatSaleMessage(s, st.settings);

    const paperHtml = `
      <div class="doc-paper">
        <div class="rd-stripe" style="margin-bottom:14px;border-radius:4px"></div>
        <div class="doc-head">
          <div class="doc-brand">
            <img src="./icons/icon-192.png?v=2" alt="RD">
            <div>
              <div style="font-weight:800;font-size:17px;color:var(--rd-blue)">${esc(st.settings.businessName)}</div>
              ${st.settings.slogan ? `<div style="font-size:11.5px;color:var(--text-muted)">${esc(st.settings.slogan)}</div>` : ''}
              ${st.settings.rnc ? `<div style="font-size:11.5px">RNC: ${esc(st.settings.rnc)}</div>` : ''}
              <div style="font-size:11.5px;color:var(--text-muted)">${esc(st.settings.phone)} · ${esc(st.settings.address)}</div>
            </div>
          </div>
          <div class="doc-meta-box">
            <div class="doc-type">Comprobante de Venta</div>
            <div class="doc-num">${esc(s.number)}</div>
            <div style="font-size:11.5px;color:var(--text-muted)">${Store.formatDateTime(s.date)}</div>
            ${s.status === 'Anulada' ? '<span class="badge badge-red" style="margin-top:4px">ANULADA</span>' : ''}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:12.5px;margin-bottom:10px">
          <div><strong>Cliente:</strong> ${esc(s.customerName)} ${s.customerDoc ? `· ${esc(s.customerDoc)}` : ''}</div>
          <div><strong>Pago:</strong> ${esc(s.paymentMethod)}</div>
        </div>

        <table class="doc-table">
          <thead>
            <tr>
              <th>Cant.</th>
              <th>Descripción</th>
              <th class="num-col">Precio</th>
              <th class="num-col">Importe</th>
            </tr>
          </thead>
          <tbody>
            ${s.items.map((i) => `
              <tr>
                <td>${i.qty}</td>
                <td>${esc(i.name)}</td>
                <td class="num-col">${fmt(i.unitPrice)}</td>
                <td class="num-col"><strong>${fmt(i.qty * i.unitPrice)}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="doc-totals">
          <div class="totals-row"><span>Subtotal</span><span class="tabular">${fmt(s.subtotal)}</span></div>
          ${s.discount > 0 ? `<div class="totals-row"><span>Descuento</span><span class="tabular">-${fmt(s.discount)}</span></div>` : ''}
          ${s.applyItbis ? `<div class="totals-row"><span>ITBIS (${s.itbisRate}%)</span><span class="tabular">${fmt(s.tax)}</span></div>` : ''}
          <div class="totals-row grand"><span>TOTAL</span><span class="tabular">${fmt(s.total)}</span></div>
          ${s.paymentMethod === 'Efectivo' ? `
            <div class="totals-row"><span>Recibido</span><span class="tabular">${fmt(s.amountReceived)}</span></div>
            <div class="totals-row"><span>Devuelta</span><span class="tabular">${fmt(s.change)}</span></div>
          ` : ''}
        </div>

        <div style="text-align:center;margin-top:20px;font-size:11.5px;color:var(--text-muted);border-top:1px dashed var(--border);padding-top:12px">
          ${esc(st.settings.receiptFooter)}
        </div>
      </div>
    `;

    openModal({
      title: `Recibo ${esc(s.number)}`,
      size: 'modal-lg',
      bodyHtml: paperHtml + `
        <div style="max-width:640px;margin:12px auto 0;display:flex;gap:8px;align-items:center">
          <input class="input" id="rec-wa-phone" placeholder="Número WhatsApp (ej. 809-555-1234)" value="${esc(s.customerPhone || '')}">
          <button class="btn btn-wa" id="rec-wa-send">${ICONS.wa} Enviar WhatsApp</button>
        </div>
      `,
      footerHtml: `
        <button class="btn btn-outline" id="rec-copy">${ICONS.copy} Copiar texto</button>
        <button class="btn btn-primary" id="rec-print">${ICONS.print} Imprimir / PDF</button>
        <button class="btn btn-outline" id="rec-close">Cerrar</button>
      `,
      onMount: () => {
        document.getElementById('rec-wa-send').addEventListener('click', () => {
          const ph = document.getElementById('rec-wa-phone').value.trim();
          WA.shareOrWhatsApp(ph, `Comprobante ${s.number}`, waText);
        });
        document.getElementById('rec-copy').addEventListener('click', async () => {
          await WA.copyText(waText);
          showToast('Comprobante copiado al portapapeles.', 'success');
        });
        document.getElementById('rec-print').addEventListener('click', () => printHtml(paperHtml));
        document.getElementById('rec-close').addEventListener('click', closeModal);
      }
    });
  }

  // ---- Modal: Create / Edit Quote ----
  function openQuoteModal(quoteId = null, preset = null) {
    const st = Store.getState();
    const existing = quoteId ? st.quotes.find((q) => q.id === quoteId) : null;
    const defaultValid = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);

    const draft = {
      id: existing ? existing.id : null,
      customerName: existing ? existing.customerName : (preset?.customerName || ''),
      customerPhone: existing ? existing.customerPhone : (preset?.customerPhone || ''),
      customerDoc: existing ? existing.customerDoc : '',
      validUntil: existing ? existing.validUntil : defaultValid,
      applyItbis: existing ? existing.applyItbis : (preset?.applyItbis ?? st.settings.applyItbisDefault),
      discount: existing ? existing.discount : (preset?.discount || 0),
      note: existing ? existing.note : 'Válida por 15 días. Precios sujetos a disponibilidad.',
      items: existing ? existing.items.map((i) => ({ ...i })) : (preset?.items ? preset.items.map((i) => ({ ...i })) : [])
    };

    function renderQuoteModalBody() {
      const fmt = (n) => Store.formatMoney(n);
      const totals = Store.computeTotals(draft.items, draft.applyItbis, st.settings.itbisRate, draft.discount);

      openModal({
        title: existing ? `Editar Cotización ${esc(existing.number)}` : 'Nueva Cotización',
        size: 'modal-lg',
        bodyHtml: `
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Cliente *</label>
              <input class="input" id="qm-name" value="${esc(draft.customerName)}" placeholder="Nombre o empresa">
            </div>
            <div class="form-group">
              <label class="form-label">Teléfono / WhatsApp</label>
              <input class="input" id="qm-phone" value="${esc(draft.customerPhone)}" placeholder="809-555-0000">
            </div>
            <div class="form-group">
              <label class="form-label">RNC / Cédula (opcional)</label>
              <input class="input" id="qm-doc" value="${esc(draft.customerDoc)}" placeholder="001-0000000-0">
            </div>
            <div class="form-group">
              <label class="form-label">Válida hasta</label>
              <input class="input" id="qm-valid" type="date" value="${esc(draft.validUntil)}">
            </div>
          </div>

          <div style="margin:16px 0 10px;padding:12px;background:var(--surface-alt);border:1px solid var(--border);border-radius:12px">
            <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:8px">Agregar artículo desde inventario</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <select class="select" id="qm-prod-select" style="flex:1;min-width:200px">
                <option value="">— Selecciona un producto —</option>
                ${st.products.map((p) => `<option value="${p.id}">${esc(p.name)} (${fmt(p.price)})</option>`).join('')}
              </select>
              <input class="input tabular" id="qm-prod-qty" type="number" min="1" value="1" style="width:82px">
              <button type="button" class="btn btn-primary btn-sm" id="qm-add-prod">${ICONS.plus} Añadir</button>
            </div>
          </div>

          <div class="table-wrap" style="border:1px solid var(--border);border-radius:12px">
            <table class="data-table" style="min-width:500px">
              <thead>
                <tr><th>Artículo</th><th class="num-col">Cant.</th><th class="num-col">Precio unit.</th><th class="num-col">Subtotal</th><th></th></tr>
              </thead>
              <tbody>
                ${draft.items.map((item, idx) => `
                  <tr>
                    <td><strong>${esc(item.name)}</strong></td>
                    <td class="num-col"><input class="input tabular" style="width:68px;padding:5px 7px;text-align:right" type="number" min="1" value="${item.qty}" data-qi-qty="${idx}"></td>
                    <td class="num-col"><input class="input tabular" style="width:100px;padding:5px 7px;text-align:right" type="number" min="0" step="0.01" value="${item.unitPrice}" data-qi-price="${idx}"></td>
                    <td class="num-col"><strong>${fmt(item.qty * item.unitPrice)}</strong></td>
                    <td><button class="btn btn-soft-danger btn-sm" data-qi-del="${idx}">${ICONS.x}</button></td>
                  </tr>
                `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:16px">Agrega productos arriba para armar la cotización.</td></tr>'}
              </tbody>
            </table>
          </div>

          <div class="form-grid" style="margin-top:14px">
            <div class="form-group">
              <label class="form-label">Notas / condiciones</label>
              <textarea class="textarea" id="qm-note">${esc(draft.note)}</textarea>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <label class="checkbox-row">
                  <input type="checkbox" id="qm-itbis" ${draft.applyItbis ? 'checked' : ''}>
                  ITBIS (${st.settings.itbisRate}%)
                </label>
                <div style="display:flex;align-items:center;gap:6px">
                  <span class="form-label">Desc.</span>
                  <input class="input tabular" id="qm-discount" type="number" min="0" step="0.01" style="width:96px" value="${draft.discount || ''}">
                </div>
              </div>
              <div class="totals-box" style="background:var(--surface-alt);padding:12px;border-radius:12px;border:1px solid var(--border)">
                <div class="totals-row"><span>Subtotal</span><span class="tabular">${fmt(totals.subtotal)}</span></div>
                ${totals.discount > 0 ? `<div class="totals-row"><span>Descuento</span><span class="tabular">-${fmt(totals.discount)}</span></div>` : ''}
                ${draft.applyItbis ? `<div class="totals-row"><span>ITBIS (${st.settings.itbisRate}%)</span><span class="tabular">${fmt(totals.tax)}</span></div>` : ''}
                <div class="totals-row grand"><span>TOTAL</span><span class="tabular">${fmt(totals.total)}</span></div>
              </div>
            </div>
          </div>
        `,
        footerHtml: `
          <button class="btn btn-outline" id="qm-cancel">Cancelar</button>
          <button class="btn btn-primary" id="qm-save" ${draft.items.length === 0 ? 'disabled' : ''}>${ICONS.check} Guardar cotización</button>
        `,
        onMount: (root) => {
          const syncInputs = () => {
            draft.customerName = document.getElementById('qm-name').value;
            draft.customerPhone = document.getElementById('qm-phone').value;
            draft.customerDoc = document.getElementById('qm-doc').value;
            draft.validUntil = document.getElementById('qm-valid').value;
            draft.note = document.getElementById('qm-note').value;
          };
          ['qm-name', 'qm-phone', 'qm-doc', 'qm-valid', 'qm-note'].forEach((id) => {
            document.getElementById(id).addEventListener('input', syncInputs);
          });
          document.getElementById('qm-itbis').addEventListener('change', (e) => {
            syncInputs();
            draft.applyItbis = e.target.checked;
            renderQuoteModalBody();
          });
          document.getElementById('qm-discount').addEventListener('change', (e) => {
            syncInputs();
            draft.discount = Math.max(0, Number(e.target.value || 0));
            renderQuoteModalBody();
          });
          document.getElementById('qm-add-prod').addEventListener('click', () => {
            syncInputs();
            const pid = document.getElementById('qm-prod-select').value;
            const qty = Math.max(1, Number(document.getElementById('qm-prod-qty').value || 1));
            const p = st.products.find((x) => x.id === pid);
            if (!p) return;
            const ex = draft.items.find((i) => i.productId === p.id);
            if (ex) ex.qty += qty;
            else draft.items.push({ productId: p.id, name: p.name, sku: p.sku, qty, unitPrice: p.price, cost: p.cost, taxable: p.taxable !== false });
            renderQuoteModalBody();
          });
          root.querySelectorAll('[data-qi-qty]').forEach((el) => {
            el.addEventListener('change', () => {
              syncInputs();
              draft.items[Number(el.dataset.qiQty)].qty = Math.max(1, Number(el.value || 1));
              renderQuoteModalBody();
            });
          });
          root.querySelectorAll('[data-qi-price]').forEach((el) => {
            el.addEventListener('change', () => {
              syncInputs();
              draft.items[Number(el.dataset.qiPrice)].unitPrice = Math.max(0, Number(el.value || 0));
              renderQuoteModalBody();
            });
          });
          root.querySelectorAll('[data-qi-del]').forEach((el) => {
            el.addEventListener('click', () => {
              syncInputs();
              draft.items.splice(Number(el.dataset.qiDel), 1);
              renderQuoteModalBody();
            });
          });
          document.getElementById('qm-cancel').addEventListener('click', closeModal);
          document.getElementById('qm-save').addEventListener('click', () => {
            syncInputs();
            if (!draft.customerName.trim()) {
              showToast('Escribe el nombre del cliente.', 'warning');
              return;
            }
            const saved = Store.upsertQuote(draft);
            closeModal();
            showToast(`Cotización ${saved.number} guardada.`, 'success');
            renderAll();
            openQuoteViewModal(saved.id);
          });
        }
      });
    }

    renderQuoteModalBody();
  }

  // ---- Modal: View Quote (Print / WhatsApp / Convert) ----
  function openQuoteViewModal(quoteId) {
    const st = Store.getState();
    const q = st.quotes.find((x) => x.id === quoteId);
    if (!q) return;
    const fmt = (n) => Store.formatMoney(n);
    const waText = WA.formatQuoteMessage(q, st.settings);

    const paperHtml = `
      <div class="doc-paper">
        <div class="rd-stripe" style="margin-bottom:14px;border-radius:4px"></div>
        <div class="doc-head">
          <div class="doc-brand">
            <img src="./icons/icon-192.png?v=2" alt="RD">
            <div>
              <div style="font-weight:800;font-size:17px;color:var(--rd-blue)">${esc(st.settings.businessName)}</div>
              ${st.settings.slogan ? `<div style="font-size:11.5px;color:var(--text-muted)">${esc(st.settings.slogan)}</div>` : ''}
              ${st.settings.rnc ? `<div style="font-size:11.5px">RNC: ${esc(st.settings.rnc)}</div>` : ''}
              <div style="font-size:11.5px;color:var(--text-muted)">${esc(st.settings.phone)} · ${esc(st.settings.address)}</div>
            </div>
          </div>
          <div class="doc-meta-box">
            <div class="doc-type">Cotización</div>
            <div class="doc-num">${esc(q.number)}</div>
            <div style="font-size:11.5px;color:var(--text-muted)">Emitida: ${Store.formatDate(q.date)}</div>
            <div style="font-size:11.5px;font-weight:700;color:var(--rd-red)">Válida hasta: ${Store.formatDate(q.validUntil)}</div>
          </div>
        </div>

        <div style="margin-bottom:10px;font-size:13px">
          <strong>Cliente:</strong> ${esc(q.customerName)} ${q.customerDoc ? `· RNC/Céd: ${esc(q.customerDoc)}` : ''}
        </div>

        <table class="doc-table">
          <thead>
            <tr><th>Cant.</th><th>Descripción</th><th class="num-col">Precio unit.</th><th class="num-col">Importe</th></tr>
          </thead>
          <tbody>
            ${q.items.map((i) => `
              <tr>
                <td>${i.qty}</td>
                <td>${esc(i.name)}</td>
                <td class="num-col">${fmt(i.unitPrice)}</td>
                <td class="num-col"><strong>${fmt(i.qty * i.unitPrice)}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="doc-totals">
          <div class="totals-row"><span>Subtotal</span><span class="tabular">${fmt(q.subtotal)}</span></div>
          ${q.discount > 0 ? `<div class="totals-row"><span>Descuento</span><span class="tabular">-${fmt(q.discount)}</span></div>` : ''}
          ${q.applyItbis ? `<div class="totals-row"><span>ITBIS (${q.itbisRate}%)</span><span class="tabular">${fmt(q.tax)}</span></div>` : ''}
          <div class="totals-row grand"><span>TOTAL</span><span class="tabular">${fmt(q.total)}</span></div>
        </div>

        ${q.note ? `<div style="margin-top:16px;padding:10px 12px;background:var(--surface-alt);border-radius:10px;font-size:12px"><strong>Condiciones / Notas:</strong> ${esc(q.note)}</div>` : ''}
      </div>
    `;

    openModal({
      title: `Cotización ${esc(q.number)}`,
      size: 'modal-lg',
      bodyHtml: paperHtml + `
        <div style="max-width:640px;margin:12px auto 0;display:flex;gap:8px;align-items:center">
          <input class="input" id="qv-wa-phone" placeholder="WhatsApp cliente (ej. 809-555-1234)" value="${esc(q.customerPhone || '')}">
          <button class="btn btn-wa" id="qv-wa-send">${ICONS.wa} Enviar WhatsApp</button>
        </div>
      `,
      footerHtml: `
        ${q.status !== 'Convertida' ? `<button class="btn btn-primary" id="qv-convert">${ICONS.pos} Convertir a Venta</button>` : '<span class="badge badge-green">Convertida a venta</span>'}
        <button class="btn btn-outline" id="qv-copy">${ICONS.copy} Copiar</button>
        <button class="btn btn-outline" id="qv-print">${ICONS.print} Imprimir / PDF</button>
        <button class="btn btn-outline" id="qv-close">Cerrar</button>
      `,
      onMount: () => {
        document.getElementById('qv-wa-send').addEventListener('click', () => {
          const ph = document.getElementById('qv-wa-phone').value.trim();
          WA.shareOrWhatsApp(ph, `Cotización ${q.number}`, waText);
        });
        document.getElementById('qv-copy').addEventListener('click', async () => {
          await WA.copyText(waText);
          showToast('Cotización copiada.', 'success');
        });
        document.getElementById('qv-print').addEventListener('click', () => printHtml(paperHtml));
        const conv = document.getElementById('qv-convert');
        if (conv) conv.addEventListener('click', () => { closeModal(); convertQuoteToCart(q.id); });
        document.getElementById('qv-close').addEventListener('click', closeModal);
      }
    });
  }

  // ---- Master Render ----
  function renderAll() {
    renderNav();
    renderTopbar();
    const root = document.getElementById('view-root');
    switch (ui.view) {
      case 'dashboard': renderDashboard(root); break;
      case 'pos': renderPos(root); break;
      case 'scanner': renderScanner(root); break;
      case 'inventory': renderInventory(root); break;
      case 'quotes': renderQuotes(root); break;
      case 'sales': renderSales(root); break;
      case 'profit': renderProfit(root); break;
      case 'settings': renderSettings(root); break;
      default: renderDashboard(root);
    }
  }

  // ---- Boot ----
  document.getElementById('sidebar-daily-wa').addEventListener('click', sendDailySummaryWhatsApp);

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (ui.view === 'settings') renderSettings(document.getElementById('view-root'));
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  renderAll();
})();
