import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

function PlanLightbox({ items, index, onChangeIndex, onClose }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const closeBtnRef = useRef(null);

  const current = items[index];

  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [index]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    function onKey(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((index + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((index - 1 + items.length) % items.length);
      } else if (e.key === '+' || e.key === '=') {
        setScale(s => Math.min(4, +(s + 0.5).toFixed(2)));
      } else if (e.key === '-') {
        setScale(s => {
          const next = Math.max(1, +(s - 0.5).toFixed(2));
          if (next === 1) setOffset({ x: 0, y: 0 });
          return next;
        });
      } else if (e.key === '0') {
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [index, items.length, onChangeIndex, onClose]);

  if (!current) return null;

  function zoomBy(delta) {
    setScale(prev => {
      const next = Math.max(1, Math.min(4, +(prev + delta).toFixed(2)));
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  }

  function onWheel(e) {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 0.35 : -0.35);
  }

  function onPointerDown(e) {
    if (scale <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y };
  }

  function onPointerMove(e) {
    if (!dragRef.current.active) return;
    setOffset({
      x: dragRef.current.ox + (e.clientX - dragRef.current.sx),
      y: dragRef.current.oy + (e.clientY - dragRef.current.sy),
    });
  }

  function onPointerUp() {
    dragRef.current.active = false;
  }

  return (
    <div className="cs-lightbox" role="dialog" aria-modal="true" aria-label={`Visor de plano ${current.sheet || ''}`} onClick={onClose}>
      <div className="cs-lb-chrome" onClick={e => e.stopPropagation()}>
        <header className="cs-lb-top">
          <div className="cs-lb-title">
            <span className="cs-lb-badge">{current.sheet || `LÁMINA ${index + 1}`}</span>
            <span>{current.caption || current.alt}</span>
          </div>
          <div className="cs-lb-tools">
            <button type="button" onClick={() => zoomBy(-0.5)} disabled={scale <= 1} aria-label="Alejar plano">
              <ZoomOut size={16} />
            </button>
            <span className="cs-lb-zoom">{Math.round(scale * 100)}%</span>
            <button type="button" onClick={() => zoomBy(0.5)} disabled={scale >= 4} aria-label="Acercar plano">
              <ZoomIn size={16} />
            </button>
            <button type="button" onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }} aria-label="Restablecer zoom">
              <RotateCcw size={15} />
            </button>
            {current.pdf?.startsWith('/media/') && (
              <a className="cs-lb-pdf" href={current.pdf} target="_blank" rel="noreferrer">
                <FileText size={14} /> PDF ↗
              </a>
            )}
            <button ref={closeBtnRef} type="button" onClick={onClose} aria-label="Cerrar visor de plano">
              <X size={18} />
            </button>
          </div>
        </header>

        <div
          className={`cs-lb-viewport ${scale > 1 ? 'zoomed' : ''}`}
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={() => zoomBy(scale > 1.5 ? -scale + 1 : 1.5)}
        >
          <img
            src={current.src}
            alt={current.alt}
            draggable={false}
            style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})` }}
          />
        </div>

        <footer className="cs-lb-bottom">
          <button
            type="button"
            onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
            disabled={items.length <= 1}
            aria-label="Lámina anterior"
          >
            <ChevronLeft size={16} /> Anterior
          </button>
          <span>
            {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} · Rueda o doble clic para zoom · Arrastra para mover
          </span>
          <button
            type="button"
            onClick={() => onChangeIndex((index + 1) % items.length)}
            disabled={items.length <= 1}
            aria-label="Lámina siguiente"
          >
            Siguiente <ChevronRight size={16} />
          </button>
        </footer>
      </div>
    </div>
  );
}

export default function ProjectGallery({ images = [], isDigitalTool = false }) {
  const [group, setGroup] = useState('Todas');
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  useEffect(() => {
    setGroup('Todas');
    setLightboxIndex(-1);
  }, [images]);

  const groups = useMemo(() => {
    const names = [];
    for (const img of images) {
      const g = img.group || 'Galería';
      if (!names.includes(g)) names.push(g);
    }
    return names;
  }, [images]);

  const visibleImages = useMemo(
    () => (group === 'Todas' ? images : images.filter(img => (img.group || 'Galería') === group)),
    [group, images]
  );

  if (!images.length) return null;

  return (
    <section className="cs-gallery" aria-label={isDigitalTool ? 'Capturas de la plataforma en funcionamiento' : 'Planos y láminas técnicas'}>
      <div className="cs-gallery-head">
        <div>
          <span className="cs-eyebrow">
            {isDigitalTool ? 'INTERFAZ Y MÓDULOS EN FUNCIONAMIENTO' : 'PLANOS Y DOCUMENTACIÓN TÉCNICA'}
          </span>
          <h3>
            {isDigitalTool ? `Capturas de la plataforma (${images.length})` : `Láminas del modelo (${images.length})`}
          </h3>
        </div>
        {groups.length > 1 && (
          <div className="cs-filter-tabs" role="tablist" aria-label="Filtrar por especialidad">
            <button
              type="button"
              role="tab"
              aria-selected={group === 'Todas'}
              className={group === 'Todas' ? 'active' : ''}
              onClick={() => setGroup('Todas')}
            >
              Todas <small>{images.length}</small>
            </button>
            {groups.map(name => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={group === name}
                className={group === name ? 'active' : ''}
                onClick={() => setGroup(name)}
              >
                {name} <small>{images.filter(i => (i.group || 'Galería') === name).length}</small>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="cs-sheets-grid">
        {visibleImages.map((image, idx) => (
          <figure key={image.src} className="cs-sheet-card">
            <button
              type="button"
              className="cs-sheet-thumb"
              onClick={() => setLightboxIndex(idx)}
              aria-label={`Inspeccionar con zoom ${image.sheet || ''} ${image.alt}`}
            >
              <img
                src={image.src}
                srcSet={image.srcSet}
                sizes="(max-width: 700px) 100vw, 440px"
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading="lazy"
                decoding="async"
              />
              <span className="cs-zoom-pill">
                <Maximize2 size={13} /> Zoom
              </span>
            </button>
            <figcaption className="cs-sheet-meta">
              <div>
                {image.sheet && <strong>{image.sheet}</strong>}
                <span>{image.caption || image.alt}</span>
              </div>
              {image.pdf?.startsWith('/media/') && (
                <a
                  className="cs-pdf-link"
                  href={image.pdf}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Abrir PDF de lámina ${image.sheet}`}
                >
                  <FileText size={13} /> PDF ↗
                </a>
              )}
            </figcaption>
          </figure>
        ))}
      </div>

      {lightboxIndex >= 0 && (
        <PlanLightbox
          items={visibleImages}
          index={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(-1)}
        />
      )}
    </section>
  );
}
