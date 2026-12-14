import React, {useEffect, useRef, useState} from 'react';
import {Player, type PlayerRef} from '@remotion/player';
import {getProject, projects, type MgProject} from './catalog';

const readRoute = (): string => {
  const hash = window.location.hash;
  if (!hash || hash === '#' || hash === '#/') return '';
  return hash.startsWith('#/') ? decodeURIComponent(hash.slice(2)) : '';
};

const Brand: React.FC = () => (
  <a className="brand" href="#/" aria-label="MyMG 首页">
    <span className="brand-square" aria-hidden="true"><span/></span>
    <span><span>MY<span className="brand-accent">MG</span></span><small>LABORATORY</small></span>
  </a>
);

const HbmArtwork: React.FC = () => (
  <div className="artwork artwork-hbm" aria-hidden="true">
    <div className="chip-floor" />
    <div className="gpu-chip"><span>GPU</span></div>
    <div className="hbm-chip hbm-chip-a"><i/><i/><i/><i/></div>
    <div className="hbm-chip hbm-chip-b"><i/><i/><i/><i/></div>
    <div className="trace trace-one"/><div className="trace trace-two"/>
    <span className="artwork-label">3D / DRAM / TSV</span>
  </div>
);

const ClockArtwork: React.FC = () => (
  <div className="artwork artwork-clock" aria-hidden="true">
    <div className="clock-arc"/>
    <div className="clock-wheel"><div className="clock-wheel-core"/></div>
    <div className="clock-anchor"/>
    <div className="clock-pendulum"><div className="clock-bob"/></div>
    <div className="clock-dial"><div className="clock-hand"/></div>
    <span className="artwork-label">PENDULUM / TICK / TOCK</span>
  </div>
);

const SteamArtwork: React.FC = () => (
  <div className="artwork artwork-steam" aria-hidden="true">
    <div className="steam-cylinder"><span className="steam-heat"/></div>
    <div className="steam-top-pipe"/>
    <div className="steam-crosshead"/>
    <div className="steam-conrod"/>
    <div className="steam-flywheel"><span/><span/><span/><span/></div>
    <div className="steam-cut-rim"/>
  </div>
);

const CpuGpuArtwork: React.FC = () => (
  <div className="artwork artwork-cpu-gpu artwork-cpu-gpu-minimal" aria-hidden="true">
    <div className="mini-die mini-cpu">
      {Array.from({length:4},(_,i)=><i key={i}/>)}
    </div>
    <div className="mini-die mini-gpu">
      {Array.from({length:64},(_,i)=><i key={i}/>)}
    </div>
    <div className="mini-labels"><b>CPU</b><b>GPU</b></div>
  </div>
);

const AutomaticArtwork: React.FC = () => (
  <div className="artwork artwork-automatic" aria-hidden="true">
    <div className="auto-stock"/><div className="auto-body"/>
    <div className="auto-bolt"/><div className="auto-barrel"/>
    <div className="auto-mag"/><div className="auto-grip"/>
  </div>
);

declare const __MG_HISTORY__: Record<string, Pick<MgProject, 'createdAt' | 'updatedAt'>>;

const Dates: React.FC<{project: MgProject}> = ({project}) => {
  const {createdAt, updatedAt} = __MG_HISTORY__[project.id] ?? project;
  return <div className="project-dates" data-testid="project-dates">
    <span>创建 <time dateTime={createdAt}>{createdAt}</time></span>
    <span>最后修改 <time dateTime={updatedAt}>{updatedAt}</time></span>
  </div>;
};

const EditionLink: React.FC<{project: MgProject}> = ({project}) => {
  const other = project.remakeOf ? getProject(project.remakeOf) : projects.find(p => p.remakeOf === project.id);
  return other ? <a className="edition-link" href={`#/${other.id}`}>
    {project.remakeOf ? '观看原版' : '观看重制版'}　{other.title} ↗
  </a> : null;
};

