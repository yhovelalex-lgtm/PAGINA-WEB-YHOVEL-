/**
 * High-resolution procedural Canvas 2D page & cover renderer for the 3D book.
 * Renders at 1280×1650 px (1.25× supersampled over a 1024×1320 editorial grid)
 * for razor-sharp architectural drawings, high-impact hero renders, and warm monograph paper (#F3F2EE).
 */

export const LOGICAL_WIDTH = 1024;
export const LOGICAL_HEIGHT = 1320;
const SCALE = 1.25;
export const PAGE_WIDTH = Math.round(LOGICAL_WIDTH * SCALE);   // 1280
export const PAGE_HEIGHT = Math.round(LOGICAL_HEIGHT * SCALE); // 1650

const PAPER = '#F3F2EE';
const PAPER_ALT = '#ECEAE3';
const INK = '#111111';
const INK_MUTED = '#4E4E4A';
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
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.fillStyle = 'rgba(17,17,17,0.011)';
  for (let y = 0; y < LOGICAL_HEIGHT; y += 6) {
    ctx.fillRect(0, y, LOGICAL_WIDTH, 1);
  }

  // Spine gutter shadow for authentic bound depth
  const grad = side === 'left'
    ? ctx.createLinearGradient(LOGICAL_WIDTH - 125, 0, LOGICAL_WIDTH, 0)
    : ctx.createLinearGradient(0, 0, 125, 0);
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
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.strokeStyle = 'rgba(17,17,17,0.07)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, LOGICAL_WIDTH - 2, LOGICAL_HEIGHT - 2);
}

function drawRunningHeader(ctx, leftText, rightText) {
  const pad = 62;
  ctx.fillStyle = INK_MUTED;
  ctx.font = `500 17px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(leftText.toUpperCase(), pad, 48);
  ctx.textAlign = 'right';
  ctx.fillText(rightText.toUpperCase(), LOGICAL_WIDTH - pad, 48);
  ctx.textAlign = 'left';

  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, 82);
  ctx.lineTo(LOGICAL_WIDTH - pad, 82);
  ctx.stroke();
}

function drawRunningFooter(ctx, leftText, pageNum) {
  const pad = 62;
  const y = LOGICAL_HEIGHT - 62;
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, y - 20);
  ctx.lineTo(LOGICAL_WIDTH - pad, y - 20);
  ctx.stroke();

  ctx.fillStyle = INK_MUTED;
  ctx.font = `400 16px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(leftText, pad, y);
  ctx.textAlign = 'right';
  ctx.fillText(pageNum, LOGICAL_WIDTH - pad, y);
  ctx.textAlign = 'left';
}

function drawBadgePill(ctx, text, x, y, dark = true) {
  if (!text) return 0;
  ctx.font = `600 15.5px ${MONO}`;
  const tw = ctx.measureText(text).width + 28;
  ctx.fillStyle = dark ? '#111111' : '#B86228';
  ctx.fillRect(x, y, tw, 34);
  ctx.fillStyle = '#F3F2EE';
  ctx.textBaseline = 'top';
  ctx.fillText(text, x + 14, y + 9);
  return 44;
}

