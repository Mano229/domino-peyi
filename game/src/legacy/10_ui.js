
/* ---------- écrans ---------- */
const SCR=["home","career","fam","lobby","shop","rank","profile","settings"];
let curScr="home";
const TABS=["home","shop","rank","profile","settings"],tabOf=id=>({career:"home",fam:"home",lobby:"home"})[id]||id;
function show(id){
 const prev=curScr;curScr=id;gMenu(false);
 $$("#tabbar button").forEach(b=>{if(b.dataset.tab===tabOf(id))b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 const g=id==="game";musScene(g?"game":"menu");if(g){ambLeaves();ambStart();t3Apply()}else ambStop();$("#game").hidden=!g;$("#menus").hidden=g;document.body.classList.toggle("ingame",g);p3Apply();
 $("#bg").className=$("#bg").className.replace(" dim","")+(id!=="home"&&!g?" dim":"");
 SCR.forEach(s=>$("#"+s).hidden=s!==id);$("#topbar").hidden=id!=="home";
 if(g){requestAnimationFrame(()=>render())}else if(prev!==id)screenIn($("#"+id),id==="home"?-1:1);
 if(id==="rank")loadRank();
 if(id==="fam"){const l=(lsGet("dplast")||"").split("|");if(l[0]&&Date.now()-(+l[1]||0)<6*3600e3&&!$("#netCode").value)$("#netCode").value=l[0]}
 refresh();
}
function setSeg(g,v){$$(`.pill[data-g="${g}"] button`).forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(v)))}
function segVal(g){const b=$(`.pill[data-g="${g}"] button[aria-pressed="true"]`);return b?b.dataset.v:null}
function applySkin(){const k=SKV[SV.skin]||SKV.ivwa,r=document.documentElement.style;r.setProperty("--tilebg",k[0]);r.setProperty("--pip",k[1]);r.setProperty("--line",k[2])}
let shopTab="ly",prTab="solo",rkTab="all";
function refresh(){
 applySkin();a11yApply();setSeg("gm",SV.gm?"1":"0");setSeg("cb",SV.cb?"1":"0");
 SV.locale=normalizeLocale(SV.locale);
 applyLocale(SV.locale);
 setSeg("locale",SV.locale);
 coinShow();$("#shCoins").textContent=SV.coins;countUp($("#tTro"),SV.tro);$("#tName").textContent=myName().toUpperCase();setH($("#tAv"),avHTML(SV.av,myName()).replace(/^<div class="ava"[^>]*>|<\/div>$/g,""));$("#tAv").style.setProperty("--ac",CHARS[SV.av]?CHARS[SV.av].c:"#f5b700");
 const inSeg=SV.tro-SV.road*ROAD;$("#rdFill").style.width=Math.min(100,inSeg/ROAD*100)+"%";$("#rdTxt").textContent=inSeg+"/"+ROAD;$("#rdGift").innerHTML=roadGift(SV.road)+' <span class="coin sm"></span>';
 misCheck();
 qSumShow();$("#misSum").textContent=MIS.filter(m=>SV.mis.c[m.id]).length+"/"+MIS.length;dailyCard();tourCard();feteCard();
 setH($("#mis"),MIS.map(m=>{const p=Math.min(SV.mis.p[m.id]||0,m.g);return `<div class="mi"><span>${m.t}</span><b>${SV.mis.c[m.id]?"Fini":p+"/"+m.g}</b><div class="bar"><i style="width:${p/m.g*100}%"></i></div></div>`}).join(""));
 $("#carTxt").textContent="Karyè · table "+Math.min(SV.career+1,LEVELS.length)+"/"+LEVELS.length;
 setH($("#lvls"),LEVELS.map((L,i)=>{const lock=i>SV.career,done=SV.done.includes(i),tb=TABLES.find(t=>t.id===L.table);return `<button class="panel lv${lock?" lock":""}" data-i="${i}" ${lock?"disabled":""}><div class="img" style="background:${tb.bg}">${avHTML(CI[L.opp[0]],L.opp[0])}<span class="n ol lil">${i+1}</span></div><div class="tx"><h3>${L.n}${L.mode==="clash"?" · Rapid":""}</h3><small>${L.lieu} · ${L.opp.join(" & ")}</small><small><span class="coin sm"></span> ${done?"20 (déjà gagnée)":L.prize}</small><span class="b3 sm st ${lock?"g":done?"bl":""}">${lock?"Gagne la table "+i:done?"Rejouer":"Jouer"}</span></div></button>`}).join(""));
 shopRender();
 if(document.activeElement!==$("#prName"))$("#prName").value=SV.name;
 setH($("#prAvs"),CHARS.map((c,i)=>{const ok=charOwned(i);return `<button data-av="${i}" aria-pressed="${SV.av===i}" class="${ok?"":"lock"}" aria-label="${esc(c.n)} ${esc(ini(c.n))}${ok?"":", à débloquer dans la boutique"}">${avHTML(i,c.n)}${ok?"":`<span class="lk">${icon("store")}</span>`}</button>`}).join(""));
 const M=SV.ms[prTab];
 setH($("#prStats"),[[M.games,"parties"],[M.wins,"gagnées"],[M.mw,"manches gagnées"],[M.coch,"cochons infligés"],[M.cochd,"fois cochon"],[SV.tro,"trophées (total)"]].map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join(""));
 setH($("#prRank"),rankPanelHTML());setH($("#prHist"),h2hTopHTML()+histHTML());{const r=rankOf(SV.ss?SV.ss.pts:0);setH($("#tRank"),rankSVG(r.t,30,null));$("#tRank").title=r.name}
 setH($("#prSea"),seaH());setH($("#prBadges"),BADGES.map(t=>`<div class="badge${SV.bd[t.id]?" ok":""}"><i>${SV.bd[t.id]?icon("check"):""}</i><div><b>${t.n}</b><small>${t.d}</small></div><span>+${t.r}</span></div>`).join(""));
 setSeg("track",SV.track);setSeg("speed",String(SV.speed));setSeg("vib",SV.vib?"1":"0");setSeg("t3",SV.t3?"1":"0");setSeg("p3",SV.p3!==false?"1":"0");setSeg("stage",SV.stage===true?"1":"0");setSeg("voice",SV.voice?"1":"0");setSeg("rankOn",SV.rank?"1":"0");setSeg("shopTab",shopTab);setSeg("prTab",prTab);setSeg("rkTab",rkTab);
 setSeg("qMode",SV.q.mode);setSeg("qLvl",SV.q.lv);setSeg("qFmt",SV.q.fmt);setSeg("qFs",SV.q.fs);
 $("#vibRow").hidden=!navigator.vibrate;
 $("#mvol").value=SV.mvol;$("#svol").value=SV.svol;$("#vvol").value=SV.vvol;$("#avol").value=SV.avol==null?.6:SV.avol;setSeg("disc",SV.disc?"1":"0");setSeg("mmenu",SV.mmenu);
 $("#hot4").hidden=segVal("hFmt")==="3";
 setH($("#miniD"),tileAB(6,5,1,"",'style="--s:20px"')+tileAB(4,4,1,"",'style="--s:20px"'));
}
const Q_LAB={mode:{classic:"Klasik",clash:"Rapid"},lv:{0:"ordi fasil",1:"ordi mwayen",2:"ordi fò",3:"ordi mèt"},fmt:{3:"3 jwè",4:"4 jwè","2c2":"2 contre 2"},fs:{pts:"fèmé compté",nul:"fèmé nul"}};
function qSumShow(){const q=SV.q,el=$("#qSum"),I=islandOf(q.isl),isl=I.id!=="mq";if(el)el.textContent=[isl?"Règles "+I.name:"",Q_LAB.mode[q.mode],isl?I.n+" jwè"+(I.team?" en équipes":""):Q_LAB.fmt[q.fmt],Q_LAB.lv[q.lv],Q_LAB.fs[q.fs]].filter(Boolean).join(" · ")}
function qSheet(){
 const K={qMode:"mode",qLvl:"lv",qFmt:"fmt",qFs:"fs",qIsl:"isl"};
 const P=(g,lab,opts)=>'<p class="lab">'+lab+'</p><div class="pill" data-g="'+g+'">'+opts.map(o=>'<button data-v="'+o[0]+'" aria-pressed="'+(String(SV.q[K[g]])===o[0])+'">'+o[1]+'</button>').join("")+'</div>';
 const I=islandOf(SV.q.isl);
 modal('<span class="sign c ol lil" style="--o:#5a2a0a">TA PARTIE</span><div class="qsheet">'+P("qIsl","Règles de l'île",ISLANDS.map(x=>[x.id,x.name.toUpperCase()]))+'<p class="note" id="islTxt">'+esc(I.txt)+'</p>'+P("qMode","Mode",[["classic","KLASIK"],["clash","RAPID"]])+P("qLvl","Ordi",[["0","FASIL"],["1","MWAYEN"],["2","FÒ"],["3","MÈT"]])+P("qFmt","Joueurs",[["3","3 JWÈ"],["4","4 JWÈ"],["2c2","2 C. 2"]])+P("qFs","Fèmé",[["pts","COMPTÉ"],["nul","NUL"]])+'</div><div class="mact"><button class="b3 g sm" data-a="close">Fermer</button><button class="b3" data-a="qPlay">Jouer</button></div>');
}
function gMenu(on){const m=$("#gMenu"),b=$("#gMore");if(!m)return;m.hidden=!on;b.setAttribute("aria-expanded",String(!!on));$("#gSndT").textContent=SV.mute?"Remettre le son":"Couper le son";if(on){const f=m.querySelector("button");if(f)f.focus()}}
function muteApply(){if(typeof AC==="undefined"||!AC)return;if(SV.mute)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})}
async function loadRank(){
 const box=$("#rkList");box.innerHTML='<p style="text-align:center;padding:20px">Chargement…</p>';
 if(!await waitSb(6000)){box.innerHTML='<p style="text-align:center;padding:20px">Pas de connexion au serveur.</p>';return}
 syncPlayer();
 const ids=rkTab==="fr"?[SV.pid].concat(SV.fr):null;
 if(rkTab==="fr"&&!SV.fr.length){box.innerHTML='<p style="text-align:center;padding:20px">Joue une partie en ligne avec tes proches : ils apparaîtront ici.</p>';return}
 let r;try{r=await getSb().rpc("leaderboard",{p_ids:ids})}catch(e){r={error:1}}
 if(!r||r.error||!Array.isArray(r.data)){box.innerHTML='<p style="text-align:center;padding:20px">Classement indisponible pour le moment.</p>';return}
 let rows=r.data;if(SV.rank&&!rows.some(x=>x.id===SV.pid))rows=rows.concat({id:SV.pid,name:myName(),avatar:SV.av,trophies:SV.tro});
 rows.sort((a,b)=>b.trophies-a.trophies);
 box.innerHTML=(SV.rank?"":'<p class="note">Tu n\'apparais pas au classement (réglage).</p>')+rows.map((x,k)=>`<div class="rr${x.id===SV.pid?" me":""}"><span class="n">${k+1}</span><span class="av">${avHTML(x.avatar,x.name)}</span><b>${esc(x.name)}</b><span><i class="cup"></i>${x.trophies|0}</span></div>`).join("");
}
const RULES=`<span class="sign c ol lil" style="--o:#5a2a0a">RÈG DU JEU</span><ul>
<li>3 ou 4 joueurs, 7 dominos chacun. À 3, les 7 restants sont mis de côté ; personne ne pioche.</li>
<li>Première manche : le plus gros double ouvre (le 6-6 s'il est en jeu). Ensuite, le gagnant de la manche ouvre avec le domino qu'il veut.</li>
<li>Pose un domino qui touche un des deux bouts. Sinon tu <b>boudes</b> (tu passes, le jeu le fait pour toi).</li>
<li>Le premier qui vide sa main gagne la manche (1 point). Si plus personne ne peut jouer, le jeu est <b>fèmé</b> : le moins de points en main gagne. Égalité = manche nulle. Avec la règle <b>Fèmé sans compter</b>, une manche fèmé est toujours nulle.</li>
<li>3 points = victoire. Si <b>tous les joueurs ont au moins 1 point</b>, la partie s'arrête : celui qui a le plus de points gagne (égalité en tête = partie nulle).</li>
<li>Ceux qui finissent avec 0 point sont <b>cochon</b>.</li>
<li><b>2 contre 2</b> : les partenaires sont face à face, l'équipe marque ensemble ; au fèmé, l'équipe avec le moins de points en main gagne. Premier à 3.</li>
<li><b>Rapid</b> : 3 pouvoirs par manche, un seul par tour. <b>Pasé</b> fait sauter le tour du suivant, <b>Zyé</b> montre le jeu des autres jusqu'à ton prochain tour, <b>Chanjé</b> échange un domino contre un domino mis de côté (pas à 4 joueurs, ni sur le domino d'ouverture).</li>
<li>Victoire : +8 trophées (+2 par cochon). Défaite ou abandon : −3. Rien en mode même téléphone. Tous les 40 trophées, un cadeau.</li>
</ul><div class="mact"><button class="b3" data-a="close">Mwen konprann</button></div>`;
const PRIV=`<span class="sign c ol lil" style="--o:#5a2a0a">CONFIDENTIALITÉ</span>
<p style="margin-top:10px"><b>Ce qui reste sur ton téléphone</b> : pseudo, personnage, pièces, achats, statistiques, réglages.</p>
<p style="margin-top:8px"><b>Ce qui part sur le serveur</b> (Supabase, hébergé à Paris) : ton pseudo, ton personnage, tes trophées, ton nombre de parties et de victoires, pour le classement. Tu peux le désactiver dans les réglages : ta ligne est alors supprimée du serveur.</p>
<p style="margin-top:8px"><b>Parties en ligne</b> : les coups passent par le serveur sans être enregistrés. Chaque main est chiffrée pour son seul joueur. Le vocal passe directement de téléphone à téléphone et n'est jamais enregistré.</p>
<p style="margin-top:8px">Pas de compte, pas d'e-mail, pas de publicité, pas de traceur. « Tout effacer » supprime aussi ta ligne du classement.</p>
<div class="mact"><button class="b3" data-a="close">D'accord</button></div>`;
/* première ouverture : 2 écrans (pseudo, puis perso), puis directement une vraie manche guidée */
function welcome(){modal(`<span class="sign c ol lil" style="--o:#5a2a0a">BYENVINI !</span><p style="text-align:center;margin-top:8px">Comment tu t'appelles ?</p><input class="fld" id="wName" maxlength="14" placeholder="Ton pseudo" autocomplete="nickname" style="margin-top:10px" value="${esc(SV.name)}"><div class="mact"><button class="b3" data-a="wName">Suivant</button></div>`);setTimeout(()=>{const i=$("#wName");if(i)i.focus()},250)}
function welcome2(){modal(`<span class="sign c ol lil" style="--o:#5a2a0a">TON PERSO</span><p style="text-align:center;margin-top:8px">Choisis qui te représente à la table.</p><div class="avs" id="wAvs">${CHARS.slice(0,CHARS_FREE).map((c,i)=>`<button data-wav="${i}" aria-pressed="${SV.av===i}" aria-label="${esc(c.n)} ${esc(ini(c.n))}">${avHTML(i,c.n)}</button>`).join("")}</div><div class="mact"><button class="b3" data-a="welcome">An nou jwé !</button></div>`)}

