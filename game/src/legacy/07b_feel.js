/* ---------- ressenti : impacts gradués, comptage, IA qui hésite, ambiance du lakou ---------- */
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- table 3D (three.js), chargée seulement quand on joue ---------- */
let T3=null,T3P=null;
function t3Skin(){const k=SKV[SV.skin]||SKV.ivwa;return[k[0],k[1],k[2]]}
/* vue assise (« scène ») : en paysage, la table entière est dessinée en 3D depuis ta chaise */
const stOn=()=>SV.t3&&SV.stage===true&&SV.p3!==false&&innerWidth>innerHeight;
function t3Apply(){
 const felt=$("#felt");if(!felt)return;
 if(!SV.t3){if(T3){T3.dispose();T3=null}T3P=null;felt.classList.remove("t3");document.body.classList.remove("stage");return}
 if(T3P)return;
 const st=stOn();
 T3P=import("/src/three/table3d.ts").then(m=>m.createTable3D(felt,st?$("#game"):undefined)).then(t=>{T3P=null;if(!t||!SV.t3){if(t)t.dispose();return}T3=t;felt.classList.add("t3");document.body.classList.toggle("stage",t.stage);t.onfit=()=>{if(P3)P3.relayout()};if(P3&&P3.shared!==t.stage){P3.dispose();P3=null;P3P=null;p3Apply()}else if(P3)P3.relayout();else p3Apply();if(G){const b=$("#chain");if(b)b.__h="";render()}}).catch(e=>{console.warn("table 3D indisponible",e);T3P=null});
}
/* rotation de l'écran : la table change de façon de se dessiner */
addEventListener("resize",()=>{if(T3&&T3.stage!==stOn()){if(P3&&P3.shared){P3.dispose();P3=null;P3P=null}T3.dispose();T3=null;document.body.classList.remove("stage");t3Apply()}});
/* ---------- joueurs en 3D (three.js) assis derrière la table ---------- */
let P3=null,P3P=null;
const p3On=()=>SV.p3!==false&&SV.t3&&!!$("#game")&&!$("#game").hidden&&innerWidth>innerHeight;
function p3Apply(){
 const on=p3On();
 document.body.classList.toggle("p3",on&&!!P3);
 if(!on){if(P3){P3.dispose();P3=null}P3P=null;document.body.classList.remove("p3");$$(".opp,.oh").forEach(e=>{e.style.left=e.style.top=e.style.visibility=""});return}
 if(P3||P3P)return;
 /* vue assise : on attend la table, les personnages vivent dans sa scène */
 if(stOn()&&!(T3&&T3.stage))return;
 const host=T3&&T3.stage?T3.share():null;
 P3P=import("/src/three/players3d.ts").then(m=>m.createPlayers3D($("#cam")||$("#game"),$("#tbl"),()=>T3&&T3.stage?T3.rim():null,host)).then(p=>{P3P=null;if(!p||!p3On()){if(p)p.dispose();return}P3=p;document.body.classList.add("p3");requestAnimationFrame(()=>{if(P3){P3.relayout();if(G)render()}})}).catch(e=>{console.warn("joueurs 3D indisponibles",e);P3P=null});
}
addEventListener("resize",()=>{const want=p3On();if(!!P3!==want||!want)p3Apply()});
/* ---------- caméra de table : un léger mouvement vers celui qui joue, sans jamais perdre le jeu de vue ----------
   La table, les joueurs 3D et leurs étiquettes sont dans #cam ; ta main et les boutons restent fixes. */
{const g=$("#game");if(g&&!$("#cam")){const c=document.createElement("div");c.id="cam";g.insertBefore(c,g.firstChild);
 ["#game > .scene","#opB","#ohB","#opA","#ohA","#opC","#ohC"].forEach(q=>{const e=$(q);if(e)c.appendChild(e)})}}
