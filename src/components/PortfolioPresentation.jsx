import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Layers, List, X } from 'lucide-react';
import CONFIG from '../../public/content/site.json';
import { buildBookData } from './book/bookData';
import BookFallback2D from './book/BookFallback2D';
import '../styles/lamplit-book.css';

const LamplitBook3D = lazy(() => import('./book/LamplitBook3D'));

function useBookCapabilities() {
  const [caps, setCaps] = useState({ reduced: false, compact: false, webgl: true });
  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqCompact = window.matchMedia('(max-width: 767px)');
    let webgl = true;
    try {
      const c = document.createElement('canvas');
      webgl = Boolean(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      webgl = false;
    }
    const update = () => setCaps({ reduced: mqReduced.matches, compact: mqCompact.matches, webgl });
    update();
    mqReduced.addEventListener('change', update);
    mqCompact.addEventListener('change', update);
    return () => {
      mqReduced.removeEventListener('change', update);
      mqCompact.removeEventListener('change', update);
    };
  }, []);
  return caps;
}

export default function PortfolioPresentation({ projects, onOpen }) {
  const dialogRef = useRef(null);
  const launchRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [force2D, setForce2D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const caps = useBookCapabilities();
  const canUse3D = caps.webgl && !caps.reduced && !caps.compact && !force2D && !webglFailed;

  const { spreads, indexEntries } = useMemo(() => buildBookData(projects, CONFIG), [projects]);

  // Lazy-hydrate the embedded 3D desk only once user approaches #work (protects LCP/TBT)
  useEffect(() => {
    const el = launchRef.current;
    if (!el || nearViewport) return;
    const io = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [nearViewport]);

  // Keyboard navigation while fullscreen monograph reader is open
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSpreadIndex(i => Math.min(spreads.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSpreadIndex(i => Math.max(0, i - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setSpreadIndex(0);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, spreads.length]);

  function enter(initialSpread = 0) {
    setSpreadIndex(initialSpread);
    setOpen(true);
    dialogRef.current?.showModal();
  }

  function closeReader() {
    dialogRef.current?.close();
    setOpen(false);
  }

  function openProjectCase(project) {
    if (!project) return;
    closeReader();
    onOpen(project);
  }

  const activeSpread = spreads[spreadIndex] || spreads[0];
  const activeProject = projects.find(p => p.id === activeSpread?.projectId);

  return (
    <>
      <section ref={launchRef} className="lb-launch" aria-label="Portafolio editorial 3D">
        <div className="lb-stage-shell">
          <div className="lb-preview-layer">
            {canUse3D && nearViewport ? (
              <Suspense
                fallback={
                  <div className="lb-static-desk" aria-hidden="true">
                    <div className="lb-static-book">
                      <small>YA® · ARQUITECTURA × BIM</small>
                      <strong>Portafolio<span>.</span></strong>
                      <div className="lb-static-stamp">
                        <span>{CONFIG.name} {CONFIG.surname}</span>
                        <span>VOL. 01 · 2024–2026</span>
                      </div>
                    </div>
                  </div>
                }
              >
                <LamplitBook3D
                  mode="preview"
                  spreads={spreads}
                  site={CONFIG}
                  spreadIndex={0}
                  onRequestOpen={() => enter(0)}
                  onWebGLFail={() => setWebglFailed(true)}
                />
              </Suspense>
            ) : (
              <div className="lb-static-desk">
                <button
                  type="button"
                  className="lb-static-book"
                  onClick={() => enter(0)}
                >
                  <small>YA® · ARQUITECTURA × BIM</small>
                  <strong>Portafolio<span>.</span></strong>
                  <span className="lb-sr-only"> — Abrir libro interactivo</span>
                  <div className="lb-static-stamp">
                    <span>{CONFIG.name} {CONFIG.surname}</span>
                    <span>REVIT · DYNAMO · BIM</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          <div className="lb-launch-overlay">
            <span className="lb-launch-kicker">
              <i aria-hidden="true" />
              MONOGRAFÍA INTERACTIVA · VOL. 01
            </span>
            <div className="lb-launch-copy">
              <h3>Portafolio<span>.</span></h3>
              <p>
                Explora la documentación técnica BIM, planos de arquitectura, estructuras,
                instalaciones MEP y herramientas digitales en un formato de libro de estudio.
              </p>
              <div className="lb-launch-actions">
                <button type="button" className="lb-btn-primary" onClick={() => enter(0)}>
                  <BookOpen size={16} /> Abrir portafolio
                </button>
                {projects[0] && (
                  <button
                    type="button"
                    className="lb-btn-ghost"
                    onClick={() => onOpen(projects[0])}
                  >
                    {projects[0].id === 'choquequirao-saruykuy' ? 'Choquequirao · Láminas' : 'Ver destacado'} <ArrowUpRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="lb-launch-bar">
          <span>HAZ CLIC EN EL LIBRO PARA ABRIR · NAVEGA CON CLIC O TECLAS ← →</span>
          <span>{spreads.length} DOBLES PÁGINAS · {canUse3D ? 'ESCENA 3D INTERACTIVA' : 'MODO LECTURA EDITORIAL'}</span>
        </div>

        {/* Semantic chapter outline for screen readers and search engines */}
        <nav className="lb-sr-only" aria-label="Índice del portafolio">
          <ul>
            {indexEntries.map(item => (
              <li key={item.code + item.title}>
                <button type="button" onClick={() => enter(item.spreadIndex)}>
                  {item.code} {item.title} — {item.category}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <dialog
        ref={dialogRef}
        className="lb-dialog"
        aria-label="Visor de portafolio editorial"
        onClose={() => setOpen(false)}
      >
        {open && (
          <>
            <header className="lb-hud-top">
              <div className="lb-hud-brand">
                <span className="lb-hud-mark">YA</span>
                <span>{CONFIG.name} {CONFIG.surname}</span>
                <small>PORTAFOLIO BIM · VOL. 01</small>
              </div>
              <div className="lb-hud-actions">
                <button
                  type="button"
                  className="lb-hud-btn"
                  onClick={() => setSpreadIndex(0)}
                  aria-label="Ir al índice del portafolio"
                >
                  <List size={14} /> Índice
                </button>
                {activeProject && (
                  <button
                    type="button"
                    className="lb-hud-btn accent"
                    onClick={() => openProjectCase(activeProject)}
                  >
                    {activeProject.video
                      ? 'Ver video y planos'
                      : activeProject.url?.startsWith('https://')
                        ? 'Ver capturas y app'
                        : activeProject.gallery?.length
                          ? 'Ver planos con zoom'
                          : 'Ver caso de estudio'}
                    <ArrowUpRight size={14} />
                  </button>
                )}
                {caps.webgl && !caps.compact && !caps.reduced && !webglFailed && (
                  <button
                    type="button"
                    className="lb-hud-btn"
                    onClick={() => setForce2D(v => !v)}
                    aria-pressed={force2D}
                  >
                    <Layers size={14} /> {force2D ? 'Vista 3D' : 'Vista 2D'}
                  </button>
                )}
                <button
                  type="button"
                  className="lb-hud-btn"
                  onClick={closeReader}
                  aria-label="Cerrar portafolio"
                >
                  <X size={15} /> Cerrar
                </button>
              </div>
            </header>

            <div className="lb-reader-body">
              {canUse3D ? (
                <Suspense
                  fallback={
                    <BookFallback2D
                      spreads={spreads}
                      spreadIndex={spreadIndex}
                      onSpreadChange={setSpreadIndex}
                      onOpenProject={openProjectCase}
                      projects={projects}
                    />
                  }
                >
                  <LamplitBook3D
                    mode="reader"
                    spreads={spreads}
                    site={CONFIG}
                    spreadIndex={spreadIndex}
                    onSpreadChange={setSpreadIndex}
                    onWebGLFail={() => setWebglFailed(true)}
                  />
                </Suspense>
              ) : (
                <BookFallback2D
                  spreads={spreads}
                  spreadIndex={spreadIndex}
                  onSpreadChange={setSpreadIndex}
                  onOpenProject={openProjectCase}
                  projects={projects}
                />
              )}
            </div>

            <footer className="lb-hud-bottom">
              <div className="lb-nav-group">
                <button
                  type="button"
                  className="lb-hud-btn"
                  disabled={spreadIndex <= 0}
                  onClick={() => setSpreadIndex(i => Math.max(0, i - 1))}
                  aria-label="Doble página anterior"
                >
                  <ChevronLeft size={15} /> Anterior
                </button>
                <span className="lb-spread-status" aria-live="polite">
                  {String(spreadIndex + 1).padStart(2, '0')} / {String(spreads.length).padStart(2, '0')} · {activeSpread?.title}
                </span>
                <button
                  type="button"
                  className="lb-hud-btn"
                  disabled={spreadIndex >= spreads.length - 1}
                  onClick={() => setSpreadIndex(i => Math.min(spreads.length - 1, i + 1))}
                  aria-label="Doble página siguiente"
                >
                  Siguiente <ChevronRight size={15} />
                </button>
              </div>

              <nav className="lb-chapter-pills" aria-label="Capítulos del libro">
                <button
                  type="button"
                  className={spreadIndex === 0 ? 'lb-chapter-pill active' : 'lb-chapter-pill'}
                  onClick={() => setSpreadIndex(0)}
                >
                  Índice
                </button>
                {indexEntries.map(entry => (
                  <button
                    key={entry.code + entry.title}
                    type="button"
                    className={spreadIndex === entry.spreadIndex ? 'lb-chapter-pill active' : 'lb-chapter-pill'}
                    onClick={() => setSpreadIndex(entry.spreadIndex)}
                  >
                    [{entry.code}] {entry.title.replace('ANKA · ', '')}
                  </button>
                ))}
              </nav>
            </footer>
          </>
        )}
      </dialog>
    </>
  );
}