/* ---------- événements ---------- */
let firstTouch=false;
document.addEventListener("pointerdown",()=>{if(firstTouch)return;firstTouch=true;audio();musStart()},{capture:true});
document.addEventListener("click",e=>{const sg=e.target.closest(".pill");if(!sg)return;const b=e.target.closest("button");if(!b||!sg.contains(b))return;const g=sg.dataset.g;setSeg(g,b.dataset.v);SFX.tick();const v=b.dataset.v;
 if(g==="track"){SV.track=v;save();musScene(MUS.scene||"menu",true,true)}
 else if(g==="mmenu"){SV.mmenu=v;save();musScene(MUS.scene||"menu",true)}
 else if(g==="speed"){SV.speed=+v;save()}
 else if(g==="locale"){SV.locale=normalizeLocale(v);save();applyLocale(SV.locale);setSeg("locale",SV.locale);toast(tr(SV.locale,"draftNotice"))}
 else if(g==="vib"){SV.vib=v==="1";save();vib(30)}
 else if(g==="disc"){SV.disc=v==="1";save();if(AC){OUT&&OUT.gain.setTargetAtTime(discLevel(),AC.currentTime,.1);VG&&(VG.gain.value=SV.disc?0:SV.vvol)}ambSet();toast(SV.disc?"Mode discret activé":"Mode discret désactivé")}
 else if(g==="gm")gmSet(v==="1");
 else if(g==="cb"){SV.cb=v==="1";save();a11yApply()}
 else if(g==="t3"){SV.t3=v==="1";save();t3Apply();p3Apply()}
 else if(g==="p3"){SV.p3=v==="1";save();p3Apply()}
 else if(g==="stage"){SV.stage=v==="1";save();if(P3){P3.dispose();P3=null;P3P=null}if(T3){T3.dispose();T3=null}document.body.classList.remove("stage");t3Apply();p3Apply()}
 else if(g==="voice"){SV.voice=v==="1";save();if(SV.voice)VOX("domino")}
 else if(g==="rankOn"){const on=v==="1";if(on===SV.rank)return;SV.rank=on;save();if(on){syncPlayer();toast("Tu apparais au classement")}else unpublish().then(ok=>toast(ok?"Ta ligne a été supprimée du classement":"Suppression impossible pour le moment, réessaie plus tard"))}
 else if(g==="shopTab"){shopTab=v;refresh()}
 else if(g==="prTab"){prTab=v;refresh()}
 else if(g==="rkTab"){rkTab=v;loadRank()}
 else if(g==="hFmt")refresh();
 else if(["qMode","qLvl","qFmt","qFs","qIsl"].includes(g)){SV.q[{qMode:"mode",qLvl:"lv",qFmt:"fmt",qFs:"fs",qIsl:"isl"}[g]]=v;save();if(g==="qIsl"&&$("#islTxt"))$("#islTxt").textContent=islandOf(v).txt}
 else if(g==="lLvl"&&NET&&NET.role==="host"){NET.lv=+v}
 if(["qMode","qLvl","qFmt","qFs","qIsl"].includes(g))qSumShow()});
