/* ---------- prise en main et accessibilité ----------
   Gran moun : tout plus grand, plus contrasté, plus lent, et les points écrits en chiffres.
   Daltonien : raretés, équipes et alertes distinguées aussi par une forme.
   Lecteur d'écran : chaque coup et chaque tour sont annoncés ; la main se parcourt aux flèches. */

const RAR_SHAPE=["●","▲","◆","★"];
function a11yApply(){
 const r=document.documentElement;
 r.classList.toggle("gm",!!SV.gm);
 r.classList.toggle("cb",!!SV.cb);
}

/* proposé une fois si le téléphone est réglé en grand texte */
function gmSuggest(){
 if(SV.gm||lsGet("dpGmAsk"))return;
 let big=false;
 try{const p=document.createElement("span");p.style.cssText="font:-apple-system-body;position:absolute;visibility:hidden";p.textContent="x";document.body.appendChild(p);big=parseFloat(getComputedStyle(p).fontSize)>=21;p.remove()}catch(e){}
 if(!big&&matchMedia("(prefers-contrast: more)").matches)big=true;
 if(!big)return;
 lsSet("dpGmAsk","1");
 setTimeout(()=>{if(G||!$("#modal").hidden)return;modal(`<span class="sign c ol lil" style="--o:#5a2a0a">GRAN MOUN</span><p style="text-align:center;margin-top:8px">Ton téléphone affiche le texte en grand. Tu veux que le jeu soit aussi plus grand et plus lisible ?</p><div class="mact"><button class="b3 g sm" data-a="close">Non merci</button><button class="b3" data-a="gmOn">Oui, plus grand</button></div>`)},1600);
}
function gmSet(on){SV.gm=!!on;if(on&&SV.speed<1.5)SV.speed=1.5;save();a11yApply();refresh()}

/* ---------- annonces pour le lecteur d'écran ---------- */
const SRQ={last:"",t:0};
function srSay(txt){
 const el=$("#sr");if(!el||!txt)return;
 /* même texte deux fois : on vide d'abord pour qu'il soit relu */
 if(txt===SRQ.last){el.textContent="";clearTimeout(SRQ.t);SRQ.t=setTimeout(()=>{el.textContent=txt},60)}else el.textContent=txt;
 SRQ.last=txt;
}
const endsTxt=S=>S.chain.length?(La(S)===Rb(S)?`les deux bouts sont des ${La(S)}`:`bouts ${La(S)} et ${Rb(S)}`):"table vide";
/* appelée à chaque rendu : un coup posé, un passage, ou ton tour */
function srTick(){
 if(!G)return;const S=G.S,v=G.view<0?0:G.view;
 const ends=$("#ends");if(ends){ends.setAttribute("role","group");ends.setAttribute("aria-label",(S.chain.length?endsTxt(S):"Personne n'a encore joué")+", manche "+S.manche)}
 spots().forEach(([k,i])=>{const oh=$("#oh"+k);if(oh){oh.setAttribute("role","group");oh.setAttribute("aria-label",`${S.seats[i].n} : ${S.hands[i].length} domino${S.hands[i].length>1?"s":""}`)}});
 const out=[];
 if(S.clk!==G.srClk){
  if(G.srClk!=null&&S.hb!=null&&S.hi>=0){const c=S.chain[S.hi],who=S.hb===v&&G.kind!=="hot"?"Tu poses":S.seats[S.hb].n+" pose";out.push(`${who} le ${Math.floor(c/10)}-${c%10}.`)}
  G.srClk=S.clk;
 }
 const pz=S.pz.join("");if(pz!==G.srPz){if(G.srPz!=null)S.pz.forEach((p,i)=>{if(p&&G.srPz[i]!=="1"&&i!==v)out.push(S.seats[i].n+" boude.")});G.srPz=pz}
 if(S.phase==="play"){
  const key=S.gid+":"+S.manche+":"+S.tc;
  if(G.srKey!==key){G.srKey=key;
   if(S.turn===v&&canSeeHand()){const os=opts(S,v);out.push(`À toi. ${S.chain.length?endsTxt(S)+".":"Tu ouvres la manche."} ${os.length?os.length+(os.length>1?" coups possibles.":" coup possible."):"Aucun domino ne passe : tu es boudé."}`)}
   else out.push(S.chain.length?endsTxt(S)+".":"");
  }
 }else if(G.srPh!==S.gid+S.manche+S.phase){G.srPh=S.gid+S.manche+S.phase;const r=S.res;if(r)out.push(r.blocked?"Fèmé !":"Domino ! "+S.seats[r.w].n+" a vidé sa main.")}
 const t=out.filter(Boolean).join(" ");if(t)srSay(t);
}

