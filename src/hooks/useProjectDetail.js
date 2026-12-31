import { useEffect, useState } from 'react';

const DEFAULT_TITLE = 'Yhovel Alex — Arquitectura × Tecnología';
const DEFAULT_DESC = 'Yhovel Alex: arquitectura, BIM, automatización y herramientas digitales. Explora el portafolio y sus aplicaciones.';

export function parseProjectSlug(pathname = '/', search = '') {
  const params = new URLSearchParams(search);
  const queryId = params.get('proyecto');
  if (queryId) return queryId;

  const match = /^\/proyectos\/([a-z0-9-]+)\/?$/i.exec(pathname);
  if (match && match[1] !== 'en-estudio') {
    return match[1];
  }
  return null;
}

function currentId() {
  return parseProjectSlug(window.location.pathname, window.location.search);
}

export default function useProjectDetail(projects) {
  const [id, setId] = useState(currentId);

  useEffect(() => {
    const sync = () => setId(currentId());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const project = projects.find(item => item.id === id) || null;

  // Dynamic document title & meta description per project route
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (project) {
      document.title = `${project.title} — Yhovel Alex`;
      if (metaDesc) metaDesc.setAttribute('content', project.description.slice(0, 158));
    } else {
      document.title = DEFAULT_TITLE;
      if (metaDesc) metaDesc.setAttribute('content', DEFAULT_DESC);
    }
  }, [project]);

  function open(target) {
    if (!target?.id) return;
    history.pushState({ folioDetail: true }, '', `/proyectos/${target.id}`);
    setId(target.id);
  }

  function close() {
    if (history.state?.folioDetail) {
      history.back();
    } else {
      history.replaceState(null, '', '/#work');
      setId(null);
      document.getElementById('work')?.scrollIntoView();
    }
  }

  return { project, open, close };
}
