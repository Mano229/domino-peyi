/* ---------- Lekol : la leçon interactive de la première minute ----------
   Une vraie manche contre Papa Lolo et Man Ginette (niveau facile), avec Papa Lolo qui explique
   au bon moment. Les bulles qui demandent une action se ferment toutes seules quand c'est fait ;
   les autres mettent les ordis en pause jusqu'à « OK ». */
const TUTO_SEATS=()=>[mySeatObj(),{n:"Papa Lolo",k:"ai",lv:0,av:CI["Papa Lolo"],p:null},{n:"Man Ginette",k:"ai",lv:0,av:CI["Man Ginette"],p:null}];
/* conseils que l'on montre aussi dans les premières vraies parties, une seule fois chacun */
const TIPS1=["side","bou"];

function startTuto(){
 closeModal();
 const seats=TUTO_SEATS();let seed=1;
 /* on cherche une donne où c'est toi qui as le 6-6 : tu ouvres la partie */
 for(let s=1;s<500;s++){setRng(seeded(s));const T=newState(TUTO_SEATS(),"classic",{team:false,fs:"pts"});deal(T);if(T.turn===0&&T.forced===27){seed=s;break}}
 setRng(seeded(seed));
 startGame("solo",seats,"classic",null,null,{team:false,fs:"pts"});
 setRng(Math.random);
 G.tuto={sh:{},cur:null};
}

function coachHTML(txt,ok){const c=CHARS[CI["Papa Lolo"]];return `<div class="cbub"><span class="cav">${avHTML(CI["Papa Lolo"],c?c.n:"Papa Lolo")}</span><p>${txt}</p>${ok?'<button class="b3 sm" data-coach="ok">OK</button>':""}</div>`}
function coachShow(st){
 const T=G.tuto||(G.tuto={sh:{},cur:null});T.sh[st.k]=1;T.cur=st;G.tw=!!st.ok;
 if(TIPS1.includes(st.k)&&!SV.tips.includes(st.k)){SV.tips.push(st.k);save()}
 let box=$("#coach");if(!box){box=document.createElement("div");box.id="coach";document.body.appendChild(box);
  box.addEventListener("click",e=>{if(e.target.closest("[data-coach=ok]"))coachHide()})}
 box.innerHTML=`<div class="cring"></div>${coachHTML(st.txt,st.ok)}`;box.hidden=false;box.dataset.at=st.at||"top";coachPlace();
 SFX.tick();
}
function coachPlace(){
 const box=$("#coach"),T=G&&G.tuto;if(!box||box.hidden||!T||!T.cur)return;
 const el=typeof T.cur.el==="function"?T.cur.el():$(T.cur.el),ring=box.querySelector(".cring");
 if(!el){ring.hidden=true;return}const r=el.getBoundingClientRect(),pad=8;ring.hidden=false;
 Object.assign(ring.style,{left:r.left-pad+"px",top:r.top-pad+"px",width:r.width+pad*2+"px",height:r.height+pad*2+"px"});
 /* la bulle se met du côté opposé à ce qu'on montre */
 box.dataset.at=r.top+r.height/2>innerHeight/2?"top":"bottom";
}
function coachHide(){const box=$("#coach");if(box){box.hidden=true;box.innerHTML=""}if(G&&G.tuto){G.tuto.cur=null;G.tw=false}}
addEventListener("resize",()=>coachPlace());

/* appelée à chaque rendu */
function tutoTick(){
 if(!G)return;
 if(!G.tuto){if(G.kind!=="solo"||TIPS1.every(k=>SV.tips.includes(k)))return;G.tuto={sh:{},cur:null,real:true}}
 const T=G.tuto,S=G.S,my=S.phase==="play"&&S.turn===0&&G.view===0&&!G.pending,os=my?opts(S,0):[];
 if(T.cur&&T.cur.until&&!T.cur.until()){coachHide();return}
 if(T.cur){requestAnimationFrame(coachPlace);return}
 if(Date.now()<G.hold||S.phase!=="play")return;
 const done=k=>T.sh[k]||T.real&&SV.tips.includes(k);
 const tut=!T.real;
 if(tut&&my&&!S.chain.length&&!done("open"))
  coachShow({k:"open",el:".hand .ht.ok",until:()=>G.S.turn===0&&!G.S.chain.length,
   txt:"Byenvini ! Celui qui a le <b>double 6</b> ouvre la partie. C'est toi : glisse ton 6-6 sur la table, ou touche-le."});
 else if(tut&&!my&&S.chain.length&&!done("ends"))
  coachShow({k:"ends",el:"#ends",ok:true,
   txt:"Chacun son tour, on pose un domino qui <b>touche un bout</b> de la chaîne. Les deux bouts sont écrits ici, sur l'ardoise."});
 else if(my&&G.pend&&!done("side"))
  coachShow({k:"side",el:"#act",until:()=>!!(G.pend&&G.S.turn===0),
   txt:"Ce domino passe <b>des deux côtés</b>. Choisis sur quel bout tu le poses."});
 else if(tut&&my&&os.length&&S.chain.length&&!done("glow"))
  coachShow({k:"glow",el:"#hand",ok:true,
   txt:"Tes dominos qui <b>flottent et brillent</b> peuvent être joués. Les gris ne passent pas pour l'instant."});
 else if(my&&!os.length&&S.chain.length&&!done("bou"))
  coachShow({k:"bou",el:"#act",until:()=>G.S.turn===0&&G.S.phase==="play"&&!opts(G.S,0).length,
   txt:"Aucun de tes dominos ne passe : tu es <b>boudé</b>. Touche « Mwen boudé » pour passer ton tour."});
 else if(tut&&!done("one")){const i=[1,2].find(k=>S.hands[k].length===1);if(i!=null){const sp=spots().find(x=>x[1]===i);
  coachShow({k:"one",el:sp?"#op"+sp[0]:null,ok:true,txt:`Attention, <b>${esc(S.seats[i].n)}</b> n'a plus qu'un domino ! Essaie de fermer le bout qu'il attend.`})}}
}

/* fin de la leçon */
function tutoEndHTML(){return `<div class="coach"><p><b>Domino !</b> Le premier qui vide sa main gagne la manche. Les dominos qui restent sont comptés.</p><p>Si plus personne ne peut jouer, c'est <b>fèmé</b> : la plus petite main gagne.</p><p>Une partie se joue en <b>3 manches gagnées</b>. Celui qui n'en gagne aucune est <b>kochon</b> 🐷.</p></div>`}
function tutoFinish(){
 const first=!SV.tuto;SV.tuto=true;if(first)SV.coins+=100;save();coachHide();leaveGame(false);
 setTimeout(()=>modal(`<span class="sign c ol lil" style="--o:#5a2a0a">OU KA JWÉ !</span><p style="text-align:center;margin:10px 0">Tu connais les bases.${first?" <b>+100 pièces</b> pour ta première leçon.":""}</p><div class="mact"><button class="b3" data-a="tutoPlay">Jouer une vraie partie</button><button class="b3 g sm" data-a="close">Plus tard</button></div>`),350);
}
