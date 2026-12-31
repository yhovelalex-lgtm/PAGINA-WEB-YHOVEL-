import useProjectDetail from './hooks/useProjectDetail.js';
import ProjectExperience from './components/ProjectExperience.jsx';
import ProjectCaseStudy from './components/ProjectCaseStudy.jsx';
import PortfolioPresentation from './components/PortfolioPresentation.jsx';
import React,{useState,useEffect,useRef,useMemo} from 'react';
import {motion,AnimatePresence,useReducedMotion} from 'framer-motion';
import {ArrowUpRight,ArrowRight,Plus,Minus,X,Code2,Box,Layers,GitBranch,Check,Mail,MoveHorizontal,Maximize2,RotateCw,Download,Settings2,ChevronLeft,ChevronRight} from 'lucide-react';
import CONFIG from '../public/content/site.json';
import useGitHubProjects from './hooks/useGitHubProjects.js';
import Building from './components/Building.jsx';
import Swarm from './components/Swarm.jsx';
import SequenceBar from './components/SequenceBar.jsx';
import Modal from './components/Modal.jsx';
import ContentStudio from './components/ContentStudio.jsx';
import ProjectMedia from './components/ProjectMedia.jsx';
import Portal from './components/Portal.jsx';
import AppHub from './components/AppHub.jsx';
export default function Portfolio(){
  const cms=useGitHubProjects();
  const detail=useProjectDetail(cms.projects);
  const [category,setCategory]=useState('Todos'),[active,setActive]=useState(0),[modal,setModal]=useState(null),[compare,setCompare]=useState(52),[zoom,setZoom]=useState(100),[award,setAward]=useState(0),[view,setView]=useState(false),[swarm,setSwarm]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(pointer:fine)').matches);
  const carousel=useRef(),cards=useRef([]),scrubLock=useRef(0);
  const reduced=useReducedMotion();
  useEffect(()=>{if(category!=='Todos'&&!cms.projects.some(p=>p.category===category))setCategory('Todos')},[cms.projects,category]);
  const categories=['Todos',...new Set(cms.projects.map(p=>p.category))];
  const filtered=useMemo(()=>cms.projects.filter(p=>category==='Todos'||p.category===category),[category,cms.projects]);
  useEffect(()=>{setActive(0);if(carousel.current)carousel.current.scrollLeft=0},[category]);
  const realProjectsCount=useMemo(()=>cms.projects.filter(p=>!p.demo).length,[cms.projects]);
  const totalPlatesCount=useMemo(()=>cms.projects.reduce((sum,p)=>sum+(p.gallery?.length||0),0),[cms.projects]);
  const heroStats=[
    [String(realProjectsCount||cms.projects.length).padStart(2,'0'),'','Proyectos y plataformas'],
    [String(totalPlatesCount||60),'+','Láminas y vistas'],
    ['02','','Premios · 1er Lugar y Top 7']
  ];
  const milestones=[
    {
      year:'2026',
      title:'Top 7 Mejores Proyectos · Curso AECODE Becarios',
      subtitle:'MODUL-AI & ARQUI-FÁCIL · Plataformas digitales para arquitectura',
      detail:'Reconocimiento entre los 7 mejores proyectos del programa AECODE Becarios tanto por MODUL-AI (estudio generativo 2D/3D de vivienda modular con despiece y metrados) como por ARQUI-FÁCIL (flujo de 6 módulos desde programa arquitectónico hasta topología Metaball y láminas A3).',
      projectIds:['modul-ai','arqui-facil']
    },
    {
      year:'2025',
      title:'1er Lugar · Concurso Construye para Crecer',
      subtitle:'VIVACC · Prototipo de Vivienda con Condiciones de Acceso Universal',
      detail:'Primer Lugar nacional con la propuesta «Dualidad Habitada» en San Martín de Porres, Lima. Participación en equipo como arquitecto en diseño, modelador y coordinador BIM multidisciplinar bajo normativa A.120.',
      projectIds:['vivacc-acceso-universal']
    },
    {
      year:'2025',
      title:'Concursos de Arquitectura y Coordinación BIM',
      subtitle:'SARUYKUY Choquequirao (Archland) & SUM · CAP Regional Piura',
      detail:'Desarrollo en equipo de propuestas integrales de concurso combinando modelado BIM en Revit, coordinación técnica, visualización en D5 Render y recorrido virtual.',
      projectIds:['choquequirao-saruykuy','cap-regional-piura']
    }
  ];
  function scrub(n){const bounded=Math.max(0,Math.min(filtered.length-1,n));scrubLock.current=Date.now()+480;setActive(bounded);const el=cards.current[bounded];if(el&&carousel.current)carousel.current.scrollTo({left:el.offsetLeft-carousel.current.offsetLeft,behavior:reduced?'auto':'smooth'})}
  function download(){const blob=new Blob([JSON.stringify(cms.projects,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='projects.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  function openById(id){const found=cms.projects.find(p=>p.id===id);if(found)detail.open(found)}
  return <>
    {swarm&&<Swarm/>}
    <SequenceBar swarm={swarm} setSwarm={setSwarm}/>
    <header className="nav"><a className="brand" href="#home">YA<span>®</span><span className="brand-sub">ARCHITECTURE<br/>× TECHNOLOGY</span></a><nav><a href="#portal">Inicio</a><a href="#apps">Apps</a><a href="#work">Proyectos</a><a href="#about">Proceso</a><a href="#contact">Contacto <ArrowUpRight size={13}/></a></nav><button className="nav-status" onClick={()=>setSwarm(!swarm)} aria-pressed={swarm}><span className={swarm?'dot':'dot off'}/> ROBOT SWARM {swarm?'ON':'OFF'}</button></header>
    <main>
      <Portal/>
      <section id="home" className="hero"><div className="hero-top mono"><span>PUNO, PERÚ / 15°50′ S</span><span>PORTAFOLIO EXPERIMENTAL — VOL. 01</span></div><div className="hero-word" aria-hidden="true">PORTFOLIO</div><div className="hero-layout"><div className="intro"><div className="eyebrow"><span className="dot"/> IDEAS CON ESTRUCTURA</div><h1>Diseño espacios.<br/>Conecto <em>ideas.</em></h1><p>Entre la arquitectura y el código.<br/>Explorando nuevas formas de crear,<br/>construir y transformar.</p><a className="black" href="#work">Explorar proyectos <ArrowUpRight size={18}/></a><div className="author"><span>{CONFIG.name} {CONFIG.surname}</span><small>{CONFIG.role}</small></div></div><div className="portrait"><svg viewBox="0 0 340 440" role="img" aria-label="Silueta de referencia: reemplazar por retrato del autor"><defs><linearGradient id="person" x2="1" y2="1"><stop stopColor="#c5c7c8"/><stop offset="1" stopColor="#555a60"/></linearGradient><pattern id="lines" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0v5" stroke="#ffffff" strokeOpacity=".13"/></pattern></defs><ellipse cx="170" cy="425" rx="150" ry="12" fill="#ddd"/><path d="M35 435l17-143q4-38 67-59l18-36h65l18 36q65 21 70 59l17 143Z" fill="url(#person)"/><path d="M127 197v43l43 44 43-44-13-43" fill="#aaaeb0"/><path d="M113 116q-2-65 58-65t58 65l-9 64q-13 45-49 46-39-4-50-46Z" fill="#c5c7c8"/><path d="M113 123q-19-87 48-88 80-5 69 90l-18-34-56-6-35 18Z" fill="#5a6066"/><path d="M115 132l42-3m25 0 40 3m-65-3 25 0m-67 3 5 23 33 1 4-27m25 0 5 27 32-1 3-23" stroke="#646b71" strokeWidth="3" fill="none"/><path d="M162 181q10 5 21-1M170 143l-5 24 12 1" stroke="#979ca0" strokeWidth="2"/><path d="M120 237l50 47-30 150M217 237l-47 47 31 150" stroke="#e4e4e7" opacity=".4"/><path d="M35 435l17-143q4-38 67-59l18-36h65l18 36q65 21 70 59l17 143Z" fill="url(#lines)"/></svg><span className="portrait-tag mono">[ ESPACIO PARA TU RETRATO ]</span><span className="cross c1">+</span><span className="cross c2">+</span></div><div className="hero-right"><div className="stats">{heroStats.map(([n,suffix,l])=><div key={l}><strong>{n}{suffix?<sup>{suffix}</sup>:null}</strong><span>{l}</span></div>)}</div><button className="live-widget" onClick={()=>setView(!view)} aria-label={`LIVE VIEW / ${view?'WIREFRAME':'SOLID'} MODEL_001 — Alternar visor técnico`}><span className="mono"><span className="dot"/> LIVE VIEW / {view?'WIREFRAME':'SOLID'}</span><motion.div animate={reduced?{}:{rotate:[-2,2,-2]}} transition={{duration:7,repeat:Infinity}}><Building wire={view}/></motion.div><span className="mono widget-bottom">MODEL_001 <Maximize2 size={12}/></span></button></div></div><div className="hero-bottom mono"><span>DISEÑO CON INTENCIÓN. TECNOLOGÍA CON PROPÓSITO.</span><a href="#work">SCROLL TO EXPLORE ↓</a></div></section>
      <section id="work" className="section work"><div className="section-heading"><div><span className="eyebrow">01 / SELECCIÓN DE TRABAJOS</span><h2>Ideas que toman <em>forma.</em></h2></div><button className="outline" onClick={()=>setModal('git')}><GitBranch size={15}/> Preparar proyecto <Plus size={16}/></button></div><PortfolioPresentation projects={cms.projects} onOpen={detail.open}/><ProjectExperience projects={cms.projects} onOpen={detail.open}/><div className="filter-row"><div className="tabs">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c} <small>{c==='Todos'?cms.projects.length:cms.projects.filter(p=>p.category===c).length}</small></button>)}</div><span className="mono sync"><span className="dot"/>{cms.status}</span></div>{cms.error&&<p className="text-red-700" role="alert">{cms.error}</p>}<div className="carousel" ref={carousel} onScroll={()=>{if(Date.now()<scrubLock.current)return;const el=carousel.current;if(el){let closest=0,delta=Infinity;cards.current.slice(0,filtered.length).forEach((c,i)=>{if(c){const d=Math.abs(c.offsetLeft-el.offsetLeft-el.scrollLeft);if(d<delta){closest=i;delta=d}}});setActive(closest)}}}>{filtered.map((p,i)=><motion.button key={p.id} ref={el=>cards.current[i]=el} className={'project '+(active===i?'active':'')} onClick={()=>detail.open(p)} whileHover={reduced?{}:{y:-4}}><div className="project-image"><ProjectMedia project={p}/><span className="project-number mono">{String(i+1).padStart(2,'0')} / {p.year}</span><span className="project-arrow"><ArrowUpRight size={21}/></span></div><div className="project-caption"><div><span className="mono muted">{p.category}{p.badge?` / ${p.badge.toUpperCase()}`:p.demo?" / DEMO":""}</span><h3>{p.title}</h3></div><span className="mono muted">↗</span></div></motion.button>)}</div><div className="timeline"><div className="flex justify-between mono mb-3"><span><span className="dot"/> PROJECT SEQUENCE</span><span>{String(filtered.length?active+1:0).padStart(2,'0')} / {String(filtered.length).padStart(2,'0')} <button aria-label="Proyecto anterior" disabled={active===0} onClick={()=>scrub(active-1)}><ChevronLeft size={14}/></button><button aria-label="Proyecto siguiente" disabled={!filtered.length||active>=filtered.length-1} onClick={()=>scrub(active+1)}><ChevronRight size={14}/></button></span></div><div className="scrubber"><div className="ticks"/ ><div className="tracks">{filtered.map((p,i)=><div key={p.id} className={i===active?'track active':'track'}><span>{p.title}</span></div>)}</div><div className="playhead" style={{left:`${filtered.length<=1?0:active/(filtered.length-1)*100}%`}}><span/></div><input aria-label="Desplazar línea de tiempo de proyectos" type="range" min="0" max={Math.max(0,filtered.length-1)} step="1" disabled={filtered.length<2} value={active} onChange={e=>scrub(+e.target.value)}/></div><div className="mono muted mt-3 flex justify-between"><span>00:00:00</span><span>ARRASTRA PARA EXPLORAR <MoveHorizontal size={12}/></span><span>00:{String(filtered.length).padStart(2,'0')}:00</span></div></div><div className="demo-note mono">PROYECTOS / ESTUDIOS CONCEPTUALES IDENTIFICADOS <button onClick={download}><Download size={12}/> EXPORTAR JSON</button></div></section>
      <div className="marquee"><div>{[0,1].map(n=><div key={n} aria-hidden={n===1}>{['AUTODESK REVIT','◆ D5 RENDER','◈ DYNAMO','{ } PYTHON','◉ RHINO','⌘ FIGMA','⚛ REACT','◇ GITHUB'].map(t=><span key={t}>{t}</span>)}</div>)}</div></div>
      <AppHub projects={cms.projects} onOpenProject={detail.open}/>
      <section className="section awards"><div><span className="eyebrow">02 / RECONOCIMIENTOS</span><h2>El valor está<br/>en el <em>proceso.</em></h2><div className="award-count">03<span>/ HITOS Y PREMIOS</span></div><p className="muted">Logros en concursos de arquitectura, coordinación BIM<br/>y desarrollo de plataformas digitales interactivas.</p></div><div className="award-list">{milestones.map((m,i)=><div className="award" key={m.title}><button onClick={()=>setAward(award===i?null:i)} aria-expanded={award===i}><span className="mono">{m.year}</span><span><strong>{m.title}</strong><small>{m.subtitle}</small></span>{award===i?<Minus size={18}/>:<ArrowUpRight size={18}/>}</button><AnimatePresence>{award===i&&<motion.div className="award-body" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}><p>{m.detail}</p><div className="award-links">{m.projectIds.map(pid=>{const pr=cms.projects.find(p=>p.id===pid);return pr?<button key={pid} type="button" className="award-project-btn" onClick={()=>openById(pid)}>Ver {pr.title.split(' · ')[0]} <ArrowUpRight size={13}/></button>:null})}</div></motion.div>}</AnimatePresence></div>)}</div></section>
      <section className="compare-section"><div className="section compare-layout"><div><span className="eyebrow">03 / DEL CONCEPTO A LA EXPERIENCIA</span><h2>FROM RAW.<br/><span className="muted">TO REAL.</span></h2><p className="muted">Una idea. Dos formas de verla.<br/>Explora la transición del modelo técnico<br/>a la expresión material.</p><div className="control"><label htmlFor="reveal">01 / REVELAR RESULTADO <span>{compare}%</span></label><input id="reveal" type="range" value={compare} min="0" max="100" onChange={e=>setCompare(+e.target.value)}/></div><div className="control"><label htmlFor="zoom">02 / ESCALA DEL VISOR <span>{zoom}%</span></label><input id="zoom" type="range" min="100" max="150" value={zoom} onChange={e=>setZoom(+e.target.value)}/></div><button className="mono" onClick={()=>{setCompare(52);setZoom(100)}}><RotateCw size={13}/> RESTABLECER VISTA</button></div><div className="compare-view"><div className="compare-layer"><div style={{transform:`scale(${zoom/100})`}}><Building wire/></div></div><div className="compare-layer" style={{clipPath:`inset(0 ${100-compare}% 0 0)`}}><div style={{transform:`scale(${zoom/100})`}}><Building/></div></div><div className="compare-line" style={{left:`${compare}%`}}><span><MoveHorizontal size={20}/></span></div><input aria-label="Comparador antes y después" className="compare-input" type="range" min="0" max="100" value={compare} onChange={e=>setCompare(+e.target.value)}/><div className="compare-labels mono"><span>REAL / MATERIAL</span><span>RAW / WIREFRAME</span></div><span className="compare-foot mono">ESTUDIO VOLUMÉTRICO — ILUSTRACIÓN VECTORIAL</span></div></div></section>
      <section id="about" className="section"><div className="section-heading"><div><span className="eyebrow">04 / CÓMO PIENSO, CÓMO CREO</span><h2>Más allá de las <em>herramientas.</em></h2></div><span className="mono muted">HUMAN IDEAS. DIGITAL PRECISION.</span></div><div className="skills-grid"><div><h3><Code2 size={18}/> Caja de herramientas</h3><p className="muted small">Niveles ilustrativos · personalizables</p>{[['Revit / BIM',90],['Dynamo / Python',80],['Diseño paramétrico',75],['React / Interfaces',70]].map(([t,v])=><div className="skill" key={t}><div><span>{t}</span><span className="mono">{v}%</span></div><div className="bar"><motion.span initial={{width:0}} whileInView={{width:v+'%'}} viewport={{once:true}} transition={{duration:reduced?0:1}}/></div></div>)}</div><div className="method"><h3><Layers size={18}/> Una metodología clara</h3>{[['Observar','Entender el contexto y hacer las preguntas correctas.'],['Conectar','Cruzar disciplinas para encontrar nuevas posibilidades.'],['Prototipar','Hacer visible una idea. Probar, aprender y ajustar.'],['Construir','Convertir la complejidad en soluciones útiles.']].map(([t,d],i)=><div key={t}><span className="mono">0{i+1}</span><p><strong>{t}</strong><small>{d}</small></p></div>)}</div><motion.div whileHover={reduced?{}:{rotate:-1}} className="philosophy"><Box size={29} strokeWidth={1}/><span className="mono">MI FILOSOFÍA</span><blockquote>La mejor tecnología<br/>es la que hace<br/>espacio para<br/><em>las personas.</em></blockquote><span className="mono">MENOS RUIDO. MÁS INTENCIÓN. ↗</span></motion.div></div><div className="experience"><div><span className="eyebrow">05 / TRAYECTORIA</span><h2>Siempre en<br/><em>construcción.</em></h2></div><div className="experience-list">{[['ACTUALIDAD','Arquitectura + tecnología','Desarrollo de herramientas web para diseño arquitectónico (Top 7 AECODE Becarios: MODUL-AI y ARQUI-FÁCIL) y concursos nacionales.'],['EN DESARROLLO','Modelado BIM y automatización','Coordinación multidisciplinar en Revit, visualización en D5 Render y procesos paramétricos con Dynamo.'],['FORMACIÓN','Arquitectura y Urbanismo','Universidad Nacional del Altiplano · Puno, Perú.']].map(([y,t,d])=><div key={y}><span className="mono muted">{y}</span><h3>{t}</h3><p className="muted">{d}</p></div>)}</div></div></section>
      <footer id="contact"><div className="section"><span className="eyebrow"><span className="dot"/> EL SIGUIENTE PROYECTO EMPIEZA CON UNA CONVERSACIÓN</span><div className="contact-row"><h2>LET’S WORK<br/><em>TOGETHER.</em><span className="blue">↗</span></h2><motion.button whileHover={reduced?{}:{y:-6,rotate:2}} className="contact-card" onClick={()=>setModal('contact')}><Mail size={24}/><span>¿Una idea en mente?</span><strong>Hablemos.</strong><ArrowUpRight size={28}/></motion.button></div><div className="footer-bottom mono"><span>© 2026 {CONFIG.name.toUpperCase()} / PORTFOLIO</span><div>{CONFIG.email?<a href={'mailto:'+CONFIG.email}>EMAIL ↗</a>:<button onClick={()=>setModal('contact')}>CONTACTO ↗</button>}{CONFIG.linkedin&&<a href={CONFIG.linkedin} target="_blank" rel="noreferrer">LINKEDIN ↗</a>}{CONFIG.instagram&&<a href={CONFIG.instagram} target="_blank" rel="noreferrer">INSTAGRAM ↗</a>}<a href={CONFIG.github||'https://github.com'} target="_blank" rel="noreferrer">{CONFIG.github?'GITHUB':'GITHUB / PLATAFORMA'} ↗</a><a href="#home">VOLVER ARRIBA ↑</a></div></div></div></footer>
    </main>
    <AnimatePresence>
      {modal==='git'&&<ContentStudio cms={cms} onClose={()=>setModal(null)}/>}
      {modal==='contact'&&<Modal title="Construyamos algo juntos." onClose={()=>setModal(null)}>
        <p className="muted">Disponible para prácticas preprofesionales, colaboración en oficinas de arquitectura y BIM, concursos y desarrollo de herramientas digitales aplicadas al diseño.</p>
        <div className="contact-channels">
          {CONFIG.email&&(
            <a className="black" href={'mailto:'+CONFIG.email}><Mail size={15}/> {CONFIG.email}<ArrowUpRight size={16}/></a>
          )}
          {CONFIG.linkedin&&(
            <a className="outline" href={CONFIG.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={15}/></a>
          )}
          {CONFIG.instagram&&(
            <a className="outline" href={CONFIG.instagram} target="_blank" rel="noreferrer">Instagram · @yhovelalex <ArrowUpRight size={15}/></a>
          )}
          {CONFIG.github&&(
            <a className="outline" href={CONFIG.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/></a>
          )}
        </div>
        <p className="mt-5"><strong>{CONFIG.name} {CONFIG.surname}</strong><br/><span className="muted">Estudiante de Arquitectura y Urbanismo · UNA Puno, Perú<br/>Revit · D5 Render · Dynamo · React</span></p>
      </Modal>}
      {detail.project&&<ProjectCaseStudy project={detail.project} onClose={detail.close} onContact={()=>{detail.close();setModal('contact')}}/>}
    </AnimatePresence>
  </>}