$("#mvol").oninput=e=>{SV.mvol=+e.target.value;save();if(MG)MG.gain.value=musLevel();if(MEL&&!MSRC)MEL.volume=Math.min(1,musLevel()/.7)};
$("#vvol").oninput=e=>{SV.vvol=+e.target.value;save();if(VG)VG.gain.value=SV.disc?0:SV.vvol};$("#vvol").onchange=()=>VOX("domino",null);
$("#svol").oninput=e=>{SV.svol=+e.target.value;save();if(SG)SG.gain.value=SV.svol};
$("#svol").onchange=()=>SFX.clack();
$("#avol").oninput=e=>{SV.avol=+e.target.value;save();ambSet()};
const go=(id,f)=>$(id).onclick=()=>{SFX.tick();f()};
go("#nHome",()=>show("home"));go("#nProf",()=>show("profile"));go("#nMore",()=>show("settings"));
go("#qOpt",()=>qSheet());go("#goDay",()=>dailyOpen());
go("#gMore",()=>gMenu($("#gMenu").hidden));go("#gEmo",()=>{gMenu(false);if(G){G.emo=!G.emo;render()}});go("#gSnd",()=>{SV.mute=!SV.mute;save();muteApply();gMenu(false);toast(SV.mute?"Son coupé":"Son remis")});
document.addEventListener("click",e=>{const m=$("#gMenu");if(m&&!m.hidden&&!e.target.closest("#gMenu,#gMore"))gMenu(false)});
go("#achBtn",()=>achModal());go("#goTour",()=>tourOpen());go("#pawolBtn",()=>pawolOpen());go("#repBtn",()=>repList());
go("#goCar",()=>show("career"));go("#goFam",()=>show("fam"));go("#goShop",()=>show("shop"));go("#goSet",()=>show("settings"));go("#goProf",()=>show("profile"));go("#goRank",()=>show("rank"));
const RULESX=()=>RULES+`<div class="mact"><button class="b3 o" data-a="tuto">Leçon interactive (1 min)</button></div>`;go("#goRules",()=>modal(RULESX()));go("#gRules",()=>modal(G?RULES:RULESX()));go("#priv",()=>modal(PRIV));
$$(".back-b").forEach(b=>b.onclick=()=>{SFX.tick();show("home")});
function botSeats(n,lv,avoid){const used=new Set(avoid||[]),out=[];for(let i=0;i<n;i++){const c=pick(CHARS.filter(x=>!used.has(x.n)));used.add(c.n);out.push({n:c.n,k:"ai",lv,av:CI[c.n],p:null})}return out}
go("#qGo",()=>{const lv=+SV.q.lv,I=islandOf(SV.q.isl),isl=I.id!=="mq",f=isl?{n:I.n,team:I.team}:FMTS[SV.q.fmt]||FMTS["3"];startGame("solo",[mySeatObj()].concat(botSeats(f.n-1,lv)),SV.q.mode,null,null,{team:f.team,fs:SV.q.fs,isl:isl?I.id:undefined})});
$("#lvls").onclick=e=>{const b=e.target.closest(".lv");if(!b||b.disabled)return;const L=LEVELS[+b.dataset.i];startGame("solo",[mySeatObj()].concat(L.opp.map((n,k)=>({n,k:"ai",lv:L.ai[k],av:CI[n],p:null}))),L.mode,+b.dataset.i,L.table,{})};
go("#hotGo",()=>{const f=FMTS[segVal("hFmt")||"3"],names=["#hot2","#hot3","#hot4"].slice(0,f.n-1).map(s=>$(s).value.trim());
 const seats=[mySeatObj()];names.forEach((n,k)=>{if(n)seats.push({n:clean(n),k:"loc",av:(SV.av+3+k*3)%CHARS.length,p:null})});
 if(seats.length<2){toast("Écris au moins le nom du joueur 2");return}
 startGame("hot",seats.concat(botSeats(f.n-seats.length,1,seats.map(s=>s.n))),segVal("hMode"),null,null,{team:f.team,fs:segVal("hFs")})});
