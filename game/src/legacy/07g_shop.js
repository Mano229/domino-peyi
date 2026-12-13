/* ---------- boutique pro : lieux, tapis, dominos, bwason, pèsonaj ----------
   Illustrations des lieux et des nouveaux persos générées pour le jeu (originales) ;
   les boissons sont dessinées en vectoriel pour rester nettes à toutes les tailles. */
const ART=MB.replace(/m\/$/,"");
const LYE=[
 {id:"lakou",n:"Lakou Grann",p:0,img:"bg/lakou.jpg",d:"La cour de grand-mère, à l'ombre du pied à pain, les poules autour."},
 {id:"plaj",n:"Ans lanmè",p:400,img:"bg/plaj.jpg",d:"Le sable blanc, les yoles tirées sur la plage et le carbet en paille."},
 {id:"mache",n:"Gran mache",p:700,img:"bg/mache.jpg",d:"Le marché couvert : épices, fruits, punchs maison et parasols madras."},
 {id:"distilri",n:"Distilri",p:900,soon:1,d:"La cour de la vieille distillerie, entre les fûts et la canne coupée."},
 {id:"veranda",n:"Lavéranda lannuit",p:900,soon:1,d:"La véranda éclairée, les lucioles et la lune sur les cocotiers."},
 {id:"kanaval",n:"Vidé kanaval",p:1200,soon:1,d:"La rue en fête, les masques, les tambours et les confettis."},
 {id:"ponton",n:"Ponton pèchè",p:1200,soon:1,d:"Le ponton au lever du soleil, les gommiers amarrés."},
 {id:"mon",n:"Mòn an nyaj",p:1500,soon:1,d:"La forêt tropicale au pied du volcan, dans la brume."},
 {id:"vila",n:"Vila lò",p:2500,soon:1,d:"La terrasse de la villa et sa piscine face au coucher de soleil."}];
const LYEURL=x=>x.img?ART+x.img:null;
/* nouveaux persos à débloquer */
const CHARS_FREE=10;
CHARS.push(
 {id:"tatie",n:"Tatie Sully",c:"#ff9a3c",p:600,d:"Marchande au grand marché, elle connaît le prix de tout… et tes dominos aussi.",l:["Twa pou dé zéro !","Mwen ka vann, ou ka pèd.","Ou pa ka trapé mwen.","Ti pri pou an ti jwè !"]},
 {id:"sonson",n:"Kapitèn Sonson",c:"#4fb3d9",p:900,d:"Pêcheur depuis cinquante ans, il sent le domino comme il sent le poisson.",l:["Lanmè ka chanté, mwen ka ganyen !","Ou sé an ti pwason !","Mwen ka lagé zen-la.","Pa fè lanmè vin move !"]});
CHARS.forEach((c,i)=>{CI[c.n]=i});
VSET.push(["f1",1.03],["h1",.84]);
const charOwned=i=>i<CHARS_FREE||(SV.chars||[]).includes(CHARS[i].id);

