/* ---------- Défi jodi-a : la même donne pour tout le monde, chaque jour ---------- */
/* Hors ligne, le score reste sur l'appareil. Le recalcul côté serveur viendra avec la table Supabase. */
const dayKey=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const daySeed=k=>{let h=2166136261;for(const c of "dp-day-"+k)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)||1};
/* les 3 adversaires du jour, tirés de la date : identiques pour tous */
function dayRivals(k){const r=seeded(daySeed(k)^0x5bd1e995),pool=CHARS.slice(),out=[];while(out.length<3&&pool.length)out.push(pool.splice((r()*pool.length)|0,1)[0]);return out}
const dayRec=()=>{const d=SV.day||{};return d.k===dayKey()?d:{k:dayKey(),tries:0,best:null,streak:d.k&&d.ok&&(Date.parse(dayKey())-Date.parse(d.k)<=864e5*1.5)?(d.streak||0):0}};
function dailyCard(){const el=$("#dayTxt");if(!el)return;const d=dayRec();el.textContent=d.best?("Ton score : "+d.best.pts+(d.best.win?" · gagné":"")):"Même donne pour tous · "+dayRivals(dayKey()).map(c=>c.n).join(", ")}
function dailyOpen(){
 const k=dayKey(),d=dayRec(),rv=dayRivals(k);
 modal('<span class="sign c ol lil" style="--o:#5a2a0a">DÉFI JODI-A</span><p style="text-align:center;margin:10px 0">Aujourd\'hui, tout le monde reçoit <b>les mêmes dominos</b> contre '+rv.map(c=>c.n).join(", ")+'. 4 joueurs, chacun pour soi, ordis forts.</p>'+(d.best?'<p style="text-align:center">Ton meilleur score du jour : <b>'+d.best.pts+'</b>'+(d.best.win?" (gagné)":"")+' · '+d.tries+' essai'+(d.tries>1?"s":"")+'</p>':'')+(d.streak?'<p style="text-align:center">Série : '+d.streak+' jour'+(d.streak>1?"s":"")+' de suite</p>':'')+'<div class="mact"><button class="b3 g sm" data-a="close">Plus tard</button><button class="b3" data-a="dayGo">Jouer le défi</button></div>');
}
function dailyStart(){
 closeModal();const k=dayKey(),rv=dayRivals(k);
 SV.day=Object.assign(dayRec(),{tries:dayRec().tries+1});save();
 startGame("solo",[mySeatObj()].concat(rv.map(c=>({n:c.n,k:"ai",lv:2,av:CI[c.n],p:null}))),"classic",null,null,{fs:"pts",seed:daySeed(k)});
}
/* score : manches gagnées ×100, + 50 si la partie est gagnée, + 25 par cochon infligé */
function dailyDone(win,manches,coch){
 const d=dayRec(),pts=manches*100+(win?50:0)+25*(coch||0),first=!d.ok;
 if(!d.best||pts>d.best.pts)d.best={pts,win};
 if(first){d.ok=1;d.streak=(d.streak||0)+1}
 SV.day=d;save();dailyCard();
 setTimeout(()=>toast("Défi jodi-a : "+pts+" points"+(first&&d.streak>1?" · série de "+d.streak+" jours":"")),800);
}