/* ---------- clavier : flèches dans la main, Échap pour fermer ---------- */
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!$("#modal").hidden){const c=$("#mbox [data-a=close]");if(c){e.preventDefault();c.click()}return}
 if(!G||$("#game").hidden||!$("#modal").hidden)return;
 if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
 const hs=$$("#hand .ht");if(!hs.length)return;
 const k=hs.indexOf(document.activeElement);
 if(e.key==="ArrowRight"||e.key==="ArrowLeft"){
  e.preventDefault();const d=e.key==="ArrowRight"?1:-1;
  let n=k<0?(d>0?0:hs.length-1):(k+d+hs.length)%hs.length;
  /* on saute d'abord vers les dominos jouables */
  const ok=hs.filter(h=>h.classList.contains("ok"));if(k<0&&ok.length)n=hs.indexOf(ok[0]);
  hs[n].focus();
 }else if(e.key==="ArrowUp"){const b=$("#act button");if(b){e.preventDefault();b.focus()}}
 else if(e.key==="ArrowDown"&&$("#act").contains(document.activeElement)){e.preventDefault();(hs.find(h=>h.classList.contains("ok"))||hs[0]).focus()}
});

/* ---------- leçon : le jeu montre du doigt le domino à poser (3 premiers tours) ---------- */
/* conseil « Ki sa ou ka fè ? » : 3 par partie, contre l'ordi seulement ; le Mèt choisit le coup */
const HINTS=3;
const hintOk=()=>G&&G.kind==="solo"&&!(G.tuto&&!G.tuto.real)&&(G.hints==null?HINTS:G.hints)>0;
function hintAsk(){
 if(!hintOk())return;const S=G.S,v=G.view;if(S.phase!=="play"||S.turn!==v)return;
 const os=opts(S,v);if(os.length<2)return;
 const m=aiPick(S,v,3);if(!m)return;
 G.hints=(G.hints==null?HINTS:G.hints)-1;SV.hintU=1;G.hint={key:S.manche+":"+S.tc,id:m.id,s:m.s};
 const side=S.chain.length&&os.filter(x=>x.id===m.id).length>1?(m.s==="L"?", à gauche":", à droite"):"";
 toast("Mèt Siméon : joue le "+tt(m.id)+side+" · "+G.hints+" conseil"+(G.hints>1?"s":"")+" restant"+(G.hints>1?"s":""));srSay("Conseil : joue le "+tt(m.id)+side);
 render();
}
function tutoPoint(){
 const T=G&&G.tuto;$$("#hand .ht.hint").forEach(b=>b.classList.remove("hint"));
 if(G&&G.hint&&G.hint.key===G.S.manche+":"+G.S.tc&&G.S.turn===G.view){const k=G.S.hands[G.view].indexOf(G.hint.id),b=$(`#hand .ht[data-k="${k}"]`);if(b)b.classList.add("hint");return}
 if(!T||T.real)return;const S=G.S;if(S.phase!=="play"||S.turn!==0||G.view!==0||G.pending||G.pend)return;
 const os=opts(S,0);if(!os.length)return;
 const key=S.manche+":"+S.tc;if(!T.pt)T.pt=[];if(!T.pt.includes(key)){if(T.pt.length>=3)return;T.pt.push(key)}else if(T.pt.indexOf(key)>2)return;
 let best=os[0],bs=-1e9;os.forEach(o=>{const s=evalMove(S,0,o,1).s;if(s>bs){bs=s;best=o}});
 const k=S.hands[0].indexOf(best.id),b=$(`#hand .ht[data-k="${k}"]`);if(b)b.classList.add("hint");
}
/* feuille du bas : glisser vers le bas pour fermer (quand la feuille a un bouton de fermeture) */
(()=>{let y0=null,dy=0;const box=()=>$("#mbox");
 document.addEventListener("touchstart",e=>{const b=box();if($("#modal").hidden||!b.contains(e.target)||b.scrollTop>0||!b.querySelector("[data-a=close]"))return;y0=e.touches[0].clientY;dy=0},{passive:true});
 document.addEventListener("touchmove",e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);box().style.transform=dy?"translateY("+dy+"px)":""},{passive:true});
 document.addEventListener("touchend",()=>{if(y0==null)return;const b=box();y0=null;b.style.transform="";if(dy>90){const c=b.querySelector("[data-a=close]");if(c)c.click()}});
})();
