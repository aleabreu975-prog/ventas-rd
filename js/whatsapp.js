/* ============================================================
   VentasRD — WhatsApp Formatting & Share Helpers (RD +1 809/829/849)
   ============================================================ */
(function (global) {
  'use strict';

  function normalizePhoneRD(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 10 && /^(809|829|849)/.test(digits)) {
      return '1' + digits;
    }
    if (digits.length === 11 && digits.startsWith('1')) {
      return digits;
    }
    return digits;
  }

  function buildWhatsAppUrl(phone, text) {
    const cleanPhone = normalizePhoneRD(phone);
    const encoded = encodeURIComponent(text);
    return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  function openWhatsApp(phone, text) {
    const url = buildWhatsAppUrl(phone, text);
    window.open(url, '_blank', 'noopener,noreferrer');
    return url;
  }

  async function shareOrWhatsApp(phone, title, text) {
    if (phone) {
      return openWhatsApp(phone, text);
    }
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return 'shared';
      } catch (e) {
        if (e && e.name === 'AbortError') return 'cancelled';
      }
    }
    return openWhatsApp('', text);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }

  function lineDivider() {
    return '──────────────────────';
  }

  function formatSaleMessage(sale, settings) {
    const fmt = (n) => global.VentasStore.formatMoney(n, settings.currency);
    const lines = [
      `🇩🇴 *${settings.businessName}*`,
      settings.slogan ? `_${settings.slogan}_` : null,
      settings.rnc ? `RNC: ${settings.rnc}` : null,
      settings.phone ? `Tel/WA: ${settings.phone}` : null,
      lineDivider(),
      `*COMPROBANTE DE VENTA*`,
      `No.: *${sale.number}*`,
      `Fecha: ${global.VentasStore.formatDateTime(sale.date)}`,
      `Cliente: ${sale.customerName}`,
      sale.customerDoc ? `RNC/Cédula: ${sale.customerDoc}` : null,
      lineDivider(),
      '*DETALLE:*'
    ].filter(Boolean);

    for (const item of sale.items) {
      const sub = item.qty * item.unitPrice;
      lines.push(`• ${item.qty} × ${item.name}`);
      lines.push(`   ${fmt(item.unitPrice)} c/u = *${fmt(sub)}*`);
    }

    lines.push(lineDivider());
    lines.push(`Subtotal: ${fmt(sale.subtotal)}`);
    if (sale.discount > 0) lines.push(`Descuento: -${fmt(sale.discount)}`);
    if (sale.applyItbis) lines.push(`ITBIS (${sale.itbisRate}%): ${fmt(sale.tax)}`);
    lines.push(`*TOTAL: ${fmt(sale.total)}*`);
    lines.push(`Método de pago: ${sale.paymentMethod}`);
    if (sale.paymentMethod === 'Efectivo' && sale.amountReceived > 0) {
      lines.push(`Recibido: ${fmt(sale.amountReceived)}`);
      lines.push(`Devuelta: ${fmt(sale.change)}`);
    }
    if (sale.note) {
      lines.push(`Nota: ${sale.note}`);
    }
    lines.push(lineDivider());
    lines.push(settings.receiptFooter || '¡Gracias por su compra!');
    return lines.join('\n');
  }

  function formatQuoteMessage(quote, settings) {
    const fmt = (n) => global.VentasStore.formatMoney(n, settings.currency);
    const lines = [
      `🇩🇴 *${settings.businessName}*`,
      settings.slogan ? `_${settings.slogan}_` : null,
      settings.rnc ? `RNC: ${settings.rnc}` : null,
      settings.phone ? `Tel/WA: ${settings.phone}` : null,
      lineDivider(),
      `*COTIZACIÓN #${quote.number}*`,
      `Fecha: ${global.VentasStore.formatDateTime(quote.date)}`,
      `Válida hasta: *${global.VentasStore.formatDate(quote.validUntil)}*`,
      `Cliente: ${quote.customerName}`,
      quote.customerDoc ? `RNC/Cédula: ${quote.customerDoc}` : null,
      lineDivider(),
      '*ARTÍCULOS COTIZADOS:*'
    ].filter(Boolean);

    for (const item of quote.items) {
      const sub = item.qty * item.unitPrice;
      lines.push(`• ${item.qty} × ${item.name}`);
      lines.push(`   ${fmt(item.unitPrice)} c/u = *${fmt(sub)}*`);
    }

    lines.push(lineDivider());
    lines.push(`Subtotal: ${fmt(quote.subtotal)}`);
    if (quote.discount > 0) lines.push(`Descuento: -${fmt(quote.discount)}`);
    if (quote.applyItbis) lines.push(`ITBIS (${quote.itbisRate}%): ${fmt(quote.tax)}`);
    lines.push(`*TOTAL COTIZADO: ${fmt(quote.total)}*`);
    if (quote.note) {
      lines.push('');
      lines.push(`Condiciones / Notas: ${quote.note}`);
    }
    lines.push(lineDivider());
    lines.push('Quedamos atentos para confirmar su pedido. ¡Gracias por preferirnos!');
    return lines.join('\n');
  }

  function formatProductMessage(product, settings) {
    const fmt = (n) => global.VentasStore.formatMoney(n, settings.currency);
    return [
      `🇩🇴 *${settings.businessName}*`,
      `*${product.name}*`,
      `Categoría: ${product.category}`,
      `Precio: *${fmt(product.price)}* / ${product.unit}`,
      `Código / SKU: ${product.sku}`,
      product.stock > 0 ? `Disponibilidad: En stock (${product.stock} ${product.unit})` : 'Disponibilidad: Agotado',
      product.taxable ? `(+ ITBIS ${settings.itbisRate}% si aplica)` : '(Exento de ITBIS)',
      settings.phone ? `\nPedidos al WhatsApp: ${settings.phone}` : ''
    ].filter(Boolean).join('\n');
  }

  function formatLowStockMessage(lowProducts, settings) {
    const lines = [
      `🇩🇴 *${settings.businessName}*`,
      `*ALERTA DE INVENTARIO BAJO*`,
      `Fecha: ${global.VentasStore.formatDateTime(new Date().toISOString())}`,
      lineDivider()
    ];
    if (!lowProducts.length) {
      lines.push('✅ Todo el inventario está por encima del mínimo.');
    } else {
      for (const p of lowProducts) {
        lines.push(`⚠️ *${p.name}* (${p.sku})`);
        lines.push(`   Actual: ${p.stock} ${p.unit} | Mínimo: ${p.minStock}`);
      }
      lines.push(lineDivider());
      lines.push(`Total productos por reponer: *${lowProducts.length}*`);
    }
    return lines.join('\n');
  }

  function formatDailySummaryMessage(salesToday, settings) {
    const fmt = (n) => global.VentasStore.formatMoney(n, settings.currency);
    const active = salesToday.filter((s) => s.status !== 'Anulada');
    const total = active.reduce((acc, s) => acc + Number(s.total || 0), 0);
    const byMethod = {};
    for (const s of active) {
      byMethod[s.paymentMethod] = (byMethod[s.paymentMethod] || 0) + Number(s.total || 0);
    }
    const lines = [
      `🇩🇴 *${settings.businessName}*`,
      `*RESUMEN DE VENTAS DEL DÍA*`,
      `Fecha: ${global.VentasStore.formatDate(new Date().toISOString())}`,
      lineDivider(),
      `Ventas realizadas: *${active.length}*`,
      `Total vendido: *${fmt(total)}*`
    ];
    const methods = Object.keys(byMethod);
    if (methods.length) {
      lines.push('', '*Por método de pago:*');
      methods.forEach((m) => lines.push(`• ${m}: ${fmt(byMethod[m])}`));
    }
    lines.push(lineDivider());
    lines.push('Generado con VentasRD');
    return lines.join('\n');
  }

  global.VentasWhatsApp = {
    normalizePhoneRD,
    buildWhatsAppUrl,
    openWhatsApp,
    shareOrWhatsApp,
    copyText,
    formatSaleMessage,
    formatQuoteMessage,
    formatProductMessage,
    formatLowStockMessage,
    formatDailySummaryMessage
  };
})(window);
