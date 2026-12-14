
/* ---------- personnages (images dans assets/c/) ---------- */
const CHARS=[
 {id:"papalolo",n:"Papa Lolo",c:"#e7d3a8",l:["Sé mwen ki chanpyon.","Ou ké aprann, ti moun.","Respè !","Bonda manman'w, ou pa sav jwé !","Rantré lakay ou, ti boug !"]},
 {id:"manginette",n:"Man Ginette",c:"#e86a74",l:["Ti manmay, fè atansyon !","Mwen ka véyé'w...","Alé lavé kò'w avan ou jwé épi mwen !","Fèmé bouch ou é jwé !"]},
 {id:"tontongaby",n:"Tonton Gaby",c:"#f5b700",l:["Woy ! Pran sa !","Domino sé lavi !","Bonda manman'w !","Kalot ka vini, ou tann ?"]},
 {id:"lucette",n:"Lucette",c:"#ff9a6b",l:["An nou wè...","Mwen pa pè'w.","Tchip !","Ou ka tranblé kon fèy bwa !"]},
 {id:"tijo",n:"Ti-Jo",c:"#5fd38e",l:["Ay, sa cho !","Gadé sa !","Mwen ka jwé vit !","Ou sé an kochon, ou pa konnèt !"]},
 {id:"fanfan",n:"Fanfan",c:"#6cc7e0",l:["Lanmè a bèl jodi a.","Pwason ka mòdé !","Hmm...","Alé péché, domino pa ta'w !"]},
 {id:"dede",n:"Dédé",c:"#f08a3c",l:["Ou fèmé ? Pa ankò !","Mi bèl kou !","Hé hé hé.","Bonda manman'w, sa ou fè la ?"]},
 {id:"rosette",n:"Madan Rosette",c:"#ee7fb5",l:["Kanaval pa fini !","Mwen la, mwen la !","Pa tjenbé rèd !","Ou ka ploré déja ?"]},
 {id:"simeon",n:"Mèt Siméon",c:"#d8c08a",l:["Kalkil, kalkil...","Mwen ka kontè tout.","Sé konsa.","Sé pa jé timoun, alé lékòl !"]},
 {id:"tipaul",n:"Ti-Paul",c:"#9fd36b",l:["Bèlè a ka sonnen !","Ou wè sa ?","An nou dansé !","Alé lavé kò'w, ou ka santi kochon !"]}
];
const CI=Object.fromEntries(CHARS.map((c,i)=>[c.n,i]));
const IMGERR=`onerror="if(!this.dataset.f){this.dataset.f=1;this.src=this.src.replace('.webp','.png')}else this.remove()"`;
const MB="https://mkzhmkzyipeqoehgynba.supabase.co/storage/v1/object/public/dp/m/";
const C3D=id=>"https://mkzhmkzyipeqoehgynba.supabase.co/storage/v1/object/public/dp/c3d/"+id+"_320.jpg";
const IMG3ERR=id=>`onerror="var f=+(this.dataset.f||0);this.dataset.f=f+1;if(f==0)this.src='${MB}assets/c/${id}.webp';else this.remove()"`;
const avHTML=(av,name,col)=>{const c=CHARS[av];return `<div class="ava" style="--ac:${c?c.c:okCol(col)}">${esc(ini(name||(c&&c.n)))}${c?`<img src="${C3D(c.id)}" alt="" loading="lazy" ${IMG3ERR(c.id)}>`:""}</div>`};
/* personnalité de jeu de chaque perso (voir Style dans engine.ts) */
const STYLE={papalolo:"kase",manginette:"prudan",tontongaby:"lou",lucette:"prudan",tijo:"flanbwayan",fanfan:"lou",dede:"kase",rosette:"prudan",simeon:"kase",tipaul:"flanbwayan"};
const STYLE_TXT={kase:"aime fermer le jeu",prudan:"garde la main",lou:"lâche ses gros dominos",flanbwayan:"sort ses doubles tôt"};
const LEVELS=[
{n:"Lakou Man Ginette",lieu:"Trois-Îlets",ai:[0,0],opp:["Man Ginette","Ti-Jo"],mode:"classic",prize:60,table:"vet"},
{n:"Lolo bò lanmè",lieu:"Sainte-Anne",ai:[0,1],opp:["Tonton Gaby","Lucette"],mode:"classic",prize:80,table:"plaj"},
{n:"Kaz Fanfan",lieu:"Le Carbet",ai:[1,1],opp:["Fanfan","Ti-Jo"],mode:"clash",prize:100,table:"kaz"},
{n:"Swaré bèlè",lieu:"Sainte-Marie",ai:[1,1],opp:["Ti-Paul","Lucette"],mode:"classic",prize:110,table:"bwa"},
{n:"Marché couvert",lieu:"Fort-de-France",ai:[1,2],opp:["Lucette","Dédé"],mode:"classic",prize:130,table:"mjon"},
{n:"Fête patronale",lieu:"Le François",ai:[2,1],opp:["Dédé","Mèt Siméon"],mode:"clash",prize:160,table:"mvet"},
{n:"Vidé kanaval",lieu:"Le Marin",ai:[2,2],opp:["Madan Rosette","Ti-Paul"],mode:"classic",prize:200,table:"mwouj"},
{n:"Gran tounwa",lieu:"Le Lamentin",ai:[3,2],opp:["Papa Lolo","Mèt Siméon"],mode:"clash",prize:300,table:"flmq"}
];
const SKINS=[{id:"ivwa",n:"Ivwa",p:0},{id:"bwa",n:"Bwa",p:150},{id:"lanme",n:"Lanmè",p:250},{id:"kann",n:"Kann",p:300},{id:"nak",n:"Nak",p:300},{id:"gwoka",n:"Gwoka",p:350},{id:"madras",n:"Madras",p:400},{id:"wonm",n:"Wonm vyé",p:450},{id:"nwe",n:"Nwè é lò",p:500},{id:"tembe",n:"Tembé",p:600},{id:"lo",n:"Lò",p:800}];
const SKV={ivwa:["#fbf6e6","#111","#d8ccb0"],bwa:["repeating-linear-gradient(100deg,#b07a45 0 6px,#a06c3a 6px 11px)","#fff6e0","#5e3a18"],lanme:["linear-gradient(160deg,#5fd0d6,#1d8fa0)","#fff","#0f6170"],nak:["linear-gradient(135deg,#f7fbff,#dfe8f4 45%,#f7eaf3)","#1f2d4a","#b8c4d6"],madras:["repeating-linear-gradient(0deg,transparent 0 9px,#d7263d66 9px 11px),repeating-linear-gradient(90deg,#f5c518 0 9px,#2f9e6366 9px 11px)","#1b1b1b","#9c2a1a"],nwe:["linear-gradient(160deg,#2a2a2a,#111)","#f5c518","#000"],lo:["linear-gradient(135deg,#fbe39a,#d4a437 55%,#f6d77a)","#3a2600","#9a7420"],
 kann:["repeating-linear-gradient(90deg,#8fc85a 0 7px,#6fae3d 7px 8px,#a6d86e 8px 14px),#8fc85a","#173d0b","#3f6e1f"],
 gwoka:["radial-gradient(circle at 50% 40%,#f2dfb7,#d9b77e)","#5a2d0c","#8a5a2a"],
 wonm:["linear-gradient(160deg,#e3a24a,#9c4f12)","#fff3d6","#6b300a"],
 tembe:["repeating-linear-gradient(45deg,#e8452c 0 5px,#f6c31d 5px 10px,#1f8a4c 10px 15px,#1d3f8f 15px 20px)","#fff","#111"]};
