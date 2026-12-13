/* ---------- rediffusion : chaque coup des 3 dernières parties, gardé sur l'appareil ---------- */
function recTick(){
 if(!G||G.kind==="client"||(G.tuto&&!G.tuto.real))return;const S=G.S;
 if(!G.rec)G.rec={d:Date.now(),seats:S.seats.map(s=>s.n),isl:S.isl||"mq",team:!!S.team,m:[]};
 let M=G.rec.m[G.rec.m.length-1];
 if(!M||M.n!==S.manche){M={n:S.manche,f:[]};G.rec.m.push(M)}
 const k=S.tc+":"+S.chain.length+":"+S.phase;if(M.k===k)return;M.k=k;
 const last=M.f[M.f.length-1];
 if(last&&last.c===S.chain.length&&S.phase==="play"){if(S.pz.some(Boolean))M.f.push({c:S.chain.length,ch:S.chain.slice(),p:S.turn===0?S.n-1:S.turn-1,pass:1});return}
 M.f.push({c:S.chain.length,ch:S.chain.slice(),hi:S.hi,p:S.hb,w:S.phase!=="play"&&S.res?S.res.w:undefined});
}
function recSave(){
 if(!G||!G.rec||!G.rec.m.some(M=>M.f.length>1))return;const S=G.S;
 G.rec.w=S.w.slice();G.rec.m.forEach(M=>delete M.k);
 SV.reps=[G.rec].concat(SV.reps||[]).slice(0,3);G.rec=null;save();
}
function repList(){
 const R=SV.reps||[];if(!R.length){toast("Pas encore de partie enregistrée");return}
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">REWÈ PATI</span><div class="tourl">${R.map((r,i)=>`<button data-a="repGo" data-i="${i}"><b>${esc(r.seats.join(", "))}</b><small>${new Date(r.d).toLocaleString("fr-FR",{weekday:"short",hour:"2-digit",minute:"2-digit"})} · règles ${esc(islandOf(r.isl).name)} · ${r.m.length} manche${r.m.length>1?"s":""}</small></button>`).join("")}</div><div class="mact"><button class="b3" data-a="close">Fermer</button></div>`);
}
const REP={r:null,m:0,f:0,t:null};
function repOpen(i){REP.r=(SV.reps||[])[i];REP.m=0;REP.f=0;if(REP.r)repDraw()}
function repDraw(){
 const r=REP.r,M=r.m[REP.m],F=M.f[REP.f]||M.f[0],nm=k=>r.seats[k]||"?";
 const snake=F.ch.map((x,k)=>tileAB(Math.floor(x/10),x%10,0,k===F.hi?" last":"")).join("");
 const what=F.pass?nm(F.p)+" boude":F.w!==undefined?(F.w==null?"Fèmé : manche nulle":"Manche pour "+nm(F.w)):F.c?nm(F.p)+" pose":"Début de la manche";
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">MANCHE ${REP.m+1}/${r.m.length}</span><p class="note" aria-live="polite">${esc(what)} · coup ${REP.f+1}/${M.f.length}</p><div class="rsnake">${snake||"<small>Table vide</small>"}</div><div class="mact rctl"><button class="b3 bl sm" data-a="repStep" data-d="-1" aria-label="Coup précédent">${icon("skip")}</button><button class="b3 sm" data-a="repAuto" aria-label="Lecture">${REP.t?icon("pause"):icon("playc")}</button><button class="b3 bl sm" data-a="repStep" data-d="1" aria-label="Coup suivant">${icon("skip")}</button></div><div class="mact"><button class="b3 g sm" data-a="repStop">Fermer</button></div>`);
 const sn=$("#mbox .rsnake");if(sn)sn.scrollLeft=sn.scrollWidth;
}
function repStep(d){const r=REP.r;if(!r)return false;let M=r.m[REP.m];REP.f+=d;
 if(REP.f>=M.f.length){if(REP.m<r.m.length-1){REP.m++;REP.f=0}else{REP.f=M.f.length-1;return false}}
 if(REP.f<0){if(REP.m>0){REP.m--;REP.f=r.m[REP.m].f.length-1}else REP.f=0}
 repDraw();return true}
function repAuto(){if(REP.t){clearInterval(REP.t);REP.t=null;repDraw();return}REP.t=setInterval(()=>{if(!repStep(1)||$("#modal").hidden){clearInterval(REP.t);REP.t=null}},900);repDraw()}
function repStop(){clearInterval(REP.t);REP.t=null;REP.r=null;closeModal()}
