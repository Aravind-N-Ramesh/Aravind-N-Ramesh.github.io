const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
document.querySelector('#year').textContent = new Date().getFullYear();
const projectDetails = {
  e2crop: { title: 'Can AI help us detect plant diseases earlier?', description: 'Current, fully funded PhD research at RMIT University associated with E2CROP. The focus is on image analysis and AI/ML for earlier detection of plant diseases and pests in real-world greenhouse conditions. This is ongoing research; the visualization is illustrative and does not represent a validated detection result.' },
  dialogue: { title: 'From Dialogue to Decision', description: 'Master\'s thesis exploring an AI-assisted conversational approach to understanding user preferences. Instead of making decisions for people, the assistant helps them compare conflicting product choices and understand relevant trade-offs.' },
  lawyer: { title: 'Better Call Lawyer Bot', description: 'A working prototype developed with a five-person team led by Aravind. This retrieval-augmented chatbot helps international students ask rental questions in everyday language and returns answers grounded in cited Australian tenancy documents. It is an information aid, not a substitute for legal advice.' }
};
const dialog = document.querySelector('#project-dialog');
document.querySelectorAll('.detail-trigger').forEach(button => button.addEventListener('click', () => {
  const item = projectDetails[button.dataset.project];
  document.querySelector('#dialog-title').textContent = item.title;
  document.querySelector('#dialog-copy').textContent = item.description;
  dialog.showModal();
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', ev => { if (ev.target === dialog) dialog.close(); });
// Non-GitHub contact links remain placeholders until verified.
document.querySelectorAll('[data-needs-link]').forEach(link => link.addEventListener('click', ev => {
  ev.preventDefault();
  alert('This link will be connected when the verified profile details are added.');
}));
const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motionAllowed && 'IntersectionObserver' in window) {
  document.body.classList.add('has-reveal');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), {threshold:.13});
  document.querySelectorAll('.intro,.journey').forEach(el => observer.observe(el));
}


