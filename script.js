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
  if(smallScreen.matches || reduceMotion.matches || shortViewport.matches) { clearPinnedStyles(); resetChapters(); return; }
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
function requestChapters(){if(!scheduled){scheduled=true;requestAnimationFrame(renderChapters);}}
window.addEventListener('scroll',requestChapters,{passive:true});
window.addEventListener('resize',requestChapters,{passive:true});
smallScreen.addEventListener('change',requestChapters);
reduceMotion.addEventListener('change',requestChapters);
shortViewport.addEventListener('change',requestChapters);
requestChapters();
