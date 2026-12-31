import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Award, Eye } from 'lucide-react';
import apps from '../../public/content/apps.json';

export default function AppHub({ projects = [], onOpenProject }) {
  const reduced = useReducedMotion();

  return (
    <section id="apps" className="section app-hub">
      <div className="section-heading">
        <div>
          <span className="eyebrow">UN ECOSISTEMA EN CONSTRUCCIÓN · TOP 7 AECODE BECARIOS</span>
          <h2>
            Ideas que también
            <br />
            se convierten en <em>herramientas.</em>
          </h2>
        </div>
        <p className="muted">
          Plataformas web desarrolladas para diseño generativo y programación arquitectónica.
          <br />
          Abre la aplicación en vivo o explora sus módulos con zoom.
        </p>
      </div>

      <div className="app-grid">
        {apps.map((app, i) => {
          const linkedProject = projects.find(p => p.id === (app.projectId || app.id));
          return (
            <motion.article
              className="app-card"
              key={app.id}
              whileHover={reduced ? {} : { y: -6 }}
            >
              <a
                className="app-art-link"
                href={app.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Abrir ${app.name} en una nueva pestaña`}
              >
                <div className="app-art">
                  {app.cover?.src ? (
                    <img
                      className="app-preview"
                      src={app.cover.src}
                      srcSet={app.cover.srcSet}
                      sizes="(max-width: 640px) 92vw, 640px"
                      width={app.cover.width}
                      height={app.cover.height}
                      alt={app.cover.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : i === 0 ? (
                    <div className="module-cluster" aria-hidden="true">
                      {[0, 1, 2, 3, 4, 5].map(n => (
                        <motion.i
                          key={n}
                          animate={reduced ? {} : { y: [0, -10, 0] }}
                          transition={{ duration: 4, repeat: Infinity, delay: n * 0.3 }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="bubble-cluster" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map(n => (
                        <motion.i
                          key={n}
                          animate={reduced ? {} : { scale: [1, 1.1, 1] }}
                          transition={{ duration: 4, repeat: Infinity, delay: n * 0.4 }}
                        />
                      ))}
                    </div>
                  )}
                  <span className="mono app-art-tag">
                    0{i + 1} / PLATAFORMA EN VIVO
                  </span>
                </div>
              </a>

              <div className="app-meta">
                <div className="app-meta-top">
                  <span className="eyebrow">
                    <span className="dot" />
                    {app.status}
                  </span>
                  {app.award && (
                    <span className="app-award-pill">
                      <Award size={12} aria-hidden="true" />
                      {app.award}
                    </span>
                  )}
                </div>

                <h3>
                  <a href={app.url} target="_blank" rel="noreferrer">
                    {app.name}
                    <ArrowUpRight size={22} />
                  </a>
                </h3>
                {app.subtitle && <p className="app-subtitle">{app.subtitle}</p>}
                <p>{app.description}</p>

                {Array.isArray(app.highlights) && app.highlights.length > 0 && (
                  <div className="app-highlights">
                    {app.highlights.map(tag => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                )}

                <div className="app-actions">
                  <a
                    className="app-link-primary"
                    href={app.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Abrir aplicación <ArrowUpRight size={15} />
                  </a>
                  {linkedProject && onOpenProject && (
                    <button
                      type="button"
                      className="app-link-secondary"
                      onClick={() => onOpenProject(linkedProject)}
                    >
                      <Eye size={14} /> Ver cómo funciona ({linkedProject.gallery?.length || 4} vistas)
                    </button>
                  )}
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
