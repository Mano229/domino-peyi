/* ---------- musique & sons ---------- */
let AC=null,MG,SG,VG,NB,OUT;
/* mode Discret : tout plus bas, pas de voix ni de vibration (transports, salle d'attente, nuit) */
const discLevel=()=>SV.disc?.4:1;
function audio(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 if(!AC){try{AC=new C();const comp=AC.createDynamicsCompressor();
  /* limiteur de sortie : rien ne dépasse −1 dBFS, même quand musique, voix et claquements tombent ensemble */
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;
  OUT=AC.createGain();OUT.gain.value=discLevel();comp.connect(OUT);OUT.connect(lim);lim.connect(AC.destination);MG=AC.createGain();SG=AC.createGain();MG.connect(comp);SG.connect(comp);VG=AC.createGain();VG.connect(comp);VG.gain.value=SV.disc?0:SV.vvol;MG.gain.value=musLevel();SG.gain.value=SV.svol;NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null;return null}}
 if(AC.state==="suspended"&&!SV.mute)AC.resume().catch(()=>{});
 if(typeof SMPL!=="undefined"&&!SMPL.go)setTimeout(smpLoad,50);
 return AC;
}
const mf=m=>440*Math.pow(2,(m-69)/12);
function env(g,t,a,pk,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function osc(type,f,t,a,pk,d,dest,lp,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);let n=o;if(lp){const fl=AC.createBiquadFilter();fl.type="lowpass";fl.frequency.value=lp;o.connect(fl);n=fl}n.connect(g);g.connect(dest);env(g,t,a,pk,d);o.start(t);o.stop(t+a+d+.05)}
function noise(t,type,f,q,pk,d,dest){const s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();s.connect(fl);fl.connect(g);g.connect(dest);env(g,t,.002,pk,d);s.start(t,Math.random()*.5);s.stop(t+d+.05)}
const I={
 kick:t=>osc("sine",130,t,.003,.9,.28,MG,0,42),
 tibwa:(t,a)=>noise(t,"bandpass",2600,6,a?.55:.3,.045,MG),
 shak:t=>noise(t,"highpass",7000,1,.08,.05,MG),
 rim:t=>{noise(t,"bandpass",1800,2,.3,.09,MG);osc("triangle",330,t,.002,.1,.06,MG)},
 bass:(t,m,d)=>{osc("triangle",mf(m),t,.01,.4,d,MG,700);osc("sine",mf(m),t,.01,.3,d,MG)},
 keys:(t,ms,d)=>ms.forEach(m=>{osc("sine",mf(m),t,.008,.08,d,MG);osc("triangle",mf(m)*1.003,t,.008,.035,d*.7,MG,2500)}),
 pan:(t,m)=>{const f=mf(m);osc("sine",f,t,.004,.2,.55,MG);osc("sine",f*2,t,.004,.07,.3,MG);osc("sine",f*3.01,t,.004,.03,.18,MG)},
 clar:(t,m,d)=>{osc("sawtooth",mf(m),t,.03,.06,d,MG,1500);osc("sine",mf(m),t,.03,.06,d,MG)},
 tanb:(t,hi)=>{const f=hi?210:115;osc("sine",f*1.6,t,.002,hi?.5:.75,hi?.18:.32,MG,0,f);noise(t,"bandpass",hi?900:400,1,.18,.06,MG)}
};
const CT={M:[0,4,7],m:[0,3,7],"7":[0,4,7,10]};
const TR={
 zouk:{bpm:116,sw:0,prog:[[60,"M"],[57,"m"],[53,"M"],[55,"M"]],p:{kick:"x..x..x.x..x..x.",tibwa:"x.xx.x.xx.xx.x.x",shak:"..x...x...x...x.",rim:"....x.......x...",bass:"x..x..x.x..x..x.",keys:"..x...x...x...x."},lead:"pan",scale:[60,62,64,67,69,72,74,76,79],k:5},
 biguine:{bpm:132,sw:.18,prog:[[65,"M"],[62,"7"],[67,"m"],[60,"7"]],p:{kick:"x.......x.......",tibwa:"x.x.xx.xx.x.xx.x",shak:"x.x.x.x.x.x.x.x.",rim:"....x.......x.x.",bass:"x...x...x...x...",keys:"..x...x...x...x."},lead:"clar",walk:true,scale:[65,67,69,72,74,77,79,81],k:6},
 lakou:{bpm:88,sw:.12,prog:[[60,"M"],[65,"M"],[57,"m"],[62,"7"]],p:{tibwa:"x...x...x...x.x.",shak:"..x...x...x...x.",bass:"x.......x.....x.",keys:"x.......x......."},lead:"pan",scale:[60,62,64,67,69,72,74,76],k:2,soft:1},
 bele:{bpm:104,sw:.1,prog:[[57,"m"],[55,"M"],[53,"M"],[52,"M"]],p:{tanb:"x..x..x...x.x...",tanh:"..x...x.x..x..xx",tibwa:"x.x.x.xxx.x.x.xx",bass:"x.......x.......",keys:"x...............",shak:"..x...x...x...x."},lead:"pan",scale:[57,60,62,64,67,69,72],k:3}
};
const MU={timer:null,step:0,next:0,mot:null,nn:{},ln:67};
function motif(tr){const M=[],slots=[0,2,3,6,8,10,11,14];for(let b=0;b<4;b++){const s=new Set();for(let j=0;j<tr.k;j++)s.add(pick(slots));M.push([...s])}return M}
function chooseNote(tr,chord){const pcs=chord.map(x=>x%12);let c=tr.scale.filter(n=>pcs.includes(n%12)||Math.random()<.25);if(!c.length)c=tr.scale;c.sort((a,b)=>Math.abs(a-MU.ln)-Math.abs(b-MU.ln));const n=c[Math.random()*Math.min(3,c.length)|0];MU.ln=n;return n}
function playStep(tr,step,t,sd){
 const s=step%16,bar=Math.floor(step/16),pr=tr.prog[bar%tr.prog.length],root=pr[0],ty=pr[1],chord=CT[ty].map(x=>root+x);
 const t2=t+(s%2?sd*tr.sw:0),P=tr.p,on=k=>P[k]&&P[k][s]==="x";
 if(on("kick"))I.kick(t2);if(on("tibwa"))I.tibwa(t2,s%4===0);if(on("shak"))I.shak(t2);if(on("rim"))I.rim(t2);if(on("tanb"))I.tanb(t2,0);if(on("tanh"))I.tanb(t2,1);
 if(on("bass")){let m=root-24;if(tr.walk)m+=[0,CT[ty][1],7,9][s/4|0];else if(s===8||s===14)m+=7;I.bass(t2,m,sd*2.2)}
 if(on("keys"))I.keys(t2,chord.map(x=>x<58?x+12:x),sd*(tr.k===3?6:1.6));
 if(!MU.mot)MU.mot=motif(tr);
 const mo=MU.mot[bar%4];
 if(mo.includes(s)){const key=bar%4+":"+s;let n=MU.nn[key];if(n==null)n=MU.nn[key]=chooseNote(tr,chord);if(tr.lead==="pan")I.pan(t2,n);else I.clar(t2,n,sd*2)}
 if(step%128===127){MU.mot=motif(tr);MU.nn={}}
}
function musTick(){const tr=TR[MU.trk];if(!tr||!AC)return;const sd=60/tr.bpm/4;if(MU.next<AC.currentTime-.5)MU.next=AC.currentTime+.05;while(MU.next<AC.currentTime+.15){try{playStep(tr,MU.step,MU.next,sd)}catch(e){}MU.next+=sd;MU.step++}}
