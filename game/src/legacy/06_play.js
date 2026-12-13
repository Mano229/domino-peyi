
/* ---------- contrôleur ---------- */
let G=null,NET=null;
const ctl=()=>G&&G.kind!=="client";
const localHumans=()=>G.S.seats.map((s,i)=>s.k==="me"||s.k==="loc"?i:-1).filter(i=>i>=0);
const meSeat=()=>G.kind==="client"?G.view:0;
const seatAv=s=>typeof s.av==="number"?s.av:(CI[s.n]!=null?CI[s.n]:-1);
const bucket=()=>G.kind==="solo"?"solo":G.kind==="hot"?"hot":"net";
const online=()=>G&&(G.kind==="host"||G.kind==="client");
function startGame(kind,seats,mode,lvl,table,ru){
 G={daily:!!(ru&&ru.seed),kind,S:newState(seats,mode,ru),lvl,table,view:0,tok:0,co:{},bub:{},seenMsg:0,lastClk:0,okKey:"",mk:null,aw:{},shown:{},swap:false,pend:null,emo:false,pending:false,lastManche:0,hold:0,apk:"",ended:false};
 seats.forEach(s=>{if(s.k==="net")addFriend(s.p)});
 deal(G.S);show("game");vsScreen();G.hold=Date.now()+5600;commit();setTimeout(()=>{if(G)render()},5700);
}
function commit(){if(!G)return;if(G.kind==="host")hostPub();recTick();render();schedule()}
/* l'ordi réfléchit plus longtemps quand il a le choix */
/* réflexion de 0,6 s (coup forcé ou bouderie) à 2,2 s (beaucoup de choix), avant le réglage de vitesse */
function delay(){const S=G.S;let n=2;try{if(S.phase==="play")n=opts(S,S.turn).length}catch(e){}const lo=n<=1?600:n===2?1000:n===3?1300:1500,hi=n<=1?900:n===2?1500:n===3?1900:2200;return(lo+Math.random()*(hi-lo))*SV.speed+Math.max(0,G.hold-Date.now())}
function schedule(){
 const S=G.S,tok=++G.tok;
 if(S.phase!=="play")return;
 const k=S.seats[S.turn].k;
 if(k==="ai"||k==="away"){const f=()=>{if(!G||G.tok!==tok||!ctl())return;if(G.tw){setTimeout(f,400);return}aiStep()};setTimeout(f,delay())}
}
function aiStep(){
 const S=G.S,i=S.turn,s=S.seats[i],lv=s.k==="away"?1:(s.lv||0);
 if(S.mode==="clash"&&lv>0&&S.pu!==S.tc){
  const nx=(i+1)%S.n,os=opts(S,i);
  if(S.pw[i].p&&!mates(S,i,nx)&&S.hands[nx].length<=2&&Math.random()<.75)usePow(S,i,"p");
  else if(lv>=2&&S.pw[i].z&&os.length>1&&S.seats.some((_,j)=>j!==i&&!mates(S,i,j)&&S.hands[j].length<=3))usePow(S,i,"z");
  else if(S.pw[i].c&&S.dead.length&&!os.length&&S.hands[i].length>1){let b=-1;S.hands[i].forEach(id=>{if(!(!S.chain.length&&S.forced===id)&&(b<0||sum(id)>sum(b)))b=id});if(b>=0)usePow(S,i,"c",b)}
 }
 const ch=CHARS[CI[s.n]],o=aiPick(S,i,lv,ch&&STYLE[ch.id]);
 if(!o)pass(S,i);else{if(Math.random()<.24){const c=CHARS[CI[s.n]];if(c){const l=islLine(S)||pick(c.l);say(S,i,l,"bub",/Bonda/.test(l)?"bonda":/lavé/.test(l)?"lave":"")}}place(S,i,o)}
 commit();
}
function act(a){
 if(!G)return;const S=G.S,v=G.view;
 if(S.phase!=="play"||S.turn!==v||!canSeeHand())return;
 if(a.t==="play"){coachNote(S,v,a);if(G.kind!=="hot"||S.seats[v].k==="me")misAdd("d")}
 G.pend=null;G.swap=false;
 if(G.kind==="client"){netSend(a);G.pending=true;render();setTimeout(()=>{if(G&&G.pending){G.pending=false;render()}},6000);return}
 if(applyAct(S,v,a))commit();
}
function coachNote(S,v,a){
 if(!G.co[v]||G.co[v].m!==S.manche)G.co[v]={m:S.manche,good:0,tot:0,log:[]};
 const C=G.co[v],all=opts(S,v);if(all.length<2)return;
 const ev=all.map(x=>evalMove(S,v,x,1)),mine=evalMove(S,v,a,1);
 let bi=0;ev.forEach((e,k)=>{if(e.s>ev[bi].s)bi=k});
 const best=ev[bi],bt=all[bi].id;C.tot++;
 if(best.s-mine.s<4){C.good++;return}
 let why="heavy",d=-1e9;for(const k in best.c){const df=best.c[k]-mine.c[k];if(df>d){d=df;why=k}}
 let txt;
 if(why==="block"){const ns=RN(S.n).filter(k=>k!==v&&!mates(S,v,k)&&S.seen[k].includes(best.nv)).map(k=>S.seats[k].n);txt=`Avec le ${tt(bt)}, tu fermais sur le ${best.nv} : ${ns.join(" et ")} ${ns.length>1?"avaient":"avait"} déjà boudé dessus.`}
 else if(why==="double")txt=`Place ton double ${tt(bt)} tant qu'il passe : un double coincé, ce sont des points perdus.`;
 else if(why==="control")txt=`Avec le ${tt(bt)}, tu gardais la main sur le ${best.nv}.`;
 else txt=`Le ${tt(bt)} te débarrassait de ${sum(bt)} points, contre ${sum(a.id)} pour le ${tt(a.id)}.`;
 C.log.push({txt,gap:best.s-mine.s});
}
function canSeeHand(){
 const S=G.S,v=G.view;
 if(G.kind==="client")return v>=0&&S.seats[v]&&S.seats[v].p===SV.pid&&(S.hands[v]||[]).every(x=>x>=0);
 if(G.kind==="hot"&&localHumans().length>1)return S.phase==="play"&&(S.seats[S.turn].k==="me"||S.seats[S.turn].k==="loc")&&G.okKey===S.gid+":"+S.manche+":"+S.tc&&v===S.turn;
 return true;
}
function setBub(i,t){G.bub[i]={t,u:Date.now()+2600};setTimeout(()=>{if(G)render()},2700)}
function bubble(i,t){setBub(i,t);render()}
const bubHTML=i=>{const b=G.bub[i];if(!b||b.u<=Date.now())return"";const m=/^§r(\d+)$/.exec(b.t),r=m&&REAC[+m[1]];return r?`<div class="bub reac"><img src="${REACU(r[0])}" alt="${r[1]}" width="64" height="64" onerror="this.replaceWith(document.createTextNode('${r[1]}'))"></div>`:`<div class="bub">${esc(b.t)}</div>`};
const setH=(el,h)=>{if(el.__h!==h){el.innerHTML=h;el.__h=h}};