const MAD=(base,a,b)=>`linear-gradient(#0000002e,#0000002e),repeating-linear-gradient(90deg,transparent 0 18px,${a} 18px 22px,transparent 22px 34px,${b} 34px 40px,transparent 40px 52px,#ffffff55 52px 54px,transparent 54px 64px),repeating-linear-gradient(0deg,transparent 0 18px,${a} 18px 22px,transparent 22px 34px,${b} 34px 40px,transparent 40px 52px,#ffffff55 52px 54px,transparent 54px 64px),${base}`;
const svgBg=(svg,base)=>`linear-gradient(#00000038,#00000038),url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g,"%27")}') center/100% 100% no-repeat,${base}`;
const starPts=(cx,cy,R,r)=>{let p="";for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r:R;p+=(k?"L":"M")+(cx+q*Math.cos(a)).toFixed(1)+" "+(cy+q*Math.sin(a)).toFixed(1)}return p+"Z"};
const SV0="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 200' preserveAspectRatio='none'>";
const FLAG_MQ=SV0+"<rect width='300' height='100' fill='#009e49'/><rect y='100' width='300' height='100' fill='#111'/><path d='M0 0L150 100L0 200z' fill='#e4002b'/></svg>";
const FLAG_GF=SV0+"<path d='M0 0H300V200z' fill='#2c9a3a'/><path d='M0 0V200H300z' fill='#f2c500'/><path d='"+starPts(150,100,44,18)+"' fill='#d8232a'/></svg>";
const sunRays=(cx,cy)=>{let s="";for(let k=0;k<30;k++){const a=k*Math.PI/15,c=Math.cos(a),d=Math.sin(a);s+=`<path d='M${(cx+30*c).toFixed(1)} ${(cy+30*d).toFixed(1)}L${(cx+48*Math.cos(a-.06)).toFixed(1)} ${(cy+48*Math.sin(a-.06)).toFixed(1)}L${(cx+48*Math.cos(a+.06)).toFixed(1)} ${(cy+48*Math.sin(a+.06)).toFixed(1)}z' fill='#f6c400'/>`}return s};
const fleur=x=>`<g fill='#f6c400' transform='translate(${x} 25)'><path d='M0 -16C6 -8 6 0 0 8C-6 0 -6 -8 0 -16z'/><path d='M-3 2C-12 -8 -20 -2 -14 6C-10 2 -6 2 -3 4z'/><path d='M3 2C12 -8 20 -2 14 6C10 2 6 2 3 4z'/><rect x='-9' y='6' width='18' height='3'/></g>`;
const flagGP=base=>SV0+`<rect width='300' height='200' fill='${base}'/><rect width='300' height='50' fill='#1d3f9a'/>${fleur(80)}${fleur(150)}${fleur(220)}<circle cx='112' cy='128' r='28' fill='#f6c400'/>${sunRays(112,128)}<g fill='#2e9c3d'><rect x='196' y='68' width='9' height='118' rx='3'/><path d='M200 92C222 78 238 84 246 96C230 92 216 96 200 100z'/><path d='M200 120C178 108 164 112 156 124C172 120 186 124 200 128z'/><path d='M200 150C222 140 236 146 242 158C228 154 214 156 200 160z'/></g><g stroke='#1c6b26' stroke-width='2'><path d='M196 100H205M196 130H205M196 160H205'/></g></svg>`;
const TABLES=[{id:"vet",n:"Tapi wouj",p:0,bg:"radial-gradient(ellipse at 50% 40%,#b8504a,#8f3532 80%)"},{id:"tapi",n:"Tapi vè",p:100,bg:"radial-gradient(ellipse at 50% 40%,#2f8a5c,#145c3a 80%)"},{id:"bwa",n:"Tab bwa",p:150,bg:"repeating-linear-gradient(90deg,#7a4a26 0 38px,#6b3f1f 38px 40px,#84522c 40px 80px)"},{id:"kaz",n:"Kaz turquoise",p:200,bg:"repeating-linear-gradient(0deg,#2a9d9a 0 30px,#1f7f7c 30px 32px)"},{id:"lanme",n:"Lanmè Karayib",p:250,bg:"repeating-radial-gradient(ellipse at 50% 120%,#1aa3b8 0 26px,#1792a6 26px 30px),#1aa3b8"},{id:"sabnwe",n:"Sab nwè",p:250,bg:"radial-gradient(#ffffff14 1px,transparent 1.5px) 0 0/9px 9px,radial-gradient(ellipse at 50% 40%,#4a4a4a,#232323 85%)"},{id:"mwouj",n:"Madras wouj",p:300,bg:MAD("#b3261e","#f5c518aa","#1f7a4dbb")},{id:"mjon",n:"Madras jòn",p:300,bg:MAD("#e3a400","#b3261ebb","#1f7a4dbb")},{id:"mvet",n:"Madras vèt",p:300,bg:MAD("#1d6b44","#f5c518bb","#d7263dbb")},{id:"mgwa",n:"Madras Gwadloup",p:300,bg:MAD("#e8641b","#ffd23acc","#7a1f9acc")},{id:"plaj",n:"Sab plaj",p:350,bg:"linear-gradient(#ead29b,#d6b26a)"},{id:"tembe",n:"Tembé Lagwiyann",p:350,bg:"repeating-radial-gradient(circle at 0 0,#c8361f 0 10px,#f1b51c 10px 18px,#1e7c45 18px 26px,#1d3a7a 26px 34px)"},{id:"flmq",n:"Drapo Matinik",p:400,bg:svgBg(FLAG_MQ,"#111")},{id:"flgpn",n:"Drapo Gwadloup (nwè)",p:400,bg:svgBg(flagGP("#111"),"#111")},{id:"flgpr",n:"Drapo Gwadloup (wouj)",p:400,bg:svgBg(flagGP("#c8102e"),"#c8102e")},{id:"flgf",n:"Drapo Lagwiyann",p:400,bg:svgBg(FLAG_GF,"#2c9a3a")}];
/* verres posés sur la table */
const GSVG=(b)=>`<svg viewBox="0 0 60 80" width="100%" height="100%" aria-hidden="true">${b}</svg>`;
const GLASSES=[
 {id:"dlo",n:"Vè dlo",p:0,s:GSVG(`<path d="M12 18h36l-4 54H16z" fill="#dff4ff99" stroke="#fff" stroke-width="2"/><path d="M14 36h32l-3 34H17z" fill="#7cc8f0aa"/><rect x="22" y="40" width="9" height="9" rx="2" fill="#fffc"/><rect x="31" y="47" width="8" height="8" rx="2" fill="#fffb"/>`)},
 {id:"tipunch",n:"Ti-punch",p:150,s:GSVG(`<path d="M10 40h40l-3 32H13z" fill="#fff5" stroke="#fff" stroke-width="2"/><path d="M12 52h36l-2 18H14z" fill="#e6a23c"/><circle cx="40" cy="44" r="9" fill="#7dc142" stroke="#3f7d12" stroke-width="2"/><circle cx="40" cy="44" r="5" fill="#c8ec8f"/>`)},
 {id:"kafe",n:"Kafé péyi",p:150,s:GSVG(`<ellipse cx="30" cy="72" rx="24" ry="5" fill="#fff"/><path d="M12 42h32v14a16 14 0 0 1-32 0z" fill="#fff" stroke="#ddd" stroke-width="2"/><path d="M44 46h5a6 6 0 0 1 0 12h-6" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="28" cy="43" rx="15" ry="3" fill="#5a2d0c"/><path d="M22 34c-4-6 4-8 0-14M32 34c-4-6 4-8 0-14" stroke="#fff9" stroke-width="2" fill="none"/>`)},
 {id:"jiskann",n:"Jis kann",p:200,s:GSVG(`<path d="M15 14h30l-3 58H18z" fill="#fff5" stroke="#fff" stroke-width="2"/><path d="M16 26h28l-2 44H18z" fill="#d9e48a"/><rect x="36" y="2" width="6" height="56" rx="2" fill="#7bb33e" transform="rotate(12 39 30)"/>`)},
 {id:"planteur",n:"Planteur",p:250,s:GSVG(`<path d="M16 12h28l-3 60H19z" fill="#fff5" stroke="#fff" stroke-width="2"/><path d="M17 24h26l-2 46H19z" fill="url(#pl)"/><defs><linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb02e"/><stop offset="1" stop-color="#e2361f"/></linearGradient></defs><path d="M34 4l4 30" stroke="#e91e63" stroke-width="3"/><path d="M38 14a14 10 0 0 1 20-2z" fill="#29b6f6"/><path d="M14 18l8-8 4 8z" fill="#f6c31d"/>`)},
 {id:"biere",n:"Bouty bièr",p:250,s:GSVG(`<path d="M24 4h12v14c0 4 8 8 8 16v38H16V34c0-8 8-12 8-16z" fill="#2f7d32"/><rect x="18" y="42" width="24" height="16" rx="2" fill="#f6f1de"/><circle cx="30" cy="50" r="5" fill="#d7263d"/><rect x="23" y="2" width="14" height="5" rx="1" fill="#c9a23a"/>`)},
 {id:"koko",n:"Koko",p:300,s:GSVG(`<path d="M30 2l4 28" stroke="#ffeb3b" stroke-width="3"/><path d="M8 36a22 22 0 0 0 44 0z" fill="#7a4a24"/><ellipse cx="30" cy="36" rx="22" ry="6" fill="#fff8ea" stroke="#5a3418" stroke-width="2"/><path d="M14 52q8 6 16 0M30 58q8 6 16 0" stroke="#5a3418" stroke-width="2" fill="none"/>`)},
 {id:"kalbas",n:"Kalbas",p:350,s:GSVG(`<path d="M6 40a24 26 0 0 0 48 0z" fill="#b5873f"/><ellipse cx="30" cy="40" rx="24" ry="6" fill="#e9c98b" stroke="#7a5420" stroke-width="2"/><path d="M12 50l36 0M10 58l40 0" stroke="#7a5420" stroke-width="2"/><path d="M18 46l6 8 6-8 6 8 6-8" stroke="#3a2408" stroke-width="2" fill="none"/>`)},
 {id:"chanpay",n:"Chanpay",p:600,s:GSVG(`<path d="M22 6h16l-2 30a6 6 0 0 1-12 0z" fill="#fff4" stroke="#fff" stroke-width="2"/><path d="M23 14h14l-1.5 22a5 5 0 0 1-11 0z" fill="#f5d36b"/><rect x="29" y="40" width="2.5" height="26" fill="#fff"/><ellipse cx="30" cy="70" rx="11" ry="3" fill="#fff"/><circle cx="28" cy="24" r="1.5" fill="#fff"/><circle cx="32" cy="30" r="1.5" fill="#fff"/>`)},
 {id:"kouplo",n:"Koup an lò",p:900,s:GSVG(`<path d="M14 10h32v14a16 16 0 0 1-32 0z" fill="#f6c31d" stroke="#a36d00" stroke-width="2"/><path d="M14 14H6a8 8 0 0 0 8 12M46 14h8a8 8 0 0 1-8 12" fill="none" stroke="#f6c31d" stroke-width="4"/><rect x="26" y="40" width="8" height="14" fill="#e0a900"/><rect x="16" y="54" width="28" height="8" rx="2" fill="#7a3512"/><path d="M30 14l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#fff6c0"/>`)}
];
const MIS=[{id:"m",t:"Gagne 2 manches",g:2},{id:"d",t:"Pose 15 dominos",g:15},{id:"c",t:"Mets quelqu'un cochon",g:1},{id:"o",t:"Joue avec quelqu'un",g:1}];
const BADGES=[
{id:"first",n:"Premye domino",d:"Gagner ta première manche",r:20},
{id:"ferme",n:"Maître du fèmé",d:"Gagner une manche aux points",r:20},
{id:"cochon",n:"Premye kochon",d:"Mettre un adversaire cochon",r:30},
{id:"sans",n:"Twa-zéwo",d:"Gagner une partie 3 à 0",r:60},
{id:"fanmi",n:"An fanmi",d:"Jouer une partie avec quelqu'un",r:30},
{id:"kat",n:"Kat jwè",d:"Gagner une partie à 4",r:40},
{id:"ten",n:"Abitué",d:"Jouer 10 parties",r:50},
{id:"tables",n:"Kolèksyonè",d:"Avoir 4 tables",r:50},
{id:"vè",n:"Bwè an kou",d:"Avoir 3 verres",r:40},
{id:"champ",n:"Chanpyon péyi",d:"Gagner le Gran tounwa",r:200}
];
/* réactions animées : Noto Animated Emoji (Google, CC BY 4.0) */
const REAC=[["1f602","😂"],["1f525","🔥"],["1f624","😤"],["1f631","😱"],["1f44f","👏"],["1f437","🐷"]];
const REACU=c=>"https://fonts.gstatic.com/s/e/notoemoji/latest/"+c+"/512.webp";
const emoTxt=k=>k>=100?(REAC[k-100]?"§r"+(k-100):null):EMO[k];
const EMO=["Woy !","Pran sa !","Bèl kou !","Tchip !","Ou fèmé mwen !","Mèsi","Atansyon kò'w !","Domino sé lavi !","Bonda manman'w !","Alé lavé kò'w !","Kochon !","Fèmé bouch ou !"];
const VOXT={domino:"Domino !",boude:"Boudé !",feme:"Fèmé !",kochon:"Kochon ! Kochon !",pase:"Pasé !",zye:"Zyé !",chanje:"Chanjé !",annoujwe:"An nou jwé !",ougenyen:"Ou genyen !",seaw:"Sé tou aw !",bonda:"Bonda manman ou !",lave:"Alé lavé kò ou !"};
const FMTS={"3":{n:3,team:false},"4":{n:4,team:false},"2c2":{n:4,team:true}};
const fmtTxt=(f,fs)=>(f.team?"2 contre 2":f.n+" joueurs")+(fs==="nul"?" · fèmé sans compter":"");

