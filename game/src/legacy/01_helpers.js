const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PIP={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const PIPH={2:[2,6],3:[2,4,6],6:[0,1,2,6,7,8]};
const half=(n,hz)=>{const p=(hz&&PIPH[n])||PIP[n]||[];let s="";for(let i=0;i<9;i++)s+=p.includes(i)?'<span class="p"></span>':"<span></span>";return '<i class="h" data-n="'+n+'">'+s+"</i>"};
const tileAB=(a,b,v,ex="",st="")=>`<div class="t${v?" v":""}${ex}" ${st}>${half(a,!v)}${half(b,!v)}</div>`;
const tileH=(id,v)=>tileAB(T(id)[0],T(id)[1],v);
const ini=n=>String(n||"?").split(/[\s-]+/).filter(Boolean).map(w=>w[0]).join("").slice(0,2).toUpperCase();
const stars=w=>`<span class="stars">${[0,1,2].map(k=>`<i class="${k<w?"f":""}"></i>`).join("")}</span>`;
const okCol=c=>/^#[0-9a-f]{6}$/i.test(c)?c:"#f5b700";

/* icônes de la charte dans le HTML statique : <span data-ic="nom"></span> */
const fillIcons=(root=document)=>root.querySelectorAll("[data-ic]").forEach(e=>{e.outerHTML=icon(e.dataset.ic)});
