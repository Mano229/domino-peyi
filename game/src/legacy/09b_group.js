/* ---------- gwoup : un groupe d'amis toujours connecté (qui est là, messages, vocal, invitations à une table) ---------- */
/* Rien n'est stocké sur le serveur : le groupe est un canal Realtime « dpg-CODE ». Les messages restent sur les téléphones
   (60 derniers), et quelqu'un qui arrive reçoit l'historique d'un membre déjà là. */
const GRP={L:null,code:"",on:{},log:[],unread:0,open:false,last:0,muted:new Set(),inv:null};
const GRP_MAX=60,GRP_LEN=200;
const grpKey=c=>"dpgrp_"+c;
const grpClean=s=>String(s||"").replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f​-‏‪-‮]/g,"").trim().slice(0,GRP_LEN);
function grpLoad(c){try{const a=JSON.parse(lsGet(grpKey(c))||"[]");return Array.isArray(a)?a.filter(m=>m&&m.id&&m.p&&typeof m.x==="string").slice(-GRP_MAX):[]}catch(e){return[]}}
function grpSaveLog(){if(GRP.code)lsSet(grpKey(GRP.code),JSON.stringify(GRP.log.slice(-GRP_MAX)))}
function grpStatus(){if(G&&online())return{s:"game"};if(NET&&NET.code&&!G)return{s:"table",c:NET.code};return{s:"menu"}}
function grpTrack(){if(!GRP.L)return;try{GRP.L.ch.track(Object.assign({n:myName(),av:SV.av,gn:SV.grp&&SV.grp.n||"",t:Date.now()},grpStatus())).catch(()=>{})}catch(e){}}

/* connexion au canal du groupe ; reprend toute seule si le réseau revient */
async function grpConnect(){
 if(!SV.grp||!SV.grp.c)return;const code=SV.grp.c;if(GRP.L&&GRP.code===code)return;grpClose();
 GRP.code=code;GRP.log=grpLoad(code);GRP.on={};
 if(!await waitSb(8000)||GRP.code!==code)return;
 const sb=getSb(),ch=sb.channel("dpg-"+code,{config:{broadcast:{self:false,ack:false},presence:{key:SV.pid}}});
 const L={ch,send:(ev,p)=>{try{ch.send({type:"broadcast",event:ev,payload:p}).catch(()=>{})}catch(e){}}};
 ch.on("presence",{event:"sync"},()=>{const st=ch.presenceState(),on={};for(const k in st){const m=st[k]&&st[k][st[k].length-1];if(m&&isPlayerId(k))on[k]={n:clean(m.n),av:Number.isInteger(m.av)?m.av:0,s:m.s,c:typeof m.c==="string"?m.c.slice(0,6):"",gn:grpClean(m.gn).slice(0,24)}}
  const fresh=Object.keys(on).filter(k=>k!==SV.pid&&!GRP.on[k]);GRP.on=on;
  if(!SV.grp.n){const n=Object.values(on).map(x=>x.gn).find(Boolean);if(n){SV.grp.n=n;save()}}
  if(fresh.length&&Object.keys(GRP.on).length>1)fresh.forEach(k=>grpMaybeHist(k));
  grpRender()});
 ch.on("broadcast",{event:"msg"},({payload:m})=>grpIn(m));
 ch.on("broadcast",{event:"hist"},({payload:p})=>{if(!p||p.to!==SV.pid||!Array.isArray(p.m))return;let n=0;p.m.slice(-GRP_MAX).forEach(m=>{if(grpOk(m)&&!GRP.log.some(x=>x.id===m.id)){GRP.log.push(m);n++}});if(n){GRP.log.sort((a,b)=>a.t-b.t);GRP.log=GRP.log.slice(-GRP_MAX);grpSaveLog();grpRender()}});
 ch.on("broadcast",{event:"inv"},({payload:p})=>grpInvIn(p));
 ch.on("broadcast",{event:"rtc"},({payload:p})=>GVC.inp(p));
 ch.subscribe(st=>{if(st==="SUBSCRIBED")grpTrack()});
 GRP.L=L;
}
function grpClose(){GVC.stop();if(GRP.L){try{getSb().removeChannel(GRP.L.ch)}catch(e){}}GRP.L=null;GRP.on={};GRP.code=""}
/* le membre déjà en ligne avec le plus petit identifiant envoie l'historique au nouveau */
function grpMaybeHist(k){const ids=Object.keys(GRP.on).filter(x=>x!==k).sort();if(ids[0]===SV.pid&&GRP.log.length&&GRP.L)GRP.L.send("hist",{to:k,m:GRP.log.slice(-30)})}
const grpOk=m=>m&&typeof m.id==="string"&&m.id.length<40&&isPlayerId(m.p)&&typeof m.x==="string"&&Number.isFinite(m.t);
function grpIn(m){
 if(!grpOk(m)||GRP.log.some(x=>x.id===m.id))return;m={id:m.id,p:m.p,n:clean(m.n),av:Number.isInteger(m.av)?m.av:0,x:grpClean(m.x),t:Math.min(+m.t,Date.now())};if(!m.x)return;
 GRP.log.push(m);GRP.log=GRP.log.slice(-GRP_MAX);grpSaveLog();
 if(GRP.muted.has(m.p))return grpRender();
 GRP.open=!!$("#gChat")&&!$("#modal").hidden;
 if(!GRP.open){GRP.unread++;SFX.tick();if(!G)toast(m.n+" : "+m.x.slice(0,60))}
 grpRender();
}
function grpSend(x){
 x=grpClean(x);if(!x||!GRP.L)return false;const now=Date.now();if(now-GRP.last<700){toast("Doucement 🙂");return false}GRP.last=now;
 const m={id:rhex(8)+now.toString(36),p:SV.pid,n:myName(),av:SV.av,x,t:now};GRP.log.push(m);GRP.log=GRP.log.slice(-GRP_MAX);grpSaveLog();GRP.L.send("msg",m);grpRender();return true}

