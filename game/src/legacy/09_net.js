
/* ---------- en ligne (Supabase Realtime) ---------- */
const mkCode=()=>{const A="ABCDEFGHJKLMNPRSTUVWXYZ";let s="";for(let i=0;i<5;i++)s+=pick(A);return s};
const authorityEnabled=()=>new URLSearchParams(location.search).get("authority")==="1";
const clean=s=>String(s||"").replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮]/g,"").trim().slice(0,14)||"Joueur";
function waitSb(ms){return new Promise(res=>{const t0=Date.now();(function chk(){if(getSb())return res(true);if(Date.now()-t0>ms)return res(false);setTimeout(chk,200)})()})}
/* chiffrement : chaque joueur reçoit sa main chiffrée, et signe ses coups */
const b64=u=>{let s="";const a=new Uint8Array(u);for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let KP=null,KPpub="";
async function myKeys(){if(KP)return;KP=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},false,["deriveKey"]);KPpub=b64(await crypto.subtle.exportKey("raw",KP.publicKey))}
async function derive(pub){const k=await crypto.subtle.importKey("raw",ub64(pub),{name:"ECDH",namedCurve:"P-256"},false,[]);return crypto.subtle.deriveKey({name:"ECDH",public:k},KP.privateKey,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function enc(key,obj){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(obj))),o=new Uint8Array(12+ct.byteLength);o.set(iv);o.set(new Uint8Array(ct),12);return b64(o)}
async function dec(key,s){const u=ub64(s),pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},key,u.slice(12));return JSON.parse(new TextDecoder().decode(pt))}
function connect(code,onReady,onFail){
 const c=getSb();if(!c){onFail();return null}
 const ch=c.channel("dp-"+code,{config:{broadcast:{self:false,ack:false},presence:{key:SV.pid}}});
 const L={ch,h:{},done:false};
 ["join","lobby","st","act","emo","bye","end","rtc"].forEach(ev=>ch.on("broadcast",{event:ev},m=>{const f=L.h[ev];if(f)try{const r=f(m.payload||{});if(r&&r.catch)r.catch(e=>console.error(e))}catch(e){console.error(e)}}));
 ch.on("presence",{event:"leave"},m=>{if(L.onLeave&&m.key)L.onLeave(m.key)});
 ch.subscribe(st=>{if(st==="SUBSCRIBED"){if(!L.done){L.done=true;ch.track({n:myName(),t:Date.now()}).catch(()=>{});onReady()}else{ch.track({n:myName(),t:Date.now()}).catch(()=>{});if(L.onBack)L.onBack()}}else if((st==="CHANNEL_ERROR"||st==="TIMED_OUT")&&!L.done){L.done=true;onFail()}});
 L.send=(ev,p)=>{try{ch.send({type:"broadcast",event:ev,payload:p}).catch(()=>{})}catch(e){}};
 L.leave=()=>{try{c.removeChannel(ch)}catch(e){}};
 return L;
}
function lobbyStatus(t){$("#lbSt").textContent=t}
function noNet(){lobbyStatus("Pas de connexion au serveur. Vérifie ta connexion internet et réessaie. En attendant, vous pouvez jouer sur le même téléphone.")}
const mySeatObj=()=>({n:myName(),k:"me",av:SV.av,p:SV.pid});
const emoT={};
function showEmoMsg(p){if(!G)return;if(+p.k===REV_K){revIn(String(p.id||""));return}const id=String(p.id||""),now=Date.now();if(now-(emoT[id]||0)<1500)return;emoT[id]=now;const si=G.S.seats.findIndex(s=>s.p===id),t=emoTxt(+p.k);if(si>=0&&t){setBub(si,t);if(/Bonda/.test(t))VOX("bonda",si);else if(/lavé/.test(t))VOX("lave",si);render()}}
async function hostCreate(){
 const code=mkCode(),f=FMTS[segVal("nFmt")||"3"];netLeave();
 NET={role:"host",code,L:null,mode:segVal("nMode")||"classic",fs:segVal("nFs")||"pts",fmt:f,lv:1,seats:[mySeatObj()],keys:{},pk:{},tok:{},lastA:{},started:false,authority:authorityEnabled(),authorityRoom:null,authorityRevision:0};
 show("lobby");renderLobby();lobbyStatus("Connexion…");
 try{await myKeys()}catch(e){lobbyStatus("Ton navigateur ne permet pas le jeu en ligne sécurisé.");return}
 if(!await waitSb(8000)||!NET||NET.code!==code){if(NET&&NET.code===code)noNet();return}
 const L=connect(code,async()=>{lobbyStatus("Table ouverte ! Envoie le code aux autres joueurs.");if(NET.authority){try{const format=f.team?"team-4":f.n===3?"classic-3":"classic-4";const room=await createAuthorityRoom(getSb(),{playerId:SV.pid,secret:SV.sec,name:myName(),avatar:SV.av,format,code});NET.authorityRoom=room.id;NET.authorityRevision=room.revision}catch(e){lobbyStatus("Serveur autoritaire indisponible : relance le mode classique.");}}hostPub()},()=>noNet());
 if(!L)return;NET.L=L;
 L.onBack=()=>hostPub();
 L.h.join=async p=>{if(!NET||NET.role!=="host")return;if(!isJoinPayload({id:p.id,n:p.n,av:p.av,pk:p.pk,t:p.t||""}))return;const id=p.id,pk=p.pk;
  const seats=NET.started&&G?G.S.seats:NET.seats,si=seats.findIndex(s=>s.p===id);
  if(si>=0){
   /* même appareil revenu de l'arrière-plan (même clé) ou nouvel onglet avec son jeton : il reprend sa place tout de suite */
   if(NET.pk[id]===pk){if(!seatBack(si))hostPub();return}
   if(p.t&&NET.tok[id]&&p.t===NET.tok[id]){await setKey(id,pk);if(!seatBack(si))hostPub()}
   return}
  if(!NET.started&&NET.seats.length<NET.fmt.n){await setKey(id,pk);if(NET.seats.some(s=>s.p===id)||NET.seats.length>=NET.fmt.n)return;NET.seats.push({n:clean(p.n),k:"net",av:Number.isInteger(p.av)&&p.av>=0&&p.av<CHARS.length?p.av:0,p:id});SFX.tick();toast(clean(p.n)+" a rejoint la table");renderLobby()}
  hostPub()};
 L.h.act=async p=>{if(!NET||!NET.started||!G)return;if(!isPlayerId(p.id)||typeof p.e!=="string")return;const id=p.id,key=NET.keys[id];if(!key)return;let a;try{a=parseNetworkAction(await dec(key,p.e))}catch(e){return}
  if(!a||!acceptNetworkSequence(NET.lastA[id]||0,a.n))return;const si=G.S.seats.findIndex(s=>s.p===id);if(si<0||G.S.seats[si].k!=="net")return;NET.lastA[id]=a.n;
  if(applyAct(G.S,si,toEngineAction(a)))commit();else hostPub()};
 L.h.emo=p=>showEmoMsg(p);
 L.h.rtc=p=>rtcIn(p);
 L.h.bye=p=>{if(!NET)return;const id=String(p.id||"");seatGone(id,true)};
 L.onLeave=key=>seatGone(key,false);
}
/* un joueur revient : il reprend la main, même si l'ordi jouait pour lui ; true si l'état a été republié */
function seatBack(si){
 if(!NET||!NET.started||!G||G.kind!=="host")return false;const s=G.S.seats[si];if(!s||!(s.k==="away"||s.dc))return false;
 s.k="net";s.dc=0;say(G.S,si,s.n+" est revenu","info");
 if(G.S.phase==="play"&&G.S.turn===si)G.S.left=45;
 commit();return true}