const needName=f=>()=>{if(!SV.name){welcome();return}f()};
go("#netCreate",needName(()=>hostCreate()));
go("#netJoin",needName(()=>{const c=$("#netCode").value;lsSet("dplast",String(c).toUpperCase()+"|"+Date.now());clientJoin(c)}));
$("#netCode").onkeydown=e=>{if(e.key==="Enter")$("#netJoin").click()};
$("#mbox").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="wName"){e.preventDefault();$("#mbox [data-a=wName]").click()}});
go("#lbLeave",()=>{netLeave();show("fam")});
$("#lbCopy").onclick=()=>{if(!NET)return;lsSet("dplast",NET.code+"|"+Date.now());const txt="Viens jouer à Domino Péyi avec moi ! Touche le lien pour rejoindre ma table ("+NET.code+") : "+location.origin+location.pathname+"?t="+NET.code;
 if(navigator.share)navigator.share({title:"Domino Péyi",text:txt}).catch(()=>{});
 else try{navigator.clipboard.writeText(txt).then(()=>toast("Invitation copiée"),()=>toast("Le code : "+NET.code))}catch(e){toast("Le code : "+NET.code)}};
go("#lbStart",()=>hostStart());
$("#shopItems").onclick=e=>{const b=e.target.closest("button[data-id]");if(!b)return;shopOpen(b.dataset.c,b.dataset.id)};
$("#prName").oninput=e=>{const v=e.target.value.trim();SV.name=v?clean(v):"";save();$("#tName").textContent=myName().toUpperCase()};
$("#prName").onchange=()=>syncPlayer();
$("#profile").addEventListener("click",e=>{const b=e.target.closest("#prRank button[data-a]");if(!b)return;SFX.tick();if(b.dataset.a==="kes")openChest(+b.dataset.i||0);else if(b.dataset.a==="card")shareCard()});
$("#prAvs").onclick=e=>{const b=e.target.closest("button[data-av]");if(!b)return;if(!charOwned(+b.dataset.av)){shopTab="ps";show("shop");refresh();shopOpen("ps",CHARS[+b.dataset.av].id);return}SV.av=+b.dataset.av;save();syncPlayer();SFX.tick();refresh()};
go("#reset",()=>modal(`<span class="sign c ol lil" style="--o:#5a2a0a">TOUT EFFACER ?</span><p style="text-align:center;margin-top:10px">Tes pièces, trophées, carrière, achats et badges seront perdus sur ce téléphone, et ta ligne sera retirée du classement.</p><div class="mact"><button class="b3 g" data-a="close">Annuler</button><button class="b3 r" data-a="reset">Effacer</button></div>`));
$("#hand").onclick=e=>{const b=e.target.closest(".ht");if(!b||!G)return;if(b.classList.contains("ok"))SFX.pick();const S=G.S,v=G.view,id=S.hands[v][+b.dataset.k];if(id==null||id<0)return;
 if(S.phase!=="play"||S.turn!==v)return;
 if(G.swap){if(!S.chain.length&&S.forced===id){toast("Pas le domino d'ouverture");return}act({t:"pow",k:"c",id});return}
 const o=opts(S,v).filter(x=>x.id===id);
 if(!o.length){toast("Ce domino ne passe pas");return}
 if(o.length===2){G.pend=o;render();return}
 act({t:"play",id,s:o[0].s})};