// V2.1: animation-only refinement. Existing HTML, copy, imagery and layouts are unchanged.
// Each chapter is held for a short beat, then the next scene blends over it.
// Scroll position controls *all* movement. There are no timed slide switches.
const smallScreen = window.matchMedia('(max-width: 1100px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const shortViewport = window.matchMedia('(min-width: 1101px) and (max-height: 500px)');
// Mobile pinning is enabled only when there is room to see both copy and artwork.
const mobilePin = window.matchMedia('(max-width: 1100px) and (min-height: 680px)');
const showcases = [
  { root: document.querySelector('.capability'), cards: [...document.querySelectorAll('.capability-screen')], art: '.capability-graphic', copy: '.capability-copy' },
  { root: document.querySelector('.projects'), cards: [...document.querySelectorAll('.project-screen')], art: '.project-art', copy: '.project-copy' }
];
const clamp = (value, min=0, max=1) => Math.min(max,Math.max(min,value));
const smoothstep = value => { const t=clamp(value); return t*t*(3-2*t); };
let scheduled = false;
function resetChapters() {
  for (const {cards,art,copy} of showcases) for (const card of cards) {
    card.style.removeProperty('opacity');
    card.style.removeProperty('--mobile-scene-opacity');
    card.style.removeProperty('transform');
    card.style.removeProperty('z-index');
    card.style.removeProperty('pointer-events');
    card.removeAttribute('aria-hidden');
    for (const node of card.querySelectorAll(`${art}, ${copy}`)) {
      node.style.removeProperty('transform');
      node.style.removeProperty('opacity');
    }
  }
}
function clearPinnedStyles() {
  for (const {root} of showcases) {
    const stage=root?.querySelector('.capability-stage, .project-stage');
    if (!stage) continue;
    for (const property of ['position','top','bottom','left','right','width','height']) stage.style.removeProperty(property);
  }
}
function pinStage(root) {
  const stage=root.querySelector('.capability-stage, .project-stage');
  if (!stage) return;
  const rect=root.getBoundingClientRect();
  const viewport=window.innerHeight;
  // Keep the stage fixed only while the section has a viewport to display.
  // Before and after this interval, anchor it to the corresponding boundary.
  if (rect.top >= 0) {
    stage.style.position='absolute';
    stage.style.top='0px';
    stage.style.bottom='auto';
    stage.style.left='0px';
    stage.style.width='100%';
  } else if (rect.bottom <= viewport) {
    stage.style.position='absolute';
    stage.style.top='auto';
    stage.style.bottom='0px';
    stage.style.left='0px';
    stage.style.width='100%';
  } else {
    stage.style.position='fixed';
    stage.style.top='0px';
    stage.style.bottom='auto';
    stage.style.left=`${rect.left}px`;
    stage.style.width=`${rect.width}px`;
  }
  stage.style.height='100svh';
}
function renderChapters() {
  scheduled=false;
  renderSignatureMotion();
  renderCapabilityMorph();
  renderMobileCapabilityMorph();
  if(reduceMotion.matches || shortViewport.matches) { clearPinnedStyles(); resetChapters(); return; }
  if(smallScreen.matches && !mobilePin.matches) { clearPinnedStyles(); resetChapters(); return; }
  // Phones/tablets pin only What I Do; project screens remain in natural flow.
  if (mobilePin.matches) {
    const capability=showcases[0];
    pinStage(capability.root);
    const range=Math.max(1,capability.root.offsetHeight-window.innerHeight);
    const progress=clamp(-capability.root.getBoundingClientRect().top/range);
    const chapters=progress*2;
    const current=Math.min(2,Math.floor(chapters));
    const fraction=chapters-current;
    // Fade the headline out before the next begins, so mobile text never ghosts.
    const fadeOut=current===2?0:smoothstep((fraction-.34)/.18);
    const fadeIn=current===2?0:smoothstep((fraction-.49)/.19);
    const blend=fadeIn;
    capability.cards.forEach((card,i)=>{
      const outgoing=i===current, incoming=i===current+1 && current<2;
      const opacity=outgoing?(1-fadeOut):(incoming?fadeIn:0);
      card.style.opacity=String(opacity);
      card.style.setProperty('--mobile-scene-opacity',String(opacity));
      card.style.zIndex=incoming?'2':outgoing?'1':'0';
      card.style.transform='translate3d(0,0,0)';
      card.style.pointerEvents=(incoming?blend>.5:outgoing?blend<=.5:false)?'auto':'none';
      if(opacity<.01) card.setAttribute('aria-hidden','true');else card.removeAttribute('aria-hidden');
    });
    // Only capability uses the mobile pin. Keep the project showcase untouched.
    const project=showcases[1];
    if(project?.root){
      const stage=project.root.querySelector('.project-stage');
      if(stage)for(const property of ['position','top','bottom','left','right','width','height'])stage.style.removeProperty(property);
      for(const card of project.cards){
        card.style.removeProperty('opacity');
    card.style.removeProperty('--mobile-scene-opacity');card.style.removeProperty('transform');
        card.style.removeProperty('z-index');card.style.removeProperty('pointer-events');card.removeAttribute('aria-hidden');
      }
    }
    return;
  }
  for (const {root,cards,art,copy} of showcases) {
    if (!root || !cards.length) continue;
    pinStage(root);
    const range=Math.max(1,root.offsetHeight-window.innerHeight);
    const progress=clamp(-root.getBoundingClientRect().top/range);
    const chapters=progress*(cards.length-1);
    const current=Math.min(cards.length-1,Math.floor(chapters));
    const fraction=chapters-current;
    // The first 18% is a gentle visual hold. Remaining progress produces
    // one continuous crossfade with no hard switch or snapping.
    const blend=current===cards.length-1?0:smoothstep((fraction-.18)/.74);
    cards.forEach((card,i)=>{
      const outgoing=i===current;
      const incoming=i===current+1 && current<cards.length-1;
      const opacity=outgoing?1:(incoming?blend:0);
      card.style.opacity=String(opacity);
      card.style.setProperty('--mobile-scene-opacity',String(opacity));
      card.style.zIndex=incoming?'2':(outgoing?'1':'0');
      // Keep backgrounds anchored. Animate foreground elements separately.
      card.style.transform='translate3d(0,0,0)';
      card.style.pointerEvents=(incoming?blend>.5:outgoing?blend<=.5:false)?'auto':'none';
      if (opacity < .01) card.setAttribute('aria-hidden','true');
      else card.removeAttribute('aria-hidden');
      const artwork=card.querySelector(art);
      const caption=card.querySelector(copy);
      if (artwork) {
        const movement=outgoing?blend:(incoming?1-blend:0);
        const scale=outgoing?1+.018*movement:1.018-.018*blend;
        artwork.style.transform=`translate3d(0,${(outgoing?-10:incoming?10:0)*movement}px,0) scale(${scale.toFixed(4)})`;
      }
      if (caption) {
        const motion=outgoing?(-12*blend):(incoming?18*(1-blend):0);
        caption.style.transform=`translate3d(0,${motion.toFixed(2)}px,0)`;
        // Avoid text ghosting. The whole incoming scene handles the fade.
      }
    });
  }
}

// V2.7: one continuous, scroll-driven illustration for What I Do.
// Uses the existing pinned scene and its existing scroll range.
// Copy, artwork, page structure and chapter timing remain unchanged.
const capabilityStage = document.querySelector('.capability-stage');
const morphShell = document.createElement('div');
morphShell.className = 'capability-morph';
morphShell.setAttribute('aria-hidden', 'true');
morphShell.innerHTML = `<svg viewBox="0 0 400 320" role="presentation" focusable="false">
  <defs><radialGradient id="capMorphGlow"><stop offset="0%" stop-color="#8ecac1" stop-opacity=".22"/><stop offset="100%" stop-color="#8ecac1" stop-opacity="0"/></radialGradient></defs>
  <circle cx="200" cy="160" r="146" fill="url(#capMorphGlow)"/>
  <g class="morph-rings" fill="none" stroke="#207F80" stroke-width="2">
    <circle cx="200" cy="160" r="82"/><circle cx="200" cy="160" r="54"/><circle cx="200" cy="160" r="28"/>
  </g>
  <g class="morph-links" fill="none" stroke="#207F80" stroke-width="1.9" stroke-linecap="round"></g>
  <g class="morph-nodes" fill="#207F80"></g>
  <g class="morph-core"><circle cx="200" cy="160" r="8" fill="#207F80"/></g>
</svg>`;
if (capabilityStage) capabilityStage.appendChild(morphShell);
const morphSvg = morphShell.querySelector('svg');
const morphLinkGroup = morphShell.querySelector('.morph-links');
const morphNodeGroup = morphShell.querySelector('.morph-nodes');
const morphRings = morphShell.querySelector('.morph-rings');
const morphCore = morphShell.querySelector('.morph-core');
const svgNS = 'http://www.w3.org/2000/svg';
const morphPairs = [[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[5,6],[6,7],[1,4],[2,6],[0,7]];
const morphLines = morphPairs.map(() => {
  const line=document.createElementNS(svgNS,'line');
  morphLinkGroup.appendChild(line);
  return line;
});
const morphDots = Array.from({length:8},(_,i)=>{
  const dot=document.createElementNS(svgNS,'circle');
  dot.setAttribute('r', i===0?'6':'5');
  morphNodeGroup.appendChild(dot);
  return dot;
});
// First pose is a point of inquiry; second is a connected neural/data graph;
// third settles the same vertices into an orderly, engineered system.
const morphPoses = [
  [[200,160],[200,160],[200,160],[200,160],[200,160],[200,160],[200,160],[200,160]],
  [[82,158],[139,76],[224,102],[287,57],[122,248],[219,225],[310,240],[325,151]],
  [[110,91],[200,91],[290,91],[110,161],[200,161],[290,161],[110,231],[290,231]]
];
const lerp=(a,b,t)=>a+(b-a)*t;
function renderCapabilityMorph() {
  if (!capabilityStage) return;
  const disabled=(smallScreen.matches && !mobilePin.matches) || reduceMotion.matches || shortViewport.matches;
  morphShell.style.display=disabled?'none':'block';
  if(disabled) return;
  const original=document.querySelector('.capability-screen .capability-graphic');
  if(original) {
    const art=original.getBoundingClientRect();
    const stageRect=capabilityStage.getBoundingClientRect();
    morphShell.style.left=(art.left-stageRect.left)+'px';
    morphShell.style.top=(art.top-stageRect.top)+'px';
    morphShell.style.width=art.width+'px';
    morphShell.style.height=art.height+'px';
  }
  const root=document.querySelector('.capability');
  const range=Math.max(1,root.offsetHeight-window.innerHeight);
  const progress=clamp(-root.getBoundingClientRect().top/range);
  const phase=progress*2;
  const from=Math.min(1,Math.floor(phase));
  const t=smoothstep(phase-from);
  const positions=morphPoses[from].map((xy,i)=>[lerp(xy[0],morphPoses[from+1][i][0],t),lerp(xy[1],morphPoses[from+1][i][1],t)]);
  // Rings dissolve into dots instead of one illustration simply disappearing.
  const fade=smoothstep((phase-.08)/.75);
  morphRings.style.opacity=(1-fade).toFixed(3);
  morphCore.style.opacity=(1-fade).toFixed(3);
  const visibility=smoothstep(phase/.65);
  morphLinkGroup.style.opacity=(.65*visibility).toFixed(3);
  morphNodeGroup.style.opacity=visibility.toFixed(3);
  morphDots.forEach((dot,i)=>{dot.setAttribute('cx',positions[i][0].toFixed(2));dot.setAttribute('cy',positions[i][1].toFixed(2));});
  morphLines.forEach((line,i)=>{
    const [a,b]=morphPairs[i];
    line.setAttribute('x1',positions[a][0].toFixed(2));
    line.setAttribute('y1',positions[a][1].toFixed(2));
    line.setAttribute('x2',positions[b][0].toFixed(2));
    line.setAttribute('y2',positions[b][1].toFixed(2));
  });
}


// V2.8: adaptive mobile/tablet morph, contained in each existing graphic area.
// There is no pinning, spacer, new chapter or altered responsive layout.
// Reduced-motion viewers retain the exact original three illustrations.
const mobileMorphs = [...document.querySelectorAll('.capability-screen .capability-graphic')].map((host,index) => {
  const element=document.createElement('div');
  element.className='mobile-capability-morph';
  element.setAttribute('aria-hidden','true');
  const svg=morphSvg.cloneNode(true);
  const gradient=svg.querySelector('#capMorphGlow');
  if (gradient) {
    const id=`capMorphGlowMobile${index}`;
    gradient.id=id;
    const bg=svg.querySelector('circle[fill="url(#capMorphGlow)"]');
    if(bg) bg.setAttribute('fill',`url(#${id})`);
  }
  element.appendChild(svg);
  host.appendChild(element);
  const links=svg.querySelector('.morph-links');
  const nodes=svg.querySelector('.morph-nodes');
  const lines=morphPairs.map(() => {const l=document.createElementNS(svgNS,'line');links.appendChild(l);return l;});
  const dots=Array.from({length:8},(_,i)=>{const d=document.createElementNS(svgNS,'circle');d.setAttribute('r',i===0?'6':'5');nodes.appendChild(d);return d;});
  return {host,element,svg,links,nodes,lines,dots,rings:svg.querySelector('.morph-rings'),core:svg.querySelector('.morph-core'),index};
});
function renderMobileCapabilityMorph(){
  const active=smallScreen.matches && !mobilePin.matches && !reduceMotion.matches;
  document.body.classList.toggle('mobile-morph-active',active);
  for(const item of mobileMorphs){
    if(!active) continue;
    const card=item.host.closest('.capability-screen');
    const rect=card.getBoundingClientRect();
    const vh=Math.max(1,window.innerHeight);
    // Progress is local to each existing card. No fixed positioning or scroll hijacking.
    const local=clamp((vh*.78-rect.top)/(rect.height+vh*.35));
    // Research evolves toward exploration; AI/ML connects points;
    // engineering resolves into a clear, structured system.
    const phase=item.index===0?.23*local:item.index===1?(0.55+0.65*local):(1.25+0.75*local);
    const from=Math.min(1,Math.floor(phase));
    const t=smoothstep(phase-from);
    const positions=morphPoses[from].map((xy,i)=>[lerp(xy[0],morphPoses[from+1][i][0],t),lerp(xy[1],morphPoses[from+1][i][1],t)]);
    const fade=smoothstep((phase-.08)/.75);
    item.rings.style.opacity=(1-fade).toFixed(3);
    item.core.style.opacity=(1-fade).toFixed(3);
    const visibility=smoothstep(phase/.65);
    item.links.style.opacity=(.65*visibility).toFixed(3);
    item.nodes.style.opacity=visibility.toFixed(3);
    item.dots.forEach((dot,i)=>{dot.setAttribute('cx',positions[i][0].toFixed(2));dot.setAttribute('cy',positions[i][1].toFixed(2));});
    item.lines.forEach((line,i)=>{const [a,b]=morphPairs[i];line.setAttribute('x1',positions[a][0].toFixed(2));line.setAttribute('y1',positions[a][1].toFixed(2));line.setAttribute('x2',positions[b][0].toFixed(2));line.setAttribute('y2',positions[b][1].toFixed(2));});
    // Very small breathing/settling motion, tied to the same scroll position.
    item.svg.style.transform=`translate3d(0,${(5-10*local).toFixed(2)}px,0)`;
  }
}

function requestChapters(){if(!scheduled){scheduled=true;requestAnimationFrame(renderChapters);}}
window.addEventListener('scroll',requestChapters,{passive:true});
window.addEventListener('resize',requestChapters,{passive:true});
smallScreen.addEventListener('change',requestChapters);
reduceMotion.addEventListener('change',requestChapters);
shortViewport.addEventListener('change',requestChapters);
mobilePin.addEventListener('change',requestChapters);
requestChapters();


// V2.6: signature motion, using ONLY the existing sections and scroll range.
// No additional spacers, pinned panels, or layout dimensions are introduced.
const heroSection = document.querySelector('.hero');
const heroInner = document.querySelector('.hero-content');
const heroPortrait = document.querySelector('.hero-portrait');
const heroAmbient = document.querySelector('.hero-ambient-one');
const introSection = document.querySelector('.intro');
const contactSection = document.querySelector('.contact');
const contactGlow = document.querySelector('.contact-glow');
const firstProject = document.querySelector('#e2crop');
const greenhouseArt = firstProject?.querySelector('.project-art-greenhouse');
const signatureScan = document.createElement('div');
signatureScan.className = 'signature-leaf-scan';
signatureScan.setAttribute('aria-hidden','true');
signatureScan.innerHTML = '<span class="signature-scan-beam"></span><span class="signature-scan-halo"></span>';
if (greenhouseArt) greenhouseArt.append(signatureScan);

const motionMobile = window.matchMedia('(max-width: 1100px)');
const shortMotionScreen = window.matchMedia('(max-height: 500px)');
function clearSignatureMotion() {
  for (const el of [heroInner,heroPortrait,heroAmbient,signatureScan,contactGlow]) {
    if (el) { el.style.removeProperty('transform'); el.style.removeProperty('opacity'); }
  }
  if (heroSection) heroSection.style.removeProperty('--signature-glow');
  if (introSection) introSection.style.removeProperty('--intro-reveal');
  if (contactSection) contactSection.style.removeProperty('--closing-progress');
  if (signatureScan) signatureScan.style.removeProperty('--scan-progress');
}
function renderSignatureMotion() {
  if (!heroSection || !introSection || !contactSection) return;
  if (reduceMotion.matches) { clearSignatureMotion(); return; }
  const vh=Math.max(1, window.innerHeight);
  const heroRect=heroSection.getBoundingClientRect();
  // Begin early enough for a clear, gradual transform while the homepage is still on screen.
  const heroProgress=smoothstep((vh*.95-heroRect.bottom)/(vh*.95));
  if (heroInner) {
    heroInner.style.transform=`translate3d(0,${(-52*heroProgress).toFixed(2)}px,0) scale(${(1-.055*heroProgress).toFixed(4)})`;
    heroInner.style.opacity=(1-.27*heroProgress).toFixed(3);
  }
  if (heroPortrait) {
    heroPortrait.style.transform=`translate3d(0,${(38*heroProgress).toFixed(2)}px,0) scale(${(1-.055*heroProgress).toFixed(4)})`;
  }
  if (heroAmbient) heroAmbient.style.opacity=(.75+.25*heroProgress).toFixed(3);
  heroSection.style.setProperty('--signature-glow',heroProgress.toFixed(4));
  const introRect=introSection.getBoundingClientRect();
  const introReveal=smoothstep((vh-introRect.top)/(vh*.85));
  introSection.style.setProperty('--intro-reveal',introReveal.toFixed(4));

  // A visible but illustrative scanning beam in the existing greenhouse artwork.
  if (firstProject && signatureScan) {
    const root=document.querySelector('.projects');
    const rootRect=root.getBoundingClientRect();
    const range=Math.max(1,root.offsetHeight-vh);
    const progress=clamp(-rootRect.top/range);
    const isNarrow=motionMobile.matches || shortMotionScreen.matches;
    if (isNarrow) {
      signatureScan.style.opacity='0';
    } else {
      // The first project takes the first half of the pinned chapter progression.
      const scanPhase=clamp((progress-.02)/.34);
      const visible=smoothstep(progress/.07) * (1-smoothstep((progress-.36)/.10));
      signatureScan.style.opacity=(.92*visible).toFixed(3);
      signatureScan.style.setProperty('--scan-progress',scanPhase.toFixed(4));
      const beam=signatureScan.querySelector('.signature-scan-beam');
      if (beam) beam.style.left=`${(24+47*scanPhase).toFixed(2)}%`;
    }
  }

  // Contact appears as the dark, cinematic closing rather than a static new panel.
  const contactRect=contactSection.getBoundingClientRect();
  const closing=smoothstep((vh-contactRect.top)/(vh*.9));
  contactSection.style.setProperty('--closing-progress',closing.toFixed(4));
  if (contactGlow) {
    contactGlow.style.opacity=(.28+.72*closing).toFixed(3);
    contactGlow.style.transform=`translate3d(0,${(65-65*closing).toFixed(2)}px,0) scale(${(.74+.32*closing).toFixed(4)})`;
  }
}
motionMobile.addEventListener('change',requestChapters);
shortMotionScreen.addEventListener('change',requestChapters);
requestChapters();
