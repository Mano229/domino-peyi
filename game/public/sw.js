const C="dp-v9"/*BUILD*/;
const SBS="https://mkzhmkzyipeqoehgynba.supabase.co/storage/v1/object/public/dp/";
const PRE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon.svg","./apple-touch-icon.png","./vendor/supabase.js","./vendor/confetti.js","./fonts/lilita-400.woff2","./fonts/nunito-600.woff2","./fonts/nunito-800.woff2","./fonts/nunito-900.woff2"].concat(/*ASSETS*/[]).concat([SBS+"m/assets/bg.webp"]).concat(["papalolo","manginette","tontongaby","lucette","tijo","fanfan","dede","rosette","simeon","tipaul"].map(i=>SBS+"c3d/"+i+"_320.jpg"));
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(r.url.startsWith(SBS)&&!r.url.includes("/m/music/")){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));return}
 if(u.origin!==location.origin)return;
 const media=/\/(music|vox|assets|fonts|vendor|sfx|persos)\//.test(u.pathname);
 if(media){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));return}
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./index.html"))))});

self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(x){d={title:"Domino Péyi",body:e.data?e.data.text():""}}
 e.waitUntil(self.registration.showNotification(d.title||"Domino Péyi",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"dp",renotify:true,vibrate:[80,60,80],data:{url:d.url||"./index.html"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=new URL(e.notification.data&&e.notification.data.url||"./index.html",self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url.split("?")[0]===u.split("?")[0]&&"navigate" in c){return c.navigate(u).then(w=>w&&w.focus())}}return clients.openWindow(u)}))});