$("#act").onclick=e=>{const b=e.target.closest("button");if(!b||!G)return;if(b.dataset.pass){act({t:"pass"});return}const o=G.pend&&G.pend.find(x=>x.s===b.dataset.s);if(o)act({t:"play",id:o.id,s:o.s})};
$("#tools").onclick=e=>{const b=e.target.closest("button");if(!b||!G||b.disabled)return;SFX.tick();
 if(b.dataset.p){const k=b.dataset.p;if(k==="c"){G.swap=!G.swap;G.pend=null;toast(G.swap?"Touche le domino à échanger":"Échange annulé");render()}else act({t:"pow",k})}};
$("#chatb").onclick=()=>{if(!G)return;G.emo=!G.emo;render()};
$("#micb").onclick=()=>vcToggle();
$("#emo").innerHTML=`<div class="reacs">${REAC.map((r,i)=>`<button data-e="${100+i}" aria-label="${r[1]}"><img src="${REACU(r[0])}" alt="${r[1]}" width="40" height="40" loading="lazy" onerror="this.replaceWith(document.createTextNode('${r[1]}'))"></button>`).join("")}</div>`+EMO.map((t,k)=>`<button data-e="${k}">${t}</button>`).join("");
$("#emo").onclick=e=>{const b=e.target.closest("button[data-e]");if(b)sendEmote(+b.dataset.e)};
$("#cvGo").onclick=()=>{if(!G)return;const S=G.S;G.okKey=S.gid+":"+S.manche+":"+S.tc;G.view=S.turn;render()};
$("#quit").onclick=()=>{const over=!G||G.ended||G.kind==="hot";modal(`<span class="sign c ol lil" style="--o:#5a2a0a">QUITTER ?</span><p style="text-align:center;margin-top:10px">${G&&G.kind==="host"?"La table sera fermée pour tout le monde. ":""}${over?"La partie en cours sera perdue.":"Abandonner compte comme une défaite : −3 trophées."}</p><div class="mact"><button class="b3 g" data-a="close">Rester</button><button class="b3 r" data-a="abandon">Quitter</button></div>`)};
$("#mbox").onclick=e=>{const w=e.target.closest("button[data-wav]");if(w){SV.av=+w.dataset.wav;$$("#wAvs button").forEach(b=>b.setAttribute("aria-pressed",b===w));return}
 const b=e.target.closest("button[data-a]");if(!b)return;const a=b.dataset.a;SFX.tick();
 if(a==="close"){closeModal();if(G&&G.S.phase==="play")G.mk=null}
 else if(a==="next"&&ctl())nextManche();
 else if(a==="partie"&&ctl())finishPartie();
 else if(a==="shareres")shareResult();
 else if(a==="again"&&ctl())rematch();
 else if(a==="quit")leaveGame(false);
 else if(a==="abandon")leaveGame(true);
 else if(a==="reset"){const pid=SV.pid,sec=SV.sec;unpublish();try{localStorage.removeItem(KEY)}catch(e){}SV=JSON.parse(JSON.stringify(DEF));SV.pid=pid;SV.sec=sec;save();closeModal();show("home");welcome()}
 else if(a==="wName"){const v=$("#wName").value.trim();if(!v){toast("Écris un pseudo");return}SV.name=clean(v);save();welcome2()}
 else if(a==="welcome"){if(!SV.name){welcome();return}SV.welcomed=true;save();syncPlayer();closeModal();refresh();if(!SV.tuto)setTimeout(startTuto,150)}
 else if(a==="tuto")startTuto();
 else if(a==="qPlay"){closeModal();$("#qGo").click()}
 else if(a==="dayGo")dailyStart();
 else if(a==="tourGo")tourIntro(+b.dataset.i);
 else if(a==="repGo")repOpen(+b.dataset.i);else if(a==="repStep")repStep(+b.dataset.d);else if(a==="repAuto")repAuto();else if(a==="repStop")repStop();
 else if(a==="tourPlay")tourPlay(+b.dataset.i);
 else if(a==="gmOn"){closeModal();gmSet(true);toast("Mode Gran moun activé (Réglages pour l'enlever)")}
 else if(a==="buy"||a==="equip")shopBuy(b.dataset.c,b.dataset.id);
 else if(a==="wish"){wishToggle(b.dataset.c,b.dataset.id);shopOpen(b.dataset.c,b.dataset.id)}
 else if(a==="kes")openChest(b.dataset.i!=null?+b.dataset.i:0);
 else if(a==="card")shareCard();
 else if(a==="rev")wantRematch();
 else if(a==="rulesTxt")modal(RULES);
 else if(a==="tutoEnd")tutoFinish();
 else if(a==="tutoPlay"){closeModal();$("#qGo").click()}};
