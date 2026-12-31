import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

function ToolDiagram({ type }) {
  if (type === 'modul-ai') {
    return (
      <svg viewBox="0 0 420 220" className="lb-2d-diagram dark" role="img" aria-label="Diagrama isométrico de vivienda modular MODUL-AI">
        <defs>
          <pattern id="lbGridDark" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0v24" fill="none" stroke="rgba(243,242,238,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="420" height="220" fill="#141518" />
        <rect width="420" height="220" fill="url(#lbGridDark)" />
        <g transform="translate(210,126)" stroke="rgba(243,242,238,0.55)" strokeWidth="1.2">
          <polygon points="-78,-8 -14,-44 50,-8 -14,28" fill="#2A2C32" />
          <polygon points="-78,-8 -14,28 -14,72 -78,36" fill="#1D1F24" />
          <polygon points="50,-8 -14,28 -14,72 50,36" fill="#23252C" />
          <polygon points="-32,-56 32,-92 96,-56 32,-20" fill="#EAE6DC" />
          <polygon points="-32,-56 32,-20 32,20 -32,-16" fill="#CCC7BC" />
          <polygon points="96,-56 32,-20 32,20 96,-16" fill="#B5B0A4" />
          <polygon points="44,-34 84,-56 124,-34 84,-12" fill="#D9823B" />
          <polygon points="44,-34 84,-12 84,18 44,-4" fill="#AE6126" />
          <polygon points="124,-34 84,-12 84,18 124,-4" fill="#8C4B1B" />
        </g>
        <text x="16" y="24" fill="rgba(243,242,238,0.7)" fontFamily="monospace" fontSize="10">MODULAR_GRID // 3.60 × 3.60 M</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 420 220" className="lb-2d-diagram" role="img" aria-label="Diagrama funcional de programa arquitectónico ARQUI-FÁCIL">
      <rect width="420" height="220" fill="#FFFFFF" />
      <g stroke="rgba(17,17,17,0.35)" strokeWidth="1.6">
        <line x1="92" y1="74" x2="214" y2="66" />
        <line x1="214" y1="66" x2="334" y2="84" />
        <line x1="214" y1="66" x2="232" y2="158" />
        <line x1="214" y1="66" x2="108" y2="158" />
        <line x1="92" y1="74" x2="108" y2="158" />
        <line x1="108" y1="158" x2="232" y2="158" />
      </g>
      {[
        { l: 'INGRESO', x: 92, y: 74, r: 28, bg: '#111111', fg: '#F3F2EE' },
        { l: 'SOCIAL', x: 214, y: 66, r: 34, bg: '#B86228', fg: '#FFFFFF' },
        { l: 'SERVICIO', x: 334, y: 84, r: 28, bg: '#E6E3DA', fg: '#111111' },
        { l: 'PRIVADO', x: 232, y: 158, r: 32, bg: '#222225', fg: '#F3F2EE' },
        { l: 'PATIO', x: 108, y: 158, r: 26, bg: '#F3F2EE', fg: '#111111' },
      ].map(n => (
        <g key={n.l}>
          <circle cx={n.x} cy={n.y} r={n.r} fill={n.bg} stroke="#111111" strokeWidth="1.4" />
          <text x={n.x} y={n.y + 3} textAnchor="middle" fill={n.fg} fontFamily="monospace" fontSize="9" fontWeight="600">{n.l}</text>
        </g>
      ))}
      <text x="14" y="20" fill="#52524E" fontFamily="monospace" fontSize="9.5">MATRIZ DE RELACIONES · DIAGRAMA FUNCIONAL</text>
    </svg>
  );
}

function PageContent({ spec, side, pageNum, onJump, onOpenProject, projects }) {
  if (!spec) return null;
  const pageCode = String(pageNum).padStart(2, '0');
  const findProj = id => projects.find(p => p.id === id);

  if (spec.kind === 'contents') {
    return (
      <div className={`lb-2d-page lb-2d-${side}`}>
        <div className="lb-2d-run"><span>{spec.eyebrow}</span><span>ÍNDICE</span></div>
        <h3 className="lb-2d-h1">{spec.title}</h3>
        <p className="lb-2d-sub">{spec.author} · {spec.role}</p>
        <ol className="lb-2d-index">
          {(spec.entries || []).map(entry => (
            <li key={entry.code + entry.title}>
              <button type="button" onClick={() => onJump(entry.spreadIndex)}>
                <span className="lb-2d-code">[{entry.code}]</span>
                <strong>{entry.title}</strong>
                <span className="lb-2d-cat">{entry.category} →</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="lb-2d-foot"><span>{spec.footer}</span><span>{pageCode}</span></div>
      </div>
    );
  }

  if (spec.kind === 'feature-cover') {
    const proj = findProj(spec.projectId);
    return (
      <div className={`lb-2d-page lb-2d-${side} lb-2d-feature`}>
        {spec.image && (
          <figure className="lb-2d-hero-fig">
            <img src={spec.image.src} alt={spec.image.alt} loading="eager" decoding="async" />
            <figcaption>[{spec.number}] {spec.category}</figcaption>
          </figure>
        )}
        <div className="lb-2d-feature-meta">
          <h3>{spec.title}</h3>
          <p className="lb-2d-mono">{spec.subtitle}</p>
          <p>{spec.caption}</p>
          {proj && (
            <button type="button" className="lb-2d-link" onClick={() => onOpenProject(proj)}>
              Ver caso de estudio y planos <ArrowUpRight size={14} />
            </button>
          )}
        </div>
        <div className="lb-2d-foot"><span>PROYECTO PROTAGONISTA</span><span>{pageCode}</span></div>
      </div>
    );
  }

  if (spec.kind === 'visual-bleed') {
    return (
      <div className={`lb-2d-page lb-2d-${side}`}>
        <div className="lb-2d-run"><span>[{spec.number}] {spec.category}</span><span>LÁMINA PRINCIPAL</span></div>
        {spec.badge && <span className="lb-2d-badge">{spec.badge}</span>}
        <h3 className="lb-2d-h2">{spec.title}</h3>
        {spec.image && (
          <figure className={`lb-2d-sheet lb-2d-bleed ${spec.photoMode === 'cover' ? 'cover' : ''}`}>
            <img src={spec.image.src} alt={spec.image.alt} loading="lazy" decoding="async" />
          </figure>
        )}
        <p className="lb-2d-copy">{spec.caption}</p>
        <div className="lb-2d-foot"><span>{spec.footerNote}</span><span>{pageCode}</span></div>
      </div>
    );
  }

  if (spec.kind === 'case-study') {
    return (
      <div className={`lb-2d-page lb-2d-${side}`}>
        <div className="lb-2d-run"><span>[{spec.number}] {spec.category}</span><span>FICHA</span></div>
        {spec.badge && <span className="lb-2d-badge">{spec.badge}</span>}
        <h3 className="lb-2d-h2">{spec.title}</h3>
        <p className="lb-2d-accent">{spec.subtitle}</p>
        <dl className="lb-2d-meta">
          {(spec.meta || []).map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="lb-2d-blocks">
          {(spec.blocks || []).map(([k, v]) => (
            <div key={k}><h4>{k}</h4><p>{v}</p></div>
          ))}
        </div>
        {spec.image && (
          <figure className={`lb-2d-sheet ${spec.photoMode === 'cover' ? 'cover' : ''}`}>
            <img src={spec.image.src} alt={spec.image.alt} loading="lazy" decoding="async" />
            <figcaption>{spec.sheetTag}</figcaption>
          </figure>
        )}
        <div className="lb-2d-foot"><span>CASO DE ESTUDIO</span><span>{pageCode}</span></div>
      </div>
    );
  }

  if (spec.kind === 'sheet-focus') {
    return (
      <div className={`lb-2d-page lb-2d-${side}`}>
        <div className="lb-2d-run"><span>[{spec.number}] {spec.category}</span><span>DOCUMENTACIÓN</span></div>
        <h3 className="lb-2d-h2">{spec.title}</h3>
        <p className="lb-2d-copy">{spec.description}</p>
        <ul className="lb-2d-bullets">
          {(spec.bullets || []).map(b => <li key={b}>{b}</li>)}
        </ul>
        {spec.image && (
          <figure className="lb-2d-sheet">
            <img src={spec.image.src} alt={spec.image.alt} loading="lazy" decoding="async" />
            <figcaption>{spec.sheetTag}</figcaption>
          </figure>
        )}
        <div className="lb-2d-foot"><span>REVIT BIM</span><span>{pageCode}</span></div>
      </div>
    );
  }

  if (spec.kind === 'sheets-duo') {
    return (
      <div className={`lb-2d-page lb-2d-${side}`}>
        <div className="lb-2d-run"><span>LÁMINAS · {spec.number}</span><span>VISTA TÉCNICA</span></div>
        <h3 className="lb-2d-h3">{spec.heading}</h3>
        <p className="lb-2d-copy">{spec.lead}</p>
        <div className="lb-2d-duo">
          {(spec.images || []).map(img => (
            <figure key={img.src} className="lb-2d-sheet">
              <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
              <figcaption>{img.sheet ? `${img.sheet} · ${img.caption}` : img.alt}</figcaption>
            </figure>
          ))}
        </div>
        <div className="lb-2d-foot"><span>{spec.footerNote}</span><span>{pageCode}</span></div>
      </div>
    );
  }

  if (spec.kind === 'tool-sheet') {
    return (
      <div className={`lb-2d-page lb-2d-${side}`}>
        <div className="lb-2d-run"><span>[{spec.number}] {spec.category}</span><span>{spec.year}</span></div>
        <h3 className="lb-2d-h2">{spec.title}</h3>
        <p className="lb-2d-copy">{spec.description}</p>
        <ToolDiagram type={spec.diagram} />
        {spec.problem && <p className="lb-2d-copy">{spec.problem}</p>}
        <div className="lb-2d-tags">
          {(spec.tools || []).map(t => <span key={t}>{t}</span>)}
        </div>
        {spec.url && (
          <a className="lb-2d-link" href={spec.url} target="_blank" rel="noreferrer">
            Abrir aplicación <ArrowUpRight size={14} />
          </a>
        )}
        <div className="lb-2d-foot"><span>HERRAMIENTA PUBLICADA</span><span>{pageCode}</span></div>
      </div>
    );
  }

  if (spec.kind === 'in-progress') {
    return (
      <div className={`lb-2d-page lb-2d-${side}`}>
        <div className="lb-2d-run"><span>[{spec.number}] {spec.category}</span><span>{spec.badge}</span></div>
        <span className="lb-2d-badge">● {spec.badge}</span>
        <h3 className="lb-2d-h2">{spec.title}</h3>
        <p className="lb-2d-copy">{spec.description}</p>
        {spec.image && (
          <figure className="lb-2d-sheet cover">
            <img src={spec.image.src} alt={spec.image.alt} loading="lazy" decoding="async" />
            <figcaption>{spec.note}</figcaption>
          </figure>
        )}
        {spec.url && (
          <a className="lb-2d-link" href={spec.url}>
            Explorar experiencia inmersiva <ArrowUpRight size={14} />
          </a>
        )}
        <div className="lb-2d-foot"><span>/proyectos/en-estudio/</span><span>{pageCode}</span></div>
      </div>
    );
  }

  return (
    <div className={`lb-2d-page lb-2d-${side}`}>
      <div className="lb-2d-run"><span>{spec.eyebrow}</span><span>CONTACTO</span></div>
      <h3 className="lb-2d-h1">{spec.title}</h3>
      <p className="lb-2d-author">{spec.author}</p>
      <p className="lb-2d-copy">{spec.affiliation}</p>
      <ul className="lb-2d-specs">
        {(spec.specialties || []).map(s => <li key={s}>{s}</li>)}
      </ul>
      <p className="lb-2d-copy">{spec.note}</p>
      <div className="lb-2d-tags">
        {spec.email && (
          <a className="lb-2d-link" href={`mailto:${spec.email}`}>
            {spec.email} <ArrowUpRight size={14} />
          </a>
        )}
        {spec.linkedin && (
          <a className="lb-2d-link" href={spec.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight size={14} />
          </a>
        )}
        {spec.instagram && (
          <a className="lb-2d-link" href={spec.instagram} target="_blank" rel="noreferrer">
            Instagram · @yhovelalex <ArrowUpRight size={14} />
          </a>
        )}
        {spec.github && (
          <a className="lb-2d-link" href={spec.github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={14} />
          </a>
        )}
      </div>
      <div className="lb-2d-foot"><span>PORTAFOLIO VOL. 01</span><span>{pageCode}</span></div>
    </div>
  );
}

export default function BookFallback2D({ spreads, spreadIndex, onSpreadChange, onOpenProject, projects }) {
  const touchStartX = useRef(null);
  const spread = spreads[spreadIndex] || spreads[0];
  if (!spread) return null;

  function onTouchStart(e) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e) {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0 && spreadIndex < spreads.length - 1) onSpreadChange(spreadIndex + 1);
    if (dx > 0 && spreadIndex > 0) onSpreadChange(spreadIndex - 1);
  }

  return (
    <div className="lb-2d-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <article className="lb-2d-spread" key={spread.id} aria-label={spread.title}>
        <PageContent
          spec={spread.left}
          side="left"
          pageNum={spreadIndex * 2 + 1}
          onJump={onSpreadChange}
          onOpenProject={onOpenProject}
          projects={projects}
        />
        <PageContent
          spec={spread.right}
          side="right"
          pageNum={spreadIndex * 2 + 2}
          onJump={onSpreadChange}
          onOpenProject={onOpenProject}
          projects={projects}
        />
      </article>
    </div>
  );
}
