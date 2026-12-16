
/* musique enregistrée (fichiers) avec repli sur la musique générée */
const MFILE={chante:MB+"music/chante1.mp3",zouk:MB+"music/zouk.mp3",kompa:MB+"music/kompa.mp3",biguine:MB+"music/biguine.mp3"};
const MSYN={chante:"zouk",zouk:"zouk",kompa:"zouk",biguine:"biguine",bele:"bele",lakou:"lakou"};
let MEL=null,MSRC=null,MBAD={};
function musFile(k){
 if(!MEL){MEL=new Audio();MEL.crossOrigin="anonymous";MEL.loop=true;MEL.preload="auto";try{MSRC=AC.createMediaElementSource(MEL);musNormInit(MSRC)}catch(e){MSRC=null}
  MEL.addEventListener("error",()=>{const k2=MEL.dataset.k;if(k2){MBAD[k2]=1;if(MUS.k===k2&&!MU.timer)musSynth(k2)}})}
 if(!MSRC)MEL.volume=Math.min(1,musLevel()/.7);
 MEL.dataset.k=k;if(!MEL.src.endsWith(MFILE[k]))MEL.src=MFILE[k];MEL.play().catch(()=>{});
}
function musSynth(k){const tr=TR[MSYN[k]];if(!tr||MU.timer)return;MU.trk=MSYN[k];MU.step=0;MU.mot=null;MU.nn={};MU.next=AC.currentTime+.1;MU.timer=setInterval(musTick,30)}
function musStart(){musScene(document.body.classList.contains("ingame")?"game":"menu",true)}
function musPlay(k){if(k==="off"||!MSYN[k])return;if(!audio())return;if(MBAD[k]||!MFILE[k])musSynth(k);else musFile(k)}
function musStop(){clearInterval(MU.timer);MU.timer=null;if(MEL)MEL.pause()}
document.addEventListener("visibilitychange",()=>{if(!AC)return;if(document.hidden){AC.suspend().catch(()=>{});if(MEL)MEL.pause()}else if(!SV.mute){AC.resume().catch(()=>{});if(MEL&&MUS.k&&MFILE[MUS.k]&&!MBAD[MUS.k]&&MEL.src&&!MU.timer)MEL.play().catch(()=>{})}});
function vib(ms){if(SV.vib&&!SV.disc&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
/* voix */
const VB={},VBAD={};let vLast=0;
const VOXV=2,VXB="https://mkzhmkzyipeqoehgynba.supabase.co/storage/v1/object/public/dp/vox/";
/* voix ElevenLabs par personnage : h1/h2 = hommes, f1 = femme ; la vitesse change le timbre pour que chacun ait sa voix */
const VKEYS=["domino","boude","feme","kochon","pase","zye","chanje","annoujwe","ougenyen","seaw","bonda","lave"];
const VSET=[["h1",.93],["f1",.94],["h2",.9],["f1",1.06],["h2",1.12],["h1",1.0],["h2",1.0],["f1",1.0],["h1",.86],["h1",1.1]];
const VSRC={h1:"set",h2:"lines",f1:"lines"},VS={};
function vsplit(b,N){const d=b.getChannelData(0),sr=b.sampleRate,W=Math.round(sr*.02),n=Math.floor(d.length/W),e=new Float32Array(n);let mx=0;
 for(let i=0;i<n;i++){let s=0;for(let j=i*W,end=j+W;j<end;j++)s+=d[j]*d[j];e[i]=Math.sqrt(s/W);if(e[i]>mx)mx=e[i]}
 const run=(tf,gs)=>{const th=mx*tf,gap=Math.round(gs/.02),out=[];let st=-1,last=-1;
  for(let i=0;i<n;i++){if(e[i]>th){if(st<0)st=i;else if(i-last>gap){out.push([st,last]);st=i}last=i}}
  if(st>=0)out.push([st,last]);return out.filter(([a,z])=>z-a>=6)};
 let best=null;
 for(const gs of [.6,.45,.35,.28,.22,.17])for(const tf of [.05,.08,.11,.15,.2,.25,.3]){const o=run(tf,gs);if(o.length===N){best=o;break}if(!best||Math.abs(o.length-N)<Math.abs(best.length-N))best=o}
 return best.map(([a,z])=>[Math.max(0,a*.02-.05),Math.min(b.duration,(z+1)*.02+.12)])}

function vload(n){if(VS[n])return VS[n];
 const dec=a=>new Promise((ok,ko)=>AC.decodeAudioData(a,ok,ko)),get=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
 if(VSRC[n]==="set")VS[n]=get(VXB+"set_"+n+".mp3?v="+VOXV).then(dec).then(b=>{const s=vsplit(b,VKEYS.length);if(s.length!==VKEYS.length)throw 0;const m={};VKEYS.forEach((k,i)=>m[k]=[b,s[i][0],s[i][1]-s[i][0]]);return m}).catch(()=>null);
 else VS[n]=Promise.all(VKEYS.map(k=>get(VXB+n+"/"+k+".mp3?v="+VOXV).then(dec).then(b=>[k,[b,0,b.duration]]).catch(()=>null))).then(l=>{const m={};let c=0;l.forEach(x=>{if(x){m[x[0]]=x[1];c++}});return c?m:null});
 return VS[n]}
function vpreload(){if(!audio())return;["h1","h2","f1"].forEach(vload)}
function avOfSeat(si){try{if(G&&si!=null&&G.S.seats[si])return seatAv(G.S.seats[si])}catch(e){}return SV.av}
function VOX(k,si){if(!SV.voice||SV.disc||!VOXT[k])return;const now=Date.now();if(now-vLast<450)return;vLast=now;
 if(!audio())return;
 const say=()=>{try{if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(VOXT[k]);u.lang="fr-FR";u.rate=1.1;u.pitch=.85;u.volume=Math.min(1,SV.vvol);speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
 const v=VSET[avOfSeat(si)]||VSET[0];
 const playSeg=(x,rate)=>{const s=AC.createBufferSource();s.buffer=x[0];s.playbackRate.value=rate;const g=AC.createGain();g.gain.value=voxGain(x);s.connect(g);g.connect(VG||SG);s.start(0,x[1],x[2]);duck(x[2]/rate)};
 vload(v[0]).then(m=>{if(m&&m[k]){playSeg(m[k],v[1]);return}
  return vload("h1").then(m2=>{if(m2&&m2[k])playSeg(m2[k],v[0]==="f1"?1.22:v[1]);else say()})}).catch(say);
}
/* bulles sans voix enregistrée : chacun « marmonne » avec son timbre (grave pour les hommes, plus aigu pour les femmes),
   une syllabe par groupe de lettres, comme dans les jeux où les personnages parlent sans mots */
const BVOW=[[730,1090],[270,2290],[530,1840],[300,870],[570,840],[440,1020]];
let bLast=0;
function babble(si,t){
 if(!SV.voice||SV.disc||!audio())return;const now=Date.now();if(now-bLast<350||now-vLast<600)return;bLast=now;
 const v=VSET[avOfSeat(si)]||VSET[0],f0=(v[0]==="f1"?215:112)*v[1],txt=String(t||"");
 const reac=/^§r/.test(txt),n=reac?2:Math.max(2,Math.min(9,Math.round(txt.replace(/[^a-zA-ZÀ-ÿ]/g,"").length/3)));
 const out=AC.createGain();out.gain.value=.75*Math.min(1,SV.vvol==null?1:SV.vvol);out.connect(VG||SG);
 let tt=AC.currentTime+.03;const up=/[?!]$/.test(txt.trim());
 for(let i=0;i<n;i++){const last=i===n-1,d=.075+Math.random()*.055,f=f0*(1+(Math.random()-.4)*.28)*(last?(up?1.25:.82):1),[F1,F2]=BVOW[(Math.random()*BVOW.length)|0];
  const o=AC.createOscillator();o.type="sawtooth";o.frequency.setValueAtTime(f,tt);o.frequency.linearRampToValueAtTime(f*(.9+Math.random()*.2),tt+d);
  const g=AC.createGain();g.gain.setValueAtTime(.0001,tt);g.gain.exponentialRampToValueAtTime(1,tt+.018);g.gain.exponentialRampToValueAtTime(.0001,tt+d);
  const b1=AC.createBiquadFilter();b1.type="bandpass";b1.frequency.value=F1;b1.Q.value=4;const b2=AC.createBiquadFilter();b2.type="bandpass";b2.frequency.value=F2;b2.Q.value=5;const g2=AC.createGain();g2.gain.value=.5;
  o.connect(b1);o.connect(b2);b1.connect(g);b2.connect(g2);g2.connect(g);g.connect(out);o.start(tt);o.stop(tt+d+.02);tt+=d+.025+Math.random()*.03}
 duck(tt-AC.currentTime);
}
function boo(){if(!audio())return;const t=AC.currentTime;for(let k=0;k<5;k++)osc("sawtooth",140+k*12,t+k*.05,.15,.06,.9,SG,600,110)}

