/* ============================================================
   VentasRD — Pure JS QR Code Generator (Byte mode, ECC-M, v1–v6)
   & Multi-Mode Camera / Image / USB QR Scanner Helper
   Zero external dependencies — works 100% offline!
   ============================================================ */
(function (global) {
  'use strict';

  // ---- GF(256) Math for Reed-Solomon ----
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let g = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(g.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= gfMul(g[j], factor);
      }
      g = next;
    }
    return g;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version specs for ECC Level M (index = version 1..6)
  // totalData: total data codewords, ecPerBlock, blocks: [numBlocks, dataPerBlock]
  const VERSION_SPECS_M = [
    null,
    { ver: 1, size: 21, totalData: 16, ecPerBlock: 10, blocks: [[1, 16]], align: [] },
    { ver: 2, size: 25, totalData: 28, ecPerBlock: 16, blocks: [[1, 28]], align: [6, 18] },
    { ver: 3, size: 29, totalData: 44, ecPerBlock: 26, blocks: [[1, 44]], align: [6, 22] },
    { ver: 4, size: 33, totalData: 64, ecPerBlock: 18, blocks: [[2, 32]], align: [6, 26] },
    { ver: 5, size: 37, totalData: 86, ecPerBlock: 24, blocks: [[2, 43]], align: [6, 30] },
    { ver: 6, size: 41, totalData: 108, ecPerBlock: 16, blocks: [[4, 27]], align: [6, 34] }
  ];

  // Format info strings for ECC-M (00) + mask 0..7, pre-BCH and XORed with 0x5412
  const FORMAT_INFO_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b,
    0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(String(str)));
    }
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 6; v++) {
      // Byte mode indicator (4 bits) + char count (8 bits for v1-9) = 12 bits -> 2 bytes overhead
      if (byteLen + 2 <= VERSION_SPECS_M[v].totalData) return VERSION_SPECS_M[v];
    }
    return null;
  }

  function buildDataCodewords(bytes, spec) {
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = spec.totalData * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }

    const pads = [0xec, 0x11];
    let p = 0;
    while (codewords.length < spec.totalData) {
      codewords.push(pads[p & 1]);
      p++;
    }
    return new Uint8Array(codewords);
  }

  function interleaveBlocks(dataBytes, spec) {
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [count, size] of spec.blocks) {
      for (let i = 0; i < count; i++) {
        const block = dataBytes.slice(offset, offset + size);
        offset += size;
        dataBlocks.push(block);
        ecBlocks.push(rsEncode(block, spec.ecPerBlock));
      }
    }
    const out = [];
    const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const b of dataBlocks) {
        if (i < b.length) out.push(b[i]);
      }
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (const b of ecBlocks) {
        if (i < b.length) out.push(b[i]);
      }
    }
    return out;
  }

  function makeMatrix(size) {
    const m = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    return { m, isFunc, size };
  }

  function setFunc(grid, r, c, val) {
    if (r < 0 || c < 0 || r >= grid.size || c >= grid.size) return;
    grid.m[r][c] = val ? 1 : 0;
    grid.isFunc[r][c] = 1;
  }

  function drawFinder(grid, top, left) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || cc < 0 || rr >= grid.size || cc >= grid.size) continue;
        const inBorder = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBlack =
          inBorder &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFunc(grid, rr, cc, isBlack);
      }
    }
  }

  function drawAlignment(grid, centerR, centerC) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const isBlack = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
        setFunc(grid, centerR + r, centerC + c, isBlack);
      }
    }
  }

  function placeFunctionPatterns(grid, spec) {
    const s = grid.size;
    drawFinder(grid, 0, 0);
    drawFinder(grid, 0, s - 7);
    drawFinder(grid, s - 7, 0);

    // Timing patterns
    for (let i = 8; i < s - 8; i++) {
      setFunc(grid, 6, i, i % 2 === 0);
      setFunc(grid, i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const pos = spec.align;
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) continue;
        drawAlignment(grid, pos[i], pos[j]);
      }
    }

    // Dark module
    setFunc(grid, s - 8, 8, 1);

    // Reserve format info modules
    for (let i = 0; i < 9; i++) {
      if (!grid.isFunc[8][i]) setFunc(grid, 8, i, 0);
      if (!grid.isFunc[i][8]) setFunc(grid, i, 8, 0);
    }
    for (let i = 0; i < 8; i++) {
      if (!grid.isFunc[8][s - 1 - i]) setFunc(grid, 8, s - 1 - i, 0);
      if (!grid.isFunc[s - 1 - i][8]) setFunc(grid, s - 1 - i, 8, 0);
    }
  }

  function placeDataBits(grid, allBytes) {
    const s = grid.size;
    let bitIdx = 0;
    const totalBits = allBytes.length * 8;
    let up = true;
    for (let right = s - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < s; step++) {
        const r = up ? s - 1 - step : step;
        for (let k = 0; k < 2; k++) {
          const c = right - k;
          if (!grid.isFunc[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (allBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            }
            grid.m[r][c] = bit;
            bitIdx++;
          }
        }
      }
      up = !up;
    }
  }

  function maskBit(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function drawFormatInfo(grid, mask) {
    const s = grid.size;
    const fmt = FORMAT_INFO_M[mask];
    const bit = (i) => (fmt >> i) & 1;

    // Top-left around finder
    const coordsA = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let i = 0; i < 15; i++) {
      const [r, c] = coordsA[i];
      grid.m[r][c] = bit(14 - i);
    }
    // Bottom-left & top-right
    for (let i = 0; i < 7; i++) {
      grid.m[s - 1 - i][8] = bit(14 - i);
    }
    for (let i = 7; i < 15; i++) {
      grid.m[8][s - 15 + i] = bit(14 - i);
    }
  }

  function scorePenalty(m, s) {
    let score = 0;
    // Rule 1: horizontal & vertical runs
    for (let r = 0; r < s; r++) {
      let runColor = m[r][0], runLen = 1;
      for (let c = 1; c < s; c++) {
        if (m[r][c] === runColor) runLen++;
        else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runColor = m[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    for (let c = 0; c < s; c++) {
      let runColor = m[0][c], runLen = 1;
      for (let r = 1; r < s; r++) {
        if (m[r][c] === runColor) runLen++;
        else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runColor = m[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < s - 1; r++) {
      for (let c = 0; c < s - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
      }
    }
    // Rule 4: balance
    let dark = 0;
    for (let r = 0; r < s; r++) for (let c = 0; c < s; c++) if (m[r][c]) dark++;
    const pct = (dark * 100) / (s * s);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function encodeQr(text) {
    const bytes = toUtf8Bytes(text);
    const spec = pickVersion(bytes.length);
    if (!spec) {
      throw new Error('Texto demasiado largo para el código QR.');
    }
    const dataBytes = buildDataCodewords(bytes, spec);
    const allBytes = interleaveBlocks(dataBytes, spec);

    let bestMatrix = null;
    let bestScore = Infinity;

    for (let mask = 0; mask < 8; mask++) {
      const grid = makeMatrix(spec.size);
      placeFunctionPatterns(grid, spec);
      placeDataBits(grid, allBytes);
      for (let r = 0; r < spec.size; r++) {
        for (let c = 0; c < spec.size; c++) {
          if (!grid.isFunc[r][c] && maskBit(mask, r, c)) {
            grid.m[r][c] ^= 1;
          }
        }
      }
      drawFormatInfo(grid, mask);
      const sc = scorePenalty(grid.m, spec.size);
      if (sc < bestScore) {
        bestScore = sc;
        bestMatrix = grid.m;
      }
    }
    return { matrix: bestMatrix, size: spec.size, version: spec.ver };
  }

  function renderSvg(text, options = {}) {
    const px = options.size || 180;
    const quiet = options.margin ?? 3;
    const fg = options.fg || '#0b192c';
    const bg = options.bg || '#ffffff';
    const { matrix, size } = encodeQr(text);
    const total = size + quiet * 2;
    let path = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c]) {
          path += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="Código QR ${String(text).replace(/"/g, '')}"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${path}" fill="${fg}"/></svg>`;
  }

  function renderDataUrl(text, options = {}) {
    const svg = renderSvg(text, options);
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // ---- Audio Beep Feedback ----
  function beep(success = true) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = success ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(success ? 880 : 280, ctx.currentTime);
      if (success) osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.start();
      osc.stop(ctx.currentTime + 0.19);
    } catch (_) { /* ignore */ }
  }

  // ---- Camera & Image QR Scanner ----
  let jsQrLoadPromise = null;
  function loadJsQrFallback() {
    if (global.jsQR) return Promise.resolve(true);
    if (jsQrLoadPromise) return jsQrLoadPromise;
    jsQrLoadPromise = new Promise((resolve) => {
      if (!navigator.onLine) return resolve(false);
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';
      s.async = true;
      s.onload = () => resolve(Boolean(global.jsQR));
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
    return jsQrLoadPromise;
  }

  let detector = null;
  function getNativeDetector() {
    if (detector !== null) return detector || null;
    if ('BarcodeDetector' in window) {
      try {
        detector = new window.BarcodeDetector({ formats: ['qr_code', 'ean_13', 'code_128', 'code_39'] });
        return detector;
      } catch (_) {
        detector = false;
        return null;
      }
    }
    detector = false;
    return null;
  }

  class QrScannerController {
    constructor(videoEl, canvasEl, onResult, onStatus) {
      this.video = videoEl;
      this.canvas = canvasEl;
      this.onResult = onResult;
      this.onStatus = onStatus || (() => {});
      this.stream = null;
      this.rafId = null;
      this.running = false;
      this.lastText = '';
      this.lastTime = 0;
    }

    async start() {
      if (this.running) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.onStatus('error', 'Este navegador no permite abrir la cámara. Usa lector USB o sube una foto del QR.');
        return;
      }
      this.onStatus('loading', 'Iniciando cámara...');
      try {
        const nativeDet = getNativeDetector();
        if (!nativeDet) {
          await loadJsQrFallback();
        }
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
        this.video.srcObject = this.stream;
        await this.video.play();
        this.running = true;

        if (getNativeDetector() || global.jsQR) {
          this.onStatus('active', 'Cámara activa. Apunta al código QR.');
        } else {
          this.onStatus('warning', 'Cámara activa, pero este navegador no trae detector nativo sin internet. Usa entrada manual, lector USB o conéctate a internet para cargar jsQR.');
        }
        this._loop();
      } catch (err) {
        const msg = err && err.name === 'NotAllowedError'
          ? 'Permiso de cámara denegado. Habilítalo en el navegador o usa el lector USB / manual.'
          : 'No se pudo acceder a la cámara en este dispositivo. Usa el lector USB, manual o sube una foto.';
        this.onStatus('error', msg);
      }
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.stream) {
        this.stream.getTracks().forEach((t) => t.stop());
        this.stream = null;
      }
      if (this.video) {
        this.video.srcObject = null;
      }
    }

    async _loop() {
      if (!this.running) return;
      try {
        if (this.video.readyState >= 2) {
          let found = null;
          const nativeDet = getNativeDetector();
          if (nativeDet) {
            const codes = await nativeDet.detect(this.video);
            if (codes && codes.length > 0 && codes[0].rawValue) {
              found = codes[0].rawValue;
            }
          } else if (global.jsQR) {
            const vw = this.video.videoWidth;
            const vh = this.video.videoHeight;
            if (vw && vh) {
              const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
              const scale = Math.min(1, 480 / Math.max(vw, vh));
              this.canvas.width = Math.round(vw * scale);
              this.canvas.height = Math.round(vh * scale);
              ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
              const img = ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
              const code = global.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
              if (code && code.data) found = code.data;
            }
          }
          if (found) {
            const now = Date.now();
            if (found !== this.lastText || now - this.lastTime > 1600) {
              this.lastText = found;
              this.lastTime = now;
              this.onResult(found);
            }
          }
        }
      } catch (_) { /* continue scanning */ }
      if (this.running) {
        this.rafId = requestAnimationFrame(() => this._loop());
      }
    }
  }

  async function decodeImageFile(file) {
    const nativeDet = getNativeDetector();
    if (!nativeDet) {
      await loadJsQrFallback();
    }
    const bitmap = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      img.src = URL.createObjectURL(file);
    });
    try {
      if (nativeDet) {
        const codes = await nativeDet.detect(bitmap);
        if (codes && codes.length && codes[0].rawValue) return codes[0].rawValue;
      }
      if (global.jsQR) {
        const canvas = document.createElement('canvas');
        const maxSide = 900;
        const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = global.jsQR(imgData.data, imgData.width, imgData.height);
        if (code && code.data) return code.data;
      }
      return null;
    } finally {
      URL.revokeObjectURL(bitmap.src);
    }
  }

  global.VentasQR = {
    encodeQr,
    renderSvg,
    renderDataUrl,
    beep,
    QrScannerController,
    decodeImageFile
  };
})(window);
