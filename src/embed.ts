/* The HALO example panel in 3D, alone, for the Five08 front page. It lives on
   the same origin as that page, so it follows the shared theme and tells the
   page when it has drawn, so the page can take its still picture away. */
import './embed.css';
import {catalogMap} from './catalog';
import {demoPanel} from './demo';
import {showcaseArtwork} from './landing-hero';
import {applyTheme} from './theme';
import {readTheme} from './theme-site';
import type {InspectionView} from './inspect3d';

applyTheme(readTheme());
window.addEventListener('storage',event=>{if(event.key==='five08:site-theme'||event.key===null)applyTheme(readTheme());});

const host=document.querySelector<HTMLElement>('#scene')!;
const buttons=[...document.querySelectorAll<HTMLButtonElement>('[data-view]')];
const project=demoPanel();

void import('./inspect3d').then(({createInspection})=>{
  const inspection=createInspection(host,project,catalogMap,showcaseArtwork(project),{
    background:null,pageInteraction:true,
    insets:()=>({left:12,right:12,top:14,bottom:52}),
  });
  buttons.forEach(button=>button.onclick=()=>{
    inspection.setView(button.dataset.view as InspectionView);
    buttons.forEach(b=>{b.classList.toggle('on',b===button);b.setAttribute('aria-pressed',String(b===button));});
  });
  requestAnimationFrame(()=>{
    host.classList.add('ready');
    if(window.parent!==window)setTimeout(()=>window.parent.postMessage({type:'five08:embed-ready'},location.origin),400);
  });
  window.addEventListener('pagehide',()=>inspection.dispose(),{once:true});
}).catch(()=>{document.querySelector<HTMLElement>('.embed-views')!.hidden=true;});
