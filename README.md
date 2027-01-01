# VentasRD — Aplicación de Ventas, Inventario, Cotizaciones, QR y WhatsApp

Aplicación web instalable (**PWA**) diseñada para negocios en República Dominicana (**RD$**, **ITBIS 18%**, números WhatsApp **+1 809 / 829 / 849**), con el **icono de la bandera dominicana**.

No requiere Node.js ni instalación compleja: funciona directamente en el navegador y guarda los datos localmente en el dispositivo.

## Módulos incluidos

1. **Resumen (Dashboard):** ventas del día y del mes, cotizaciones pendientes, valor del inventario, gráfica de los últimos 7 días, alertas de stock bajo y ventas recientes.
2. **Punto de Venta (POS):** búsqueda rápida, categorías, carrito con cálculo automático de descuento e ITBIS (18% configurable), método de pago, calculadora de devuelta para efectivo y generación de comprobante imprimible / PDF.
3. **Escáner de Códigos QR:**
   - **Modo Cobrar / Vender:** escanea productos para agregarlos directo al carrito.
   - **Modo Agregar / Reponer Inventario:** suma stock al producto escaneado o permite crear uno nuevo si el código no existe.
   - Compatible con cámara en vivo, subida de foto QR, lector USB/Bluetooth y entrada manual.
4. **Inventario:** alta, edición y eliminación de productos, historial de movimientos, filtro de stock bajo, exportación a CSV (Excel) y **hoja de etiquetas QR imprimibles**.
5. **Cotizaciones:** creación y edición con fecha de validez, notas, envío directo por **WhatsApp**, impresión/PDF y botón **Convertir a Venta**.
6. **Historial de Ventas:** comprobantes emitidos, ganancia estimada, reenvío por WhatsApp y anulación (devuelve automáticamente el stock).
7. **Ajustes y Respaldo:** datos del negocio, RNC, teléfono, moneda, tasa ITBIS, prefijos, respaldo/restauración en JSON.

## Cómo abrirla

- **Opción portable (1 solo archivo, USB / sin carpetas):** copia y abre **`VentasRD-Portable.html`** en cualquier PC o celular. Todo (estilos, icono de la bandera dominicana, generador QR y lógica) va incluido en ese único archivo.
- **Opción rápida (carpeta completa):** haz doble clic en `index.html`.
- **Recomendada (con instalación PWA y cámara en móvil/PC):** sirve la carpeta con un servidor HTTPS o `localhost`, por ejemplo publicándola gratis en Netlify / GitHub Pages / Vercel, o con una extensión como *Live Server*.

## Datos en el dispositivo y respaldo USB

- La aplicación guarda automáticamente en el dispositivo usando `localStorage`, crea una **copia espejo en `IndexedDB`** y solicita almacenamiento persistente (`navigator.storage.persist()`) para proteger tu información.
- Desde **Ajustes → Portabilidad y Datos en el Dispositivo** puedes **vincular un archivo `.json` en tu PC o memoria USB** (Chrome/Edge) para que cada venta, cotización o ajuste de stock se auto-guarde también en ese archivo, o descargar/restaurar respaldos manualmente.

## Estructura del proyecto

- `index.html` — Interfaz principal
- `styles.css` — Estilos modernos inspirados en la bandera dominicana
- `manifest.webmanifest` / `sw.js` — Configuración PWA y modo sin conexión
- `icons/` — Icono de la bandera dominicana en SVG y PNG (180, 192 y 512 px)
- `js/store.js` — Base de datos local (`localStorage`), cálculos, respaldos y CSV
- `js/whatsapp.js` — Formateo de mensajes y enlaces directos a WhatsApp RD
- `js/qr.js` — Generador QR puro en JS (funciona 100% sin internet) y controlador de cámara/lector
- `js/app.js` — Lógica completa de vistas, modales e impresión