function drawFittedImage(ctx, img, x, y, w, h, mode = 'contain', label = '', focusY = 0.5) {
  ctx.fillStyle = mode === 'contain' ? '#FFFFFF' : '#121316';
  ctx.fillRect(x, y, w, h);

  if (img && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;

    if (mode === 'cover') {
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (ir > br) {
        sw = img.naturalHeight * br;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / br;
        sy = Math.max(0, Math.min(img.naturalHeight - sh, (img.naturalHeight - sh) * focusY));
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    } else {
      const innerPad = 8;
      const aw = w - innerPad * 2;
      const ah = h - innerPad * 2;
      const abr = aw / ah;
      let dw = aw;
      let dh = ah;
      if (ir > abr) {
        dw = aw;
        dh = aw / ir;
      } else {
        dh = ah;
        dw = ah * ir;
      }
      const dx = x + (w - dw) / 2;
      const dy = y + (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    }
  } else {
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

  ctx.strokeStyle = mode === 'cover' ? 'rgba(17,17,17,0.22)' : 'rgba(17,17,17,0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  if (label) {
    ctx.fillStyle = INK_MUTED;
    ctx.font = `500 15.5px ${MONO}`;
    ctx.textBaseline = 'top';
    ctx.fillText(label, x, y + h + 10);
  }
}

function drawModulAiDiagram(ctx, x, y, w, h) {
  ctx.fillStyle = '#141518';
  ctx.fillRect(x, y, w, h);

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

  const cx = x + w * 0.5;
  const cy = y + h * 0.56;
  const drawIsoBox = (ox, oy, bw, bd, bh, fillTop, fillLeft, fillRight) => {
    const px = cx + ox;
    const py = cy + oy;
    const dx1 = bw * 0.866;
    const dy1 = bw * 0.5;
    const dx2 = -bd * 0.866;
    const dy2 = bd * 0.5;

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

    ctx.beginPath();
    ctx.moveTo(px + dx2, py + dy2 - bh);
    ctx.lineTo(px + dx1 + dx2, py + dy1 + dy2 - bh);
    ctx.lineTo(px + dx1 + dx2, py + dy1 + dy2);
    ctx.lineTo(px + dx2, py + dy2);
    ctx.closePath();
    ctx.fillStyle = fillLeft;
    ctx.fill();
    ctx.stroke();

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

export function renderCoverCanvas(site = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);

  const bg = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  bg.addColorStop(0, '#1B1C1F');
  bg.addColorStop(0.55, '#131417');
  bg.addColorStop(1, '#0D0E10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let y = 0; y < LOGICAL_HEIGHT; y += 4) ctx.fillRect(0, y, LOGICAL_WIDTH, 1);
  for (let x = 0; x < LOGICAL_WIDTH; x += 5) ctx.fillRect(x, 0, 1, LOGICAL_HEIGHT);

  const crease = ctx.createLinearGradient(42, 0, 74, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.65)');
  crease.addColorStop(0.5, 'rgba(255,255,255,0.07)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(42, 0, 32, LOGICAL_HEIGHT);

  const pad = 112;
  ctx.strokeStyle = 'rgba(243,242,238,0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, 92, LOGICAL_WIDTH - pad - 76, LOGICAL_HEIGHT - 184);

  ctx.fillStyle = 'rgba(243,242,238,0.72)';
  ctx.font = `500 20px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.fillText('YA®  /  ARQUITECTURA × BIM', pad + 42, 134);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(243,242,238,0.5)';
  ctx.fillText('VOL. 01', LOGICAL_WIDTH - 118, 134);
  ctx.textAlign = 'left';

  const cx = LOGICAL_WIDTH - 148;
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

  ctx.fillStyle = '#F3F2EE';
  ctx.font = `700 132px ${SANS}`;
  ctx.fillText('Portafolio', pad + 38, 438);
  ctx.fillStyle = '#D9823B';
  ctx.fillText('.', pad + 38 + ctx.measureText('Portafolio').width + 4, 438);

  ctx.fillStyle = 'rgba(243,242,238,0.74)';
  ctx.font = `400 29px ${BODY}`;
  ctx.fillText('Concursos, Arquitectura, Modelado BIM y Tecnología', pad + 42, 608);

  ctx.strokeStyle = 'rgba(217,130,59,0.78)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad + 42, 682);
  ctx.lineTo(pad + 220, 682);
  ctx.stroke();

  const tbY = LOGICAL_HEIGHT - 300;
  const tbX = pad + 42;
  const tbW = LOGICAL_WIDTH - pad - 156;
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
  ctx.fillText('REVIT · D5 · DYNAMO', tbX + tbW * 0.56 + 18, tbY + 38);
  ctx.fillText('UNA PUNO · PERÚ', tbX + 18, tbY + 112);
  ctx.fillText('2024 — 2026', tbX + tbW * 0.56 + 18, tbY + 112);

  return canvas;
}

export function renderInsideCoverCanvas(site = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);

  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.strokeStyle = 'rgba(243,242,238,0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, LOGICAL_WIDTH - 108, LOGICAL_HEIGHT - 108);

  ctx.fillStyle = 'rgba(243,242,238,0.38)';
  ctx.font = `500 18px ${MONO}`;
  ctx.textBaseline = 'top';
  ctx.fillText('EX LIBRIS · MONOGRAFÍA TÉCNICA', 92, 96);

  ctx.fillStyle = 'rgba(243,242,238,0.82)';
  ctx.font = `500 32px ${SANS}`;
  ctx.fillText(`${site.name || 'Yhovel Alex'} ${site.surname || 'Merma Ari'}`, 92, LOGICAL_HEIGHT - 186);

  ctx.fillStyle = 'rgba(243,242,238,0.48)';
  ctx.font = `400 20px ${MONO}`;
  ctx.fillText('ARQUITECTURA · MODELADO BIM · TECNOLOGÍA', 92, LOGICAL_HEIGHT - 134);

  return canvas;
}

export async function renderPageCanvas(pageSpec, side, pageNumber, hoveredIndex = -1, targetCanvas = null) {
  const canvas = targetCanvas || document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(SCALE, SCALE);

  if (!pageSpec) {
    drawPaperBase(ctx, side);
    ctx.restore();
    return canvas;
  }

  const singleImg = pageSpec.image?.src ? await loadImageCached(pageSpec.image.src) : null;
  const multiImgs = pageSpec.images?.length
    ? await Promise.all(pageSpec.images.map(im => loadImageCached(im?.src)))
    : [];

  drawPaperBase(ctx, side);
  const pad = 62;
  const contentW = LOGICAL_WIDTH - pad * 2;
  const pageLabel = String(pageNumber).padStart(2, '0');

  if (pageSpec.kind === 'contents') {
    drawRunningHeader(ctx, pageSpec.eyebrow || 'PORTAFOLIO · VOL. 01', 'ÍNDICE');

    ctx.fillStyle = INK;
    ctx.font = `700 82px ${SANS}`;
    ctx.textBaseline = 'top';
    ctx.fillText(pageSpec.title || 'Contenido', pad, 114);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 24px ${BODY}`;
    ctx.fillText(`${pageSpec.author} · ${pageSpec.role}`, pad, 212);

    const entries = pageSpec.entries || [];
    const startY = 286;
    const rowH = Math.min(98, Math.floor(895 / Math.max(entries.length, 1)));

    entries.forEach((entry, i) => {
      const y = startY + i * rowH;
      const isHovered = i === hoveredIndex;

      if (isHovered) {
        ctx.fillStyle = 'rgba(17,17,17,0.065)';
        ctx.fillRect(pad - 14, y - 6, contentW + 28, rowH - 6);
      }

      ctx.strokeStyle = isHovered ? INK : RULE;
      ctx.lineWidth = isHovered ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(pad, y + rowH - 12);
      ctx.lineTo(LOGICAL_WIDTH - pad, y + rowH - 12);
      ctx.stroke();

      ctx.fillStyle = isHovered ? ACCENT : INK_MUTED;
      ctx.font = `500 20px ${MONO}`;
      ctx.fillText(`[${entry.code}]`, pad, y + 14);

      ctx.fillStyle = INK;
      ctx.font = `600 27px ${SANS}`;
      ctx.fillText(entry.title, pad + 78, y + 9);

      const isAward = entry.category?.includes('1ER LUGAR') || entry.category?.includes('TOP 7');
      ctx.fillStyle = isAward ? ACCENT : INK_MUTED;
      ctx.font = `600 15.5px ${MONO}`;
      ctx.textAlign = 'right';
      ctx.fillText(isHovered ? `${entry.category} →` : entry.category, LOGICAL_WIDTH - pad, y + 16);
      ctx.textAlign = 'left';
    });

    drawRunningFooter(ctx, pageSpec.footer || 'Clic en capítulo o borde de hoja', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'feature-cover') {
    // High-impact dramatic architectural monograph hero (Choquequirao moonlit poster)
    const imgW = 820;
    const imgH = 954;
    const imgX = Math.round((LOGICAL_WIDTH - imgW) / 2);
    const imgY = 42;
    drawFittedImage(ctx, singleImg, imgX, imgY, imgW, imgH, 'cover', '', 0.06);

    const shade = ctx.createLinearGradient(0, imgY + imgH - 170, 0, imgY + imgH);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(8,10,14,0.78)');
    ctx.fillStyle = shade;
    ctx.fillRect(imgX, imgY + imgH - 170, imgW, 170);

    ctx.textBaseline = 'top';
    ctx.fillStyle = '#F3F2EE';
    ctx.font = `600 18px ${MONO}`;
    ctx.fillText(`[${pageSpec.number}]  ${pageSpec.category}`, imgX + 28, imgY + imgH - 44);

    ctx.fillStyle = INK;
    ctx.font = `700 40px ${SANS}`;
    ctx.fillText(pageSpec.title, pad, imgY + imgH + 30);

    ctx.fillStyle = ACCENT;
    ctx.font = `500 19.5px ${MONO}`;
    ctx.fillText(pageSpec.subtitle, pad, imgY + imgH + 84);

    ctx.fillStyle = INK;
    ctx.font = `400 22px ${BODY}`;
    wrapText(ctx, pageSpec.caption, pad, imgY + imgH + 118, contentW, 30, 2);

    drawRunningFooter(ctx, 'PROYECTO PORTADA · MONOGRAFÍA VOL. 01', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'visual-bleed') {
    // Dominant high-impact gallery plate (~74% of page surface!)
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, 'LÁMINA PRINCIPAL');

    let curY = 104;
    if (pageSpec.badge) {
      curY += drawBadgePill(ctx, pageSpec.badge, pad, curY, false);
    }

    ctx.fillStyle = INK;
    ctx.font = `700 44px ${SANS}`;
    ctx.fillText(pageSpec.title || '', pad, curY);
    curY += 56;

    const imgH = 885 - (pageSpec.badge ? 42 : 0);
    drawFittedImage(ctx, singleImg, 44, curY, LOGICAL_WIDTH - 88, imgH, pageSpec.photoMode || 'contain');

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 22px ${BODY}`;
    wrapText(ctx, pageSpec.caption || '', pad, curY + imgH + 26, contentW, 31, 3);

    drawRunningFooter(ctx, pageSpec.footerNote || 'Inspeccionar en alta resolución con zoom 4×', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'case-study') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, 'FICHA DE PROYECTO');

    let curY = 104;
    if (pageSpec.badge) {
      const isHighlight = pageSpec.badge.includes('1ER LUGAR') || pageSpec.badge.includes('TOP 7');
      curY += drawBadgePill(ctx, pageSpec.badge, pad, curY, !isHighlight);
    }

    ctx.fillStyle = INK;
    ctx.font = `700 54px ${SANS}`;
    curY = wrapText(ctx, pageSpec.title, pad, curY, contentW, 60, 2) + 4;

    ctx.fillStyle = ACCENT;
    ctx.font = `500 20px ${MONO}`;
    ctx.fillText(pageSpec.subtitle || '', pad, curY);
    curY += 38;

    const meta = pageSpec.meta || [];
    const cellW = contentW / 2;
    meta.slice(0, 4).forEach(([label, val], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = pad + col * cellW;
      const cy = curY + row * 64;
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + cellW - 16, cy);
      ctx.stroke();

      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 14.5px ${MONO}`;
      ctx.fillText(label, cx, cy + 10);

      ctx.fillStyle = INK;
      ctx.font = `600 20.5px ${SANS}`;
      ctx.fillText(String(val), cx, cy + 32);
    });
    curY += 140;

    for (const [heading, copy] of pageSpec.blocks || []) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = `600 15px ${MONO}`;
      ctx.fillText(heading, pad, curY);
      curY += 24;
      ctx.fillStyle = INK;
      ctx.font = `400 21.5px ${BODY}`;
      curY = wrapText(ctx, copy, pad, curY, contentW, 30, 3) + 16;
    }

    const imgY = Math.max(curY + 6, 650);
    const imgH = LOGICAL_HEIGHT - imgY - 112;
    if (pageSpec.image && imgH > 140) {
      drawFittedImage(ctx, singleImg, pad, imgY, contentW, imgH, pageSpec.photoMode || 'contain', pageSpec.sheetTag || '');
    }

    drawRunningFooter(ctx, 'CASO DE ESTUDIO · PORTAFOLIO ARQUITECTURA & BIM', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'sheet-focus') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, 'DOCUMENTACIÓN');

    ctx.fillStyle = INK;
    ctx.font = `700 52px ${SANS}`;
    ctx.fillText(pageSpec.title, pad, 112);

    ctx.fillStyle = INK;
    ctx.font = `400 22.5px ${BODY}`;
    let curY = wrapText(ctx, pageSpec.description, pad, 184, contentW, 32, 3) + 18;

    for (const b of pageSpec.bullets || []) {
      ctx.fillStyle = ACCENT;
      ctx.fillRect(pad, curY + 8, 9, 9);
      ctx.fillStyle = INK_MUTED;
      ctx.font = `500 19px ${MONO}`;
      ctx.fillText(b, pad + 22, curY);
      curY += 34;
    }

    const imgY = Math.max(curY + 20, 445);
    const imgH = LOGICAL_HEIGHT - imgY - 114;
    drawFittedImage(ctx, singleImg, pad, imgY, contentW, imgH, pageSpec.photoMode || 'contain', pageSpec.sheetTag || '');

    drawRunningFooter(ctx, 'DOCUMENTACIÓN TÉCNICA · ZOOM 4× EN CASO DE ESTUDIO', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'sheets-duo') {
    drawRunningHeader(ctx, `LÁMINAS · ${pageSpec.number}`, 'GALERÍA TÉCNICA');

    ctx.fillStyle = INK;
    ctx.font = `700 40px ${SANS}`;
    ctx.fillText(pageSpec.heading || 'Documentación', pad, 108);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 21px ${BODY}`;
    const afterLead = wrapText(ctx, pageSpec.lead || '', pad, 162, contentW, 30, 2) + 18;

    const count = Math.max(1, multiImgs.length);
    const availH = LOGICAL_HEIGHT - afterLead - 106;
    const gap = 46;
    const boxH = count === 1 ? availH - 22 : Math.floor((availH - gap) / 2) - 16;

    multiImgs.slice(0, 2).forEach((img, idx) => {
      const meta = pageSpec.images[idx];
      const by = afterLead + idx * (boxH + gap);
      const isPhoto = pageSpec.photoMode === 'cover' || meta?.src?.includes('portada') || meta?.src?.includes('interior-');
      const label = meta?.sheet ? `${meta.sheet} · ${meta.caption || ''}` : meta?.alt || '';
      drawFittedImage(ctx, img, pad, by, contentW, boxH, isPhoto ? 'cover' : 'contain', label.slice(0, 74));
    });

    drawRunningFooter(ctx, pageSpec.footerNote || 'Haz clic en «Ver planos con zoom» para inspeccionar', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'tool-sheet') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, pageSpec.year || '2026');

    ctx.fillStyle = INK;
    ctx.font = `700 62px ${SANS}`;
    ctx.fillText(pageSpec.title, pad, 114);

    ctx.fillStyle = INK;
    ctx.font = `400 23px ${BODY}`;
    let curY = wrapText(ctx, pageSpec.description, pad, 198, contentW, 33, 3) + 22;

    const diagH = 440;
    if (pageSpec.diagram === 'modul-ai') drawModulAiDiagram(ctx, pad, curY, contentW, diagH);
    else drawArquiFacilDiagram(ctx, pad, curY, contentW, diagH);
    curY += diagH + 36;

    if (pageSpec.problem) {
      ctx.fillStyle = INK_MUTED;
      ctx.font = `600 16px ${MONO}`;
      ctx.fillText('OBJETIVO', pad, curY);
      curY += 26;
      ctx.fillStyle = INK;
      ctx.font = `400 22px ${BODY}`;
      curY = wrapText(ctx, pageSpec.problem, pad, curY, contentW, 31, 3) + 22;
    }

    let px = pad;
    ctx.font = `500 17.5px ${MONO}`;
    for (const tool of pageSpec.tools || []) {
      const tw = ctx.measureText(tool).width + 30;
      ctx.fillStyle = PAPER_ALT;
      ctx.fillRect(px, curY, tw, 38);
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, curY, tw, 38);
      ctx.fillStyle = INK;
      ctx.fillText(tool, px + 15, curY + 10);
      px += tw + 12;
    }

    const host = (pageSpec.url || '').replace(/^https?:\/\//, '');
    drawRunningFooter(ctx, host || 'HERRAMIENTA PUBLICADA EN VERCEL', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'in-progress') {
    drawRunningHeader(ctx, `[${pageSpec.number}] ${pageSpec.category}`, pageSpec.badge || 'EN DESARROLLO');

    drawBadgePill(ctx, `●  ${pageSpec.badge || 'EN DESARROLLO'}`, pad, 114, true);

    ctx.fillStyle = INK;
    ctx.font = `700 50px ${SANS}`;
    let curY = wrapText(ctx, pageSpec.title, pad, 174, contentW, 58, 2) + 18;

    ctx.fillStyle = INK;
    ctx.font = `400 22.5px ${BODY}`;
    curY = wrapText(ctx, pageSpec.description, pad, curY, contentW, 32, 4) + 24;

    const imgH = 490;
    drawFittedImage(ctx, singleImg, pad, curY, contentW, imgH, 'cover', 'VISTA DE REFERENCIA PROVISIONAL (ANKA)');

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 19.5px ${BODY}`;
    wrapText(ctx, pageSpec.note || '', pad, curY + imgH + 48, contentW, 28, 2);

    drawRunningFooter(ctx, 'RUTA INTERACTIVA · /proyectos/en-estudio/', pageLabel);
    ctx.restore();
    return canvas;
  }

  if (pageSpec.kind === 'colophon') {
    drawRunningHeader(ctx, pageSpec.eyebrow || 'COLOFÓN', 'CONTACTO');

    ctx.fillStyle = INK;
    ctx.font = `700 68px ${SANS}`;
    wrapText(ctx, pageSpec.title || 'Construyamos juntos.', pad, 140, contentW, 74, 3);

    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pad, 330);
    ctx.lineTo(pad + 140, 330);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = `600 31px ${SANS}`;
    ctx.fillText(pageSpec.author || 'Yhovel Alex Merma Ari', pad, 382);

    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 23px ${BODY}`;
    let curY = wrapText(ctx, pageSpec.affiliation || '', pad, 434, contentW, 34, 3) + 42;

    ctx.fillStyle = INK_MUTED;
    ctx.font = `600 16px ${MONO}`;
    ctx.fillText('ÁREAS DE TRABAJO', pad, curY);
    curY += 34;

    for (const item of pageSpec.specialties || []) {
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad, curY + 44);
      ctx.lineTo(LOGICAL_WIDTH - pad, curY + 44);
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.font = `500 24px ${SANS}`;
      ctx.fillText(item, pad, curY + 8);
      curY += 58;
    }

    curY += 30;
    ctx.fillStyle = INK;
    ctx.font = `400 22.5px ${BODY}`;
    wrapText(ctx, pageSpec.note || '', pad, curY, contentW, 33, 4);

    const footerContact = [
      pageSpec.email,
      pageSpec.instagram ? '@yhovelalex' : '',
      (pageSpec.github || '').replace(/^https?:\/\//, ''),
    ].filter(Boolean).join(' · ');
    drawRunningFooter(ctx, footerContact || 'PORTAFOLIO VOL. 01', pageLabel);
  }

  ctx.restore();
  return canvas;
}