window.addEventListener("resize",()=>{if(G)requestAnimationFrame(()=>layoutChain(G.S))});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&NET){if(NET.role==="host")hostPub();else sendJoin()}});
/* installation */
let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#install").hidden=false});
$("#install").onclick=()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;$("#install").hidden=true}};
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=window.navigator.standalone||matchMedia("(display-mode: standalone)").matches;
if(isIOS&&!standalone){$("#iosTip").hidden=false;if(!lsGet("dpIosTip")){lsSet("dpIosTip","1");setTimeout(()=>toast("Astuce : Partager → « Sur l'écran d'accueil » pour installer le jeu"),4000)}}
if("serviceWorker" in navigator&&!import.meta.env.DEV&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("sw.js").then(r=>{r.addEventListener("updatefound",()=>{const w=r.installing;if(w)w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)toast("Mise à jour prête : elle s'installe au prochain lancement")})})}).catch(()=>{});
/* image de fond */
{const im=new Image();im.onload=()=>{$("#bg").style.setProperty("--bgi",`url(${im.src})`);$("#bg").classList.add("img")};im.crossOrigin="anonymous";im.onerror=()=>{if(!im.src.endsWith(".png"))im.src=MB+"assets/bg.png"};im.src=MB+"assets/bg.webp";setTimeout(lyeApply,300)}
$(".boss .ava").outerHTML=avHTML(0,"Papa Lolo");
fillIcons();SV.locale=normalizeLocale(SV.locale);applyLocale(SV.locale);setSeg("locale",SV.locale);refresh();show("home");
{const sr=seasonCheck();if(!SV.welcomed||!SV.name)welcome();else{syncPlayer();gmSuggest();wishCheck();achScan(!SV.ach);if(sr)setTimeout(()=>{if(!G&&$("#modal").hidden)seasonModal(sr)},900)}}
/* lien d'invitation : …/index.html?t=CODE ouvre directement la table */
{const t=(new URLSearchParams(location.search).get("t")||"").toUpperCase().replace(/[^A-Z]/g,"");if(t.length>=4&&t.length<=6){try{history.replaceState(null,"",location.pathname)}catch(e){}show("fam");$("#netCode").value=t;if(SV.welcomed&&SV.name)setTimeout(()=>$("#netJoin").click(),400);else toast("Choisis ton nom, puis touche Rejoindre")}}
/*DEV*/window.__net=()=>NET&&NET.L;window.__vc=VC;window.__dp={get G(){return G},get SV(){return SV},get NET(){return NET},set NET(v){NET=v},FMTS,show,renderLobby,revIn,wantRematch,aiStep,opts,startGame,deal,applyAct,evalMove,champOf,cochons,showShame,shareResult};/*END*/

