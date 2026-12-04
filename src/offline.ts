/**
 * Registers the offline cache. Five08 keeps projects in the browser, so being
 * able to open it without a network is the difference between a tool you can
 * rely on and a website.
 */
export function registerOffline(onUpdate?:()=>void){
  if(!import.meta.env.PROD||!('serviceWorker' in navigator))return;
  window.addEventListener('load',()=>{
    /* Five08 used to register its worker for the whole site. The site is now
       shared with other Five08 tools, and nothing registers at the root any
       more, so a root-scoped worker is always that old one: retire it. */
    navigator.serviceWorker.getRegistrations().then(registrations=>registrations
      .filter(registration=>new URL(registration.scope).pathname==='/')
      .forEach(registration=>void registration.unregister())).catch(()=>{});
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`,{scope:import.meta.env.BASE_URL}).then(registration=>{
      registration.addEventListener('updatefound',()=>{
        const worker=registration.installing;
        if(!worker)return;
        worker.addEventListener('statechange',()=>{
          if(worker.state==='installed'&&navigator.serviceWorker.controller)onUpdate?.();
        });
      });
    }).catch(()=>{/* offline support is a bonus, never a blocker */});
  });
}