/* ---------- sauvegarde ---------- */
const KEY="dominoPeyiApp1"/*DEV*/+(new URLSearchParams(location.search).get("alt")||"")/*END*/;
const rid=()=>([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const MS0=()=>({games:0,wins:0,mw:0,coch:0,cochd:0});
const DEF={mute:false,day:{},name:"",av:4,coins:150,tro:0,road:0,skins:["ivwa"],tables:["vet"],glasses:["dlo"],skin:"ivwa",table:"vet",glass:"dlo",career:0,done:[],track:"zouk",mvol:.5,svol:.8,vvol:.9,mmenu:"chante",vib:true,t3:true,p3:true,tuto:false,tips:[],ss:null,ks:[],hist:[],lyes:["lakou"],lye:"lakou",chars:[],voice:true,rank:true,speed:1,locale:"fr",bd:{},ms:{solo:MS0(),net:MS0(),hot:MS0()},fr:[],mis:{d:"",p:{},c:{}},welcomed:false,q:{mode:"classic",lv:"1",fmt:"3",fs:"pts"}};
/* transfert du profil depuis l'ancienne adresse (lovable.app) : …#import=<profil encodé> */
try{const m=location.hash.match(/^#import=([A-Za-z0-9_-]+)$/);if(m){const j=decodeURIComponent(escape(atob(m[1].replace(/-/g,"+").replace(/_/g,"/"))));const d=JSON.parse(j);const cur=JSON.parse(localStorage.getItem(KEY)||"null");
 if(d&&d.pid&&d.sec&&(!cur||!cur.welcomed||(cur.tro||0)+(cur.coins||0)<=(d.tro||0)+(d.coins||0)))localStorage.setItem(KEY,JSON.stringify(d));history.replaceState(null,"",location.pathname+location.search)}}catch(e){}
let SV=JSON.parse(JSON.stringify(DEF));
try{const r=JSON.parse(localStorage.getItem(KEY)||"null");if(r){SV=Object.assign(JSON.parse(JSON.stringify(DEF)),r,{bd:r.bd||{}});
 if(!r.ms){SV.ms={solo:Object.assign(MS0(),r.st||{}),net:MS0(),hot:MS0()}}else SV.ms={solo:Object.assign(MS0(),r.ms.solo),net:Object.assign(MS0(),r.ms.net),hot:Object.assign(MS0(),r.ms.hot)};
 delete SV.st;delete SV.kont;if(!Array.isArray(SV.glasses))SV.glasses=["dlo"];if(!SV.q)SV.q=DEF.q;if(!Array.isArray(SV.fr))SV.fr=[]}}catch(e){}
if(!SV.pid){SV.pid=rid();SV.sec=rhex(24)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}if(typeof bkSched==="function")bkSched()};save();
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const myName=()=>SV.name||"Joueur";
const totGames=()=>SV.ms.solo.games+SV.ms.net.games+SV.ms.hot.games;
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function misCheck(){if(SV.mis.d!==today())SV.mis={d:today(),p:{},c:{}}}
function misAdd(id,n=1){misCheck();SV.mis.p[id]=(SV.mis.p[id]||0)+n;const m=MIS.find(x=>x.id===id);if(!SV.mis.c[id]&&SV.mis.p[id]>=m.g){SV.mis.c[id]=1;SV.coins+=30;toast("Misyon fini : "+m.t+" · +30")}save()}
function badge(id){if(SV.bd[id])return;const t=BADGES.find(x=>x.id===id);if(!t)return;SV.bd[id]=1;SV.coins+=t.r;save();setTimeout(()=>toast("Badj : "+t.n+" · +"+t.r),1300)}
const ROAD=40,roadGift=k=>100+25*Math.min(k,8);
function addTro(d){SV.tro=Math.max(0,SV.tro+d);while(SV.tro>=(SV.road+1)*ROAD){const g=roadGift(SV.road);SV.road++;SV.coins+=g;setTimeout(()=>{toast("Déblocage ! +"+g+" pièces");SFX.win()},1800)}save()}

/* ---------- Supabase (classement + en ligne) ---------- */
const SB_URL="https://mkzhmkzyipeqoehgynba.supabase.co",SB_KEY="sb_publishable_n6ssYI_BImzPyqOOM1tVGA_ESMWkyJj";
let sb=null;
function getSb(){if(sb)return sb;if(window.supabase&&window.supabase.createClient){try{sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{params:{eventsPerSecond:20}}})}catch(e){sb=null}}return sb}
let syncT=0;
function syncPlayer(){clearTimeout(syncT);syncT=setTimeout(()=>{const c=getSb();if(!c||!SV.name||!SV.rank)return;const m=SV.ms,g=m.solo.games+m.net.games+m.hot.games,w=m.solo.wins+m.net.wins+m.hot.wins;
 c.rpc("save_player",{p_id:SV.pid,p_secret:SV.sec,p_name:SV.name,p_color:CHARS[SV.av]?CHARS[SV.av].c:"#f5b700",p_avatar:SV.av,p_trophies:SV.tro,p_games:g,p_wins:w}).then(r=>{if(r.error)console.warn(r.error.message)},()=>{})},800)}
async function unpublish(){if(!await waitSb(5000))return false;try{const r=await getSb().rpc("delete_player",{p_id:SV.pid,p_secret:SV.sec});return !r.error}catch(e){return false}}
function addFriend(pid){if(!pid||pid===SV.pid||SV.fr.includes(pid))return;SV.fr.push(pid);if(SV.fr.length>60)SV.fr.shift();save();if(typeof pushAllow==="function")pushAllow()}
