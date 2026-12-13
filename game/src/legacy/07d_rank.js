/* ---------- rangs, saisons, kès (coffres), historique, carte de joueur ---------- */
const TIERS=[
 {n:"Bronz",lo:0,c:["#e0a06a","#8a4e22"]},
 {n:"Lajan",lo:60,c:["#eef2f6","#8d99a6"]},
 {n:"Lò",lo:150,c:["#ffe07a","#c48a10"]},
 {n:"Platin",lo:280,c:["#a8f0f2","#1d8fa0"]},
 {n:"Dyaman",lo:450,c:["#d9c8ff","#6a46d8"]}];
const ROMAN=["III","II","I"];
const MOIS=["Janvyé","Févriyé","Mas","Avril","Mé","Jen","Jiyé","Out","Sèptanm","Oktòb","Novanm","Désanm"];
const seasonId=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
const seasonName=id=>{const m=+String(id).split("-")[1];return "Sézon "+(MOIS[m-1]||"")};
const seasonLeft=()=>{const d=new Date(),e=new Date(d.getFullYear(),d.getMonth()+1,1);return Math.max(0,Math.ceil((e-d)/864e5))};

/* rang à partir des points de saison : 5 paliers, 3 divisions sauf Dyaman */
function rankOf(p){
 let t=0;for(let i=0;i<TIERS.length;i++)if(p>=TIERS[i].lo)t=i;
 const T=TIERS[t],hi=t<TIERS.length-1?TIERS[t+1].lo:null;
 if(hi==null)return{t,div:-1,name:T.n,lo:T.lo,hi:null,k:t*3+3};
 const step=(hi-T.lo)/3,d=Math.min(2,Math.floor((p-T.lo)/step));
 return{t,div:d,name:T.n+" "+ROMAN[d],lo:Math.round(T.lo+d*step),hi:Math.round(T.lo+(d+1)*step),k:t*3+d};
}
function rankSVG(t,size,div){
 const T=TIERS[t]||TIERS[0],id="rg"+t+"_"+Math.random().toString(36).slice(2,7),pips=[[0],[0,2],[0,1,2],[0,2,3,5],[0,1,2,3,4,5]][t];
 const px=k=>[[-7,-9],[0,-9],[7,-9],[-7,9],[0,9],[7,9]][k];
 return `<svg class="rkm" width="${size}" height="${size}" viewBox="-32 -34 64 68" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.c[0]}"/><stop offset="1" stop-color="${T.c[1]}"/></linearGradient></defs>
 <path d="M0-31 26-20 23 10Q16 25 0 32-16 25-23 10L-26-20Z" fill="url(#${id})" stroke="#3a1f0e" stroke-width="3" stroke-linejoin="round"/>
 <path d="M0-24 19-16 17 8Q12 19 0 25-12 19-17 8L-19-16Z" fill="none" stroke="#fff8" stroke-width="2"/>
 ${t>=3?`<path d="M-30-24-38-30-32-14ZM30-24 38-30 32-14Z" fill="${T.c[0]}" stroke="#3a1f0e" stroke-width="2"/>`:""}
 <rect x="-12" y="-17" width="24" height="34" rx="4" fill="#fffaf0" stroke="#3a1f0e" stroke-width="2"/><line x1="-9" y1="0" x2="9" y2="0" stroke="#3a1f0e" stroke-width="1.6"/>
 ${pips.map(k=>{const[x,y]=px(k);return `<circle cx="${x/1.6}" cy="${y/1.25}" r="2.4" fill="#3a1f0e"/>`}).join("")}
 ${div!=null&&div>=0?`<rect x="-12" y="20" width="24" height="12" rx="4" fill="#3a1f0e"/><text x="0" y="29.5" text-anchor="middle" font-family="Lilita One" font-size="10" fill="#fff">${ROMAN[div]}</text>`:""}</svg>`;
}

