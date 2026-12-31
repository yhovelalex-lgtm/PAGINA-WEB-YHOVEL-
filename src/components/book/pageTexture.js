/**
 * High-resolution procedural Canvas 2D page & cover renderer for the 3D book.
 * Renders warm monograph paper (#F3F2EE), deep ink (#111111), subtle spine
 * gutter shading, sharp architectural drawings, and clean vector diagrams.
 */

export const PAGE_WIDTH = 1024;
export const PAGE_HEIGHT = 1320;

const PAPER = '#F3F2EE';
const PAPER_ALT = '#ECEAE3';
const INK = '#111111';
const INK_MUTED = '#52524E';
const RULE = '#D4D1C8';
const ACCENT = '#B86228';

const SANS = '"Inter Tight", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const BODY = '"Inter", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace';

const imageCache = new Map();

export function loadImageCached(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise(resolve => {
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
  if (!text) return y;
  const words = String(text).split(/\s+/);
  let line = '';
  let drawn = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      drawn++;
      if (drawn >= maxLines) {
        ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawPaperBase(ctx, side = 'right') {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Subtle natural fiber warmth (deterministic lightweight grain lines)
  ctx.fillStyle = 'rgba(17,17,17,0.012)';
  for (let y = 0; y < PAGE_HEIGHT; y += 6) {
    ctx.fillRect(0, y, PAGE_WIDTH, 1);
  }

  // Spine gutter shadow for realistic bound depth
  const grad = side === 'left'
    ? ctx.createLinearGradient(PAGE_WIDTH - 130, 0, PAGE_WIDTH, 0)
    : ctx.createLinearGradient(0, 0, 130, 0);
  if (side === 'left') {
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.75, 'rgba(0,0,0,0.045)');
    grad.addColorStop(1, 'rgba(0,0,0,0.16)');
  } else {
    grad.addColorStop(0, 'rgba(0,0,0,0.16)');
    grad.addColorStop(0.25, 'rgba(0,0,0,0.045)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Subtle page border frame hairlines
  ctx.strokeStyle = 'rgba(17,17,17,0.07)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, PAGE_WIDTH - 2, PAGE_HEIGHT - 2);
}

function drawRunningHeader(ctx, leftText, rightText) {
  const pad = 74;
  ctx.fillStyle = INK_MUTED;
  ctx.font = `500 18px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(leftText.toUpperCase(), pad, 56);
  ctx.textAlign = 'right';
  ctx.fillText(rightText.toUpperCase(), PAGE_WIDTH - pad, 56);
  ctx.textAlign = 'left';

  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, 92);
  ctx.lineTo(PAGE_WIDTH - pad, 92);
  ctx.stroke();
}

function drawRunningFooter(ctx, leftText, pageNum) {
  const pad = 74;
  const y = PAGE_HEIGHT - 68;
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, y - 22);
  ctx.lineTo(PAGE_WIDTH - pad, y - 22);
  ctx.stroke();

  ctx.fillStyle = INK_MUTED;
  ctx.font = `400 17px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(leftText, pad, y);
  ctx.textAlign = 'right';
  ctx.fillText(pageNum, PAGE_WIDTH - pad, y);
  ctx.textAlign = 'left';
}

function drawFittedImage(ctx, img, x, y, w, h, mode = 'contain', label = '') {
  // Architectural paper mat behind drawing
  ctx.fillStyle = mode === 'contain' ? '#FFFFFF' : '#18181A';
  ctx.fillRect(x, y, w, h);

  if (img && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;
    let dw = w;
    let dh = h;
    let dx = x;
    let dy = y;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (mode === 'cover') {
      if (ir > br) {
        sw = img.naturalHeight * br;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / br;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    } else {
      const innerPad = 12;
      const aw = w - innerPad * 2;
      const ah = h - innerPad * 2;
      const abr = aw / ah;
      if (ir > abr) {
        dw = aw;
        dh = aw / ir;
      } else {
        dh = ah;
        dw = ah * ir;
      }
      dx = x + (w - dw) / 2;
      dy = y + (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    }
  } else {
    // Technical blueprint grid fallback while image loads
    ctx.strokeStyle = 'rgba(17,17,17,0.08)';
    ctx.lineWidth = 1;
    for (let gx = x + 32; gx < x + w; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y + 32; gy < y + h; gy += 32) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = 'rgba(17,17,17,0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  if (label) {
    ctx.fillStyle = INK_MUTED;
    ctx.font = `500 16px ${MONO}`;
    ctx.textBaseline = 'top';
    ctx.fillText(label, x, y + h + 12);
  }
}

function drawModulAiDiagram(ctx, x, y, w, h) {
  ctx.fillStyle = '#141518';
  ctx.fillRect(x, y, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(243,242,238,0.08)';
  ctx.lineWidth = 1;
  for (let gx = x + 40; gx < x + w; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y + 40; gy < y + h; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // Isometric modular housing blocks
  const cx = x + w * 0.5;
  const cy = y + h * 0.56;
  const drawIsoBox = (ox, oy, bw, bd, bh, fillTop, fillLeft, fillRight) => {
    const px = cx + ox;
    const py = cy + oy;
    const dx1 = bw * 0.866;
    const dy1 = bw * 0.5;
    const dx2 = -bd * 0.866;
    const dy2 = bd * 0.5;

    // Top face
    ctx.beginPath();
    ctx.moveTo(px, py - bh);
    ctx.lineTo(px + dx1, py + dy1 - bh);
    ctx.lineTo(px + dx1 + dx2, py + dy1 + dy2 - bh);
    ctx.lineTo(px + dx2, py + dy2 - bh);
    ctx.closePath();
    ctx.fillStyle = fillTop;
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,242,238,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Left face
    ctx.beginPath();
    ctx.moveTo(px + dx2, py + dy2 - bh);
    ctx.lineTo(px + dx1 + dx2, py + dy1 + dy2 - bh);
    ctx.lineTo(px + dx1 + dx2, py + dy1 + dy2);
    ctx.lineTo(px + dx2, py + dy2);
    ctx.closePath();
    ctx.fillStyle = fillLeft;
    ctx.fill();
    ctx.stroke();

    // Right face
    ctx.beginPath();
    ctx.moveTo(px + dx1, py + dy1 - bh);
    ctx.lineTo(px + dx1 + dx2, py + dy1 + dy2 - bh);
    ctx.lineTo(px + dx1 + dx2, py + dy1 + dy2);
    ctx.lineTo(px + dx1, py + dy1);
    ctx.closePath();
    ctx.fillStyle = fillRight;
    ctx.fill();
    ctx.stroke();
  };

  drawIsoBox(-120, 10, 115, 115, 86, '#2A2C32', '#1C1E22', '#23252B');
  drawIsoBox(5, 10, 115, 115, 86, '#34363D', '#22242A', '#2B2D34');
  drawIsoBox(-58, -78, 120, 96, 82, '#E6E2D8', '#C8C3B8', '#B3AEA2');
  drawIsoBox(68, -42, 74, 74, 52, '#C8763C', '#9E5828', '#7F441E');

  // Technical annotations
  ctx.fillStyle = 'rgba(243,242,238,0.72)';
  ctx.font = `500 17px ${MONO}`;
  ctx.fillText('MODULAR_GRID // 3.60 × 3.60 M', x + 28, y + 30);
  ctx.fillText('GENERATIVE LAYOUT ENGINE', x + 28, y + h - 38);
}

function drawArquiFacilDiagram(ctx, x, y, w, h) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(17,17,17,0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  // Adjacency bubble & matrix diagram
  const nodes = [
    { label: 'INGRESO', x: x + w * 0.22, y: y + h * 0.3, r: 44, fill: '#111111', fg: '#F3F2EE' },
    { label: 'SOCIAL', x: x + w * 0.52, y: y + h * 0.28, r: 58, fill: '#B86228', fg: '#FFFFFF' },
    { label: 'SERVICIO', x: x + w * 0.8, y: y + h * 0.36, r: 46, fill: '#E5E2D9', fg: '#111111' },
    { label: 'PRIVADO', x: x + w * 0.56, y: y + h * 0.72, r: 56, fill: '#222224', fg: '#F3F2EE' },
    { label: 'PATIO', x: x + w * 0.24, y: y + h * 0.72, r: 44, fill: '#F3F2EE', fg: '#111111' },
  ];

  const links = [[0, 1], [1, 2], [1, 3], [1, 4], [0, 4], [3, 4]];
  ctx.strokeStyle = 'rgba(17,17,17,0.35)';
  ctx.lineWidth = 2.5;
  for (const [a, b] of links) {
    ctx.beginPath();
    ctx.moveTo(nodes[a].x, nodes[a].y);
    ctx.lineTo(nodes[b].x, nodes[b].y);
    ctx.stroke();
  }

  for (const n of nodes) {
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle = n.fill;
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = n.fg;
    ctx.font = `600 16px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n.label, n.x, n.y);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.fillStyle = INK_MUTED;
  ctx.font = `500 16px ${MONO}`;
  ctx.fillText('MATRIZ DE RELACIONES · DIAGRAMA FUNCIONAL', x + 26, y + 22);
}

/**
 * Renders the hardcover front board texture (dark architectural linen + title block).
 */
export function renderCoverCanvas(site = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');

  // Deep charcoal bookcloth base
  const bg = ctx.createLinearGradient(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  bg.addColorStop(0, '#1B1C1F');
  bg.addColorStop(0.55, '#131417');
  bg.addColorStop(1, '#0D0E10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Fine bookcloth linen weave texture
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let y = 0; y < PAGE_HEIGHT; y += 4) {
    ctx.fillRect(0, y, PAGE_WIDTH, 1);
  }
  for (let x = 0; x < PAGE_WIDTH; x += 5) {
    ctx.fillRect(x, 0, 1, PAGE_HEIGHT);
  }

  // Spine crease line near left edge
  const crease = ctx.createLinearGradient(42, 0, 74, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.65)');
  crease.addColorStop(0.5, 'rgba(255,255,255,0.07)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(42, 0, 32, PAGE_HEIGHT);

  // Subtle architectural grid frame
  const pad = 112;
  ctx.strokeStyle = 'rgba(243,242,238,0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, 92, PAGE_WIDTH - pad - 76, PAGE_HEIGHT - 184);

  // Top monograph stamp
  ctx.fillStyle = 'rgba(243,242,238,0.72)';
  ctx.font = `500 20px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.fillText('YA®  /  ARQUITECTURA × BIM', pad + 42, 134);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(243,242,238,0.5)';
  ctx.fillText('VOL. 01', PAGE_WIDTH - 118, 134);
  ctx.textAlign = 'left';

  // Decorative architectural crosshair
  const cx = PAGE_WIDTH - 148;
  const cy = 240;
  ctx.strokeStyle = 'rgba(243,242,238,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.moveTo(cx - 40, cy);
  ctx.lineTo(cx + 40, cy);
  ctx.moveTo(cx, cy - 40);
  ctx.lineTo(cx, cy + 40);
  ctx.stroke();

  // Main embossed title
  ctx.fillStyle = '#F3F2EE';
  ctx.font = `700 132px ${SANS}`;
  ctx.fillText('Portafolio', pad + 38, 438);
  ctx.fillStyle = '#D9823B';
  ctx.fillText('.', pad + 38 + ctx.measureText('Portafolio').width + 4, 438);

  // Subtitle
  ctx.fillStyle = 'rgba(243,242,238,0.72)';
  ctx.font = `400 30px ${BODY}`;
  ctx.fillText('Arquitectura, Modelado BIM y Herramientas Digitales', pad + 42, 608);

  // Minimal architectural elevation accent line
  ctx.strokeStyle = 'rgba(217,130,59,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad + 42, 682);
  ctx.lineTo(pad + 220, 682);
  ctx.stroke();

  // Bottom architectural title block (inspired by blueprint / Skylit technical stamp)
  const tbY = PAGE_HEIGHT - 300;
  const tbX = pad + 42;
  const tbW = PAGE_WIDTH - pad - 156;
  ctx.strokeStyle = 'rgba(243,242,238,0.2)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tbX, tbY, tbW, 148);
  ctx.beginPath();
  ctx.moveTo(tbX, tbY + 74);
  ctx.lineTo(tbX + tbW, tbY + 74);
  ctx.moveTo(tbX + tbW * 0.56, tbY);
  ctx.lineTo(tbX + tbW * 0.56, tbY + 148);
  ctx.stroke();

  const author = `${site.name || 'Yhovel Alex'} ${site.surname || 'Merma Ari'}`.toUpperCase();
  ctx.fillStyle = 'rgba(243,242,238,0.45)';
  ctx.font = `500 15px ${MONO}`;
  ctx.fillText('AUTOR', tbX + 18, tbY + 14);
  ctx.fillText('ESPECIALIDAD', tbX + tbW * 0.56 + 18, tbY + 14);
  ctx.fillText('FORMACIÓN', tbX + 18, tbY + 88);
  ctx.fillText('PERIODO', tbX + tbW * 0.56 + 18, tbY + 88);

  ctx.fillStyle = '#F3F2EE';
  ctx.font = `500 21px ${SANS}`;
  ctx.fillText(author, tbX + 18, tbY + 38);
  ctx.fillText('REVIT · DYNAMO · BIM', tbX + tbW * 0.56 + 18, tbY + 38);
  ctx.fillText('UNA PUNO · PERÚ', tbX + 18, tbY + 112);
  ctx.fillText('2024 — 2026', tbX + tbW * 0.56 + 18, tbY + 112);

  return canvas;
}

/**
 * Renders the inside of the front hardcover (dark charcoal endpaper with subtle geometric colophon).
 */
export function renderInsideCoverCanvas(site = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  ctx.strokeStyle = 'rgba(243,242,238,0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, PAGE_WIDTH - 108, PAGE_HEIGHT - 108);

  ctx.fillStyle = 'rgba(243,242,238,0.38)';
  ctx.font = `500 18px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.fillText('EX LIBRIS · MONOGRAFÍA TÉCNICA', 92, 96);

  ctx.fillStyle = 'rgba(243,242,238,0.82)';
  ctx.font = `500 32px ${SANS}`;
  ctx.fillText(`${site.name || 'Yhovel Alex'} ${site.surname || 'Merma Ari'}`, 92, PAGE_HEIGHT - 186);

  ctx.fillStyle = 'rgba(243,242,238,0.48)';
  ctx.font = `400 20px ${MONO}`;
  ctx.fillText('ARQUITECTURA · MODELADO BIM · TECNOLOGÍA', 92, PAGE_HEIGHT - 134);

  return canvas;
}

/**
 * Renders one single page (left or right) of a spread onto a fresh or existing Canvas.
 */
export async function renderPageCanvas(pageSpec, side, pageNumber, hoveredIndex = -1, targetCanvas = null) {
  const canvas = targetCanvas || document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (!pageSpec) {
    drawPaperBase(ctx, side);
    return canvas;
  }

  // Preload images needed by this page
  const singleImg = pageSpec.image?.src ? await loadImageCached(pageSpec.image.src) : null;
  const multiImgs = pageSpec.images?.length
    ? await Promise.all(pageSpec.images.map(im => loadImageCached(im?.src)))
    : [];

  drawPaperBase(ctx, side);
  const pad = 74;
  const contentW = PAGE_WIDTH - pad * 2;
  const pageLabel = String(pageNumber).padStart(2, '0');

  if (pageSpec.kind === 'contents') {
    drawRunningHeader(ctx, pageSpec.eyebrow || 'PORTAFOLIO · VOL. 01', 'ÍNDICE');

    ctx.fillStyle = INK;
    ctx.font = `700 84px ${SANS}`;
    ctx.textBaseline = 'top';
    ctx.fillText(pageSpec.title || 'Contenido', pad, 134);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 25px ${BODY}`;
    ctx.fillText(`${pageSpec.author} · ${pageSpec.role}`, pad, 236);

    const entries = pageSpec.entries || [];
    const startY = 328;
    const rowH = Math.min(108, Math.floor(810 / Math.max(entries.length, 1)));

    entries.forEach((entry, i) => {
      const y = startY + i * rowH;
      const isHovered = i === hoveredIndex;

      if (isHovered) {
        ctx.fillStyle = 'rgba(17,17,17,0.06)';
        ctx.fillRect(pad - 14, y - 10, contentW + 28, rowH - 8);
      }

      ctx.strokeStyle = isHovered ? INK : RULE;
      ctx.lineWidth = isHovered ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(pad, y + rowH - 18);
      ctx.lineTo(PAGE_WIDTH - pad, y + rowH - 18);
      ctx.stroke();

      ctx.fillStyle = isHovered ? ACCENT : INK_MUTED;
      ctx.font = `500 21px ${MONO}`;
      ctx.fillText(`[${entry.code}]`, pad, y + 12);

      ctx.fillStyle = INK;
      ctx.font = `600 30px ${SANS}`;
      ctx.fillText(entry.title, pad + 86, y + 6);

      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 17px ${MONO}`;
      ctx.textAlign = 'right';
      ctx.fillText(isHovered ? `${entry.category}  →` : entry.category, PAGE_WIDTH - pad, y + 14);
      ctx.textAlign = 'left';
    });

    drawRunningFooter(ctx, pageSpec.footer || 'Haz clic en un proyecto para saltar', pageLabel);
    return canvas;
  }

  if (pageSpec.kind === 'feature-cover') {
    // Full-bleed architectural showcase on right side of spread 0 (Lamplit style!)
    const imgH = 920;
    drawFittedImage(ctx, singleImg, 48, 48, PAGE_WIDTH - 96, imgH, 'cover');

    // Subtle dark gradient at bottom of photo for clean tag contrast
    const shade = ctx.createLinearGradient(0, 48 + imgH - 160, 0, 48 + imgH);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.68)');
    ctx.fillStyle = shade;
    ctx.fillRect(48, 48 + imgH - 160, PAGE_WIDTH - 96, 160);

    ctx.fillStyle = '#F3F2EE';
    ctx.font = `500 19px ${MONO}`;
    ctx.fillText(`[${pageSpec.number}]  ${pageSpec.category}`, 80, 48 + imgH - 64);

    // Clean monograph caption below full-bleed render
    ctx.fillStyle = INK;
    ctx.font = `700 44px ${SANS}`;
    ctx.fillText(pageSpec.title, 62, 1004);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `500 22px ${MONO}`;
    ctx.fillText(pageSpec.subtitle, 62, 1068);

    ctx.fillStyle = INK;
    ctx.font = `400 24px ${BODY}`;
    wrapText(ctx, pageSpec.caption, 62, 1114, PAGE_WIDTH - 124, 34, 2);

    drawRunningFooter(ctx, 'PROYECTO PROTAGONISTA · PORTADA A-108', pageLabel);
    return canvas;
  }

  if (pageSpec.kind === 'case-study') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, 'FICHA DE PROYECTO');

    ctx.fillStyle = INK;
    ctx.font = `700 62px ${SANS}`;
    wrapText(ctx, pageSpec.title, pad, 122, contentW, 68, 2);

    ctx.fillStyle = ACCENT;
    ctx.font = `500 21px ${MONO}`;
    ctx.fillText(pageSpec.subtitle || '', pad, 206);

    // 2x2 technical metadata grid
    const meta = pageSpec.meta || [];
    const gridY = 258;
    const cellW = contentW / 2;
    meta.slice(0, 4).forEach(([label, val], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = pad + col * cellW;
      const cy = gridY + row * 72;
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + cellW - 18, cy);
      ctx.stroke();

      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 15px ${MONO}`;
      ctx.fillText(label, cx, cy + 12);

      ctx.fillStyle = INK;
      ctx.font = `600 22px ${SANS}`;
      ctx.fillText(String(val), cx, cy + 36);
    });

    // Problem & Process blocks
    let curY = 426;
    for (const [heading, copy] of pageSpec.blocks || []) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = `600 16px ${MONO}`;
      ctx.fillText(heading, pad, curY);
      curY += 28;
      ctx.fillStyle = INK;
      ctx.font = `400 23px ${BODY}`;
      curY = wrapText(ctx, copy, pad, curY, contentW, 33, 3) + 22;
    }

    // Technical sheet below text
    const imgY = Math.max(curY + 8, 690);
    const imgH = PAGE_HEIGHT - imgY - 118;
    if (pageSpec.image) {
      drawFittedImage(ctx, singleImg, pad, imgY, contentW, imgH, 'contain', pageSpec.sheetTag || '');
    }

    drawRunningFooter(ctx, 'CASO DE ESTUDIO · DOCUMENTACIÓN BIM', pageLabel);
    return canvas;
  }

  if (pageSpec.kind === 'sheet-focus') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, 'DOCUMENTACIÓN');

    ctx.fillStyle = INK;
    ctx.font = `700 58px ${SANS}`;
    ctx.fillText(pageSpec.title, pad, 126);

    ctx.fillStyle = INK;
    ctx.font = `400 24px ${BODY}`;
    let curY = wrapText(ctx, pageSpec.description, pad, 208, contentW, 35, 4) + 24;

    // Bullets
    for (const b of pageSpec.bullets || []) {
      ctx.fillStyle = ACCENT;
      ctx.fillRect(pad, curY + 10, 10, 10);
      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 20px ${MONO}`;
      ctx.fillText(b, pad + 24, curY);
      curY += 38;
    }

    const imgY = Math.max(curY + 26, 490);
    const imgH = PAGE_HEIGHT - imgY - 122;
    drawFittedImage(ctx, singleImg, pad, imgY, contentW, imgH, 'contain', pageSpec.sheetTag || '');

    drawRunningFooter(ctx, 'REVIT BIM · MODELADO MULTIDISCIPLINAR', pageLabel);
    return canvas;
  }

  if (pageSpec.kind === 'sheets-duo') {
    drawRunningHeader(ctx, `LÁMINAS · ${pageSpec.number}`, 'VISTA TÉCNICA');

    ctx.fillStyle = INK;
    ctx.font = `700 42px ${SANS}`;
    ctx.fillText(pageSpec.heading || 'Documentación', pad, 124);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 22px ${BODY}`;
    const afterLead = wrapText(ctx, pageSpec.lead || '', pad, 184, contentW, 32, 3) + 24;

    const count = Math.max(1, multiImgs.length);
    const availH = PAGE_HEIGHT - afterLead - 116;
    const gap = 52;
    const boxH = count === 1 ? availH - 24 : Math.floor((availH - gap) / 2) - 18;

    multiImgs.slice(0, 2).forEach((img, idx) => {
      const meta = pageSpec.images[idx];
      const by = afterLead + idx * (boxH + gap);
      const isCover = meta?.src?.includes('portada');
      const label = meta?.sheet ? `${meta.sheet} · ${meta.caption || ''}` : meta?.alt || '';
      drawFittedImage(ctx, img, pad, by, contentW, boxH, isCover ? 'cover' : 'contain', label.slice(0, 72));
    });

    drawRunningFooter(ctx, pageSpec.footerNote || 'Haz clic en «Ver planos con zoom» para inspeccionar', pageLabel);
    return canvas;
  }

  if (pageSpec.kind === 'tool-sheet') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, pageSpec.year || '2026');

    ctx.fillStyle = INK;
    ctx.font = `700 66px ${SANS}`;
    ctx.fillText(pageSpec.title, pad, 126);

    ctx.fillStyle = INK;
    ctx.font = `400 24px ${BODY}`;
    let curY = wrapText(ctx, pageSpec.description, pad, 214, contentW, 35, 3) + 26;

    // Clean technical graphic (replaces empty placeholders!)
    const diagH = 440;
    if (pageSpec.diagram === 'modul-ai') {
      drawModulAiDiagram(ctx, pad, curY, contentW, diagH);
    } else {
      drawArquiFacilDiagram(ctx, pad, curY, contentW, diagH);
    }
    curY += diagH + 40;

    if (pageSpec.problem) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = `600 16px ${MONO}`;
      ctx.fillText('OBJETIVO', pad, curY);
      curY += 28;
      ctx.fillStyle = INK;
      ctx.font = `400 22px ${BODY}`;
      curY = wrapText(ctx, pageSpec.problem, pad, curY, contentW, 32, 3) + 24;
    }

    // Tools pills
    let px = pad;
    ctx.font = `500 18px ${MONO}`;
    for (const tool of pageSpec.tools || []) {
      const tw = ctx.measureText(tool).width + 32;
      ctx.fillStyle = PAPER_ALT;
      ctx.fillRect(px, curY, tw, 40);
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, curY, tw, 40);
      ctx.fillStyle = INK;
      ctx.fillText(tool, px + 16, curY + 11);
      px += tw + 14;
    }

    const host = (pageSpec.url || '').replace(/^https?:\/\//, '');
    drawRunningFooter(ctx, host || 'HERRAMIENTA PUBLICADA EN VERCEL', pageLabel);
    return canvas;
  }

  if (pageSpec.kind === 'in-progress') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, pageSpec.badge || 'EN DESARROLLO');

    // Status pill
    ctx.fillStyle = '#111111';
    ctx.fillRect(pad, 126, 224, 38);
    ctx.fillStyle = '#F3F2EE';
    ctx.font = `600 17px ${MONO}`;
    ctx.fillText('●  EN DESARROLLO', pad + 18, 136);

    ctx.fillStyle = INK;
    ctx.font = `700 54px ${SANS}`;
    let curY = wrapText(ctx, pageSpec.title, pad, 194, contentW, 62, 2) + 20;

    ctx.fillStyle = INK;
    ctx.font = `400 23px ${BODY}`;
    curY = wrapText(ctx, pageSpec.description, pad, curY, contentW, 33, 4) + 28;

    const imgH = 480;
    drawFittedImage(ctx, singleImg, pad, curY, contentW, imgH, 'cover', 'VISTA DE REFERENCIA PROVISIONAL (ANKA)');

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 20px ${BODY}`;
    wrapText(ctx, pageSpec.note || '', pad, curY + imgH + 54, contentW, 30, 2);

    drawRunningFooter(ctx, 'RUTA INTERACTIVA · /proyectos/en-estudio/', pageLabel);
    return canvas;
  }

  if (pageSpec.kind === 'colophon') {
    drawRunningHeader(ctx, pageSpec.eyebrow || 'COLOFÓN', 'CONTACTO');

    ctx.fillStyle = INK;
    ctx.font = `700 72px ${SANS}`;
    wrapText(ctx, pageSpec.title || 'Construyamos juntos.', pad, 150, contentW, 78, 3);

    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pad, 344);
    ctx.lineTo(pad + 140, 344);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = `600 32px ${SANS}`;
    ctx.fillText(pageSpec.author || 'Yhovel Alex Merma Ari', pad, 396);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 24px ${BODY}`;
    let curY = wrapText(ctx, pageSpec.affiliation || '', pad, 448, contentW, 35, 3) + 46;

    ctx.fillStyle = INK_MUTED;
    ctx.font = `600 16px ${MONO}`;
    ctx.fillText('ÁREAS DE TRABAJO', pad, curY);
    curY += 36;

    for (const item of pageSpec.specialties || []) {
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad, curY + 46);
      ctx.lineTo(PAGE_WIDTH - pad, curY + 46);
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.font = `500 25px ${SANS}`;
      ctx.fillText(item, pad, curY + 8);
      curY += 62;
    }

    curY += 34;
    ctx.fillStyle = INK;
    ctx.font = `400 23px ${BODY}`;
    wrapText(ctx, pageSpec.note || '', pad, curY, contentW, 34, 4);

    drawRunningFooter(ctx, (pageSpec.github || '').replace(/^https?:\/\//, ''), pageLabel);
    return canvas;
  }

  return canvas;
}
