
function spots(){const S=G.S,v=G.view<0?0:G.view,n=S.n;return n===3?[["A",(v+1)%3],["B",(v+2)%3]]:[["A",(v+1)%4],["B",(v+2)%4],["C",(v+3)%4]]}
const timed=s=>online()&&(s.k==="net"||(s.k==="me"&&G.kind==="host"));
function oppHTML(i){
 const S=G.S,s=S.seats[i],v=G.view<0?0:G.view,turn=S.phase==="play"&&S.turn===i,mt=mates(S,v,i);
 const tag=mt?"partenaire":s.k==="ai"?"ordi":s.k==="away"?"absent · l'ordi joue":s.k==="net"?"en ligne":"joueur";
 const left=turn&&timed(s)&&S.left!=null?` · ${S.left|0}s`:"";
 const pw=S.mode==="clash"&&S.pw&&S.pw[i]?` · ${["p","z","c"].filter(k=>S.pw[i][k]).map(k=>k.toUpperCase()).join("")||"0"}`.replace(" · "," · "+icon("lightning","pw")):"";
 return `<div class="fr${mt?" mt":""}">${avHTML(seatAv(s),s.n,s.c)}</div><div class="nm"><b>${esc(s.n)}</b>${scoreH(S,S.w[i])}<span class="tagx">${tag}${S.pz[i]?" · boudé":""}${pw}${left}</span></div>${bubHTML(i)}`;
}
function render(){
 if(!G)return;const S=G.S;
 try{
 for(const m of S.msgs||[]){if(m.n>G.seenMsg){G.seenMsg=m.n;if(m.v)VOX(m.v,m.s);if(m.k==="info")toast(m.t);else{setBub(m.s,m.t);if(m.k==="pass"){SFX.pass();if(p3Has(m.s))P3.knock(m.s)}else if(p3Has(m.s))P3.talk(m.s)}}}
 if(S.clk>G.lastClk){if(G.lastClk||S.chain.length)G.clkSnd=1;G.lastClk=S.clk}
 if(S.manche!==G.sweepM){if(G.sweepM!=null)sweepChain();G.sweepM=S.manche}
 if(S.manche!==G.lastManche&&S.phase==="play"){G.lastManche=S.manche;setTimeout(()=>{if(!G||G.S!==S)return;const d=brasse(S);setTimeout(()=>{if(G&&G.S===S)banner(S)},d)},S.manche===1?3100:250)}
 const v=G.view<0?0:G.view;
 $("#felt").style.background=(TABLES.find(t=>t.id===(G.table||SV.table))||TABLES[0]).bg;
 const cov=$("#cover");
 if(G.kind==="hot"&&localHumans().length>1&&S.phase==="play"&&(S.seats[S.turn].k==="me"||S.seats[S.turn].k==="loc")&&G.okKey!==S.gid+":"+S.manche+":"+S.tc&&Date.now()>G.hold){$("#cvName").textContent=S.seats[S.turn].n;cov.hidden=false}else cov.hidden=true;
 const vis=canSeeHand();
 const known=S.hands.every(h=>h.every(x=>x>=0));
 const rev=S.phase!=="play"||(vis&&S.rev[v]>=S.tc&&known);
 $("#game").classList.toggle("four",S.n===4);
 $("#opC").hidden=$("#ohC").hidden=S.n===3;
 spots().forEach(([k,i])=>{const e=$("#op"+k);e.className="opp"+(S.phase==="play"&&S.turn===i?" on":"")+(S.pz[i]?" pz":"");setH(e,oppHTML(i));
  const oh=$("#oh"+k);setH(oh,rev?`<div class="reveal">${S.hands[i].map(id=>tileH(id,1)).join("")}</div>`:S.hands[i].map(()=>'<i class="back3"></i>').join(""));thinkHand(oh,!rev&&S.phase==="play"&&S.turn===i,S.tc*7+i)});
 setH($("#order"),'<i class="fl"></i>'+RN(S.n).map(k=>(S.turn+k)%S.n).map(i=>`<span class="av${i===S.turn&&S.phase==="play"?" on":""}${mates(S,v,i)||i===v&&S.team?" mt":""}">${avHTML(seatAv(S.seats[i]),S.seats[i].n,S.seats[i].c)}</span>`).join(""));
 p3Sync(S);
 layoutChain(S);{const fl=flyTile(S,v);if(G.clkSnd){G.clkSnd=0;if(!fl)setTimeout(()=>SFX.clack(),300)}}
 setH($("#ends"),`<span>${S.chain.length?`◀<b>${La(S)}</b>`:""}</span><span class="sl"${S.isl?` data-isl="${S.isl}"`:""}>${S.isl?esc(islandOf(S.isl).name)+" · ":""}Manch ${S.manche}</span><span>${S.chain.length?`<b>${Rb(S)}</b>▶`:""}</span>`);
 const my=vis&&S.phase==="play"&&S.turn===v&&!G.pending&&S.seats[v].k!=="ai"&&S.seats[v].k!=="away",os=my?opts(S,v):[];
 if(!my){G.pend=null;G.swap=false}
 const hand=S.hands[v]||[];
 let tools="";
 const deadN=S.dn!=null?S.dn:S.dead.length;
 if(S.mode==="clash"&&vis)tools=[["p","Pasé"],["z","Zyé"],["c","Chanjé"]].map(([k,n])=>{const off=!my||!S.pw[v][k]||S.pu===S.tc||(k==="c"&&!deadN);return `<button class="pw" data-p="${k}" aria-pressed="${k==="c"&&G.swap}" ${off?"disabled":""}>${n}</button>`}).join("");
 setH($("#tools"),tools);
 setH($("#cup"),(GLASSES.find(g=>g.id===SV.glass)||GLASSES[0]).s);
 const mb=$("#micb");mb.hidden=!online();mb.className="micb"+(VC.on?(VC.mute?" mute":" live"):"");mb.setAttribute("aria-label",VC.on?(VC.mute?"Micro coupé, toucher pour quitter le vocal":"Vocal actif, toucher pour couper le micro"):"Activer le vocal");
 $("#emo").hidden=!G.emo;
 const me=S.seats[v],turnMe=S.phase==="play"&&S.turn===v;
 const showT=turnMe&&timed(me)&&S.left!=null,frac=showT?Math.max(0,S.left)/45:1;
 $("#meb").className="meb"+(turnMe?" on":"");
 setH($("#meb"),`<div class="fr">${avHTML(seatAv(me),me.n,me.c)}${showT?`<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" stroke="#0005"/><circle cx="50" cy="50" r="46" stroke="${frac>.33?"#3fd13a":"#ff5a2a"}" stroke-dasharray="289" stroke-dashoffset="${(289*(1-frac)).toFixed(0)}"/></svg><span class="tnum${frac<=.33?" low":""}">${S.left|0}</span>`:""}</div><div class="opp" style="position:static"><div class="nm"><b>${esc(G.kind==="client"&&!vis?"Spectateur":me.n)}</b>${scoreH(S,S.w[v])}<span class="tagx">${vis&&hand.every(x=>x>=0)?hand.reduce((s,id)=>s+sum(id),0)+" pts en main":""}${S.mode==="clash"&&vis?" · "+(["p","z","c"].filter(k=>S.pw[v][k]).map(k=>k.toUpperCase()).join("")||"0"):""}</span></div></div>${bubHTML(v)}`);
 let st="";
 const lost=G.kind==="client"&&NET&&NET.lastHeard&&Date.now()-NET.lastHeard>8000;
 if(lost)st="Connexion à l'hôte perdue… on attend";
 else if(S.phase==="play"){
  if(G.kind==="client"&&!vis)st="Tu regardes la partie";
  else if(my)st=G.swap?"Touche le domino à échanger":G.pend?"Sur quel bout ?":os.length?"Sé tou aw !":"Ou boudé…";
  else if(G.pending)st="Envoi…";
  else st=S.seats[S.turn].n+(S.seats[S.turn].k==="ai"||S.seats[S.turn].k==="away"?" réfléchit…":" joue…");
 }
 const se=$("#status");se.textContent=st;se.hidden=!st;
 let actH="";
 if(my&&G.pend)actH=G.pend.map(x=>`<button class="b3 bl sm" data-s="${x.s}">${x.s==="L"?"◀ Sur le "+La(S):"Sur le "+Rb(S)+" ▶"}</button>`).join("");
 else if(my&&!os.length&&!G.swap)actH=`<button class="b3 r" data-pass="1">Mwen boudé</button>`;
 else if(my&&os.length>1&&!G.swap&&hintOk()&&!(G.hint&&G.hint.key===S.manche+":"+S.tc))actH=`<button class="b3 bl sm hintb" data-hint="1" aria-label="Conseil : ki sa ou ka fè ? ${G.hints==null?HINTS:G.hints} restants">${icon("bulb")} Ki sa ou ka fè ?</button>`;
 setH($("#act"),actH);
 if(my&&!os.length&&!G.swap&&!(G.tuto&&(!G.tuto.real||G.tuto.cur))){const key=S.gid+":"+S.manche+":"+S.tc;if(G.apk!==key){G.apk=key;setTimeout(()=>{if(G&&G.apk===key&&G.S.phase==="play"&&G.S.turn===G.view&&!G.swap&&!G.pending&&!opts(G.S,G.view).length)act({t:"pass"})},1900)}}
 if(my&&G.kind==="client"&&os.length){const key="t"+S.gid+":"+S.manche+":"+S.tc;if(G.sk!==key){G.sk=key;VOX("seaw",(G.view+S.n-1)%S.n)}}
 setH($("#hand"),vis?hand.map((id,k)=>{const ok=my&&!G.swap&&os.some(x=>x.id===id);return `<button class="ht${ok?" ok":""}${my&&!ok&&!G.swap?" no":""}${my&&G.swap?" sw":""}" data-k="${k}" aria-label="Domino ${tt(id)}${ok?", jouable":my&&!G.swap?", ne passe pas":""}">${tileH(id,1)}</button>`}).join(""):`<p class="hid">${G.kind==="hot"?"Jeu caché":""}</p>`);
 if(S.phase==="play"){if(G.mk){G.mk=null;closeModal()}}
 else{if(G.tuto&&G.tuto.cur)coachHide();const key=S.gid+":"+S.manche+":"+S.phase;if(G.mk!==key){G.mk=key;setTimeout(()=>{if(G&&G.mk===key)S.phase==="mancheEnd"?mancheModal():partieModal()},S.res&&!S.res.blocked&&S.res.w!=null&&S.phase==="mancheEnd"?1800:1100)}}
 tutoTick();tutoPoint();srTick();turnAlert();turnChime();
 }catch(e){console.error(e)}
}
function banner(S){
 if(!G||G.S!==S)return;
 const n=S.seats[S.turn].n;SFX.whoosh();
 $("#bnBox").innerHTML=`<div class="banner"><p>MANCHE ${S.manche}</p><hr><h2 class="ol">${esc(S.turn===meSeat()&&G.kind!=="hot"?"TU COMMENCES":n.toUpperCase()+" COMMENCE")}</h2></div>`;
 setTimeout(()=>{$("#bnBox").innerHTML=""},2400);
}
function vsScreen(){
 const S=G.S,v=meSeat()<0?0:meSeat(),pos=spots(),cls={A:"p2",B:"p1",C:"p3"};
 const pp=(i,c)=>{const s=S.seats[i];const lab=c==="p0"&&G.kind!=="hot"?'<span class="you">Toi</span>':mates(S,v,i)?'<span class="you mt">Partenaire</span>':"";return `<div class="pp ${c}"><div class="fr">${avHTML(seatAv(s),s.n,s.c)}</div><b class="ol">${esc(s.n)}${lab}</b></div>`};
 $("#vsBox").innerHTML=`<div class="vs"><div class="low"></div>${pos.map(([k,i])=>pp(i,cls[k])).join("")}${pp(v,"p0")}<div class="ttl">An nou<br>jwé !</div><div class="leg ol"><span class="stars"><i class="f"></i><i class="f"></i><i class="f"></i></span>= Victwa !</div></div>`;
 SFX.whoosh();setTimeout(()=>{vpreload();VOX("annoujwe",G?((G.view<0?0:G.view)+1)%G.S.n:null)},600);setTimeout(()=>{$("#vsBox").innerHTML=""},3200);
}
function coachSeats(){return G.kind==="client"?[G.view]:G.kind==="hot"?localHumans():[0]}
function finishPartie(){if(!G||!ctl())return;clearTimeout(G.autoT);G.S.phase="partieEnd";commit()}
function mancheModal(){
 const S=G.S,r=S.res,me=meSeat(),key=S.gid+":"+S.manche,myU=me>=0?unitOf(S,me):[],myWin=r.w!=null&&myU.includes(r.w);
 if(!G.aw[key+"m"]){G.aw[key+"m"]=1;const M=SV.ms[bucket()];
  if(myWin){SV.coins+=10;M.mw++;misAdd("m");badge("first");if(r.blocked)badge("ferme");SFX.win()}
  else if(r.w!=null){if(G.kind==="hot"&&S.seats[r.w].k!=="ai")SFX.win();else SFX.lose()}save()}
 const nm=i=>S.seats[i].n,who=i=>S.team?"l'équipe de "+nm(i):nm(i);
 const title=!r.blocked?(myWin&&G.kind!=="hot"?"Domino ! Ou genyen !":"Domino ! "+who(r.w)+(S.team?" gagne":" genyen")):(r.w==null?(S.fs?"Fèmé ! Manche nulle":"Fèmé ! Égalité"):(myWin&&G.kind!=="hot"?"Fèmé ! Tu gagnes aux points":"Fèmé ! "+who(r.w)+" gagne aux points"));
 const anim=!G.aw[key+"c"]&&!RM();G.aw[key+"c"]=1;const wu=r.w!=null?unitOf(S,r.w):[];
 const rows=S.seats.map((s,i)=>`<div class="mrow${wu.includes(i)?" win":""}"><span class="av">${avHTML(seatAv(s),s.n,s.c)}</span><span class="nm">${esc(s.n)}${S.team?`<small> · É${i%2+1}</small>`:""}</span>${scoreH(S,S.w[i])}<span class="tl">${S.hands[i].map(id=>`<span class="ct${anim?"":" on"}" data-v="${sum(id)}">${tileH(id,1)}</span>`).join("")}</span><span class="pt" data-to="${r.pts[i]}">${anim&&S.hands[i].length?0:r.pts[i]} pts</span></div>`).join("");
 let coach="";
 coachSeats().forEach(cs=>{const C=G.co[cs];if(!C||C.m!==S.manche||!C.tot)return;const tips=C.log.sort((x,y)=>y.gap-x.gap).slice(0,2);
  coach+=`<h3 class="lil">Kòch${coachSeats().length>1?" · "+esc(nm(cs)):""}</h3><div class="coach"><p><b>${C.good}/${C.tot}</b> bons choix quand il y avait plusieurs coups possibles.</p>${tips.length?tips.map(x=>"<p>"+esc(x.txt)+"</p>").join(""):"<p>Rien à redire, bien joué.</p>"}${r.w!==cs&&r.pts[cs]>=15?`<p>Il restait ${r.pts[cs]} points en main : pose les gros dominos plus tôt.</p>`:""}</div>`});
 const end=r.champ!==-1,autoTxt=r.auto?`<p class="note">Tout le monde a au moins un point : la partie est finie.</p>`:"";
 let btn;
 if(G.tuto&&!G.tuto.real)btn=tutoEndHTML()+`<div class="mact"><button class="b3" data-a="tutoEnd">Terminer la leçon</button></div>`;
 else if(ctl()){btn=`<div class="mact"><button class="b3" data-a="${end?"partie":"next"}">${end?"Voir le résultat":"Manche suivante"}</button></div>`;
  if(G.kind==="host"){clearTimeout(G.autoT);const man=S.manche;G.autoT=setTimeout(()=>{if(G&&G.S===S&&S.phase==="mancheEnd"&&S.manche===man){end?finishPartie():nextManche()}},15000);btn+=`<p class="wait">Suite automatique dans 15 secondes.</p>`}}
 else btn=`<p class="wait">${end?"Résultat dans quelques secondes…":"Manche suivante dans 15 secondes…"}</p>`;
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">MANCHE ${S.manche}</span><h2>${esc(title)}</h2>${autoTxt}${rows}${coach}${btn}`);popIn($$("#mbox .stars i.f"));if(anim)countSeq();
}
const PIG=`<svg class="pigrun" viewBox="0 0 120 80" aria-hidden="true"><ellipse cx="60" cy="46" rx="40" ry="26" fill="#f6a5b8"/><circle cx="96" cy="38" r="20" fill="#f6a5b8"/><path d="M88 18l6 10-12 2z" fill="#e98aa1"/><ellipse cx="110" cy="42" rx="8" ry="7" fill="#e98aa1"/><circle cx="108" cy="41" r="1.6" fill="#7a2c3e"/><circle cx="113" cy="43" r="1.6" fill="#7a2c3e"/><circle cx="96" cy="32" r="2.6" fill="#222"/><rect x="30" y="64" width="8" height="12" rx="3" fill="#e98aa1"/><rect x="48" y="66" width="8" height="12" rx="3" fill="#e98aa1"/><rect x="70" y="66" width="8" height="12" rx="3" fill="#e98aa1"/><path d="M20 40q-10-4-6 6q4 6-4 8" stroke="#e98aa1" stroke-width="3" fill="none"/><ellipse cx="50" cy="56" rx="14" ry="6" fill="#7a4a24" opacity=".8"/><ellipse cx="75" cy="30" rx="8" ry="4" fill="#7a4a24" opacity=".7"/></svg>`;
function showShame(list){setTimeout(()=>boom("pig"),500);setTimeout(()=>{if(!RM())shake($("#game"),12,520)},250);
 const S=G.S,me=meSeat(),meIs=me>=0&&list.includes(me)&&G.kind!=="hot";
 SFX.pig();setTimeout(()=>SFX.pig(),800);setTimeout(()=>{const c=G?champOf(G.S):-1;VOX("kochon",c>=0?c:null)},300);setTimeout(boo,1200);
 const tx=meIs?pick(["Sé ou ki kochon ! Alé lavé kò'w nan labou a !","Zéro pwen… ou ka fè lafimen !","Bonda manman'w, pa menm an manche !"]):pick(["Kochon ! Kochon ! Hou ! Hou !","Bonda manman'w, zéro pwen !","Alé lavé kò'w nan labou a !","Zéro manche… ou ka santi kochon !"]);
 let drops="";for(let k=0;k<28;k++)drops+=`<i style="left:${(Math.random()*100).toFixed(1)}%;animation-delay:${(Math.random()*1.8).toFixed(2)}s;--d:${(14+Math.random()*28)|0}px"></i>`;
 $("#shame").innerHTML=`<div class="shame">${drops}<div class="pigs">${list.map(i=>`<div class="sp"><div class="pf">${avHTML(seatAv(S.seats[i]),S.seats[i].n,S.seats[i].c)}<span class="ear l"></span><span class="ear r"></span><span class="snout"><b></b><b></b></span><span class="mudf"></span></div><b class="ol">${esc(S.seats[i].n)}</b></div>`).join("")}</div><h1 class="ol">KOCHON !</h1><p class="lil">${esc(tx)}</p>${PIG}</div>`;
 $("#shame").hidden=false;setTimeout(()=>{$("#shame").hidden=true;$("#shame").innerHTML=""},4500);
}
function partieModal(){
 const S=G.S,c=S.res.champ,me=meSeat(),key=S.gid,coch=cochons(S),myU=me>=0?unitOf(S,me):[],win=c>=0&&myU.includes(c),nul=c===-2;
 if(!G.shown[key]){G.shown[key]=1;if(coch.length){showShame(coch);setTimeout(()=>{if(G&&G.S===S&&S.phase==="partieEnd")partieModal()},4700);return}}
 if(!G.aw[key+"p"]){G.aw[key+"p"]=1;G.ended=true;const M=SV.ms[bucket()];let gain=0,dt=0,msg="";
  M.games++;
  if(G.kind!=="solo"&&S.seats.filter(s=>s.k!=="ai").length>1){badge("fanmi");misAdd("o")}
  const oc=coch.filter(i=>!myU.includes(i)),nC=S.team?(oc.length?1:0):oc.length;
  if(win){M.wins++;gain+=50;dt=8+2*nC;
   if(nC){gain+=25*nC;M.coch+=nC;badge("cochon");misAdd("c")}
   if(UNITS(S).every(u=>u.includes(c)||S.w[u[0]]===0))badge("sans");
   if(S.n===4)badge("kat");
   if(G.lvl!=null){const first=!SV.done.includes(G.lvl);gain+=first?LEVELS[G.lvl].prize:20;if(first)SV.done.push(G.lvl);if(SV.career===G.lvl&&G.lvl<LEVELS.length-1){SV.career++;msg="Nouvelle table débloquée : "+LEVELS[G.lvl+1].n+" !"}if(G.lvl===LEVELS.length-1)badge("champ")}
  }else if(nul)gain+=15;else if(me>=0)dt=-3;
  if(me>=0&&coch.includes(me))M.cochd++;
  if(totGames()>=10)badge("ten");
  if(G.daily&&me>=0)dailyDone(win,S.w[me],nC);
  if(G.tour!=null)tourDone(win);
  recSave();
  if(me>=0&&G.kind!=="hot"&&!(G.tuto&&!G.tuto.real)){SV.isl=SV.isl||{};SV.isl[S.isl||"mq"]=1;if(win&&S.seats.some((s,i)=>!myU.includes(i)&&s.lv>=3))SV.metW=1;seaAdd({win,daily:G.daily,online:online()});achScan()}
  if(G.kind==="hot")dt=0;
  SV.coins+=gain;addTro(dt);G.rk=rankAfter(win,nul,dt,nC,S,me);save();syncPlayer();if(gain>0)setTimeout(()=>SFX.coins(),900);G.gain=gain;G.dt=dt;G.msg=msg;
  if(me>=0&&coch.includes(me))SFX.pig();else if(win){SFX.win();boom(coch.length?"cochon":"win");setTimeout(()=>VOX("ougenyen",(me+1)%S.n),300)}else if(!nul)SFX.lose();
 }
 const nm=i=>esc(S.seats[i].n);
 const cc=coch.length?`<p class="lil" style="font-size:26px;text-align:center;color:#d7263d;margin-top:6px">Cochon : ${coch.map(i=>i===me&&G.kind!=="hot"?"toi":nm(i)).join(" et ")} !</p>`:"";
 const shb=`<button class="b3 bl" data-a="shareres">Partager</button>`;
 const btns=ctl()?`<div class="mact"><button class="b3 g" data-a="quit">Quitter</button>${shb}<button class="b3" data-a="again">Rejouer</button></div>${revButtonsHTML()}`:`<div class="mact"><button class="b3 g" data-a="quit">Quitter</button>${shb}<button class="b3" data-a="rev">Revanche !</button></div>${revButtonsHTML()}<p class="wait">Quand tout le monde demande la revanche, elle se lance toute seule.</p>`;
 const title=nul?"Partie nulle : égalité en tête":win&&G.kind!=="hot"?"Ou genyen pati a !":nm(c)+(S.team?" et son équipier gagnent":" gagne la partie");
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">FIN DE PARTIE</span><h2>${title}</h2>${S.res.auto?`<p class="note">Tout le monde a au moins un point : partie terminée.</p>`:""}<div class="big-res">${S.seats.map((s,i)=>`<span style="display:grid;justify-items:center;gap:4px"><span class="av" style="width:52px;height:52px">${avHTML(seatAv(s),s.n,s.c)}</span>${scoreH(S,S.w[i])}</span>`).join("")}</div>${cc}<div class="big-res">${G.dt?`<span style="display:flex;align-items:center;gap:4px"><i class="cup big"></i>${G.dt>0?"+":""}${G.dt}</span>`:""}${G.gain?`<span style="display:flex;align-items:center;gap:6px"><span class="coin"></span>+${G.gain}</span>`:""}</div>${G.msg?`<p style="text-align:center">${esc(G.msg)}</p>`:""}${G.lvl===LEVELS.length-1&&win?"<p style='text-align:center'>Tu as battu Papa Lolo : tu es le nouveau chanpyon péyi !</p>":""}${rankLineHTML(G.rk)}${btns}`);revUpdate();revMaybe();popIn($$("#mbox .stars i.f"));
}
function nextManche(){if(!G)return;clearTimeout(G.autoT);deal(G.S);G.hold=Date.now()+3000;commit();setTimeout(()=>{if(G)render()},3100)}
function rematch(){const o=G.S;clearTimeout(G.autoT);G.S=newState(o.seats.map(s=>Object.assign({},s)),o.mode,{team:o.team,fs:o.fs?"nul":"pts"});Object.assign(G,{co:{},okKey:"",lastClk:0,seenMsg:0,mk:null,lastManche:0,ended:false});deal(G.S);closeModal();vsScreen();G.hold=Date.now()+5600;commit()}
function leaveGame(abandon){
 if(typeof coachHide==="function")coachHide();
 if(G&&abandon&&!G.ended&&!(G.tuto&&!G.tuto.real)&&G.kind!=="hot"&&meSeat()>=0&&G.S.seats[meSeat()]){SV.ms[bucket()].games++;addTro(-3);addSP(-3);{const S=G.S,me=meSeat();histAdd({r:"a",mode:S.mode,n:S.n,team:!!S.team,opp:S.seats.filter((_,i)=>i!==me).map(s=>s.n),dt:-3})}save();syncPlayer();setTimeout(()=>toast("Abandon : −3 trophées"),300)}
 if(G&&G.kind==="host"&&NET&&NET.L)NET.L.send("end",{});
 netLeave();const back=G&&G.lvl!=null;if(G)clearTimeout(G.autoT);G=null;closeModal();$("#cover").hidden=true;$("#vsBox").innerHTML="";$("#bnBox").innerHTML="";$("#shame").hidden=true;show(back?"career":"home");
}

/* le domino posé vole depuis la main du joueur, tourne et retombe sur la table */
function flyTile(S,v){
 if(G.flyClk===S.clk||S.hb==null||!S.clk)return false;G.flyClk=S.clk;
 const t=$("#chain .t.new"),c=S.chain[S.hi],dbl=c!=null&&Math.floor(c/10)===c%10,fin=S.phase==="mancheEnd"&&S.res&&!S.res.blocked&&S.res.w!=null,lvl=fin?3:dbl?2:1;
 let lvl2=lvl;const later=()=>{setTimeout(()=>impact(lvl2,t),300);return true};
 if(RM()||!T3&&(!t||!t.animate))return later();
 const da=G.dropAt&&Date.now()-G.dropAt.t<1500?G.dropAt:null;G.dropAt=null;
 /* force de la pose : un geste vif (> 1,5 px/ms) claque comme un double, très vif (> 3) comme un domino final */
 if(da&&da.v>3)lvl2=Math.max(lvl,3);else if(da&&da.v>1.5)lvl2=Math.max(lvl,2);let src=null;if(S.hb===v)src=da?{getBoundingClientRect:()=>({left:da.x,top:da.y,width:1,height:1})}:$(".hand");else{const sp=spots().find(x=>x[1]===S.hb);if(sp)src=$("#op"+sp[0]+" .fr")}
 if(T3){const D=fin?1150:dbl?580:500;let f=null;if(src){const a=src.getBoundingClientRect();f={x:a.left+a.width/2,y:a.top+a.height/2}}
  /* un adversaire en 3D lève le domino, puis il part de sa main */
  const lead=p3Has(S.hb)?P3.play(S.hb,D,fin||lvl2>=3?3:lvl2):0;
  const go=()=>{if(!T3)return;if(lead){const h=P3&&P3.handAt(S.hb);if(h)f=h}T3.drop(c,f,D,fin||lvl2>=3);setTimeout(()=>{impact(lvl2,t);T3.nudge(lvl2/3)},D*.78);if(fin)setTimeout(()=>T3&&T3.celebrate(c),D+80)};
  if(lead){T3.hide(c);setTimeout(go,lead)}else go();return true}
 if(!src)return later();const a=src.getBoundingClientRect(),b=t.getBoundingClientRect();if(!a.width||!b.width)return later();
 const dx=(a.left+a.width/2)-(b.left+b.width/2),dy=(a.top+a.height/2)-(b.top+b.height/2),r=(Math.random()<.5?-1:1)*(140+Math.random()*80);
 /* trajet, élan au-dessus de la table (anticipation), claquement, arrêt net (hit-stop), écrasement, retour */
 const D=fin?1150:dbl?580:500,up=fin?-26:dbl?-20:-14;
 t.classList.add("fly");if(fin)t.classList.add("big");
 const an=t.animate([{transform:`translate(${dx}px,${dy}px) rotate(${r}deg) scale(1.35)`,opacity:.2,filter:"drop-shadow(0 26px 14px #0006)"},
  {offset:.52,transform:`translate(0,${up}px) rotate(0deg) scale(${fin?1.3:1.16})`,opacity:1,filter:"drop-shadow(0 18px 12px #0005)"},
  {offset:.7,transform:`translate(0,${up-4}px) scale(${fin?1.34:1.19})`,filter:"drop-shadow(0 22px 14px #0005)"},
  {offset:.78,transform:"translate(0,1px) scale(1.07,.88)",filter:"drop-shadow(0 2px 2px #0007)"},
  {offset:.88,transform:"translate(0,1px) scale(1.07,.88)",filter:"drop-shadow(0 2px 2px #0007)"},
  {offset:.95,transform:"scale(.98,1.03)"},
  {transform:"none",filter:"none"}],{duration:D,easing:"cubic-bezier(.3,.7,.4,1)"});
 setTimeout(()=>impact(lvl,t),D*.78);
 an.onfinish=()=>{t.classList.remove("fly","big");const p=document.createElement("i");p.className="puff";p.style.left=t.style.left;p.style.top=t.style.top;p.style.width=t.offsetWidth+"px";p.style.height=t.offsetHeight+"px";t.parentNode&&t.parentNode.appendChild(p);setTimeout(()=>p.remove(),600)};
 return true;
}

/* carte de résultat à partager (WhatsApp…) : image dessinée sur un canvas */
async function shareResult(){
 if(!G)return;const S=G.S,coch=cochons(S),c=champOf(S),W=1080,H=1080,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#c8361f");g.addColorStop(1,"#7a1a10");x.fillStyle=g;x.fillRect(0,0,W,H);
 x.globalAlpha=.18;for(let i=0;i<W;i+=90){x.fillStyle=i/90%2?"#f5c518":"#1f7a4d";x.fillRect(i,0,26,H);x.fillRect(0,i,W,26)}x.globalAlpha=1;
 x.fillStyle="#0007";x.beginPath();if(x.roundRect)x.roundRect(60,170,W-120,H-300,48);else x.rect(60,170,W-120,H-300);x.fill();
 x.textAlign="center";x.fillStyle="#ffe14a";x.font="88px 'Lilita One',sans-serif";x.fillText("DOMINO PÉYI",W/2,120);
 const nul=c===-2,title=c===-1?"Partie de domino":nul?"Partie nulle !":(S.team?S.seats[c].n+" et son équipier":S.seats[c].n)+" gagne !";
 x.fillStyle="#fff";x.font="64px 'Lilita One',sans-serif";x.fillText(title.slice(0,30),W/2,270);
 const n=S.n,cw=(W-160)/n,load=u=>new Promise(r=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>r(im);im.onerror=()=>r(null);im.src=u;setTimeout(()=>r(null),3000)});
 const ims=await Promise.all(S.seats.map(s=>{const a=seatAv(s),ch=CHARS[a];return ch?load(C3D(ch.id)):Promise.resolve(null)}));
 S.seats.forEach((s,i)=>{const cx=80+cw*i+cw/2,cy=470,r=Math.min(110,cw/2-20);
  x.save();x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.closePath();x.fillStyle=(CHARS[seatAv(s)]||{}).c||s.c||"#f5b700";x.fill();x.clip();
  if(ims[i])x.drawImage(ims[i],cx-r,cy-r,2*r,2*r);else{x.fillStyle="#fff";x.font=`${r}px 'Lilita One',sans-serif`;x.fillText(ini(s.n),cx,cy+r*.35)}x.restore();
  x.lineWidth=10;x.strokeStyle=i===c||(S.team&&c>=0&&i%2===c%2)?"#ffe14a":"#fff";x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.stroke();
  x.fillStyle="#fff";x.font="40px 'Lilita One',sans-serif";x.fillText(String(s.n).slice(0,12),cx,cy+r+60);
  for(let k=0;k<3;k++){x.fillStyle=k<S.w[i]?"#ffe14a":"#fff4";x.font="48px sans-serif";x.fillText("★",cx-50+k*50,cy+r+120)}
  if(coch.includes(i)){x.font="64px sans-serif";x.fillText("🐷",cx+r*.75,cy-r*.6)}});
 if(coch.length){x.fillStyle="#ff9bb0";x.font="58px 'Lilita One',sans-serif";x.fillText("Kochon : "+coch.map(i=>S.seats[i].n).join(" et ")+" !",W/2,820)}
 x.fillStyle="#ffe14a";x.font="44px 'Lilita One',sans-serif";x.fillText("An nou jwé ! "+location.host,W/2,H-70);
 const blob=await new Promise(r=>cv.toBlob(r,"image/jpeg",.9));if(!blob){toast("Image impossible");return}
 const f=new File([blob],"domino-peyi.jpg",{type:"image/jpeg"}),txt="Domino Péyi : "+title+(coch.length?" (et il y a du kochon 🐷)":"");
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:txt});return}}catch(e){if(e&&e.name==="AbortError")return}
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="domino-peyi.jpg";document.body.appendChild(a);a.click();a.remove();toast("Image enregistrée");
}