/* saison : au changement de mois, récompense selon le meilleur rang atteint, puis on garde 40 % des points */
function seasonCheck(){
 const cur=seasonId();if(!SV.ss)SV.ss={id:cur,pts:0,best:0};
 if(SV.ss.id===cur)return null;
 const old=SV.ss,br=rankOf(old.best),played=old.best>0;
 const coins=[60,120,220,380,650][br.t];
 SV.ss={id:cur,pts:Math.floor(old.pts*.4),best:Math.floor(old.pts*.4)};
 if(played){SV.coins+=coins;giveChest(Math.min(2,Math.floor(br.t/2)+(br.t>=4?1:0)),true)}
 save();return played?{name:seasonName(old.id),rank:br,coins}:null;
}
function seasonModal(r){modal(`<span class="sign c ol lil" style="--o:#5a2a0a">${esc(r.name).toUpperCase()} FINI</span><div class="rkbig">${rankSVG(r.rank.t,92,r.rank.div)}<div><p>Meilleur rang : <b>${esc(r.rank.name)}</b></p><p>+${r.coins} <span class="coin sm"></span> et un kès à ouvrir.</p><p class="note">Nouvelle saison : tu gardes 40 % de tes points.</p></div></div><div class="mact"><button class="b3" data-a="kes">Ouvrir le kès</button><button class="b3 g sm" data-a="close">Plus tard</button></div>`)}

/* points de saison : bougent comme les trophées */
function addSP(d){
 if(!SV.ss)seasonCheck();const before=rankOf(SV.ss.pts);
 SV.ss.pts=Math.max(0,SV.ss.pts+d);SV.ss.best=Math.max(SV.ss.best,SV.ss.pts);
 const after=rankOf(SV.ss.pts);
 if(after.k>before.k)return{up:true,r:after};if(after.k<before.k)return{down:true,r:after};return null;
}

/* kès : 0 Ti kès (bois), 1 Gwo kès (argent), 2 Kès lò */
const KES=[{n:"Ti kès",c:["#b0652b","#6b3a1e"],coins:[20,45],item:.12,cap:300},{n:"Gwo kès",c:["#dfe6ee","#7d8a98"],coins:[50,100],item:.3,cap:450},{n:"Kès lò",c:["#ffe07a","#c48a10"],coins:[110,200],item:.6,cap:900}];
function giveChest(t,quiet){if(!SV.ks)SV.ks=[];if(SV.ks.length>=4){SV.coins+=KES[t].coins[0];save();return false}SV.ks.push({t});save();if(!quiet)setTimeout(()=>toast(KES[t].n+" gagné !"),1500);return true}
function chestSVG(t,cls){const K=KES[t];return `<svg class="kes ${cls||""}" viewBox="0 0 80 70" aria-hidden="true"><rect x="6" y="28" width="68" height="38" rx="6" fill="${K.c[1]}" stroke="#3a1f0e" stroke-width="3"/><path class="lid" d="M6 30Q6 6 40 6T74 30Z" fill="${K.c[0]}" stroke="#3a1f0e" stroke-width="3"/><rect x="6" y="40" width="68" height="7" fill="#3a1f0e55"/><rect x="33" y="24" width="14" height="18" rx="3" fill="#f5b71c" stroke="#3a1f0e" stroke-width="2.5"/><circle cx="40" cy="33" r="2.5" fill="#3a1f0e"/></svg>`}
function openChest(i){
 if(!SV.ks||!SV.ks.length){toast("Pas de kès à ouvrir");return}
 if(i==null||!SV.ks[i])i=0;const k=SV.ks.splice(i,1)[0],K=KES[k.t];
 const coins=K.coins[0]+Math.floor(Math.random()*(K.coins[1]-K.coins[0]+1));let item=null;
 if(Math.random()<K.item){const pool=[...SKINS.filter(x=>!SV.skins.includes(x.id)).map(x=>["sk",x]),...TABLES.filter(x=>!SV.tables.includes(x.id)).map(x=>["tb",x]),...GLASSES.filter(x=>!SV.glasses.includes(x.id)).map(x=>["vr",x])].filter(([,x])=>x.p>0&&x.p<=K.cap);
  if(pool.length){item=pool[Math.random()*pool.length|0];(item[0]==="sk"?SV.skins:item[0]==="tb"?SV.tables:SV.glasses).push(item[1].id)}}
 SV.coins+=coins;save();
 const lab={sk:"Dominos",tb:"Table",vr:"Verre"};
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">${esc(K.n).toUpperCase()}</span><div class="kopen">${chestSVG(k.t,"shake")}<div class="kloot" hidden><div class="loot"><span class="coin"></span><b class="lil" data-to="${coins}">0</b></div>${item?`<div class="loot it"><small>${lab[item[0]]}</small><b class="lil">${esc(item[1].n)}</b><small>Nouveau !</small></div>`:""}</div></div><div class="mact"><button class="b3" data-a="${SV.ks.length?"kes":"close"}">${SV.ks.length?"Kès suivant":"Super !"}</button></div>`);
 SFX.shuffle();
 setTimeout(()=>{const box=$("#mbox .kopen");if(!box)return;box.querySelector(".kes").classList.add("open");const l=box.querySelector(".kloot");l.hidden=false;SFX.win();
  const q=box.getBoundingClientRect();burst(q.left+q.width/2,q.top+q.height/3,undefined,26);popIn([...l.children],90);const b=l.querySelector("[data-to]");countUp(b,coins);if(item)setTimeout(()=>SFX.coins(),300);refresh()},RM()?0:950);
}