/* invitations : « viens à ma table » avec le code ; l'invité rejoint en un geste */
function grpInvite(){
 if(!GRP.L){toast("Rejoins d'abord un groupe");return}
 if(!NET||!NET.code){toast("Crée ou rejoins d'abord une table");return}
 GRP.L.send("inv",{p:SV.pid,n:myName(),c:NET.code,t:Date.now()});toast("Invitation envoyée au groupe");SFX.coin();
 grpSend("🎲 Je vous invite à ma table : "+NET.code);
}
function grpInvIn(p){
 if(!p||!isPlayerId(p.p)||typeof p.c!=="string"||GRP.muted.has(p.p))return;const c=p.c.toUpperCase().replace(/[^A-Z]/g,"").slice(0,5);if(c.length<4)return;
 if(G&&online())return toast(clean(p.n)+" t'invite à sa table ("+c+")");
 if(NET&&NET.code===c)return;
 GRP.inv={c,n:clean(p.n)};SFX.coin();
 modal(`<span class="sign c ol lil">INVITATION</span><p style="text-align:center;margin-top:10px"><b>${esc(clean(p.n))}</b> t'invite à sa table <b>${esc(c)}</b>.</p><div class="mact"><button class="b3 g" data-a="close">Plus tard</button><button class="b3" data-ga="joininv">Rejoindre</button></div>`);
}