/* ---------- invitations par notification (Web Push) ---------- */
const PUSHF=SB_URL+"/functions/v1/dp-push";
const b64u=s=>{const p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const pushOK=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
async function pushSub(){const r=await navigator.serviceWorker.ready;return r.pushManager.getSubscription()}
async function pushEnable(){
 if(!pushOK()){toast(isIOS&&!standalone?"Sur iPhone : installe d'abord le jeu (Partager → Sur l'écran d'accueil)":"Ton téléphone ne permet pas les notifications ici");return}
 if(!SV.pid||!SV.sec){toast("Joue d'abord une partie en ligne");return}
 try{const perm=await Notification.requestPermission();if(perm!=="granted"){toast("Notifications refusées");return}
  const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
  if(!sub){const k=(await (await fetch(PUSHF)).json()).key;sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k)})}
  if(!await waitSb(5000))throw 0;const r=await getSb().rpc("save_push",{p_id:SV.pid,p_secret:SV.sec,p_sub:sub.toJSON(),p_allow:SV.fr.slice(-80)});if(r.error)throw r.error;
  SV.push=1;save();pushBtn();toast("C'est bon : tes proches peuvent t'appeler à une table")}catch(e){console.warn(e);toast("Impossible d'activer les notifications")}
}
async function pushAllow(){if(!SV.push||!SV.pid)return;try{if(await waitSb(3000))getSb().rpc("save_push_allow",{p_id:SV.pid,p_secret:SV.sec,p_allow:SV.fr.slice(-80)})}catch(e){}}
function pushBtn(){const b=$("#pushOn");if(b){b.innerHTML=icon("bell")+(SV.push?"Invitations activées":"Recevoir les invitations");b.disabled=!!SV.push}}
async function pushInvite(){
 if(!NET||NET.role!=="host")return;const to=SV.fr.slice(-10);if(!to.length){toast("Joue une première partie en ligne avec tes proches, ils seront prévenus la prochaine fois");return}
 try{const r=await fetch(PUSHF,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:SV.pid,secret:SV.sec,code:NET.code,to})});const j=await r.json();
  if(r.status===429)toast("Attends quelques secondes avant de renvoyer");else if(j.sent)toast(j.sent+(j.sent>1?" proches prévenus":" proche prévenu"));else toast("Personne n'a encore activé les invitations : partage le lien")}catch(e){toast("Envoi impossible pour l'instant")}
}
$("#pushOn")&&($("#pushOn").onclick=pushEnable);$("#lbPush")&&($("#lbPush").onclick=pushInvite);pushBtn();