/* historique des 20 dernières parties */
function histAdd(h){if(!SV.hist)SV.hist=[];SV.hist.unshift(Object.assign({d:Date.now()},h));SV.hist=SV.hist.slice(0,20);save()}
function histHTML(){
 const H=SV.hist||[];if(!H.length)return `<p class="note">Tes parties apparaîtront ici.</p>`;
 const ago=d=>{const m=Math.round((Date.now()-d)/6e4);return m<60?m+" min":m<1440?Math.round(m/60)+" h":Math.round(m/1440)+" j"};
 const R={w:["Gagné","w"],l:["Perdu","l"],n:["Nul","n"],a:["Abandon","l"]};
 return H.map(h=>`<div class="hrow ${R[h.r][1]}"><span class="hres">${R[h.r][0]}</span><span class="hop">${h.mode==="clash"?"Rapid · ":""}${h.team?"2 c. 2":h.n+" jwè"} · ${esc((h.opp||[]).join(", "))}${h.pig?" · 🐷 "+h.pig:""}${h.me?" · toi kochon":""}</span><span class="hdt">${h.dt?(h.dt>0?"+":"")+h.dt:""}</span><small>${ago(h.d)}</small></div>`).join("");
}

/* fin de partie : points de saison, kès, historique */
function rankAfter(win,nul,dt,nC,S,me){
 const ch=dt?addSP(dt):null;let kes=null;
 if(win&&G.kind!=="hot"){const t=Math.min(2,Math.floor(rankOf(SV.ss.pts).t/2)+(nC?1:0));if(giveChest(t,true))kes=t}
 if(me>=0)histAdd({r:win?"w":nul?"n":"l",mode:S.mode,n:S.n,team:!!S.team,opp:S.seats.filter((_,i)=>i!==me&&!(S.team&&i%2===me%2)).map(s=>s.n),pig:nC||0,me:cochons(S).includes(me),dt});
 return{ch,kes};
}
function rankLineHTML(R){
 if(!R)return"";let h="";
 if(R.ch&&R.ch.up)h+=`<div class="promo">${rankSVG(R.ch.r.t,46,R.ch.r.div)}<b class="lil">Ou monté : ${esc(R.ch.r.name)} !</b></div>`;
 else if(R.ch&&R.ch.down)h+=`<p class="note">Tu redescends en ${esc(R.ch.r.name)}.</p>`;
 if(R.kes!=null)h+=`<div class="kwin">${chestSVG(R.kes)}<span><b>${KES[R.kes].n}</b> gagné !</span><button class="b3 o sm" data-a="kes">Ouvrir</button></div>`;
 return h;
}