let camKey="";
function camFocus(slot,anc){
 const c=$("#cam");if(!c)return;
 const k=slot&&anc&&!RM()&&!document.body.classList.contains("stage")?slot+Math.round(anc.x)+Math.round(anc.rim):"";
 if(k===camKey)return;camKey=k;
 if(!k){c.style.transform="";return}
 const W=c.clientWidth,H=c.clientHeight;
 const tx=Math.max(-W*.06,Math.min(W*.06,(W/2-anc.x)*.14)),ty=Math.max(0,Math.min(H*.05,(H*.42-anc.rim)*.12));
 c.style.transform=`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(1.06)`;
}
/* rotation : la caméra revient au centre avant que les joueurs se replacent */
addEventListener("resize",()=>{const c=$("#cam");if(c){c.style.transition="none";c.style.transform="";camKey="";void c.offsetWidth;c.style.transition=""}});
/* qui est assis où, à qui le tour, et les étiquettes (nom, score, dominos) à côté de chaque perso */
function p3Sync(S){
 if(!P3)return;
 const sp=spots().filter(([k])=>!(k==="C"&&S.n===3));
 P3.seats(sp.map(([k,i])=>{const s=S.seats[i],c=CHARS[seatAv(s)];return{slot:k,seat:i,id:c?c.id:null,color:okCol(s.c)}}));
 const ts=S.phase==="play"?S.turn:null,tk=ts!=null&&S.seats[ts]&&(S.seats[ts].k==="ai"||S.seats[ts].k==="away");
 P3.turn(sp.some(x=>x[1]===ts)?ts:null,!!tk);
 {const f=sp.find(x=>x[1]===ts);camFocus(f&&S.phase==="play"?f[0]:null,f?P3.anchor(f[0]):null)}
 const gr=$("#game").getBoundingClientRect();
 const dealing=G.dealing&&Date.now()<G.dealing;
 sp.forEach(([k,i])=>{const o=$("#oh"+k),play=S.phase==="play";P3.rack(i,play&&!dealing?S.hands[i].length:0);if(o)o.style.visibility=play||dealing?"hidden":""});
 sp.forEach(([k])=>{const a=P3.anchor(k),e=$("#op"+k),o=$("#oh"+k);if(!a||!e)return;
  /* le nom sur la poitrine, ses dominos posés devant lui sur le bord de la table */
  e.style.left=a.x+"px";e.style.top=(a.rim-e.offsetHeight-2)+"px";
  if(o){o.style.left=a.x+"px";o.style.top=(a.rim+3)+"px"}});
 /* fin de manche : le gagnant fête, les autres boudent */
 if(S.phase!=="play"&&S.res&&G.p3m!==S.gid+":"+S.manche){G.p3m=S.gid+":"+S.manche;const w=S.res.w;
  setTimeout(()=>{if(!P3)return;sp.forEach(([,i])=>{const won=w!=null&&!S.res.blocked&&(i===w||S.team&&mates(S,w,i));won?P3.cheer(i):P3.sulk(i)})},1300)}
}
/* brassage avant chaque manche : les dominos face cachée tournent sur la table, celui qui commence
   mélange des deux mains, puis chacun tire ses 7 dominos vers lui. Renvoie la durée (ms). */
function brasse(S){
 SFX.shuffle();setTimeout(()=>SFX.deal(),1500);
 if(!T3||RM())return 0;
 const D=1600,dir={A:1,B:2,C:3},sp=spots().filter(([k])=>!(k==="C"&&S.n===3));
 T3.shuffle(D,[0].concat(sp.map(([k])=>dir[k])));
 if(p3Has(S.turn))P3.mix(S.turn,D*.75);
 G.dealing=Date.now()+D;document.body.classList.add("deal");
 setTimeout(()=>{document.body.classList.remove("deal");if(G){G.dealing=0;render()}},D);
 if(P3)render();
 return D-200;
}
const p3Has=i=>!!P3&&G&&i!==(G.view<0?0:G.view)&&spots().some(x=>x[1]===i);
const t3Id=()=>{const S=G&&G.S;return S&&S.hi!=null?S.chain[S.hi]:null};