function seatGone(id,quit){
 if(!NET||NET.role!=="host")return;const seats=NET.started&&G?G.S.seats:NET.seats,si=seats.findIndex(s=>s.p===id);if(si<=0)return;
 if(!NET.started){NET.seats.splice(si,1);delete NET.keys[id];toast("Un joueur a quitté la table");renderLobby();hostPub();return}
 const s=G.S.seats[si];if(s.k!=="net"&&!(quit&&s.k==="away"))return;
 if(quit){s.k="ai";s.lv=1;s.p=null;say(G.S,si,s.n+" a quitté : l'ordi prend sa place","info")}
 else{/* 45 s pour revenir (le temps d'un tour) ; ensuite l'ordi joue à sa place jusqu'à son retour */
  if(s.dc)return;s.dc=Date.now();s.lv=1;say(G.S,si,s.n+" a perdu la connexion : on l'attend 45 s","info");
  setTimeout(()=>{if(!G||G.kind!=="host"||G.S.seats[si]!==s||!s.dc||s.k!=="net")return;s.k="away";say(G.S,si,"L'ordi joue pour "+s.n+" en attendant son retour","info");commit()},45000)}
 commit();
}
async function setKey(id,pk){NET.pk[id]=pk;NET.keys[id]=await derive(pk);NET.tok[id]=rhex(12)}
function hostPub(){if(!NET||NET.role!=="host"||!NET.L)return;NET.q=(NET.q||Promise.resolve()).then(pubNow).catch(e=>console.error(e))}
function publicState(S){const o=Object.assign({},S),play=S.phase==="play";o.hands=play?S.hands.map(h=>h.length):S.hands;o.dead=play?[]:S.dead;o.dn=S.dead.length;return o}
async function pubNow(){
 if(!NET||!NET.L)return;const e={};
 if(NET.started&&G&&G.kind==="host"){const S=G.S;
  for(let i=0;i<S.n;i++){const s=S.seats[i];if(!s.p||s.p===SV.pid||!NET.keys[s.p])continue;const o=S.phase==="play"&&S.rev[i]>=S.tc?S.hands:null;e[s.p]=await enc(NET.keys[s.p],{h:S.hands[i],o,t:NET.tok[s.p]})}
  if(NET&&NET.L)NET.L.send("st",{S:publicState(S),e,hpk:KPpub})}
 else{for(const id in NET.keys)e[id]=await enc(NET.keys[id],{t:NET.tok[id]});
  if(NET&&NET.L)NET.L.send("lobby",{code:NET.code,seats:NET.seats.map(s=>({n:s.n,k:s.k,av:s.av,p:s.p})),fmt:NET.fmt,fs:NET.fs,mode:NET.mode,started:NET.started,hpk:KPpub,e})}
}
function hostStart(){
 if(!NET||NET.role!=="host")return;
 const seats=NET.seats.map(s=>Object.assign({},s)),used=new Set(seats.map(s=>s.n));
 while(seats.length<NET.fmt.n){const c=pick(CHARS.filter(x=>!used.has(x.n)));used.add(c.n);seats.push({n:c.n,k:"ai",lv:NET.lv,av:CI[c.n],p:null})}
 NET.started=true;
 if(NET.authority&&NET.authorityRoom){callAuthority(SB_URL,SB_KEY,{operation:"start",roomId:NET.authorityRoom,playerId:SV.pid,secret:SV.sec}).then(r=>{startGame("host",seats,NET.mode,null,null,{team:NET.fmt.team,fs:NET.fs});if(r.state&&isStatePayload({S:r.state})){G.S=r.state;NET.authorityRevision=+r.revision||0;render()}}).catch(e=>{lobbyStatus("Impossible de démarrer la partie autoritaire.");NET.started=false});return}
 startGame("host",seats,NET.mode,null,null,{team:NET.fmt.team,fs:NET.fs});
}
function sendJoin(){if(!NET||!NET.L)return;NET.lastJoin=Date.now();NET.L.send("join",{id:SV.pid,n:myName(),av:SV.av,pk:KPpub,t:NET.tok||lsGet("dptok_"+NET.code)||""})}
setInterval(()=>{
 if(NET&&NET.role==="host"&&NET.L&&!NET.started)hostPub();
 if(NET&&NET.role==="client"&&NET.L){const stale=NET.lastHeard?Date.now()-NET.lastHeard:0;
  if((!NET.gotSeat||stale>6000)&&Date.now()-(NET.lastJoin||0)>2500)sendJoin();
  if(NET.lastHeard&&stale>120000){hostGone("La personne qui avait créé la table ne répond plus depuis 2 minutes.");return}
  if(G&&G.kind==="client"&&stale>8000)render()}
 if(!G||G.kind!=="host")return;const S=G.S;
 if(S.phase!=="play"){if(Date.now()%4000<1000)hostPub();return}
 const s=S.seats[S.turn];if(!timed(s)){if(Date.now()%4000<1000)hostPub();return}
 S.left=S.left==null?45:S.left-1;
 if(S.left<=0){const i=S.turn,os=opts(S,i);say(S,i,s.n+" a mis trop de temps : l'ordi joue ce coup","info");const o=aiPick(S,i,1);if(o)place(S,i,o);else pass(S,i)}
 commit();
},1000);
async function clientJoin(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,5);
 if(code.length<4){toast("Le code fait 5 lettres");return}
 netLeave();
 NET={role:"client",code,L:null,lobby:null,hostId:null,gotSeat:false,lastHeard:0,key:null,hpk:"",tok:lsGet("dptok_"+code)||"",an:0,authority:authorityEnabled(),authorityRoom:null,authorityRevision:0};
 show("lobby");renderLobby();lobbyStatus("Connexion…");
 try{await myKeys()}catch(e){lobbyStatus("Ton navigateur ne permet pas le jeu en ligne sécurisé.");return}
 if(!await waitSb(8000)||!NET||NET.code!==code){if(NET&&NET.code===code)noNet();return}
 const L=connect(code,async()=>{lobbyStatus("Recherche de la table "+code+"…");if(NET.authority){try{const room=await joinAuthorityRoom(getSb(),{code,playerId:SV.pid,secret:SV.sec,name:myName(),avatar:SV.av});NET.authorityRoom=room.id;NET.authorityRevision=0}catch(e){lobbyStatus("Serveur autoritaire indisponible : relance le mode classique.");}}sendJoin()},()=>noNet());
 if(!L)return;NET.L=L;L.onBack=()=>sendJoin();
 NET.wait=setTimeout(()=>{if(NET&&NET.role==="client"&&!NET.hostId)lobbyStatus("Table introuvable. Vérifie le code, et que la personne qui a créé la table l'a toujours ouverte.")},15000);
 const keyFor=async hpk=>{if(hpk&&hpk!==NET.hpk){NET.hpk=hpk;NET.key=await derive(hpk)}};
 L.h.lobby=p=>{NET.cq=(NET.cq||Promise.resolve()).then(async()=>{if(!NET||!isLobbyPayload(p)||p.code!==NET.code||!Array.isArray(p.seats))return;NET.lastHeard=Date.now();await keyFor(p.hpk);
  if(p.e&&p.e[SV.pid]&&NET.key){try{const d=await dec(NET.key,p.e[SV.pid]);if(d.t){NET.tok=d.t;lsSet("dptok_"+NET.code,d.t)}}catch(e){}}
  NET.lobby=p;NET.hostId=p.seats[0]&&p.seats[0].p;NET.gotSeat=p.seats.some(s=>s.p===SV.pid);
  const n=(p.fmt&&p.fmt.n)||3;lobbyStatus(NET.gotSeat?"Connecté ! En attente du lancement…":p.seats.length>=n?"La table est pleine.":"Connexion à la table…");if(!G)renderLobby()}).catch(e=>console.error(e))};
 L.h.st=p=>{NET.cq=(NET.cq||Promise.resolve()).then(async()=>{if(!NET||!isStatePayload(p))return;const S=p.S;NET.lastHeard=Date.now();await keyFor(p.hpk);
  let mine=null;if(p.e&&p.e[SV.pid]&&NET.key){try{mine=await dec(NET.key,p.e[SV.pid])}catch(e){}}
  if(mine&&mine.t&&mine.t!==NET.tok){NET.tok=mine.t;lsSet("dptok_"+NET.code,mine.t)}
  const ms=S.seats.findIndex(s=>s.p===SV.pid);
  S.hands=S.hands.map(h=>Array.isArray(h)?h:Array(h|0).fill(-1));
  if(mine&&Array.isArray(mine.o))S.hands=mine.o;
  if(ms>=0&&mine&&Array.isArray(mine.h))S.hands[ms]=mine.h;
  if(!Array.isArray(S.dead))S.dead=[];
  NET.hostId=S.seats[0].p;NET.gotSeat=true;
  if(!G||G.kind!=="client"||G.S.gid!==S.gid){const fresh=!G||G.kind!=="client";if(!fresh){closeModal();$("#shame").hidden=true;$("#shame").innerHTML=""}G={kind:"client",S,lvl:null,table:null,view:ms,tok:0,co:fresh?{}:G.co,bub:{},seenMsg:(S.mn||0)-2,lastClk:S.clk,okKey:"",mk:null,aw:{},shown:{},swap:false,pend:null,emo:false,pending:false,lastManche:0,hold:0,apk:"",ended:false};S.seats.forEach(s=>{if(s.p&&s.k!=="ai")addFriend(s.p)});show("game");vsScreen();G.hold=Date.now()+3000}
  else{G.S=S;G.view=ms}
  G.pending=false;render()}).catch(e=>console.error(e))};
 L.h.emo=p=>showEmoMsg(p);
 L.h.rtc=p=>rtcIn(p);
 L.h.end=()=>hostGone("La personne qui avait créé la table l'a fermée.");
}
function netSend(a){if(!NET||!NET.L||!NET.key)return;NET.an++;const body={t:a.t,id:a.id==null?-1:a.id,s:a.s||"R",k:a.k||"",n:NET.an};
 enc(NET.key,body).then(e=>{const pl={id:SV.pid,e};NET.L.send("act",pl);setTimeout(()=>{if(G&&G.pending&&NET&&NET.L)NET.L.send("act",pl)},1500)}).catch(()=>{});
 if(NET.authority&&NET.authorityRoom){NET.authorityRevision++;callAuthority(SB_URL,SB_KEY,{operation:"action",roomId:NET.authorityRoom,playerId:SV.pid,secret:SV.sec,revision:NET.authorityRevision,action:{t:a.t,id:a.id,s:a.s,k:a.k}}).then(r=>{if(r.state&&isStatePayload({S:r.state})){G.S=r.state;G.pending=false;NET.authorityRevision=+r.revision||NET.authorityRevision;render()}}).catch(e=>{NET.authorityRevision=Math.max(0,NET.authorityRevision-1);G.pending=false;render();toast("Action refusée par le serveur")})}}