const ProjectCard: React.FC<{project: MgProject; index: number}> = ({project, index}) => (
  <a className="project-card" href={`#/${encodeURIComponent(project.id)}`} data-testid={`project-${project.id}`}>
    <div className="project-art">
      {project.cover?.type === 'hbm' ? <HbmArtwork /> :
        project.cover?.type === 'clock' ? <ClockArtwork /> :
        project.cover?.type === 'steam' ? <SteamArtwork /> :
        project.cover?.type === 'cpu-gpu' ? <CpuGpuArtwork /> :
        project.cover?.type === 'automatic-fire' ? <AutomaticArtwork /> :
        project.cover?.type === 'image' ?
          <img className="artwork-cover" src={project.cover.src} alt={project.cover.alt} loading="lazy" /> :
          <div className="artwork artwork-placeholder" aria-hidden="true">
            <div className="placeholder-disc"/><div className="placeholder-orbit"/>
            <span>{project.titleEn}</span>
          </div>}
      <span className="card-index">{String(index+1).padStart(2,'0')} / {String(projects.length).padStart(2,'0')}</span>
      <span className="view-button">进入播放页 ↗</span>
    </div>
    <div className="project-description">
      <div className="card-kicker"><span>{project.category}</span><span className="status-dot"/> {project.status}</div>
      <div className="card-title">{project.title}</div>
      <p>{project.description}</p>
      <Dates project={project}/>
      <div className="card-footer">{(project.durationInFrames/project.fps).toFixed(1)} 秒　·　{project.width} × {project.height}　·　{project.fps} 帧/秒 <span>→</span></div>
    </div>
  </a>
);

const featured = projects.filter(project => project.featured);

const Home: React.FC = () => (
  <main className="page-container">
    <section className="premieres">
      <div className="premiere-head">
        <div>
          <div className="eyebrow"><span className="eyebrow-line"/> MOTION GRAPHICS LAB</div>
          <h1>动态<span>图形</span>实验室</h1>
        </div>
        <p>浏览器实时渲染　/　可暂停、逐帧查看</p>
      </div>
      <div className="section-title">
        <h2>新作放映</h2><span className="section-side">3D　/　1080P</span>
      </div>
      <div className="premiere-grid">
        {featured.map(p => (
          <a key={p.id} className="premiere" href={`#/${encodeURIComponent(p.id)}`} data-testid={`project-${p.id}`}>
            <div className="poster">
              {p.cover?.type === 'image' && <img src={p.cover.src} alt={p.cover.alt}/>}
              <span className="poster-play" aria-hidden="true">▶</span>
            </div>
            <div className="film-meta"><span>{p.remakeOf ? '重制　/　'+p.titleEn.split(' / ')[0] : p.titleEn}</span><span>00:{String(p.durationInFrames/p.fps).padStart(2,'0')}</span></div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <Dates project={p}/>
          </a>
        ))}
      </div>
    </section>
    <section className="projects-section" id="projects">
      <div className="section-title"><h2>往期作品</h2><span className="section-side">ARCHIVE</span></div>
      <div className="project-grid">{projects.map((p,index)=>!p.featured && <ProjectCard key={p.id} project={p} index={index}/>)}</div>
    </section>
  </main>
);