/* ---------- boissons en vectoriel : verre, liquide, reflets, garniture ---------- */
let GID=0;
function drink(o){
 const u="d"+(GID++),L=o.liq||["#f6c453","#d9801c"];
 const glass=`<linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient><linearGradient id="${u}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L[0]}"/><stop offset="1" stop-color="${L[1]}"/></linearGradient>`;
 const shadow=`<ellipse cx="50" cy="114" rx="${o.sw||30}" ry="5" fill="#0004"/>`;
 return `<svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true"><defs>${glass}${o.defs?o.defs(u):""}</defs>${shadow}${o.body(u)}</svg>`;
}
const drop=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.3}" fill="#fff" opacity=".55"/>`;
const DRINK_ART={
 dlo:()=>drink({liq:["#bfe8ff","#7cc8f0"],body:u=>`<path d="M24 22h52l-6 86H30z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M27 46h46l-4.5 60H31.5z" fill="url(#${u}l)" opacity=".8"/><rect x="36" y="52" width="12" height="12" rx="3" fill="#fff" opacity=".7" transform="rotate(-12 42 58)"/><rect x="52" y="62" width="11" height="11" rx="3" fill="#fff" opacity=".6" transform="rotate(14 57 67)"/><circle cx="66" cy="44" r="11" fill="#9bd14f" stroke="#5a8f1c" stroke-width="2"/><path d="M66 33v22M55 44h22" stroke="#e8f7c8" stroke-width="1.5"/><ellipse cx="50" cy="22" rx="26" ry="4" fill="none" stroke="#fff" stroke-width="2"/>${drop(33,80,1.6)}${drop(68,92,1.3)}`}),
 tipunch:()=>drink({liq:["#f3b54a","#b9650f"],sw:28,body:u=>`<path d="M22 52h56l-4 56H26z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M24 74h52l-2.5 32H26.5z" fill="url(#${u}l)"/><path d="M26 102h48v6H26z" fill="#fff8e0" opacity=".7"/><path d="M60 56a12 12 0 0 1 14 14l-14-2z" fill="#8fd13f" stroke="#4f8a19" stroke-width="2"/><path d="M38 60l20 38" stroke="#7a4a24" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="52" rx="28" ry="4" fill="none" stroke="#fff" stroke-width="2"/>${drop(30,90,1.4)}`}),
 kafe:()=>drink({liq:["#6b3a1e","#3a1f0e"],sw:34,body:u=>`<ellipse cx="50" cy="106" rx="36" ry="7" fill="#fff" stroke="#e5d6bd" stroke-width="2"/><path d="M24 58h48v20a24 22 0 0 1-48 0z" fill="#fffaf0" stroke="#e5d6bd" stroke-width="2"/><path d="M72 64h7a9 9 0 0 1 0 18h-8" fill="none" stroke="#fffaf0" stroke-width="5"/><path d="M72 64h7a9 9 0 0 1 0 18h-8" fill="none" stroke="#e5d6bd" stroke-width="1.5"/><ellipse cx="48" cy="59" rx="22" ry="4.5" fill="url(#${u}l)"/><path d="M27 62c4 10 12 14 21 14" stroke="#e8c25a" stroke-width="3" fill="none"/><path d="M40 46c-4-6 4-8 0-14M52 46c-4-6 4-8 0-14" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`}),
 jiskann:()=>drink({liq:["#e9f0a2","#b6c94a"],body:u=>`<path d="M28 16h44l-5 92H33z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M30.5 32h39l-4 74h-31z" fill="url(#${u}l)" opacity=".9"/><path d="M58 4l6 0-4 66h-4z" fill="#7cb342" stroke="#3f6b1a" stroke-width="1.5"/><path d="M57 18h7M56.6 30h7M56 42h7" stroke="#3f6b1a" stroke-width="1.5"/><ellipse cx="50" cy="16" rx="22" ry="3.5" fill="none" stroke="#fff" stroke-width="2"/>${drop(36,70,1.5)}${drop(62,86,1.3)}`}),
 planteur:()=>drink({defs:u=>`<linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23a"/><stop offset=".5" stop-color="#ff8a2a"/><stop offset="1" stop-color="#d7263d"/></linearGradient>`,body:u=>`<path d="M30 14h40l-4 94H34z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M32.4 28h35.2l-3.4 78H35.8z" fill="url(#${u}p)"/><circle cx="70" cy="20" r="12" fill="#ffb347" stroke="#c46a0a" stroke-width="2"/><path d="M70 8v24M58 20h24M61.5 11.5l17 17M61.5 28.5l17-17" stroke="#ffe0a8" stroke-width="1.3"/><path d="M40 2l10 50" stroke="#e04f7a" stroke-width="3" stroke-linecap="round"/><path d="M28 18c-8-8-2-16 6-12" fill="#3fae5a" stroke="#1f7a3a" stroke-width="1.5"/><ellipse cx="50" cy="14" rx="20" ry="3.5" fill="none" stroke="#fff" stroke-width="2"/>`}),
 biere:()=>drink({liq:["#ffd666","#e39a13"],body:u=>`<path d="M26 30h44l-3 78H29z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M28 42h40l-2.6 64H30.6z" fill="url(#${u}l)"/><path d="M70 46h8a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-9" fill="none" stroke="#ffffffcc" stroke-width="4"/><path d="M24 34c0-12 10-10 12-8 3-8 15-8 17 0 4-6 16-4 15 6 6 0 8 8 2 10H26c-4 0-6-4-2-8z" fill="#fffdf4" stroke="#efe2c2" stroke-width="1.5"/><circle cx="40" cy="72" r="1.6" fill="#fff9"/><circle cx="52" cy="86" r="1.3" fill="#fff9"/><circle cx="46" cy="60" r="1.1" fill="#fff9"/>${drop(32,96,1.4)}`}),
 koko:()=>drink({sw:34,body:u=>`<path d="M14 62a36 40 0 0 0 72 0z" fill="#6b3a1e"/><path d="M14 62a36 40 0 0 0 72 0" fill="none" stroke="#3a1f0e" stroke-width="2"/><path d="M22 74c10 4 46 4 56 0M26 88c10 4 38 4 48 0" stroke="#8a5530" stroke-width="2" fill="none" opacity=".7"/><ellipse cx="50" cy="62" rx="36" ry="9" fill="#fffaf0" stroke="#3a1f0e" stroke-width="2"/><ellipse cx="50" cy="62" rx="28" ry="6" fill="#f1ead8"/><path d="M58 10l-6 52" stroke="#ff5a8a" stroke-width="4" stroke-linecap="round"/><path d="M58 10l-6 52" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 4"/><path d="M30 52c-10-14 4-22 12-12" fill="#e04f7a" stroke="#a5284c" stroke-width="1.5"/>`}),
 kalbas:()=>drink({sw:36,body:u=>`<path d="M12 60a38 34 0 0 0 76 0z" fill="#b5873f"/><path d="M12 60a38 34 0 0 0 76 0" fill="none" stroke="#6b4513" stroke-width="2"/><path d="M20 72q30 10 60 0M26 84q24 8 48 0" stroke="#7a5420" stroke-width="2.5" fill="none"/><path d="M30 76l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4" stroke="#3a1f0e" stroke-width="1.5" fill="none"/><ellipse cx="50" cy="60" rx="38" ry="8" fill="#e9c98b" stroke="#6b4513" stroke-width="2"/><ellipse cx="50" cy="60" rx="30" ry="5.5" fill="url(#${u}l)"/>`}),
 chanpay:()=>drink({liq:["#fbe7a1","#e8c05a"],sw:22,body:u=>`<path d="M34 8h32l-3 38a13 13 0 0 1-26 0z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M35.5 18h29l-2.4 27a11 11 0 0 1-24.2 0z" fill="url(#${u}l)"/><path d="M48.5 58h3v40h-3z" fill="#ffffffcc"/><ellipse cx="50" cy="104" rx="18" ry="5" fill="#ffffff55" stroke="#ffffffcc" stroke-width="2"/><circle cx="46" cy="36" r="1.4" fill="#fff"/><circle cx="54" cy="28" r="1.2" fill="#fff"/><circle cx="50" cy="40" r="1" fill="#fff"/><circle cx="52" cy="22" r="1" fill="#fff"/><ellipse cx="50" cy="8" rx="16" ry="3" fill="none" stroke="#fff" stroke-width="2"/>`}),
 kouplo:()=>drink({sw:30,defs:u=>`<linearGradient id="${u}o" x1="0" x2="1"><stop offset="0" stop-color="#a36d00"/><stop offset=".35" stop-color="#ffe07a"/><stop offset=".6" stop-color="#f6c31d"/><stop offset="1" stop-color="#8a5a00"/></linearGradient>`,body:u=>`<path d="M24 14h52v24a26 26 0 0 1-52 0z" fill="url(#${u}o)" stroke="#6b4500" stroke-width="2"/><path d="M24 20H12a12 12 0 0 0 12 20M76 20h12a12 12 0 0 1-12 20" fill="none" stroke="url(#${u}o)" stroke-width="5"/><path d="M45 62h10v18H45z" fill="url(#${u}o)" stroke="#6b4500" stroke-width="1.5"/><path d="M32 80h36l4 14H28z" fill="url(#${u}o)" stroke="#6b4500" stroke-width="2"/><rect x="24" y="94" width="52" height="12" rx="3" fill="#3a1f0e"/><path d="M42 30l8-8 8 8-8 8z" fill="#c62e26" stroke="#7a1a10" stroke-width="1.5"/><path d="M30 18c2 14 6 22 14 26" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`}),
 /* nouvelles boissons */
 mara:()=>drink({liq:["#ffd84a","#f28c12"],body:u=>`<path d="M26 22h48l-5 86H31z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M28.5 36h43l-4.2 70h-34.6z" fill="url(#${u}l)"/><circle cx="40" cy="60" r="2.2" fill="#3a1f0e" opacity=".55"/><circle cx="56" cy="74" r="2" fill="#3a1f0e" opacity=".55"/><circle cx="47" cy="88" r="2" fill="#3a1f0e" opacity=".55"/><path d="M58 22a14 14 0 1 1 22 12" fill="#7b2d6b" stroke="#4a1640" stroke-width="2"/><path d="M62 26a9 9 0 0 1 14 6" fill="#ffd84a"/><ellipse cx="50" cy="22" rx="24" ry="4" fill="none" stroke="#fff" stroke-width="2"/>${drop(34,94,1.4)}`}),
 chodo:()=>drink({liq:["#fff4d6","#f1d79a"],sw:30,body:u=>`<path d="M26 34h48l-4 74H30z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M28 40h44l-3.8 66H31.8z" fill="url(#${u}l)"/><ellipse cx="50" cy="40" rx="22" ry="4" fill="#fff9ec"/><circle cx="44" cy="40" r="1.2" fill="#a0612a"/><circle cx="52" cy="39" r="1" fill="#a0612a"/><circle cx="57" cy="41" r="1.1" fill="#a0612a"/><path d="M62 8l-10 40" stroke="#8a4f22" stroke-width="5" stroke-linecap="round"/><path d="M66 9l-10 40" stroke="#a96a34" stroke-width="3" stroke-linecap="round"/><path d="M40 28c-4-6 4-8 0-14" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`}),
 shrubb:()=>drink({liq:["#ffb04a","#c4560f"],sw:22,body:u=>`<path d="M30 44h40l-6 30a14 14 0 0 1-28 0z" fill="url(#${u}g)" stroke="#ffffffcc" stroke-width="2"/><path d="M32 52h36l-5 21a12 12 0 0 1-26 0z" fill="url(#${u}l)"/><path d="M48 86h4v14h-4z" fill="#ffffffcc"/><ellipse cx="50" cy="104" rx="16" ry="4.5" fill="#ffffff55" stroke="#ffffffcc" stroke-width="2"/><path d="M60 40a10 10 0 0 1 16 10" fill="#ff9a2a" stroke="#c4560f" stroke-width="2"/><path d="M28 40c6-10 14-8 16-2" fill="none" stroke="#ff9a2a" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="44" rx="20" ry="3.5" fill="none" stroke="#fff" stroke-width="2"/>`}),
 sobe:()=>drink({sw:28,body:u=>`<path d="M30 60h40l-6 40H36z" fill="#b5d6e8" stroke="#ffffffcc" stroke-width="2"/><path d="M38 100h24v8H38z" fill="#8fb4c8"/><path d="M28 60c0-30 44-30 44 0z" fill="#fffaf0" stroke="#e8dcc0" stroke-width="2"/><path d="M34 52c4-8 10-10 16-10M48 46c6-6 14-4 18 2" stroke="#efe2c2" stroke-width="2" fill="none"/><circle cx="58" cy="32" r="6" fill="#d7263d"/><path d="M58 26c2-6 6-8 8-8" stroke="#2e9e45" stroke-width="2" fill="none"/><path d="M36 40c-2 6 0 12 4 16" stroke="#e3c27a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="40" cy="48" r="1.4" fill="#a0612a"/><circle cx="62" cy="50" r="1.2" fill="#a0612a"/>`})};
