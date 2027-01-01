/* ============================================================
   VentasRD — Store & Data Repository (LocalStorage)
   ============================================================ */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ventasrd_data_v1';
  const IDB_NAME = 'ventasrd_device_db';
  const IDB_STORE = 'snapshots';
  const META_KEY = 'ventasrd_meta_v1';

  let idbPromise = null;
  function openIdb() {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return idbPromise;
  }

  function mirrorToIdb(jsonStr) {
    openIdb().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ json: jsonStr, updatedAt: new Date().toISOString() }, 'latest');
      } catch (_) { /* ignore */ }
    });
  }

  async function readFromIdb() {
    const db = await openIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get('latest');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  let storageMeta = { lastSavedAt: null, persisted: false };
  try {
    const rawMeta = localStorage.getItem(META_KEY);
    if (rawMeta) storageMeta = { ...storageMeta, ...JSON.parse(rawMeta) };
  } catch (_) { /* ignore */ }

  function saveMeta() {
    try { localStorage.setItem(META_KEY, JSON.stringify(storageMeta)); } catch (_) { /* ignore */ }
  }

  async function ensurePersistentStorage() {
    if (navigator.storage && navigator.storage.persisted) {
      try {
        let persisted = await navigator.storage.persisted();
        if (!persisted && navigator.storage.persist) {
          persisted = await navigator.storage.persist();
        }
        storageMeta.persisted = Boolean(persisted);
        saveMeta();
        return storageMeta.persisted;
      } catch (_) { /* ignore */ }
    }
    return false;
  }

  async function getStorageInfo() {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const bytes = new Blob([raw]).size;
    let persisted = storageMeta.persisted;
    let quota = null;
    let usage = null;
    if (navigator.storage && navigator.storage.persisted) {
      try { persisted = await navigator.storage.persisted(); } catch (_) {}
    }
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        quota = est.quota || null;
        usage = est.usage || null;
      } catch (_) {}
    }
    const idbSnap = await readFromIdb();
    return {
      bytes,
      lastSavedAt: storageMeta.lastSavedAt,
      persisted,
      quota,
      usage,
      hasIdbBackup: Boolean(idbSnap && idbSnap.json),
      idbUpdatedAt: idbSnap ? idbSnap.updatedAt : null,
      supportsFilePicker: typeof window.showSaveFilePicker === 'function'
    };
  }

  async function restoreFromIdbMirror() {
    const snap = await readFromIdb();
    if (!snap || !snap.json) throw new Error('No hay copia espejo en IndexedDB todavía.');
    importBackupJson(snap.json);
    return snap.updatedAt;
  }

  const DEFAULT_SETTINGS = {
    businessName: 'Mi Negocio RD',
    slogan: 'Calidad y buen servicio',
    rnc: '',
    phone: '809-555-0100',
    address: 'Santo Domingo, República Dominicana',
    currency: 'RD$',
    itbisRate: 18,
    applyItbisDefault: true,
    invoicePrefix: 'FAC',
    quotePrefix: 'COT',
    receiptFooter: '¡Gracias por su compra! Favor conservar este comprobante.',
    showFlagIcon: true
  };

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function daysAgoIso(days, hour = 11, min = 30) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour, min, 0, 0);
    return d.toISOString();
  }

  function daysFromNowDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function createSeedData() {
    const products = [
      {
        id: 'prod_001',
        name: 'Café Molido Santo Domingo 1 lb',
        sku: 'CAF-001',
        qrCode: 'VRD:CAF-001',
        category: 'Alimentos',
        unit: 'und',
        cost: 210,
        price: 295,
        stock: 32,
        minStock: 8,
        taxable: true
      },
      {
        id: 'prod_002',
        name: 'Arroz Selecto Campos 10 lb',
        sku: 'ARR-002',
        qrCode: 'VRD:ARR-002',
        category: 'Alimentos',
        unit: 'funda',
        cost: 340,
        price: 450,
        stock: 20,
        minStock: 6,
        taxable: false
      },
      {
        id: 'prod_003',
        name: 'Aceite Crisol 64 oz',
        sku: 'ACE-003',
        qrCode: 'VRD:ACE-003',
        category: 'Alimentos',
        unit: 'botella',
        cost: 280,
        price: 385,
        stock: 5,
        minStock: 8,
        taxable: true
      },
      {
        id: 'prod_004',
        name: 'Taladro Inalámbrico 20V',
        sku: 'FER-004',
        qrCode: 'VRD:FER-004',
        category: 'Ferretería',
        unit: 'und',
        cost: 2900,
        price: 4250,
        stock: 7,
        minStock: 3,
        taxable: true
      },
      {
        id: 'prod_005',
        name: 'Bombillo LED 12W Luz Blanca',
        sku: 'ELE-005',
        qrCode: 'VRD:ELE-005',
        category: 'Eléctrico',
        unit: 'und',
        cost: 75,
        price: 145,
        stock: 48,
        minStock: 12,
        taxable: true
      },
      {
        id: 'prod_006',
        name: 'Pintura Acrílica Blanca 1 Galón',
        sku: 'PIN-006',
        qrCode: 'VRD:PIN-006',
        category: 'Ferretería',
        unit: 'galón',
        cost: 780,
        price: 1150,
        stock: 3,
        minStock: 5,
        taxable: true
      },
      {
        id: 'prod_007',
        name: 'Cable USB-C Carga Rápida 2m',
        sku: 'TEC-007',
        qrCode: 'VRD:TEC-007',
        category: 'Tecnología',
        unit: 'und',
        cost: 160,
        price: 350,
        stock: 19,
        minStock: 6,
        taxable: true
      },
      {
        id: 'prod_008',
        name: 'Detergente Líquido 3L',
        sku: 'LIM-008',
        qrCode: 'VRD:LIM-008',
        category: 'Limpieza',
        unit: 'galón',
        cost: 245,
        price: 365,
        stock: 4,
        minStock: 6,
        taxable: true
      },
      {
        id: 'prod_009',
        name: 'Extensión Eléctrica 15 pies',
        sku: 'ELE-009',
        qrCode: 'VRD:ELE-009',
        category: 'Eléctrico',
        unit: 'und',
        cost: 260,
        price: 420,
        stock: 14,
        minStock: 5,
        taxable: true
      },
      {
        id: 'prod_010',
        name: 'Audífonos Bluetooth TWS',
        sku: 'TEC-010',
        qrCode: 'VRD:TEC-010',
        category: 'Tecnología',
        unit: 'und',
        cost: 550,
        price: 990,
        stock: 11,
        minStock: 4,
        taxable: true
      }
    ];

    const sales = [
      {
        id: 'sale_seed_1',
        number: 'FAC-0001',
        date: daysAgoIso(2, 10, 15),
        customerName: 'Juan Pérez',
        customerPhone: '809-555-2311',
        customerDoc: '',
        paymentMethod: 'Efectivo',
        amountReceived: 2000,
        change: 185.7,
        applyItbis: true,
        itbisRate: 18,
        discount: 0,
        subtotal: 1585,
        tax: 229.3,
        total: 1814.3,
        status: 'Completada',
        items: [
          { productId: 'prod_001', name: 'Café Molido Santo Domingo 1 lb', sku: 'CAF-001', qty: 2, unitPrice: 295, cost: 210, taxable: true },
          { productId: 'prod_002', name: 'Arroz Selecto Campos 10 lb', sku: 'ARR-002', qty: 1, unitPrice: 450, cost: 340, taxable: false },
          { productId: 'prod_005', name: 'Bombillo LED 12W Luz Blanca', sku: 'ELE-005', qty: 2, unitPrice: 145, cost: 75, taxable: true }
        ],
        note: ''
      },
      {
        id: 'sale_seed_2',
        number: 'FAC-0002',
        date: daysAgoIso(1, 15, 40),
        customerName: 'María Rodríguez',
        customerPhone: '829-555-7840',
        customerDoc: '001-1234567-8',
        paymentMethod: 'Transferencia',
        amountReceived: 5015,
        change: 0,
        applyItbis: true,
        itbisRate: 18,
        discount: 0,
        subtotal: 4250,
        tax: 765,
        total: 5015,
        status: 'Completada',
        items: [
          { productId: 'prod_004', name: 'Taladro Inalámbrico 20V', sku: 'FER-004', qty: 1, unitPrice: 4250, cost: 2900, taxable: true }
        ],
        note: 'Transferencia Banreservas'
      },
      {
        id: 'sale_seed_3',
        number: 'FAC-0003',
        date: daysAgoIso(0, 9, 5),
        customerName: 'Cliente General',
        customerPhone: '',
        customerDoc: '',
        paymentMethod: 'Efectivo',
        amountReceived: 1500,
        change: 296.4,
        applyItbis: true,
        itbisRate: 18,
        discount: 0,
        subtotal: 1020,
        tax: 183.6,
        total: 1203.6,
        status: 'Completada',
        items: [
          { productId: 'prod_007', name: 'Cable USB-C Carga Rápida 2m', sku: 'TEC-007', qty: 2, unitPrice: 350, cost: 160, taxable: true },
          { productId: 'prod_005', name: 'Bombillo LED 12W Luz Blanca', sku: 'ELE-005', qty: 2, unitPrice: 145, cost: 75, taxable: true }
        ],
        note: ''
      }
    ];

    const quotes = [
      {
        id: 'quote_seed_1',
        number: 'COT-0001',
        date: daysAgoIso(0, 8, 45),
        validUntil: daysFromNowDate(15),
        customerName: 'Constructora Del Valle SRL',
        customerPhone: '849-555-3910',
        customerDoc: '1-31-45678-9',
        applyItbis: true,
        itbisRate: 18,
        discount: 200,
        subtotal: 7700,
        tax: 1350,
        total: 8850,
        status: 'Pendiente',
        note: 'Entrega en obra sin costo dentro del Distrito Nacional.',
        convertedSaleId: null,
        items: [
          { productId: 'prod_006', name: 'Pintura Acrílica Blanca 1 Galón', sku: 'PIN-006', qty: 4, unitPrice: 1150, cost: 780, taxable: true },
          { productId: 'prod_005', name: 'Bombillo LED 12W Luz Blanca', sku: 'ELE-005', qty: 10, unitPrice: 145, cost: 75, taxable: true },
          { productId: 'prod_009', name: 'Extensión Eléctrica 15 pies', sku: 'ELE-009', qty: 4, unitPrice: 420, cost: 260, taxable: true }
        ]
      }
    ];

    // Recalculate seeded totals precisely using helper
    sales.forEach((s) => {
      const t = computeTotals(s.items, s.applyItbis, s.itbisRate, s.discount);
      Object.assign(s, t);
      if (s.paymentMethod === 'Efectivo') {
        s.change = Math.max(0, round2(s.amountReceived - s.total));
      } else {
        s.amountReceived = s.total;
        s.change = 0;
      }
    });
    quotes.forEach((q) => {
      const t = computeTotals(q.items, q.applyItbis, q.itbisRate, q.discount);
      Object.assign(q, t);
    });

    const movements = [
      {
        id: 'mov_1',
        date: daysAgoIso(2, 10, 15),
        productId: 'prod_001',
        productName: 'Café Molido Santo Domingo 1 lb',
        type: 'Venta',
        delta: -2,
        afterStock: 32,
        reason: 'Venta FAC-0001'
      },
      {
        id: 'mov_2',
        date: daysAgoIso(1, 15, 40),
        productId: 'prod_004',
        productName: 'Taladro Inalámbrico 20V',
        type: 'Venta',
        delta: -1,
        afterStock: 7,
        reason: 'Venta FAC-0002'
      },
      {
        id: 'mov_3',
        date: daysAgoIso(0, 9, 5),
        productId: 'prod_007',
        productName: 'Cable USB-C Carga Rápida 2m',
        type: 'Venta',
        delta: -2,
        afterStock: 19,
        reason: 'Venta FAC-0003'
      }
    ];

    return {
      settings: { ...DEFAULT_SETTINGS },
      counters: { invoice: 3, quote: 1 },
      products,
      sales,
      quotes,
      movements
    };
  }

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function computeTotals(items, applyItbis, itbisRate, discountAmount) {
    let subtotal = 0;
    let taxableSubtotal = 0;
    for (const item of items || []) {
      const line = round2(Number(item.qty || 0) * Number(item.unitPrice || 0));
      subtotal += line;
      if (item.taxable !== false) taxableSubtotal += line;
    }
    subtotal = round2(subtotal);
    const discount = round2(Math.min(Math.max(0, Number(discountAmount || 0)), subtotal));
    const discountRatio = subtotal > 0 ? discount / subtotal : 0;
    const taxableAfterDiscount = round2(taxableSubtotal * (1 - discountRatio));
    const tax = applyItbis ? round2(taxableAfterDiscount * (Number(itbisRate || 0) / 100)) : 0;
    const total = round2(subtotal - discount + tax);
    return { subtotal, discount, tax, total };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedData();
        saveState(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      return {
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        counters: { invoice: 0, quote: 0, ...(parsed.counters || {}) },
        products: Array.isArray(parsed.products) ? parsed.products : [],
        sales: Array.isArray(parsed.sales) ? parsed.sales : [],
        quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
        movements: Array.isArray(parsed.movements) ? parsed.movements : []
      };
    } catch (e) {
      console.warn('No se pudo leer localStorage, usando datos iniciales.', e);
      return createSeedData();
    }
  }

  function saveState(state) {
    try {
      const jsonStr = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, jsonStr);
      storageMeta.lastSavedAt = new Date().toISOString();
      saveMeta();
      mirrorToIdb(jsonStr);
    } catch (e) {
      console.error('Error guardando datos:', e);
    }
  }

  let state = loadState();
  const listeners = new Set();

  function emit() {
    saveState(state);
    listeners.forEach((fn) => {
      try { fn(state); } catch (err) { console.error(err); }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function formatMoney(value, currency) {
    const sym = currency || state.settings.currency || 'RD$';
    const num = Number(value || 0);
    return `${sym} ${num.toLocaleString('es-DO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString('es-DO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = dateStr.length === 10 ? new Date(dateStr + 'T12:00:00') : new Date(dateStr);
    return d.toLocaleDateString('es-DO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function nextNumber(type) {
    if (type === 'invoice') {
      state.counters.invoice = (state.counters.invoice || 0) + 1;
      return `${state.settings.invoicePrefix || 'FAC'}-${String(state.counters.invoice).padStart(4, '0')}`;
    }
    state.counters.quote = (state.counters.quote || 0) + 1;
    return `${state.settings.quotePrefix || 'COT'}-${String(state.counters.quote).padStart(4, '0')}`;
  }

  function addMovement(product, type, delta, reason) {
    state.movements.unshift({
      id: generateId('mov'),
      date: new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      type,
      delta,
      afterStock: product.stock,
      reason: reason || ''
    });
    if (state.movements.length > 250) {
      state.movements = state.movements.slice(0, 250);
    }
  }

  function findProductByCode(rawCode) {
    const cleaned = String(rawCode || '').trim();
    if (!cleaned) return null;
    const upper = cleaned.toUpperCase();
    const stripped = upper.startsWith('VRD:') ? upper.slice(4).trim() : upper;
    return (
      state.products.find((p) => {
        const pQr = (p.qrCode || '').toUpperCase();
        const pSku = (p.sku || '').toUpperCase();
        const pId = (p.id || '').toUpperCase();
        return pQr === upper || pQr === stripped || pSku === upper || pSku === stripped || pId === upper;
      }) || null
    );
  }

  function generateSku(name) {
    const base = (name || 'PRD')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]/g, '')
      .toUpperCase()
      .slice(0, 3)
      .padEnd(3, 'X');
    let num = state.products.length + 1;
    let candidate = `${base}-${String(num).padStart(3, '0')}`;
    while (state.products.some((p) => p.sku.toUpperCase() === candidate)) {
      num += 1;
      candidate = `${base}-${String(num).padStart(3, '0')}`;
    }
    return candidate;
  }

  function upsertProduct(data) {
    const sku = (data.sku || '').trim() || generateSku(data.name);
    const qrCode = (data.qrCode || '').trim() || `VRD:${sku}`;
    if (data.id) {
      const idx = state.products.findIndex((p) => p.id === data.id);
      if (idx >= 0) {
        const prev = state.products[idx];
        const nextStock = Math.max(0, Number(data.stock || 0));
        const delta = nextStock - Number(prev.stock || 0);
        const updated = {
          ...prev,
          name: data.name.trim(),
          sku,
          qrCode,
          category: (data.category || 'General').trim(),
          unit: (data.unit || 'und').trim(),
          cost: Math.max(0, Number(data.cost || 0)),
          price: Math.max(0, Number(data.price || 0)),
          stock: nextStock,
          minStock: Math.max(0, Number(data.minStock || 0)),
          taxable: data.taxable !== false
        };
        state.products[idx] = updated;
        if (delta !== 0) {
          addMovement(updated, delta > 0 ? 'Entrada' : 'Ajuste', delta, 'Edición de producto');
        }
        emit();
        return updated;
      }
    }
    const created = {
      id: generateId('prod'),
      name: data.name.trim(),
      sku,
      qrCode,
      category: (data.category || 'General').trim(),
      unit: (data.unit || 'und').trim(),
      cost: Math.max(0, Number(data.cost || 0)),
      price: Math.max(0, Number(data.price || 0)),
      stock: Math.max(0, Number(data.stock || 0)),
      minStock: Math.max(0, Number(data.minStock || 0)),
      taxable: data.taxable !== false
    };
    state.products.unshift(created);
    if (created.stock > 0) {
      addMovement(created, 'Inventario inicial', created.stock, 'Producto creado');
    }
    emit();
    return created;
  }

  function deleteProduct(id) {
    state.products = state.products.filter((p) => p.id !== id);
    emit();
  }

  function adjustStock(productId, mode, qty, reason) {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return null;
    const prev = Number(product.stock || 0);
    const val = Math.max(0, Number(qty || 0));
    let next = prev;
    let type = 'Ajuste';
    if (mode === 'add') {
      next = prev + val;
      type = 'Entrada QR / Reposición';
    } else if (mode === 'sub') {
      next = Math.max(0, prev - val);
      type = 'Salida / Merma';
    } else {
      next = val;
      type = 'Conteo físico';
    }
    const delta = round2(next - prev);
    product.stock = round2(next);
    if (delta !== 0) {
      addMovement(product, type, delta, reason || (mode === 'add' ? 'Reposición de inventario' : 'Ajuste manual'));
    }
    emit();
    return { product, prev, next: product.stock, delta };
  }

  function createSale(payload) {
    const items = (payload.items || []).map((i) => ({
      productId: i.productId || null,
      name: i.name,
      sku: i.sku || '',
      qty: Number(i.qty || 1),
      unitPrice: Number(i.unitPrice || 0),
      cost: Number(i.cost || 0),
      taxable: i.taxable !== false
    }));
    const applyItbis = Boolean(payload.applyItbis);
    const itbisRate = Number(payload.itbisRate ?? state.settings.itbisRate);
    const totals = computeTotals(items, applyItbis, itbisRate, payload.discount || 0);
    const number = nextNumber('invoice');
    const paymentMethod = payload.paymentMethod || 'Efectivo';
    const amountReceived = paymentMethod === 'Efectivo'
      ? Math.max(0, Number(payload.amountReceived || totals.total))
      : totals.total;
    const change = paymentMethod === 'Efectivo' ? Math.max(0, round2(amountReceived - totals.total)) : 0;

    const sale = {
      id: generateId('sale'),
      number,
      date: new Date().toISOString(),
      customerName: (payload.customerName || '').trim() || 'Cliente General',
      customerPhone: (payload.customerPhone || '').trim(),
      customerDoc: (payload.customerDoc || '').trim(),
      paymentMethod,
      amountReceived,
      change,
      applyItbis,
      itbisRate,
      ...totals,
      status: 'Completada',
      note: (payload.note || '').trim(),
      quoteId: payload.quoteId || null,
      items
    };

    // Deduct stock
    for (const item of items) {
      if (!item.productId) continue;
      const prod = state.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, round2(Number(prod.stock || 0) - item.qty));
        addMovement(prod, 'Venta', -item.qty, `Venta ${number}`);
      }
    }

    // Mark linked quote as converted
    if (payload.quoteId) {
      const q = state.quotes.find((x) => x.id === payload.quoteId);
      if (q) {
        q.status = 'Convertida';
        q.convertedSaleId = sale.id;
      }
    }

    state.sales.unshift(sale);
    emit();
    return sale;
  }

  function voidSale(saleId) {
    const sale = state.sales.find((s) => s.id === saleId);
    if (!sale || sale.status === 'Anulada') return null;
    sale.status = 'Anulada';
    for (const item of sale.items) {
      if (!item.productId) continue;
      const prod = state.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = round2(Number(prod.stock || 0) + Number(item.qty || 0));
        addMovement(prod, 'Anulación venta', Number(item.qty || 0), `Devolución ${sale.number}`);
      }
    }
    emit();
    return sale;
  }

  function upsertQuote(payload) {
    const items = (payload.items || []).map((i) => ({
      productId: i.productId || null,
      name: i.name,
      sku: i.sku || '',
      qty: Number(i.qty || 1),
      unitPrice: Number(i.unitPrice || 0),
      cost: Number(i.cost || 0),
      taxable: i.taxable !== false
    }));
    const applyItbis = Boolean(payload.applyItbis);
    const itbisRate = Number(payload.itbisRate ?? state.settings.itbisRate);
    const totals = computeTotals(items, applyItbis, itbisRate, payload.discount || 0);

    if (payload.id) {
      const idx = state.quotes.findIndex((q) => q.id === payload.id);
      if (idx >= 0) {
        const updated = {
          ...state.quotes[idx],
          validUntil: payload.validUntil || state.quotes[idx].validUntil,
          customerName: (payload.customerName || '').trim() || 'Cliente',
          customerPhone: (payload.customerPhone || '').trim(),
          customerDoc: (payload.customerDoc || '').trim(),
          applyItbis,
          itbisRate,
          ...totals,
          status: payload.status || state.quotes[idx].status,
          note: (payload.note || '').trim(),
          items
        };
        state.quotes[idx] = updated;
        emit();
        return updated;
      }
    }

    const created = {
      id: generateId('quote'),
      number: nextNumber('quote'),
      date: new Date().toISOString(),
      validUntil: payload.validUntil || daysFromNowDate(15),
      customerName: (payload.customerName || '').trim() || 'Cliente',
      customerPhone: (payload.customerPhone || '').trim(),
      customerDoc: (payload.customerDoc || '').trim(),
      applyItbis,
      itbisRate,
      ...totals,
      status: 'Pendiente',
      note: (payload.note || '').trim(),
      convertedSaleId: null,
      items
    };
    state.quotes.unshift(created);
    emit();
    return created;
  }

  function updateQuoteStatus(id, status) {
    const q = state.quotes.find((x) => x.id === id);
    if (!q) return null;
    q.status = status;
    emit();
    return q;
  }

  function deleteQuote(id) {
    state.quotes = state.quotes.filter((q) => q.id !== id);
    emit();
  }

  function updateSettings(partial) {
    state.settings = { ...state.settings, ...partial };
    emit();
  }

  function exportBackupJson() {
    return JSON.stringify(state, null, 2);
  }

  function importBackupJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.products)) {
      throw new Error('Archivo de respaldo inválido.');
    }
    state = {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      counters: { invoice: 0, quote: 0, ...(parsed.counters || {}) },
      products: parsed.products,
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
      movements: Array.isArray(parsed.movements) ? parsed.movements : []
    };
    emit();
  }

  function resetSeedData() {
    state = createSeedData();
    emit();
  }

  function clearAllData() {
    state = {
      settings: { ...state.settings },
      counters: { invoice: 0, quote: 0 },
      products: [],
      sales: [],
      quotes: [],
      movements: []
    };
    emit();
  }

  function exportInventoryCsv() {
    const headers = ['SKU', 'Código QR', 'Nombre', 'Categoría', 'Unidad', 'Costo', 'Precio Venta', 'Stock', 'Stock Mínimo', 'ITBIS'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = state.products.map((p) =>
      [p.sku, p.qrCode, p.name, p.category, p.unit, p.cost, p.price, p.stock, p.minStock, p.taxable ? 'Sí' : 'No']
        .map(esc)
        .join(',')
    );
    return '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\r\n');
  }

  function getLowStockProducts() {
    return state.products.filter((p) => Number(p.stock || 0) <= Number(p.minStock || 0));
  }

  function getCategories() {
    const set = new Set(state.products.map((p) => p.category || 'General'));
    return ['Todas', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))];
  }

  // Request persistent storage automatically so the browser keeps data on device
  ensurePersistentStorage();

  global.VentasStore = {
    getState,
    subscribe,
    round2,
    computeTotals,
    formatMoney,
    formatDateTime,
    formatDate,
    findProductByCode,
    generateSku,
    upsertProduct,
    deleteProduct,
    adjustStock,
    createSale,
    voidSale,
    upsertQuote,
    updateQuoteStatus,
    deleteQuote,
    updateSettings,
    exportBackupJson,
    importBackupJson,
    resetSeedData,
    clearAllData,
    exportInventoryCsv,
    getLowStockProducts,
    getCategories,
    ensurePersistentStorage,
    getStorageInfo,
    restoreFromIdbMirror
  };
})(window);