const ProjectPage: React.FC<{project: MgProject}> = ({project}) => {
  const playerRef = useRef<PlayerRef>(null);
  const [frame,setFrame] = useState(0);
  const [playing,setPlaying] = useState(false);
  useEffect(()=>{
    const player=playerRef.current;
    if(!player)return;
    const onFrame=(event:{detail:{frame:number}})=>setFrame(event.detail.frame);
    const onPlay=()=>setPlaying(true);
    const onPause=()=>setPlaying(false);
    player.addEventListener('frameupdate',onFrame);
    player.addEventListener('play',onPlay);
    player.addEventListener('pause',onPause);
    if(project.featured && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) player.play();
    return ()=>{
      player.removeEventListener('frameupdate',onFrame);
      player.removeEventListener('play',onPlay);
      player.removeEventListener('pause',onPause);
    };
  },[project.id]);
  const seek=(target:number)=>{
    const player=playerRef.current;
    if(!player)return;
    const next=Math.max(0,Math.min(project.durationInFrames-1,Math.round(target)));
    player.pause();
    player.seekTo(next);
    setFrame(next);
    setPlaying(false);
  };
  const step=(delta:number)=>seek((playerRef.current?.getCurrentFrame()??frame)+delta);
  const togglePlayback=()=>{
    const player=playerRef.current;
    if(!player)return;
    if(playing)player.pause();else player.play();
    setPlaying(!playing);
  };
  return (
    <main className={`project-page page-container${project.featured ? " cinema" : ""}`} data-testid="project-player-page">
      {!project.featured && <a href="#/" className="back-link">←　返回所有作品</a>}
      <div className="detail-head"><div><div className="eyebrow detail-kicker">{project.titleEn}</div><h1>{project.title}</h1>{!project.featured && <p>{project.description}</p>}</div>
        {project.featured ? <nav className="switcher" aria-label="切换新作">
          {featured.filter(p => Boolean(p.remakeOf) === Boolean(project.remakeOf)).map(p => <a key={p.id} href={`#/${p.id}`} aria-current={p.id===project.id?'page':undefined}>{p.title.split(' · ')[0]}</a>)}
        </nav> : <span className="status-pill">{project.status}</span>}</div>
      <div className="player-shell" data-testid="player-shell">
        <Player ref={playerRef} key={project.id} component={project.component}
          initiallyMuted={project.featured}
          compositionWidth={project.width} compositionHeight={project.height}
          fps={project.fps} durationInFrames={project.durationInFrames} loop
          style={{width:'100%',aspectRatio:`${project.width} / ${project.height}`,display:'block'}}
          errorFallback={({error})=><div className="player-error" role="alert">动画渲染错误：{error.message}</div>}
        />
      </div>
      <div className="transport" data-testid="transport">
        <button type="button" data-testid="play-toggle" onClick={togglePlayback}
          aria-label={playing ? '暂停播放' : '开始播放'}>{playing ? '暂停' : '播放'}</button>
        <input type="range" min={0} max={project.durationInFrames-1} step={1}
          value={frame} onChange={event=>seek(Number(event.currentTarget.value))}
          aria-label="播放进度" data-testid="frame-slider" />
        <output data-testid="frame-readout" aria-live="off">{frame}</output>
        <span>/ {project.durationInFrames-1} 帧</span>
      </div>
      <div className="playbar"><div className="frame-actions"><button type="button" onClick={()=>step(-1)} aria-label="后退一帧">← 前一帧</button><button type="button" onClick={()=>step(1)} aria-label="前进一帧">后一帧 →</button></div><span>{project.width} × {project.height} · {project.fps} FPS · {(project.durationInFrames/project.fps).toFixed(1)}S</span></div>
      <div className="project-record"><Dates project={project}/><EditionLink project={project}/></div>
      <div className="project-notes"><div className="notes-title">关于这项实验</div>{project.featured && <p>{project.description}</p>}{project.notes.map(note=><p key={note}>{note}</p>)}</div>
      <div className="other-projects"><a href="#/">← 浏览全部 MG 项目</a></div>
    </main>
  );
};

export const App: React.FC = () => {
  const [route,setRoute] = useState(readRoute);
  useEffect(() => {
    const onHash = () => {setRoute(readRoute()); window.scrollTo({top: 0,behavior:'instant'});};
    window.addEventListener('hashchange',onHash);
    return ()=>window.removeEventListener('hashchange',onHash);
  },[]);
  const project = route ? getProject(route) : undefined;
  useEffect(()=>{document.title=project ? `${project.title} | MyMG` : 'MyMG — 动态图形实验室';},[project]);
  return <div className="site-root">
    <header className="site-header"><div className="page-container nav-inner"><Brand/><a href="#/" className="nav-projects">全部项目 <span>↗</span></a></div></header>
    {route ? (project ? <ProjectPage key={project.id} project={project}/> : <main className="page-container not-found"><h1>没有找到该项目</h1><a href="#/">返回作品目录 →</a></main>) : <Home/>}
    <footer className="site-footer"><div className="page-container footer-inner"><span>MYMG / MOTION GRAPHICS LAB</span><span data-testid="build-id">BUILD {(import.meta.env.VITE_MYMG_BUILD_ID || 'local').slice(0,12)} · © 2026</span></div></footer>
  </div>;
};