/* force d'un coup : 1 pose, 2 double, 3 « Domino ! », 4 cochon */
function impact(lvl,t){
 const sid=T3&&G?t3Id():null,sq=sid!=null&&T3.screenOf(sid),pan=sq?(sq.x/innerWidth*2-1)*.7:t&&t.getBoundingClientRect?((t.getBoundingClientRect().left+t.offsetWidth/2)/innerWidth*2-1)*.7:0;
 if(lvl>=3)SFX.slam(pan);else if(lvl===2){SFX.clack(pan);setTimeout(()=>{if(audio())smp(["impact_wood_heavy_001"],.55,1.15,pan)},45)}else SFX.clack(pan);
 if(RM())return;
 const tb=$(".tbl");if(tb)shake(tb,[0,2,4,8,12][lvl],170+lvl*70);
 if(T3){const id=t3Id(),q=id!=null&&T3.screenOf(id);if(q&&lvl>=2)burst(q.x,q.y,undefined,lvl*6);if(id!=null)T3.bump(id,lvl)}
 else if(t&&t.isConnected){
  const q=t.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;
  if(lvl>=2)burst(x,y,undefined,lvl*6);
  /* réactions secondaires : les dominos voisins sautillent */
  [...$$("#chain .t")].filter(e=>e!==t&&e.animate).map(e=>{const r=e.getBoundingClientRect();return[e,Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y)]})
   .sort((a,b)=>a[1]-b[1]).slice(0,2+lvl*2)
   .forEach(([e,d],k)=>e.animate([{transform:"none"},{transform:`translateY(${-(2+lvl*1.5)}px) rotate(${((Math.random()-.5)*4).toFixed(1)}deg)`},{transform:"none"}],{duration:230,delay:k*26+Math.min(110,d*.35),easing:"ease-out"}));
 }
 /* le verre posé sur la table tremble */
 const cup=$("#cup");if(cup&&cup.animate)cup.animate([{transform:"none"},{transform:`rotate(${-2-lvl}deg) translateY(-${lvl}px)`},{transform:`rotate(${(1+lvl*.6).toFixed(1)}deg)`},{transform:"none"}],{duration:260+lvl*60,easing:"ease-out"});
 if(lvl>=3){const f=document.createElement("i");f.className="flash";document.body.appendChild(f);setTimeout(()=>f.remove(),500)}
}

/* fin de manche : chaque domino restant s'allume, une note de plus en plus aiguë, le total monte */
function countSeq(){
 if(RM())return;
 let delay=380,k=0;
 $$("#mbox .mrow").forEach(row=>{
  const pt=row.querySelector(".pt"),cts=[...row.querySelectorAll(".ct")];if(!pt||!cts.length)return;
  const to=+pt.dataset.to;let run=0;
  cts.forEach((c,j)=>{setTimeout(()=>{if(!c.isConnected)return;run+=+c.dataset.v;c.classList.add("on");pt.textContent=(j===cts.length-1?to:run)+" pts";
   if(pt.animate)pt.animate([{transform:"scale(1.35)"},{transform:"none"}],{duration:170});SFX.note(k++)},delay);delay+=105});
  delay+=170});
 const w=$("#mbox .mrow.win");if(w)setTimeout(()=>{if(!w.isConnected)return;w.classList.add("lit");SFX.coin()},delay);
}

/* ramassage des dominos quand une nouvelle manche commence */
function sweepChain(){
 if(T3){T3.sweep();return}
 if(RM())return;const box=$("#chain"),old=[...box.querySelectorAll(".t")];if(!old.length)return;
 const W=box.clientWidth,H=box.clientHeight,ov=document.createElement("div");ov.className="sweep";
 old.forEach(e=>{const c=e.cloneNode(true);c.classList.remove("new","fly");ov.appendChild(c)});box.parentNode.appendChild(ov);
 [...ov.children].forEach((c,k)=>{const x=c.offsetLeft+c.offsetWidth/2,y=c.offsetTop+c.offsetHeight/2;
  c.animate([{transform:"none",opacity:1},{transform:`translate(${(W/2-x).toFixed(0)}px,${(H/2-y).toFixed(0)}px) rotate(${((Math.random()-.5)*160).toFixed(0)}deg) scale(.55)`,opacity:0}],{duration:460,delay:k*14,easing:"cubic-bezier(.5,0,.75,0)",fill:"forwards"})});
 setTimeout(()=>ov.remove(),520+old.length*14);
}

/* l'adversaire qui réfléchit : un de ses dominos se soulève, hésite */
function thinkHand(el,on,seed){const kids=el.children;for(let j=0;j<kids.length;j++)kids[j].classList.toggle("hv",on&&j===seed%kids.length);el.classList.toggle("think",on)}