/* catalogue des boissons : on garde les mêmes identifiants pour ceux qui les ont déjà */
const DRINK_NEW=[{id:"mara",n:"Jis marakoudja",p:200},{id:"chodo",n:"Chodo",p:250},{id:"shrubb",n:"Shrubb",p:350},{id:"sobe",n:"Sòbè koko",p:400}];
DRINK_NEW.forEach(x=>{if(!GLASSES.some(g=>g.id===x.id))GLASSES.push(x)});
GLASSES.forEach(g=>{if(DRINK_ART[g.id])g.s=DRINK_ART[g.id]()});
GLASSES.sort((a,b)=>a.p-b.p);
const DRINK_D={dlo:"Un grand verre d'eau fraîche, glaçons et citron vert.",tipunch:"Le classique : rhum, citron vert et sucre de canne.",kafe:"Petit café péyi bien serré.",jiskann:"Jus de canne pressé du matin.",planteur:"Rhum, jus de fruits et une pointe de muscade.",biere:"Une bière bien fraîche, la mousse qui déborde.",koko:"Une noix de coco fraîche avec sa paille.",kalbas:"La calebasse gravée, comme chez les anciens.",chanpay:"Pour fêter une victoire.",kouplo:"La coupe des champions. Rien que ça.",mara:"Jus de maracudja, sucré-acidulé.",chodo:"Le chodo des communions, vanille et cannelle.",shrubb:"La liqueur d'écorces d'orange des fêtes de fin d'année.",sobe:"Sorbet coco tourné à la main."};

