import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Award, Film, Mail, X } from 'lucide-react';
import ProjectMedia from './ProjectMedia';
import ProjectGallery from './ProjectGallery';
import '../styles/case-study.css';

export default function ProjectCaseStudy({ project, onClose, onContact }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current?.focus();
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [onClose]);

  if (!project) return null;

  const isExternal = project.url?.startsWith('https://');
  const narrativeBlocks = [
    ['01 / PROBLEMA', project.problem],
    ['02 / CONCEPTO', project.concept],
    ['03 / PROCESO', project.process],
    ['04 / RESULTADO', project.result],
  ].filter(([, value]) => Boolean(value));

  return (
    <div
      className="cs-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-title"
      onClick={onClose}
    >
      <article className="cs-sheet" onClick={e => e.stopPropagation()}>
        <header className="cs-topbar">
          <div className="cs-crumbs">
            <span>CASO DE ESTUDIO</span>
            <span>/</span>
            <span>{project.category}</span>
            {project.badge && <span className="cs-status-badge">{project.badge}</span>}
          </div>
          <button
            ref={closeRef}
            type="button"
            className="cs-close"
            onClick={onClose}
            aria-label="Cerrar caso de estudio"
          >
            <X size={18} /> Cerrar
          </button>
        </header>

        <div className="cs-body">
          <section className="cs-hero">
            <div className="cs-hero-copy">
              <span className="cs-eyebrow">
                {project.year} {project.location ? `· ${project.location}` : ''}
              </span>
              {project.award && (
                <div className="cs-award-pill">
                  <Award size={14} aria-hidden="true" />
                  <span>{project.award}</span>
                </div>
              )}
              <h2 id="cs-title">{project.title}</h2>
              <p className="cs-lead">{project.description}</p>
              <div className="cs-actions">
                {project.url && (
                  <a
                    className="cs-btn-primary"
                    href={project.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noreferrer' : undefined}
                  >
                    {isExternal ? 'Abrir aplicación' : 'Explorar experiencia'} <ArrowUpRight size={15} />
                  </a>
                )}
                {onContact && (
                  <button type="button" className="cs-btn-secondary" onClick={onContact}>
                    <Mail size={15} /> Consultar sobre este proyecto
                  </button>
                )}
              </div>
            </div>
            <div className="cs-hero-media">
              <ProjectMedia project={project} />
            </div>
          </section>

          <section className="cs-ficha" aria-label="Ficha técnica">
            <dl>
              <div>
                <dt>AÑO</dt>
                <dd>{project.year}</dd>
              </div>
              {project.location && (
                <div>
                  <dt>UBICACIÓN</dt>
                  <dd>{project.location}</dd>
                </div>
              )}
              {project.type && (
                <div>
                  <dt>TIPO</dt>
                  <dd>{project.type}</dd>
                </div>
              )}
              {project.role && (
                <div>
                  <dt>ROL</dt>
                  <dd>{project.role}</dd>
                </div>
              )}
              <div>
                <dt>SOFTWARE / HERRAMIENTAS</dt>
                <dd className="cs-tool-list">
                  {(project.tools || []).map(t => <span key={t}>{t}</span>)}
                </dd>
              </div>
            </dl>
          </section>

          {narrativeBlocks.length > 0 && (
            <section className="cs-narrative" aria-label="Desarrollo del proyecto">
              {narrativeBlocks.map(([label, text]) => (
                <div key={label} className="cs-narrative-card">
                  <span>{label}</span>
                  <p>{text}</p>
                </div>
              ))}
            </section>
          )}

          {project.video?.src && (
            <section className="cs-video-section" aria-label="Recorrido arquitectónico en video">
              <div className="cs-video-head">
                <span className="cs-eyebrow">
                  <Film size={13} aria-hidden="true" /> RECORRIDO ARQUITECTÓNICO
                </span>
                <h3>{project.video.title || 'Recorrido virtual del proyecto'}</h3>
              </div>
              <div className="cs-video-frame">
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={project.video.poster}
                >
                  <source src={project.video.src} type="video/mp4" />
                  Tu navegador no admite la reproducción de video HTML5.
                </video>
              </div>
            </section>
          )}

          <ProjectGallery
            images={project.gallery}
            isDigitalTool={project.category === 'Experiencias digitales'}
          />

          <footer className="cs-footer">
            <span>
              {project.demo ? 'ESTUDIO CONCEPTUAL / REFERENCIA' : 'PROYECTO DE PORTAFOLIO'} · /proyectos/{project.id}
            </span>
          </footer>
        </div>
      </article>
    </div>
  );
}
