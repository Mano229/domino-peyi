/* bruitages de table enregistrés (ElevenLabs, el_*) et sons CC0 de Kenney en secours ; repli sur les sons synthétisés */
const SMPU="sfx/",SMP={},SMPL={};
const ELS=["pose_forte","pose_douce","glisse","melange","double","toc","ramasse","main","verre","chaise","rires","ooh","applaudit","fin_manche","pieces","ui_ok","ui_tap","tchip"];
/* premier choix enregistré, sinon la liste de secours */
const pick2=(a,b)=>a.some(n=>SMP[n])?a:b;
function smpLoad(){if(!audio()||SMPL.go)return;SMPL.go=1;["impact_wood_medium_000","impact_wood_medium_001","impact_wood_light_000","impact_wood_heavy_000","impact_wood_heavy_001","impact_wood_heavy_002","impact_punch_heavy_000","chipsStack1","chipsStack2","chipsStack3","chipsCollide1","chipsCollide2","dieShuffle1","dieShuffle2","cardSlide1"].concat(ELS.map(n=>"el_"+n)).forEach(n=>fetch(SMPU+n+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,ko)=>AC.decodeAudioData(a,ok,ko))).then(b=>SMP[n]=b).catch(()=>{}))}
/* acoustique de véranda : une réverbération courte et chaude, mêlée discrètement aux bruits de table */
let RV=null;
function room(){if(RV||!AC)return RV;try{const sr=AC.sampleRate,n=Math.floor(sr*.85),b=AC.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const k=i/n;lp+=(Math.random()*2-1-lp)*.35;d[i]=lp*Math.pow(1-k,3.2)*(i<sr*.012?i/(sr*.012):1)}}
 const cv=AC.createConvolver();cv.buffer=b;RV=AC.createGain();RV.gain.value=.16;const hp=AC.createBiquadFilter();hp.type="highpass";hp.frequency.value=260;RV.connect(hp);hp.connect(cv);cv.connect(SG)}catch(e){RV=null}return RV}
/* pan : −1 gauche … 1 droite, là où le domino tombe */
function smp(list,gain,rate,pan){const ok=list.filter(n=>SMP[n]);if(!ok.length){smpLoad();return false}const s=AC.createBufferSource();s.buffer=SMP[ok[Math.random()*ok.length|0]];s.playbackRate.value=(rate||1)*(.93+Math.random()*.14);const g=AC.createGain();g.gain.value=(gain||1)*(.8+Math.random()*.25);s.connect(g);
 let out=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(p);out=p}
 out.connect(SG);const r=room();if(r)out.connect(r);s.start();return true}
const SFX={
 clack(pan){vib(15);if(!audio())return;if(smp(pick2(["el_pose_forte","el_pose_forte","el_pose_douce"],["impact_wood_medium_000","impact_wood_medium_001","impact_wood_light_000","impact_wood_heavy_001"]),.9,1,pan))return;const t=AC.currentTime;noise(t,"bandpass",1700,1.2,.9,.07,SG);osc("sine",180,t,.002,.3,.06,SG)},
 coin(){vib(10);if(!audio())return;if(!smp(pick2(["el_pieces"],["chipsStack1","chipsStack2","chipsStack3"]),.6)){osc("sine",1320,AC.currentTime,.002,.12,.12,SG)}},
 coins(){if(!audio())return;if(SMP.el_pieces){[0,170].forEach((d,k)=>setTimeout(()=>smp(["el_pieces"],.55+k*.1,1-k*.06),d));return}[0,110,230,330].forEach((d,k)=>setTimeout(()=>smp(["chipsStack1","chipsStack2","chipsStack3","chipsCollide1"],.7+k*.05),d))},
 shuffle(){if(!audio())return;smp(pick2(["el_melange"],["dieShuffle1","dieShuffle2"]),.6,.95)},
 pick(){if(!audio())return;smp(pick2(["el_ramasse"],["chipsCollide1","chipsCollide2"]),.4,1.05)},
 slam(pan){vib([25,30,40]);if(!audio())return;if(SMP.el_ooh&&Math.random()<.35)setTimeout(()=>smp(["el_ooh"],.32),260);if(smp(pick2(["el_double"],["impact_wood_heavy_000","impact_wood_heavy_002"]),1.15,.96,pan))return;SFX.clack(pan)},
 pass(){if(!audio())return;if(smp(["el_toc"],.85))return;osc("square",200,AC.currentTime,.01,.08,.18,SG,900,120)},
 win(){vib([30,40,30]);if(!audio())return;smp(["el_applaudit"],.3);const t=AC.currentTime;[72,76,79,84].forEach((m,k)=>{const f=mf(m);osc("sine",f,t+k*.11,.004,.3,.5,SG);osc("sine",f*2,t+k*.11,.004,.1,.3,SG)})},
 lose(){if(!audio())return;const t=AC.currentTime;[67,64,60].forEach((m,k)=>osc("triangle",mf(m),t+k*.16,.01,.25,.35,SG))},
 pig(){vib([60,60,60]);if(!audio())return;if(SMP.el_tchip){smp(["el_tchip"],.75);setTimeout(()=>smp(["el_rires"],.5),700);return}smp(["impact_punch_heavy_000"],.8);const t=AC.currentTime;[0,.28].forEach(d=>osc("sawtooth",260,t+d,.02,.25,.2,SG,900,90))},
 tick(){if(!audio()||performance.now()-UIS.t<150)return;osc("sine",880,AC.currentTime,.002,.08,.05,SG)},
 note(k){if(!audio())return;const sc=[72,74,76,79,81,84,86,88,91,93,96,98,100],f=mf(sc[Math.min(k,sc.length-1)]),t=AC.currentTime;osc("sine",f,t,.003,.16,.22,SG);osc("triangle",f*2,t,.003,.04,.12,SG)},
 sweep(){if(!audio())return;smp(["el_fin_manche"],.55)},
 deal(){if(!audio())return;smp(["el_main"],.45)},
 whoosh(){if(!audio())return;noise(AC.currentTime,"bandpass",900,.8,.4,.35,SG)}
};
let tT=0;
function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;t.style.animation="none";void t.offsetWidth;t.style.animation="";clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,2600)}
function modal(html){if($("#modal").hidden)uiSound("pop");$("#mbox").innerHTML='<div class="grab" aria-hidden="true"></div>'+html;$("#mbox").scrollTop=0;$("#modal").hidden=false;document.body.classList.add("mopen")}
function closeModal(){$("#modal").hidden=true;document.body.classList.remove("mopen")}