/* ---------- rareté ---------- */
const RAR=[{n:"Kouran",c:"#6aa84f"},{n:"Ra",c:"#2f8fd8"},{n:"Ékstra",c:"#9b59d0"},{n:"Lèjand",c:"#e0a800"}];
const rarOf=p=>p<=150?0:p<=350?1:p<=900?2:3;

/* ---------- catégories ---------- */
const SHOPC={
 ly:{lab:"Lyé",arr:()=>LYE,own:()=>SV.lyes,cur:()=>SV.lye,set:id=>SV.lye=id},
 tb:{lab:"Tapi",arr:()=>TABLES,own:()=>SV.tables,cur:()=>SV.table,set:id=>SV.table=id},
 sk:{lab:"Domino",arr:()=>SKINS,own:()=>SV.skins,cur:()=>SV.skin,set:id=>SV.skin=id},
 vr:{lab:"Bwason",arr:()=>GLASSES,own:()=>SV.glasses,cur:()=>SV.glass,set:id=>SV.glass=id},
 ps:{lab:"Pèsonaj",arr:()=>CHARS.map((c,i)=>Object.assign({},c,{i,p:c.p||0})).filter(c=>c.i>=CHARS_FREE),own:()=>SV.chars,cur:()=>CHARS[SV.av]&&CHARS[SV.av].id,set:id=>{SV.av=CHARS.findIndex(c=>c.id===id);syncPlayer()}}};