/* ---------- vocal du groupe : même principe que le vocal de table, sur le canal du groupe ---------- */
const GVC=(()=>{
 const V={on:false,mute:false,stream:null,pcs:{},els:{},pend:{}};
 const send=m=>{if(GRP.L)GRP.L.send("rtc",Object.assign({from:SV.pid},m))};
 const drop=id=>{delete V.pend[id];const pc=V.pcs[id];if(pc)try{pc.close()}catch(e){}delete V.pcs[id];const a=V.els[id];if(a){a.srcObject=null;a.remove();delete V.els[id]}};
 const pcOf=id=>{if(V.pcs[id])return V.pcs[id];const pc=new RTCPeerConnection({iceServers:VC.ice||ICE0});V.pcs[id]=pc;
  if(V.stream)V.stream.getTracks().forEach(t=>pc.addTrack(t,V.stream));
  pc.onicecandidate=e=>{if(e.candidate)send({t:"ice",to:id,c:e.candidate.toJSON()})};
  pc.ontrack=e=>{let a=V.els[id];if(!a){a=document.createElement("audio");a.autoplay=true;a.setAttribute("playsinline","");a.hidden=true;document.body.appendChild(a);V.els[id]=a}a.srcObject=e.streams[0];a.muted=GRP.muted.has(id);a.play().catch(()=>{})};
  pc.onconnectionstatechange=()=>{if(pc.connectionState==="failed"||pc.connectionState==="closed")drop(id)};return pc};
 const flush=async id=>{const pc=V.pcs[id],q=V.pend[id];if(!pc||!q||!pc.remoteDescription)return;delete V.pend[id];for(const c of q)try{await pc.addIceCandidate(c)}catch(e){}};
 const offer=async id=>{const pc=pcOf(id),o=await pc.createOffer();await pc.setLocalDescription(o);send({t:"offer",to:id,sdp:pc.localDescription.toJSON()})};
 return{
  get on(){return V.on},get mute(){return V.mute},
  async toggle(){
   if(!GRP.L){toast("Rejoins d'abord un groupe");return}
   if(!V.on){if(!navigator.mediaDevices||!window.RTCPeerConnection){toast("Ton téléphone ne permet pas le vocal ici");return}
    if(VC.on)vcStop();
    try{V.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){toast("Micro refusé : autorise le micro pour ce site");return}
    await vcIce();V.on=true;V.mute=false;send({t:"hello"});toast("Vocal du groupe activé")}
   else if(!V.mute){V.mute=true;V.stream.getAudioTracks().forEach(t=>t.enabled=false);toast("Micro coupé (tu entends toujours le groupe)")}
   else{this.stop();toast("Vocal du groupe coupé")}
   grpRender()},
  stop(){if(!V.on)return;send({t:"bye"});Object.keys(V.pcs).forEach(drop);V.pend={};if(V.stream)V.stream.getTracks().forEach(t=>t.stop());V.stream=null;V.on=false;V.mute=false},
  muteEl(id,m){const a=V.els[id];if(a)a.muted=m},
  async inp(m){try{
   if(!V.on||!m||!isPlayerId(m.from)||m.from===SV.pid||m.to&&m.to!==SV.pid||!GRP.on[m.from])return;const id=m.from;
   if(m.t==="hello"||m.t==="here"){if(m.t==="hello")send({t:"here",to:id});if(!V.pcs[id]&&SV.pid<id)await offer(id)}
   else if(m.t==="offer"&&m.sdp){const pc=pcOf(id);await pc.setRemoteDescription(m.sdp);await flush(id);const a=await pc.createAnswer();await pc.setLocalDescription(a);send({t:"answer",to:id,sdp:pc.localDescription.toJSON()})}
   else if(m.t==="answer"&&m.sdp&&V.pcs[id]){await V.pcs[id].setRemoteDescription(m.sdp);await flush(id)}
   else if(m.t==="ice"&&m.c){const pc=V.pcs[id];if(pc&&pc.remoteDescription){try{await pc.addIceCandidate(m.c)}catch(e){}}else(V.pend[id]=V.pend[id]||[]).push(m.c)}
   else if(m.t==="bye")drop(id)}catch(e){console.warn(e)}}
 };
})();

