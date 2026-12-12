/* ---------- multijoueur et social : revanche votée, alerte de tour, QR code, face-à-face ---------- */
const REV_K=200;

/* revanche : chacun peut la demander ; quand tous les humains la veulent, l'hôte relance tout seul */
function revSet(){const S=G&&G.S;if(!S)return null;if(!G.rev||G.rev.gid!==S.gid)G.rev={gid:S.gid,ids:new Set()};return G.rev}
function revHumans(){return G.S.seats.filter(s=>(s.k==="me"||s.k==="net"||s.k==="away")&&s.p).map(s=>s.p)}
function wantRematch(){
 const R=revSet();if(!R||R.ids.has(SV.pid))return;R.ids.add(SV.pid);
 if(NET&&NET.L)NET.L.send("emo",{id:SV.pid,k:REV_K});
 SFX.tick();revUpdate();revMaybe();
}
function revIn(id){const R=revSet();if(!R||R.ids.has(id))return;R.ids.add(id);const s=G.S.seats.find(x=>x.p===id);if(s){toast(clean(s.n)+" veut la revanche !");SFX.coin()}revUpdate();revMaybe()}
function revMaybe(){
 if(!G||G.kind!=="host"||G.S.phase!=="partieEnd")return;const R=revSet(),hs=revHumans();
 if(hs.length&&hs.every(p=>R.ids.has(p))){const gid=G.S.gid;setTimeout(()=>{if(G&&G.S.gid===gid&&G.S.phase==="partieEnd")rematch()},1200)}
}
function revUpdate(){
 const el=$("#revTxt");if(!el||!G)return;const R=revSet(),hs=revHumans(),n=hs.filter(p=>R.ids.has(p)).length;
 const who=G.S.seats.filter(s=>s.p&&R.ids.has(s.p)).map(s=>s.p===SV.pid?"toi":clean(s.n));
 el.textContent=n?`Revanche : ${who.join(", ")} (${n}/${hs.length})`:"";
 const b=$("#mbox [data-a=rev]");if(b){const me=R.ids.has(SV.pid);b.disabled=me;b.textContent=me?"Demandée":"Revanche !"}
}
function revButtonsHTML(){if(!online())return"";return `<p class="revt lil" id="revTxt" aria-live="polite"></p>`}

/* alerte quand c'est ton tour et que le jeu est en arrière-plan */
let ttlT=0;const TTL0=document.title;
function turnAlert(){
 if(!online()||!G)return;const S=G.S,v=G.view;if(S.phase!=="play"||S.turn!==v||v<0)return;
 const key=S.gid+":"+S.manche+":"+S.tc;if(G.tak===key)return;G.tak=key;
 if(!document.hidden)return;
 vib([80,60,80]);
 clearInterval(ttlT);let on=0;ttlT=setInterval(()=>{document.title=(on=!on)?"🔔 À toi de jouer !":TTL0},900);
 try{if("Notification"in window&&Notification.permission==="granted"&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification("Domino Péyi",{body:"C'est ton tour !",tag:"dp-turn",renotify:true,icon:"icon-192.png",badge:"icon-192.png"})).catch(()=>{})}catch(e){}
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){clearInterval(ttlT);document.title=TTL0}});

/* face-à-face d'après ton historique */
function h2h(name){let w=0,l=0;(SV.hist||[]).forEach(h=>{if((h.opp||[]).includes(name)){if(h.r==="w")w++;else if(h.r==="l"||h.r==="a")l++}});return{w,l}}
function h2hTxt(name){const r=h2h(name);return r.w+r.l?`Toi ${r.w} – ${r.l}`:""}
function h2hTopHTML(){
 const m={};(SV.hist||[]).forEach(h=>(h.opp||[]).forEach(n=>{if(!m[n])m[n]={w:0,l:0};if(h.r==="w")m[n].w++;else if(h.r==="l"||h.r==="a")m[n].l++}));
 const top=Object.entries(m).sort((a,b)=>b[1].w+b[1].l-(a[1].w+a[1].l)).slice(0,4);if(!top.length)return"";
 return `<div class="h2h">${top.map(([n,r])=>`<span><b>${esc(n)}</b><i class="${r.w>=r.l?"up":"dn"}">${r.w} – ${r.l}</i></span>`).join("")}</div>`;
}

/* salon : QR code, partage WhatsApp, arrivée des joueurs */
function lobbyExtras(){
 if(!NET)return;const url=location.origin+location.pathname+"?t="+NET.code;
 const q=$("#lbQr");if(q&&q.dataset.code!==NET.code){q.dataset.code=NET.code;try{q.innerHTML=qrSVG(url,4)}catch(e){q.innerHTML=""}}
 const wa=$("#lbWa");if(wa)wa.href="https://wa.me/?text="+encodeURIComponent("Viens jouer à Domino Péyi avec moi ! Table "+NET.code+" : "+url);
 const seats=NET.role==="host"?NET.seats:((NET.lobby||{}).seats||[]),n=seats.filter(Boolean).length;
 if(NET.lbN!=null&&n>NET.lbN){const s=seats.filter(Boolean).slice(-1)[0];if(s&&s.p!==SV.pid){toast(clean(s.n)+" rejoint la table !");SFX.coin();vib(30);const el=$$("#lbSeats .seat:not(.free)").slice(-1);popIn(el)}}
 NET.lbN=n;
}
