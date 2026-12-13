/* ---------- économie : coffres honnêtes, saison, vitrine de la semaine, liste d'envies, succès ---------- */
/* les règles et les chances sont dans src/core/economy.ts (testées) ; ici seulement l'affichage */
const ecoCatalog=()=>{const out=[];Object.keys(SHOPC).forEach(c=>SHOPC[c].arr().forEach(x=>{if(x.p>0&&!x.soon)out.push({c,id:x.id,p:x.p})}));return out};
const ecoOwned=x=>(SHOPC[x.c].own()||[]).includes(x.id);
const ecoName=x=>{const y=SHOPC[x.c].arr().find(z=>z.id===x.id);return y?y.n:x.id};
function ecoGive(x){const own=SHOPC[x.c].own();if(own&&!own.includes(x.id))own.push(x.id)}
const oddsH=t=>`<p class="odds">${ECO.chestOdds(t).filter(o=>o.pct>0).map(o=>`<span>${RAR_SHAPE[RAR.findIndex(r=>r.n===o.rar)]} ${o.rar} ${String(o.pct).replace(".",",")} %</span>`).join("")}</p><p class="note">Sinon des pièces. Un objet que tu as déjà devient des pièces. Ékstra garanti au plus tard dans ${Math.max(1,ECO.PITY-(SV.pity||0))} kès.</p>`;

/* saison : XP à chaque partie, paliers donnés tout de suite */
function seaCur(){const s=ECO.seasonOf(Date.now());if(!SV.sea||SV.sea.n!==s.n)SV.sea={n:s.n,xp:0,got:0};return SV.sea}
function seaAdd(o){
 const S=seaCur(),before=ECO.tierOf(S.xp);S.xp+=ECO.xpFor(o);const after=ECO.tierOf(S.xp);
 for(let t=Math.max(before,S.got)+1;t<=after;t++){const R=ECO.tierReward(t);SV.coins+=R.coins;if(R.chest!=null)giveChest(R.chest,true);S.got=t;setTimeout(()=>toast("Sezon : palier "+t+" · +"+R.coins+(R.chest!=null?" et un "+KES[R.chest].n:"")),2600+300*(t-before))}
 save();
}
function seaH(){const S=seaCur(),s=ECO.seasonOf(Date.now()),t=ECO.tierOf(S.xp),inT=S.xp-t*ECO.TIER_XP,nx=t<ECO.TIERS?ECO.tierReward(t+1):null;
 return `<div class="sea"><div class="seah"><b class="lil">Sezon ${s.n}</b><span>Palier ${t}/${ECO.TIERS}</span><small>encore ${s.daysLeft} j</small></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${ECO.TIER_XP}" aria-valuenow="${t<ECO.TIERS?inT:ECO.TIER_XP}" aria-label="Progression du palier"><i style="width:${t<ECO.TIERS?Math.round(inT/ECO.TIER_XP*100):100}%"></i></div>${nx?`<small>Prochain : ${nx.coins} pièces${nx.chest!=null?" + "+KES[nx.chest].n:""} · partie gagnée +30, perdue +15, défi du jour +25</small>`:"<small>Saison terminée : bravo !</small>"}</div>`}

/* vitrine de la semaine (−20 %) et liste d'envies */
const weekShop=()=>ECO.weeklyShop(ecoCatalog(),ECO.weekOf(Date.now()));
function weekPrice(c,id){const w=weekShop().find(z=>z.x.c===c&&z.x.id===id);return w?w.price:null}
const wished=(c,id)=>(SV.wish||[]).includes(c+":"+id);
function wishToggle(c,id){SV.wish=SV.wish||[];const k=c+":"+id,i=SV.wish.indexOf(k);if(i>=0)SV.wish.splice(i,1);else SV.wish.push(k);save();toast(i>=0?"Retiré de ta liste d'envies":"Ajouté à ta liste d'envies : on te prévient quand il est en vitrine");if(typeof shopRender==="function")shopRender()}
function wishCheck(){const wk=ECO.weekOf(Date.now());if(SV.wishWk===wk)return;SV.wishWk=wk;save();const hit=weekShop().filter(z=>wished(z.x.c,z.x.id)&&!ecoOwned(z.x));if(hit.length)setTimeout(()=>toast("Liste d'envies : "+hit.map(z=>ecoName(z.x)).join(", ")+" en vitrine cette semaine à −20 %"),2500)}
function weekH(){const w=weekShop();if(!w.length)return"";const d=7-((new Date().getDay()+6)%7);
 return `<div class="wkshop"><p class="otag">Vitrin semèn · −20 % · encore ${d} j</p><div class="wkrow">${w.map(z=>{const has=ecoOwned(z.x);return `<button class="wkit" data-c="${z.x.c}" data-id="${z.x.id}" aria-label="${esc(ecoName(z.x))}${has?", à toi":", "+z.price+" pièces"}">${itemPV(z.x.c,SHOPC[z.x.c].arr().find(y=>y.id===z.x.id))}<b>${esc(ecoName(z.x))}</b><span>${has?"À toi":`<s>${z.x.p}</s> ${z.price}`}</span>${wished(z.x.c,z.x.id)?`<i class="wh" aria-hidden="true">${icon("heart")}</i>`:""}</button>`}).join("")}</div></div>`}