/* carte de joueur à partager */
async function shareCard(){
 const W=1080,H=1350,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#6b3a1e");g.addColorStop(1,"#3a1f0e");x.fillStyle=g;x.fillRect(0,0,W,H);
 x.globalAlpha=.14;for(let i=0;i<W+H;i+=80){x.fillStyle=i/80%3===0?"#c62e26":i/80%3===1?"#f5b71c":"#2e9e45";x.fillRect(i,0,22,H);x.fillRect(0,i,W,22)}x.globalAlpha=1;
 x.fillStyle="#fff3dc";x.beginPath();if(x.roundRect)x.roundRect(70,70,W-140,H-140,56);else x.rect(70,70,W-140,H-140);x.fill();
 x.textAlign="center";x.fillStyle="#c62e26";x.font="80px 'Lilita One',sans-serif";x.fillText("DOMINO PÉYI",W/2,190);
 const r=rankOf(SV.ss?SV.ss.pts:0),img=new Image(),svg=rankSVG(r.t,360,r.div).replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"');
 await new Promise(ok=>{img.onload=ok;img.onerror=ok;img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);setTimeout(ok,1500)});
 try{x.drawImage(img,W/2-180,230,360,360)}catch(e){}
 x.fillStyle="#3a1f0e";x.font="96px 'Lilita One',sans-serif";x.fillText(myName().slice(0,14),W/2,700);
 x.fillStyle="#6b3a1e";x.font="56px 'Lilita One',sans-serif";x.fillText(r.name+" · "+seasonName(SV.ss?SV.ss.id:seasonId()),W/2,780);
 const all=["solo","net","hot"].map(k=>SV.ms[k]),gm=all.reduce((s,m)=>s+m.games,0),wn=all.reduce((s,m)=>s+m.wins,0),co=all.reduce((s,m)=>s+m.coch,0);
 [[gm,"parties"],[gm?Math.round(wn/gm*100)+"%":"–","victoires"],[co,"cochons"],[SV.tro,"trophées"]].forEach(([v,l],i)=>{const cx=170+i*247;x.fillStyle="#c62e26";x.font="82px 'Lilita One',sans-serif";x.fillText(String(v),cx,950);x.fillStyle="#6b3a1e";x.font="38px Nunito,sans-serif";x.fillText(l,cx,1005)});
 x.fillStyle="#2e9e45";x.font="46px 'Lilita One',sans-serif";x.fillText(Object.keys(SV.bd).length+" badj · An nou jwé !",W/2,1130);
 x.fillStyle="#6b3a1e";x.font="36px Nunito,sans-serif";x.fillText(location.host+location.pathname.replace(/index\.html$/,""),W/2,1200);
 const blob=await new Promise(ok=>cv.toBlob(ok,"image/jpeg",.9));if(!blob){toast("Image impossible");return}
 const f=new File([blob],"domino-peyi-carte.jpg",{type:"image/jpeg"});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:"Ma carte Domino Péyi : "+r.name});return}}catch(e){if(e&&e.name==="AbortError")return}
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="domino-peyi-carte.jpg";document.body.appendChild(a);a.click();a.remove();toast("Carte enregistrée");
}

/* panneau « Rang » du profil */
function rankPanelHTML(){
 const p=SV.ss?SV.ss.pts:0,r=rankOf(p),nx=r.hi!=null?rankOf(r.hi):null,fr=r.hi!=null?(p-r.lo)/(r.hi-r.lo):1;
 return `<div class="rkbig">${rankSVG(r.t,92,r.div)}<div class="rkinfo"><b class="lil">${esc(r.name)}</b><small>${esc(seasonName(SV.ss?SV.ss.id:seasonId()))} · fin dans ${seasonLeft()} j</small><div class="bar"><i style="width:${(fr*100).toFixed(0)}%"></i></div><small>${r.hi!=null?`${p}/${r.hi} pour ${esc(nx.name)}`:`${p} points · rang maximum`}</small></div></div>
 <div class="kslots">${[0,1,2,3].map(i=>{const k=SV.ks&&SV.ks[i];return k?`<button class="kslot" data-a="kes" data-i="${i}" aria-label="Ouvrir ${KES[k.t].n}">${chestSVG(k.t)}<small>${KES[k.t].n}</small></button>`:`<div class="kslot kvide"><small>Gagne une partie</small></div>`}).join("")}</div>
 <div class="mact"><button class="b3 bl sm" data-a="card">Partager ma carte</button></div>`;
}
