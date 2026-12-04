// 画面（HTML）は電波があれば最新を先に取りに行く（3秒で取れなければ手元の版）。
// それ以外（アイコン・文字の形）は手元の版をすぐ出して裏で更新する。
const C='kiroku-v21';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./memo/','./memo/index.html','./memo/manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const isPage=req.mode==='navigate'||(req.headers.get('accept')||'').includes('text/html');
  if(isPage){
    e.respondWith(caches.open(C).then(async c=>{
      const net=fetch(req,{cache:'no-store'}).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r});
      const timeout=new Promise(res=>setTimeout(res,3000));
      const r=await Promise.race([net.catch(()=>null),timeout]);
      return r||await c.match(req,{ignoreSearch:true})||net;
    }));
    return;
  }
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(req,{ignoreSearch:true});
    const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