/* ---------- écran du groupe (fenêtre) ---------- */
const grpStTxt=x=>x.s==="game"?"en partie":x.s==="table"?"à une table"+(x.c?" ("+x.c+")":""):"au menu";
function grpTime(t){const d=new Date(t);return d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}
function grpOpen(){
 GRP.open=true;GRP.unread=0;grpFab();
 if(!SV.grp){modal(`<span class="sign c ol lil">MON GWOUP</span><p style="text-align:center;margin-top:8px">Un groupe, c'est ta bande : vous voyez qui est connecté, vous vous écrivez, vous vous parlez, et vous vous invitez à une table, même hors partie.</p>
  <input class="fld" id="gName" maxlength="24" placeholder="Nom du groupe (ex. Fanmi Foutou)" aria-label="Nom du groupe"><button class="b3" data-ga="create">Créer un groupe</button>
  <p class="lab" style="text-align:center;margin:10px 0 0">ou</p><input class="fld" id="gCode" maxlength="6" placeholder="Code du groupe" autocapitalize="characters" style="text-transform:uppercase" aria-label="Code du groupe"><button class="b3 bl" data-ga="join">Rejoindre</button><div class="mact"><button class="b3 g sm" data-a="close">Fermer</button></div>`);return}
 const g=SV.grp;
 modal(`<button class="gx" data-a="close" aria-label="Fermer (tu restes dans le groupe)">✕</button><span class="sign c ol lil">${esc((g.n||"MON GWOUP").toUpperCase())}</span>
 <div class="gtop"><span class="gcode">${esc(g.c)}</span><button class="b3 bl sm" data-ga="share">Partager le code</button><button class="b3 sm" data-ga="mic" id="gMic"></button></div>
 <div class="gmem" id="gMem"></div>
 <div class="gchat" id="gChat" aria-live="polite"></div>
 <div class="gsend"><input class="fld" id="gTxt" maxlength="${GRP_LEN}" placeholder="Écris au groupe…" aria-label="Message au groupe" enterkeyhint="send"><button class="b3" data-ga="send" aria-label="Envoyer">➤</button></div>
 <div class="mact">${NET&&NET.code?`<button class="b3 sm" data-ga="inv">Inviter à ma table</button>`:`<button class="b3 sm" data-ga="table">Créer une table et inviter</button>`}<button class="b3 bl" data-a="close">Fermer</button></div>
 <p class="hint">Fermer garde le groupe : tu restes connecté et tu reçois les messages. Les messages restent sur vos téléphones. Touche un membre pour le rendre muet chez toi.</p>
 <div class="mact"><button class="b3 g sm" data-ga="leave" id="gLeave">Quitter le groupe</button></div>`);
 const t=$("#gTxt");if(t)t.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();if(grpSend(t.value))t.value=""}};
 grpRender();
}
function grpRender(){
 grpFab();if(!$("#gChat")||$("#modal").hidden){GRP.open=false;return}GRP.open=true;GRP.unread=0;
 const on=GRP.on,ids=Object.keys(on).sort((a,b)=>(a===SV.pid?-1:b===SV.pid?1:0));
 $("#gMem").innerHTML=ids.length?ids.map(k=>{const x=on[k],mu=GRP.muted.has(k);return `<button class="gm${mu?" mu":""}" data-gm="${esc(k)}" ${k===SV.pid?"disabled":""} aria-label="${esc(x.n)}, ${grpStTxt(x)}${mu?", muet":""}"><span class="av">${avHTML(x.av,x.n)}</span><b>${esc(x.n)}${k===SV.pid?" (toi)":""}</b><small>${mu?"muet · ":""}${grpStTxt(x)}</small></button>`}).join(""):`<p class="hint">Connexion au groupe…</p>`;
 const box=$("#gChat"),stick=box.scrollTop+box.clientHeight>=box.scrollHeight-30;
 box.innerHTML=GRP.log.filter(m=>!GRP.muted.has(m.p)).map(m=>`<div class="gmsg${m.p===SV.pid?" me":""}"><b>${esc(m.p===SV.pid?"Toi":m.n)}</b><span>${esc(m.x)}</span><i>${grpTime(m.t)}</i></div>`).join("")||`<p class="hint">Pas encore de message. Dis bonjou !</p>`;
 if(stick)box.scrollTop=box.scrollHeight;
 const mb=$("#gMic");if(mb)mb.textContent=!GVC.on?"🎙 Vocal":GVC.mute?"🎙 Micro coupé":"🎙 Vocal activé";
}
/* bouton flottant : présent partout dès qu'on a un groupe, avec le nombre de messages non lus */
function grpFab(){
 let b=$("#grpFab");if(!b){b=document.createElement("button");b.id="grpFab";b.className="grpfab";b.onclick=()=>{SFX.tick();grpOpen()};document.body.appendChild(b)}
 const n=Object.keys(GRP.on).filter(k=>k!==SV.pid).length;
 b.innerHTML=`<span aria-hidden="true">💬</span>${GRP.unread?`<i>${GRP.unread>9?"9+":GRP.unread}</i>`:""}`;
 b.setAttribute("aria-label","Mon groupe"+(SV.grp?", "+n+" en ligne":"")+(GRP.unread?", "+GRP.unread+" messages non lus":""));
 b.classList.toggle("live",n>0);b.hidden=!!(G&&!online())||!SV.name;
}
$("#mbox").addEventListener("click",e=>{
 const m=e.target.closest("button[data-gm]");if(m){const id=m.dataset.gm;if(GRP.muted.has(id))GRP.muted.delete(id);else GRP.muted.add(id);GVC.muteEl(id,GRP.muted.has(id));grpRender();return}
 const b=e.target.closest("button[data-ga]");if(!b)return;const a=b.dataset.ga;SFX.tick();
 if(a==="create"){const n=grpClean($("#gName").value).slice(0,24)||myName()+" & co";SV.grp={c:mkCode()+pick("ABCDEFGHJKLMNPRSTUVWXYZ"),n};save();grpConnect();grpOpen();toast("Groupe créé : partage le code !")}
 else if(a==="join"){const c=String($("#gCode").value||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,6);if(c.length!==6){toast("Le code du groupe fait 6 lettres");return}SV.grp={c,n:""};save();grpConnect();grpOpen()}
 else if(a==="send"){const t=$("#gTxt");if(t&&grpSend(t.value))t.value=""}
 else if(a==="mic")GVC.toggle();
 else if(a==="share"){const g=SV.grp,u=location.origin+location.pathname+"?g="+g.c,txt="Rejoins mon groupe Domino Péyi « "+(g.n||"")+" » avec le code "+g.c+" : "+u;if(navigator.share)navigator.share({title:"Domino Péyi",text:txt}).catch(()=>{});else{try{navigator.clipboard.writeText(txt);toast("Code copié")}catch(e){toast("Code : "+g.c)}}}
 else if(a==="leave"){if(!b.dataset.sure){b.dataset.sure="1";b.textContent="Sûr ? Touche encore pour quitter";setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent="Quitter le groupe"}},4000);return}grpClose();if(SV.grp)lsSet(grpKey(SV.grp.c),"[]");SV.grp=null;save();closeModal();grpFab();toast("Tu as quitté le groupe")}
 else if(a==="inv"){grpInvite();grpRender()}
 else if(a==="table"){closeModal();if(!SV.name){welcome();return}GRP.autoInv=true;hostCreate()}
 else if(a==="joininv"){const c=GRP.inv&&GRP.inv.c;closeModal();if(!c)return;if(G)leaveGame();lsSet("dplast",c+"|"+Date.now());clientJoin(c)}
});
/* une table créée depuis le groupe : on invite tout le monde dès qu'elle est ouverte */
setInterval(()=>{
 if(GRP.autoInv&&NET&&NET.role==="host"&&NET.L&&NET.code){GRP.autoInv=false;grpInvite()}
 if(GRP.L){const s=JSON.stringify(grpStatus());if(s!==GRP.lastSt){GRP.lastSt=s;grpTrack()}}
 grpFab();
},1500);
/* lien ?g=CODE : propose de rejoindre le groupe */
{const g=(new URLSearchParams(location.search).get("g")||"").toUpperCase().replace(/[^A-Z]/g,"");if(g.length===6&&(!SV.grp||SV.grp.c!==g)){try{history.replaceState(null,"",location.pathname)}catch(e){}setTimeout(()=>{grpOpen();const i=$("#gCode");if(i)i.value=g},1500)}}
if(SV.grp)grpConnect();
/* entrée dans « Jwé ansanm » */
{const f=$("#fam .fam");if(f&&!$("#grpPanel")){const d=document.createElement("div");d.className="panel";d.id="grpPanel";d.innerHTML=`<span class="sign c ol lil">MON GWOUP</span><p class="hint" style="margin:0">Ta bande toujours connectée : messages, vocal et invitations, même hors partie.</p><button class="b3 bl" id="grpGo">Ouvrir mon groupe</button>`;f.insertBefore(d,f.firstChild);$("#grpGo").onclick=()=>{SFX.tick();if(!SV.name){welcome();return}grpOpen()}}}