function itemPV(cat,x,big){
 if(cat==="ly")return x.img?`<div class="spv ly" style="background-image:url(${LYEURL(x)})"></div>`:`<div class="spv ly soon"><span>${icon("sparkle")}Bientôt</span></div>`;
 if(cat==="tb")return `<div class="spv tb" style="background:${x.bg}">${tileAB(4,1,0)}${tileAB(5,5,1)}</div>`;
 if(cat==="sk"){const k=SKV[x.id];return `<div class="spv sk" style="--tilebg:${k[0]};--pip:${k[1]};--line:${k[2]}">${tileAB(6,6,1)}${tileAB(3,5,1)}${big?tileAB(2,4,1):""}</div>`}
 if(cat==="vr")return `<div class="spv vr">${x.s}</div>`;
 return `<div class="spv ps" style="--ac:${x.c}"><img src="${C3D(x.id)}" alt="" loading="lazy"></div>`;
}
/* offre du jour : un objet pas encore à toi, −30 % */
function dailyOffer(){
 const d=new Date(),seed=d.getFullYear()*372+d.getMonth()*31+d.getDate(),pool=[];
 Object.keys(SHOPC).forEach(c=>{const C=SHOPC[c],own=C.own()||[];C.arr().forEach(x=>{if(x.p>0&&!x.soon&&!own.includes(x.id))pool.push([c,x])})});
 if(!pool.length)return null;const [c,x]=pool[seed%pool.length];return{c,x,p:Math.round(x.p*.7/10)*10};
}
const priceOf=(c,x)=>{const o=dailyOffer(),d=o&&o.c===c&&o.x.id===x.id?o.p:x.p,w=weekPrice(c,x.id);return w!=null?Math.min(d,w):d};