/* ---------- sauvegarde en ligne de la progression ---------- */
var bkT=0,bkLast=0;
function bkData(){const d=JSON.parse(JSON.stringify(SV));delete d.sec;return d}
async function bkNow(){if(!SV.pid||!SV.sec||!SV.name)return false;try{if(!await waitSb(4000))return false;const r=await getSb().rpc("save_backup",{p_id:SV.pid,p_secret:SV.sec,p_data:bkData()});if(r.error)throw r.error;bkLast=Date.now();return true}catch(e){return false}}
function bkSched(){clearTimeout(bkT);bkT=setTimeout(bkNow,Math.max(4000,60000-(Date.now()-bkLast)))}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&Date.now()-bkLast>15000)bkNow()});
const hx2b=h=>btoa(String.fromCharCode(...h.match(/../g).map(x=>parseInt(x,16)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const b2hx=s=>[...atob(s.replace(/-/g,"+").replace(/_/g,"/"))].map(c=>c.charCodeAt(0).toString(16).padStart(2,"0")).join("");
const bkCodeOf=()=>"DP-"+hx2b(SV.pid.replace(/-/g,"")+SV.sec);
function bkParse(c){try{c=String(c).trim().replace(/^DP-/i,"");const h=b2hx(c);if(h.length<64)return null;const p=h.slice(0,32);return{pid:`${p.slice(0,8)}-${p.slice(8,12)}-${p.slice(12,16)}-${p.slice(16,20)}-${p.slice(20)}`,sec:h.slice(32)}}catch(e){return null}}
$("#bkCode").onclick=async()=>{const ok=await bkNow();const c=bkCodeOf();
 modal(`<h3 class="lil">Ton code de sauvegarde</h3><p>${ok?"Progression sauvegardée.":"Pas de connexion : la sauvegarde se fera plus tard."} Garde ce code secret (envoie-le toi par WhatsApp ou note-le) : il permet de récupérer ta partie sur un autre téléphone.</p><p style="word-break:break-all;font:700 15px monospace;background:#fff;padding:10px;border-radius:10px;color:#222;user-select:all">${esc(c)}</p><div style="display:grid;gap:8px"><button class="b3 sm" id="bkCopy">Copier</button><button class="b3 bl sm" data-a="close">Fermer</button></div>`);
 $("#bkCopy").onclick=()=>{try{navigator.clipboard.writeText(c).then(()=>toast("Code copié"),()=>toast("Sélectionne le code pour le copier"))}catch(e){toast("Sélectionne le code pour le copier")}}};
$("#bkLoad").onclick=()=>{modal(`<h3 class="lil">Récupérer ma partie</h3><p>Colle le code de sauvegarde de ton ancien téléphone. Ta progression ici sera remplacée.</p><input class="fld" id="bkIn" placeholder="DP-…" autocomplete="off" autocapitalize="off" spellcheck="false"><div style="display:grid;gap:8px;margin-top:8px"><button class="b3 sm" id="bkGo">Récupérer</button><button class="b3 bl sm" data-a="close">Annuler</button></div>`);
 $("#bkGo").onclick=async()=>{const k=bkParse($("#bkIn").value);if(!k){toast("Code invalide");return}
  try{if(!await waitSb(5000))throw 0;const r=await getSb().rpc("load_backup",{p_id:k.pid,p_secret:k.sec});if(r.error||!r.data){toast("Code introuvable");return}
   const d=r.data;d.pid=k.pid;d.sec=k.sec;localStorage.setItem(KEY,JSON.stringify(d));toast("Partie récupérée !");setTimeout(()=>location.reload(),700)}catch(e){toast("Pas de connexion, réessaie")}}};

/* écran allumé pendant une partie (sinon le téléphone se met en veille et coupe la partie en ligne) */
var WL=null;
async function wakeOn(){if(WL||!("wakeLock" in navigator)||document.hidden)return;try{WL=await navigator.wakeLock.request("screen");WL.addEventListener("release",()=>{WL=null})}catch(e){WL=null}}
function wakeOff(){if(WL){try{WL.release()}catch(e){}WL=null}}
setInterval(()=>{if(G&&!document.hidden)wakeOn();else if(!G)wakeOff()},4000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&G)wakeOn()});

/* ---------- signaler un problème (envoyé au serveur du jeu, sans compte) ---------- */
var ERRS=[];window.addEventListener("error",e=>{ERRS.push(String(e.message||e).slice(0,160));if(ERRS.length>4)ERRS.shift()});
window.addEventListener("unhandledrejection",e=>{ERRS.push("P:"+String(e.reason&&e.reason.message||e.reason).slice(0,160));if(ERRS.length>4)ERRS.shift()});
$("#bugBtn").onclick=()=>{modal(`<h3 class="lil">Signaler un problème</h3><p>Explique ce qui s'est passé (ce que tu faisais, ce qui a bugué). Le téléphone et la version sont ajoutés tout seuls.</p><textarea class="fld" id="bugTx" rows="4" maxlength="1500" style="width:100%;resize:vertical" placeholder="Ex. : la partie s'est bloquée quand mon frère a boudé"></textarea><div style="display:grid;gap:8px;margin-top:8px"><button class="b3 sm" id="bugGo">Envoyer</button><button class="b3 bl sm" data-a="close">Annuler</button></div>`);
 $("#bugGo").onclick=async()=>{const m=$("#bugTx").value.trim();if(m.length<3){toast("Écris quelques mots");return}
  const info={v:(document.querySelector('meta[name=dpv]')||{}).content||"",ua:navigator.userAgent.slice(0,200),w:innerWidth,h:innerHeight,pwa:!!standalone,url:location.host+location.pathname,online:!!(typeof NET!=="undefined"&&NET),errs:ERRS};
  try{if(!await waitSb(5000))throw 0;const r=await getSb().rpc("send_report",{p_pid:SV.pid||null,p_name:SV.name||"",p_msg:m,p_info:info});if(r.error)throw r.error;closeModal();toast("Merci ! Problème envoyé")}catch(e){toast("Envoi impossible, réessaie dans un moment")}}};

/* ---------- version et « Quoi de neuf » ---------- */
function newsModal(){const r=CHANGELOG.slice(0,3);modal(`<span class="sign c ol lil" style="--o:#5a2a0a">KISA KI NÈF ?</span>${r.map(x=>`<h3 class="lil" style="margin:12px 0 4px">Version ${esc(x.v)}</h3><ul style="margin:0;padding-left:20px">${x.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`).join("")}<div class="mact"><button class="b3" data-a="close">An nou jwé !</button></div>`)}
{const vt=$("#verTxt");if(vt)vt.textContent="Domino Péyi v"+DP_VERSION;const nb=$("#newsBtn");if(nb)nb.onclick=newsModal;
 if(SV.welcomed&&SV.seenV!==DP_VERSION){setTimeout(()=>{if(!G&&$("#modal").hidden)newsModal()},1200)}SV.seenV=DP_VERSION;save()}

/* fin de l'écran de démarrage : au moins 1,1 s pour voir le logo, puis fondu */
{const sp=$("#splash");if(sp){const t0=performance.timeOrigin?performance.now():0,wait=Math.max(0,1100-t0);setTimeout(()=>{sp.classList.add("out");setTimeout(()=>sp.remove(),400)},wait)}}

/* ---------- pièces qui volent vers le compteur au retour à l'accueil ---------- */
var COIN_SHOWN=null;
function coinShow(){const el=$("#tCoins");if(!el)return;if(COIN_SHOWN==null||$("#topbar").hidden||G){if(COIN_SHOWN==null){COIN_SHOWN=SV.coins;el.textContent=SV.coins;el.dataset.v=SV.coins}return}
 const gain=SV.coins-COIN_SHOWN;if(gain<=0){COIN_SHOWN=SV.coins;countUp(el,SV.coins);return}
 const from=COIN_SHOWN;COIN_SHOWN=SV.coins;el.textContent=from;el.dataset.v=from;
 setTimeout(()=>flyCoins({x:innerWidth/2,y:innerHeight/2},el,Math.ceil(gain/10),()=>SFX.coin()).then(()=>countUp(el,SV.coins)),250)}
/* ---------- glisser un domino de la main jusqu'à la table ---------- */
/* vitesse du geste au lâcher (px/ms) : un geste vif claque plus fort */
const GV={p:[]};addEventListener("pointermove",e=>{GV.p.push([e.clientX,e.clientY,performance.now()]);if(GV.p.length>6)GV.p.shift()},{passive:true});
const gestureSpeed=()=>{const p=GV.p;if(p.length<2)return 0;const a=p[0],b=p[p.length-1],dt=b[2]-a[2];return dt>0&&performance.now()-b[2]<120?Math.hypot(b[0]-a[0],b[1]-a[1])/dt:0};
enableDrag($("#hand"),{
 canDrag:el=>!!(G&&el.classList.contains("ok")&&!G.swap&&G.S.phase==="play"&&G.S.turn===G.view),
 onStart:()=>{SFX.pick();vib(8);$("#felt").classList.add("drop-on")},
 onEnd:()=>$("#felt").classList.remove("drop-on"),
 onDrop:(el,x,y)=>{if(!G)return false;const f=$("#felt").getBoundingClientRect();if(x<f.left-30||x>f.right+30||y<f.top-30||y>f.bottom+60)return false;
  const S=G.S,v=G.view,id=S.hands[v][+el.dataset.k];const o=opts(S,v).filter(x=>x.id===id);if(!o.length)return false;
  let pickO=o[0];if(o.length===2){const ts=$$("#chain .t");if(ts.length){const L=ts[0].getBoundingClientRect(),R=ts[ts.length-1].getBoundingClientRect();const d=q=>Math.hypot(q.left+q.width/2-x,q.top+q.height/2-y);pickO=o.find(z=>z.s===(d(L)<=d(R)?"L":"R"))||o[0]}}
  G.dropAt={x,y,t:Date.now(),v:gestureSpeed()};G.pend=null;act({t:"play",id,s:pickO.s});return true}});
