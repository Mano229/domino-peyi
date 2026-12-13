const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PIP={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8],7:[0,2,3,4,5,6,8],8:[0,1,2,3,5,6,7,8],9:[0,1,2,3,4,5,6,7,8]};
const PIPH={2:[2,6],3:[2,4,6],6:[0,1,2,6,7,8],7:[0,1,2,4,6,7,8]};
const half=(n,hz)=>{const p=(hz&&PIPH[n])||PIP[n]||[];let s="";for(let i=0;i<9;i++)s+=p.includes(i)?'<span class="p"></span>':"<span></span>";return '<i class="h" data-n="'+n+'">'+s+"</i>"};
const tileAB=(a,b,v,ex="",st="")=>`<div class="t${v?" v":""}${ex}" ${st}>${half(a,!v)}${half(b,!v)}</div>`;
const tileH=(id,v)=>tileAB(T(id)[0],T(id)[1],v);
const ini=n=>String(n||"?").split(/[\s-]+/).filter(Boolean).map(w=>w[0]).join("").slice(0,2).toUpperCase();
/* score d'un joueur : étoiles pour les manches, nombre pour les parties aux points (règles des îles) */
const scoreH=(S,w)=>S&&S.pm?`<span class="stars ptsc">${w}<small>/${S.target}</small></span>`:S&&(S.target||3)!==3?`<span class="stars">${Array.from({length:S.target},(_,k)=>`<i class="${k<w?"f":""}"></i>`).join("")}</span>`:stars(w);
const stars=w=>`<span class="stars">${[0,1,2].map(k=>`<i class="${k<w?"f":""}"></i>`).join("")}</span>`;
const okCol=c=>/^#[0-9a-f]{6}$/i.test(c)?c:"#f5b700";

/* icônes de la charte dans le HTML statique : <span data-ic="nom"></span> */
const fillIcons=(root=document)=>root.querySelectorAll("[data-ic]").forEach(e=>{e.outerHTML=icon(e.dataset.ic)});