/* 40 succès : chacun se vérifie sur la sauvegarde, rien à compter à part */
const tot=k=>Object.values(SV.ms||{}).reduce((a,m)=>a+(m[k]||0),0);
const nOwn=()=>Object.keys(SHOPC).reduce((a,c)=>a+(SHOPC[c].own()||[]).length,0);
const ACH=[
 ["p1","Premye pati","Jouer 1 partie",()=>tot("games")>=1,10],["p10","Abitué","Jouer 10 parties",()=>tot("games")>=10,30],["p50","Pilyé lakou","Jouer 50 parties",()=>tot("games")>=50,80],["p200","Gran jwè","Jouer 200 parties",()=>tot("games")>=200,200],["p500","Lejann lakou","Jouer 500 parties",()=>tot("games")>=500,400],
 ["w1","Premye viktwa","Gagner 1 partie",()=>tot("wins")>=1,20],["w10","Ka monté","Gagner 10 parties",()=>tot("wins")>=10,50],["w50","Chanpyon kartyé","Gagner 50 parties",()=>tot("wins")>=50,120],["w100","Chanpyon komin","Gagner 100 parties",()=>tot("wins")>=100,250],["w250","Chanpyon péyi","Gagner 250 parties",()=>tot("wins")>=250,500],
 ["m10","Manch apré manch","Gagner 10 manches",()=>tot("mw")>=10,20],["m50","Bon men","Gagner 50 manches",()=>tot("mw")>=50,60],["m200","Men an lò","Gagner 200 manches",()=>tot("mw")>=200,150],
 ["c1","Premye kochon","Mettre un adversaire cochon",()=>tot("coch")>=1,30],["c10","Élvè kochon","Mettre 10 cochons",()=>tot("coch")>=10,80],["c50","Fèmye","Mettre 50 cochons",()=>tot("coch")>=50,200],
 ["s1","Achtè","Acheter 1 objet",()=>nOwn()>=6,20],["s10","Kolèksyonè","Avoir 15 objets",()=>nOwn()>=15,80],["s25","Mize","Avoir 30 objets",()=>nOwn()>=30,200],
 ["t4","Twa tapi","Avoir 4 tapis",()=>(SV.tables||[]).length>=4,50],["v3","Bwè an kou","Avoir 3 bwason",()=>(SV.glasses||[]).length>=3,40],["l3","Vwayajè","Avoir 3 lyé",()=>(SV.lyes||[]).length>=3,60],["k2","Zanmi","Débloquer 2 persos",()=>(SV.chars||[]).length>=2,60],
 ["r1","Karyè 1","Finir la première table de la Karyè",()=>(SV.done||[]).length>=1,20],["r4","Mitan chimen","Finir 4 tables de la Karyè",()=>(SV.done||[]).length>=4,80],["r8","Gran tounwa","Finir toute la Karyè",()=>(SV.done||[]).length>=8,250],
 ["d1","Défi jodi a","Jouer un défi du jour",()=>!!(SV.day&&SV.day.ok),20],["d3","3 jou","Défi du jour 3 jours de suite",()=>(SV.day&&SV.day.streak||0)>=3,60],["d7","Simenn konplé","Défi du jour 7 jours de suite",()=>(SV.day&&SV.day.streak||0)>=7,150],
 ["i3","Twa zil","Jouer avec les règles de 3 îles",()=>Object.keys(SV.isl||{}).length>=3,60],["i8","Tou dé zil","Jouer avec les règles des 8 îles",()=>Object.keys(SV.isl||{}).length>=8,200],
 ["met","Bat Mèt la","Gagner une partie contre un ordi Mèt",()=>!!SV.metW,150],["hint","Kouté gran moun","Utiliser un conseil",()=>!!SV.hintU,10],
 ["sea5","Sezon 5","Atteindre le palier 5 de la saison",()=>ECO.tierOf(seaCur().xp)>=5,30],["sea15","Sezon 15","Atteindre le palier 15",()=>ECO.tierOf(seaCur().xp)>=15,80],["sea30","Sezon konplé","Finir une saison (palier 30)",()=>ECO.tierOf(seaCur().xp)>=30,250],
 ["tro100","Twofé","Avoir 100 trophées",()=>SV.tro>=100,50],["tro500","Gwo twofé","Avoir 500 trophées",()=>SV.tro>=500,200],
 ["k10","Kès ouvè","Ouvrir 10 kès",()=>(SV.kOpen||0)>=10,50],["fam","An fanmi","Jouer une partie avec quelqu'un",()=>!!(SV.bd&&SV.bd.fanmi),30]
];
function achScan(quiet){SV.ach=SV.ach||{};let n=0;ACH.forEach(([id,nm,,ok,r])=>{if(SV.ach[id])return;let v=false;try{v=ok()}catch(e){}if(!v)return;SV.ach[id]=1;SV.coins+=r;n++;if(!quiet)setTimeout(()=>toast("Siksè : "+nm+" · +"+r),1600+n*900)});if(n)save()}
function achModal(){SV.ach=SV.ach||{};const done=ACH.filter(a=>SV.ach[a[0]]).length;
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">SIKSÈ ${done}/${ACH.length}</span><ul class="achl">${ACH.map(([id,nm,d,,r])=>`<li class="${SV.ach[id]?"ok":""}"><b>${esc(nm)}</b><small>${esc(d)}</small><span>${SV.ach[id]?icon("check"):"+"+r}</span></li>`).join("")}</ul><div class="mact"><button class="b3" data-a="close">Fermer</button></div>`)}