function shopRender(){
 const C=SHOPC[shopTab]||SHOPC.ly,own=C.own()||[],cur=C.cur(),o=dailyOffer();
 const offer=o?`<button class="offer" data-c="${o.c}" data-id="${o.x.id}"><span class="otag">Lòfè jodi a · −30 %</span>${itemPV(o.c,o.x)}<b>${esc(o.x.n)}</b><span class="oprice"><s>${o.x.p}</s> <span class="coin sm"></span> ${o.p}</span></button>`:"";
 const cards=C.arr().map(x=>{const has=x.p===0||own.includes(x.id),on=cur===x.id,r=RAR[rarOf(x.p)],pr=priceOf(shopTab,x);
  return `<button class="sit${on?" on":""}${x.soon?" soon":""}" data-c="${shopTab}" data-id="${x.id}" style="--rc:${r.c}" aria-label="${esc(x.n)}${on?", équipé":has?", à toi":""}">${itemPV(shopTab,x)}<span class="rar">${RAR_SHAPE[rarOf(x.p)]} ${r.n}</span><b>${esc(x.n)}</b><span class="st">${x.soon?"Bientôt":on?"Équipé":has?"À toi":`<span class="coin sm"></span> ${pr}`}</span></button>`}).join("");
 setH($("#shopItems"),weekH()+offer+`<div class="sgrid">${cards}</div>`);
}
/* fiche d'un objet : grand aperçu, description, acheter ou équiper */
function shopOpen(c,id){
 const C=SHOPC[c],x=C.arr().find(z=>z.id===id);if(!x)return;
 const own=C.own()||[],has=x.p===0||own.includes(id),on=C.cur()===id,r=RAR[rarOf(x.p)],pr=priceOf(c,x);
 const d=x.d||DRINK_D[x.id]||(c==="tb"?"Un tapis pour ta table de jeu.":c==="sk"?"Un jeu de dominos à ton style.":"");
 const btn=x.soon?`<p class="note">Cette illustration arrive dans une prochaine mise à jour.</p>`:on?`<button class="b3 g" data-a="close">Déjà équipé</button>`:has?`<button class="b3 bl" data-a="equip" data-c="${c}" data-id="${id}">Équiper</button>`:`<button class="b3" data-a="buy" data-c="${c}" data-id="${id}"><span class="coin sm"></span> Acheter ${pr}</button><button class="b3 bl sm" data-a="wish" data-c="${c}" data-id="${id}" aria-pressed="${wished(c,id)}">${icon("heart")} ${wished(c,id)?"Dans tes envies":"Envie"}</button>`;
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">${esc(SHOPC[c].lab).toUpperCase()}</span><div class="sfiche" style="--rc:${r.c}">${itemPV(c,x,true)}<div class="sinfo"><span class="rar">${RAR_SHAPE[rarOf(x.p)]} ${r.n}</span><h2>${esc(x.n)}</h2><p>${esc(d)}</p>${c==="ps"&&x.l?`<p class="quote">« ${esc(x.l[0])} »</p>`:""}</div></div><div class="mact">${btn}<button class="b3 g sm" data-a="close">Retour</button></div>`);
}
function shopBuy(c,id){
 const C=SHOPC[c],x=C.arr().find(z=>z.id===id);if(!x||x.soon)return;const own=C.own(),pr=priceOf(c,x);
 if(!own.includes(id)&&x.p>0){if(SV.coins<pr){toast("Il te manque "+(pr-SV.coins)+" pièces");SFX.lose();return}SV.coins-=pr;own.push(id);SFX.coins();boom("win");
  if(SV.tables.length>=4)badge("tables");if(SV.glasses.length>=3)badge("vè")}
 C.set(id);save();closeModal();refresh();lyeApply();toast(x.n+(own.includes(id)?" équipé !":""));
}
/* le lieu choisi devient le décor du jeu */
function lyeApply(){const x=LYE.find(l=>l.id===SV.lye)||LYE[0],u=LYEURL(x);if(!u)return;const im=new Image();im.onload=()=>{$("#bg").style.setProperty("--bgi",`url(${u})`);$("#bg").classList.add("img")};im.src=u}