/* confettis (canvas-confetti, chargé à la première victoire) */
let cfP=null;
function cfLoad(){if(window.confetti)return Promise.resolve(window.confetti);if(!cfP)cfP=new Promise(r=>{const s=document.createElement("script");s.src="vendor/confetti.js";s.onload=()=>r(window.confetti||null);s.onerror=()=>r(null);document.head.appendChild(s)});return cfP}
function boom(kind){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;cfLoad().then(cf=>{if(!cf)return;
 const z=3000;
 if(kind==="pig"){let pig=null;try{pig=cf.shapeFromText({text:"🐷",scalar:2.2})}catch(e){}
  cf({particleCount:40,spread:110,startVelocity:38,origin:{y:.35},scalar:2.2,shapes:pig?[pig]:["circle"],colors:["#ff9bb0","#ff6f91"],ticks:260,zIndex:z});return}
 const col=["#ffe14a","#d7263d","#1f7a4d","#f5c518","#ffffff"];
 const shot=(x,a)=>cf({particleCount:70,angle:a,spread:62,startVelocity:55,origin:{x,y:.75},colors:col,zIndex:z});
 shot(0,60);shot(1,120);setTimeout(()=>{shot(.2,75);shot(.8,105)},350);
 if(kind==="cochon")setTimeout(()=>boom("pig"),900)})}