/* la musique baisse quand un perso parle */
function duck(sec){if(!AC||!MG||!MSRC&&MEL)return;const t=AC.currentTime,base=musLevel();try{MG.gain.cancelScheduledValues(t);MG.gain.setValueAtTime(MG.gain.value,t);MG.gain.setTargetAtTime(base*.35,t,.05);MG.gain.setTargetAtTime(base,t+sec+.15,.3)}catch(e){}}

/* ambiance du lieu : boucle enregistrée (lakou, plage, marché) sous le volume des sons, synthèse en secours ; réglage « Ambiance » */
const ambLevel=()=>1.5*(SV.avol==null?.6:SV.avol)*(SV.disc?.3:1);
function ambSet(){if(AMB.g&&AC)AMB.g.gain.setTargetAtTime(ambLevel(),AC.currentTime,.1)}
const AMB={g:null,w:null,lfo:null,t:null,rec:null,buf:{}};
const AMBF={lakou:"lakou",veranda:"lakou",distilri:"lakou",mon:"lakou",plaj:"plage",ponton:"plage",vila:"plage",mache:"marche",kanaval:"marche"};
function ambStart(){
 if(AMB.t||!audio()||SV.svol<=0)return;
 AMB.g=AC.createGain();AMB.g.gain.value=ambLevel();AMB.g.connect(SG);
 const k=AMBF[SV.lye]||"lakou",G0=AMB.g;
 const rec=b=>{if(AMB.g!==G0)return;const s=AC.createBufferSource();s.buffer=b;s.loop=true;const g=AC.createGain();g.gain.value=.0001;s.connect(g);g.connect(G0);s.start(0,Math.random()*b.duration);g.gain.setTargetAtTime(.16,AC.currentTime,1.2);AMB.rec=s;
  clearInterval(AMB.t);AMB.t=1;try{AMB.w&&AMB.w.stop();AMB.lfo&&AMB.lfo.stop()}catch(e){}AMB.w=AMB.lfo=null};
 if(AMB.buf[k])rec(AMB.buf[k]);else fetch("sfx/el_amb_"+k+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,ko)=>AC.decodeAudioData(a,ok,ko))).then(b=>{AMB.buf[k]=b;rec(b)}).catch(()=>{});
 if(AMB.rec)return;
 try{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type="bandpass";f.frequency.value=480;f.Q.value=.6;const g=AC.createGain();g.gain.value=.018;
  const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=.06;lg.gain.value=260;l.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(g);g.connect(AMB.g);s.start();l.start();AMB.w=s;AMB.lfo=l}catch(e){}
 AMB.t=setInterval(()=>{if(!AC||document.hidden||Math.random()>.4)return;const t=AC.currentTime+Math.random()*.3,f=4100+Math.random()*700,n=2+(Math.random()*3|0);
  for(let k=0;k<n;k++)osc("sine",f,t+k*.055,.004,.012,.03,AMB.g)},420);
}
function ambStop(){clearInterval(AMB.t);AMB.t=null;try{AMB.rec&&AMB.rec.stop();AMB.rec=null;AMB.w&&AMB.w.stop();AMB.lfo&&AMB.lfo.stop();AMB.g&&AMB.g.disconnect()}catch(e){}AMB.w=AMB.lfo=AMB.g=null}

/* quelques feuilles qui passent sur la table */
function ambLeaves(){
 const felt=$("#felt");if(!felt||$("#leaves"))return;const d=document.createElement("div");d.id="leaves";d.setAttribute("aria-hidden","true");
 for(let k=0;k<6;k++){const i=document.createElement("i");i.style.cssText=`top:${(8+Math.random()*80).toFixed(0)}%;animation-duration:${(16+Math.random()*14).toFixed(1)}s;animation-delay:${(-Math.random()*30).toFixed(1)}s;--r:${(Math.random()*360)|0}deg;--sz:${(7+Math.random()*7)|0}px;--hue:${k%3?"#6d8f2a":"#a5652b"}`;d.appendChild(i)}
 felt.insertBefore(d,felt.firstChild);
}