function hostGone(why){netLeave();G=null;$("#cover").hidden=true;$("#vsBox").innerHTML="";$("#shame").hidden=true;show("home");modal(`<span class="sign c ol lil" style="--o:#5a2a0a">TABLE FERMÉE</span><p style="text-align:center;margin-top:10px">${esc(why||"La connexion avec la table a été perdue.")}</p><div class="mact"><button class="b3" data-a="close">D'accord</button></div>`)}
function sendEmote(k){
 if(!G)return;const t=emoTxt(k);if(!t)return;bubble(G.view<0?0:G.view,t);babble(G.view<0?0:G.view,t);G.emo=false;
 if(/Bonda/.test(t))VOX("bonda",G.view<0?0:G.view);else if(/lavé/.test(t))VOX("lave",G.view<0?0:G.view);
 if(NET&&NET.L)NET.L.send("emo",{id:SV.pid,k});
 else if(Math.random()<.5){const S=G.S,bots=RN(S.n).filter(i=>S.seats[i].k==="ai");if(bots.length){const i=pick(bots),c=CHARS[CI[S.seats[i].n]];if(c)setTimeout(()=>{if(G){setBub(i,pick(c.l));render()}},900)}}
 render();
}
function netLeave(){vcStop();if(!NET)return;clearTimeout(NET.wait);const L=NET.L;NET=null;if(L){L.send("bye",{id:SV.pid});setTimeout(()=>L.leave(),300)}}
function renderLobby(){
 if(!NET)return;const host=NET.role==="host",lob=NET.lobby||{},seats=host?NET.seats:(lob.seats||[]),f=host?NET.fmt:(lob.fmt||FMTS["3"]),fs=host?NET.fs:lob.fs;
 $("#lbCode").textContent=NET.code;
 $("#lbFmt").textContent=fmtTxt(f,fs)+" · "+((host?NET.mode:lob.mode)==="clash"?"Rapid":"Klasik");
 $("#lbSeats").innerHTML=RN(f.n).map(i=>{const s=seats[i],tm=f.team?`<small class="tm">Équipe ${i%2+1}</small>`:"";if(!s)return `<div class="seat free"><span class="av"></span><b>Place libre</b>${tm}<small>l'ordi si personne</small></div>`;return `<div class="seat"><span class="av">${avHTML(s.av,s.n)}</span><b>${esc(clean(s.n))}${s.p===SV.pid?" (toi)":""}</b>${tm}<small>${i===0?"hôte":"en ligne"}${s.p!==SV.pid&&h2hTxt(clean(s.n))?" · "+h2hTxt(clean(s.n)):""}</small></div>`}).join("");
 $("#lbHost").hidden=!host;const lp=$("#lbPush");if(lp)lp.hidden=!host;
 lobbyExtras();
}
/* ---------- chat vocal (WebRTC, signalisation par le canal de la table) ---------- */
const VC={on:false,mute:false,stream:null,pcs:{},els:{},pend:{},retry:{},ice:null};
const ICE0=[{urls:["stun:stun.cloudflare.com:3478","stun:stun.l.google.com:19302"]},{urls:"stun:stun1.l.google.com:19302"}];
/* relais TURN optionnel : la fonction dp-turn renvoie des identifiants temporaires si un compte gratuit est configuré */
async function vcIce(){if(VC.ice)return VC.ice;VC.ice=ICE0;try{const c=new AbortController();setTimeout(()=>c.abort(),2500);const r=await fetch(SB_URL+"/functions/v1/dp-turn",{signal:c.signal});if(r.ok){const j=await r.json();if(j&&Array.isArray(j.iceServers)&&j.iceServers.length)VC.ice=ICE0.concat(j.iceServers)}}catch(e){}return VC.ice}
const rtcSend=m=>{if(NET&&NET.L)NET.L.send("rtc",Object.assign({from:SV.pid},m))};
const seatedPids=()=>{const s=G?G.S.seats:NET?(NET.role==="host"?NET.seats:(NET.lobby&&NET.lobby.seats)||[]):[];return s.map(x=>x.p).filter(Boolean)};
async function vcToggle(){
 if(!online()){toast("Le vocal marche pendant les parties en ligne");return}
 if(!VC.on){
  if(!navigator.mediaDevices||!window.RTCPeerConnection){toast("Ton téléphone ne permet pas le vocal ici");return}
  try{VC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){toast("Micro refusé : autorise le micro pour ce site");return}
  await vcIce();VC.on=true;VC.mute=false;rtcSend({t:"hello"});toast("Vocal activé : les autres doivent aussi toucher le micro");
 }else if(!VC.mute){VC.mute=true;VC.stream.getAudioTracks().forEach(t=>t.enabled=false);toast("Micro coupé (tu entends toujours les autres)")}
 else{vcStop();toast("Vocal désactivé")}
 render();
}
function vcPc(id){
 if(VC.pcs[id])return VC.pcs[id];
 const pc=new RTCPeerConnection({iceServers:VC.ice||ICE0});VC.pcs[id]=pc;
 if(VC.stream)VC.stream.getTracks().forEach(t=>pc.addTrack(t,VC.stream));
 pc.onicecandidate=e=>{if(e.candidate)rtcSend({t:"ice",to:id,c:e.candidate.toJSON()})};
 pc.ontrack=e=>{let a=VC.els[id];if(!a){a=document.createElement("audio");a.autoplay=true;a.setAttribute("playsinline","");a.hidden=true;document.body.appendChild(a);VC.els[id]=a}a.srcObject=e.streams[0];a.play().catch(()=>{})};
 pc.onconnectionstatechange=()=>{const st=pc.connectionState;
  if(st==="connected"){VC.retry[id]=0;return}
  if(st==="disconnected"){setTimeout(()=>{if(VC.pcs[id]===pc&&pc.connectionState==="disconnected"&&SV.pid<id){try{pc.restartIce();vcOffer(id,true)}catch(e){}}},2500);return}
  if(st==="failed"){vcDrop(id);const n=VC.retry[id]=(VC.retry[id]||0)+1;if(n<=2&&VC.on){setTimeout(()=>{if(VC.on&&!VC.pcs[id]){if(SV.pid<id)vcOffer(id);else rtcSend({t:"here",to:id})}},1500*n)}else toast("Le vocal n'a pas pu se connecter avec un joueur (réseau)")}
  else if(st==="closed")vcDrop(id)};
 return pc;
}
function vcDrop(id){delete VC.pend[id];const pc=VC.pcs[id];if(pc)try{pc.close()}catch(e){}delete VC.pcs[id];const a=VC.els[id];if(a){a.srcObject=null;a.remove();delete VC.els[id]}}
const vcFlush=async id=>{const pc=VC.pcs[id],q=VC.pend[id];if(!pc||!q||!pc.remoteDescription)return;delete VC.pend[id];for(const c of q)try{await pc.addIceCandidate(c)}catch(e){}};
async function vcOffer(id,restart){const pc=vcPc(id);const o=await pc.createOffer(restart?{iceRestart:true}:undefined);await pc.setLocalDescription(o);rtcSend({t:"offer",to:id,sdp:pc.localDescription.toJSON()})}
async function rtcIn(m){
 try{
 if(!VC.on||!m||!m.from||m.from===SV.pid)return;if(m.to&&m.to!==SV.pid)return;if(!seatedPids().includes(m.from))return;
 const id=m.from;
 if(m.t==="hello"||m.t==="here"){if(m.t==="hello")rtcSend({t:"here",to:id});if(!VC.pcs[id]&&SV.pid<id)await vcOffer(id)}
 else if(m.t==="offer"&&m.sdp){const pc=vcPc(id);await pc.setRemoteDescription(m.sdp);await vcFlush(id);const a=await pc.createAnswer();await pc.setLocalDescription(a);rtcSend({t:"answer",to:id,sdp:pc.localDescription.toJSON()})}
 else if(m.t==="answer"&&m.sdp&&VC.pcs[id]){await VC.pcs[id].setRemoteDescription(m.sdp);await vcFlush(id)}
 else if(m.t==="ice"&&m.c){const pc=VC.pcs[id];if(pc&&pc.remoteDescription){try{await pc.addIceCandidate(m.c)}catch(e){}}else(VC.pend[id]=VC.pend[id]||[]).push(m.c)}
 else if(m.t==="bye")vcDrop(id);
 }catch(e){console.warn(e)}
}
function vcStop(){if(!VC.on)return;rtcSend({t:"bye"});Object.keys(VC.pcs).forEach(vcDrop);VC.pend={};VC.retry={};if(VC.stream)VC.stream.getTracks().forEach(t=>t.stop());VC.stream=null;VC.on=false;VC.mute=false}
