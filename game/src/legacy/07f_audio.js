/* ---------- son : musique du menu et du jeu en fondu, volume égalisé, sons d'interface ---------- */
const MUS={scene:null,k:null,fadeT:0,an:null,trim:null,normT:0};
const musLevel=()=>SV.mvol*.7*(MUS.scene==="menu"?.75:1);
function musWanted(scene){if(scene==="game")return SV.track;if(SV.mmenu==="off")return"off";return SV.mmenu==="same"?SV.track:SV.mmenu==="chante"?"chante":"lakou"}

/* change de musique avec un fondu ; ne fait rien si la bonne musique joue déjà */
function musScene(scene,force,restart){
 MUS.scene=scene;const k=musWanted(scene);
 if(!AC){return}
 if(!force&&k===MUS.k)return setLevel(musLevel(),.4);
 if(k===MUS.k&&!restart&&(MU.timer||MEL&&!MEL.paused))return setLevel(musLevel(),.4);
 clearTimeout(MUS.fadeT);
 const go=()=>{musStop();MUS.k=k;if(k==="off")return;MG.gain.cancelScheduledValues(AC.currentTime);MG.gain.setValueAtTime(.0001,AC.currentTime);musPlay(k);setLevel(musLevel(),.6)};
 if(MUS.k&&MUS.k!=="off"&&(MU.timer||MEL&&!MEL.paused)){setLevel(.0001,.18);MUS.fadeT=setTimeout(go,600)}else go();
}
function setLevel(v,tc){if(!AC||!MG)return;const t=AC.currentTime;try{MG.gain.cancelScheduledValues(t);MG.gain.setValueAtTime(Math.max(.0001,MG.gain.value),t);MG.gain.setTargetAtTime(Math.max(.0001,v),t,tc)}catch(e){MG.gain.value=v}}

/* égalisation des morceaux enregistrés : on mesure le volume et on corrige doucement */
function musNormInit(src){
 MUS.trim=AC.createGain();MUS.an=AC.createAnalyser();MUS.an.fftSize=2048;
 src.connect(MUS.trim);MUS.trim.connect(MG);MUS.trim.connect(MUS.an);
 const buf=new Float32Array(MUS.an.fftSize);
 clearInterval(MUS.normT);MUS.normT=setInterval(()=>{if(!MEL||MEL.paused||document.hidden)return;MUS.an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i+=2)s+=buf[i]*buf[i];const rms=Math.sqrt(s/(buf.length/2))/Math.max(.05,MUS.trim.gain.value);
  if(rms<.004)return;const want=Math.min(2.5,Math.max(.4,.158/rms)); /* ≈ −16 LUFS (RMS −16 dBFS), avant le volume choisi */MUS.trim.gain.setTargetAtTime(want,AC.currentTime,2)},500);
}

/* chaque réplique est ramenée au même volume */
function voxGain(x){if(x[3]==null){const d=x[0].getChannelData(0),sr=x[0].sampleRate,a=Math.floor(x[1]*sr),z=Math.min(d.length,Math.floor((x[1]+x[2])*sr));let s=0,n=0;for(let i=a;i<z;i+=4){s+=d[i]*d[i];n++}const rms=n?Math.sqrt(s/n):.1;x[3]=Math.min(3,Math.max(.6,.17/Math.max(rms,.01)))}return x[3]}

/* sons d'interface : pression de bouton, bascule, retour, ouverture de fenêtre, ton tour */
const UIS={t:0};
function uiSound(kind){
 if(kind==="turn"&&!AC||!audio()||SV.svol<=0)return;const now=performance.now();if(now-UIS.t<60)return;UIS.t=now;const t=AC.currentTime;
 if(kind==="press"){if(!smp(pick2(["el_ui_tap"],["impact_wood_light_000"]),SMP.el_ui_tap?.4:.32,SMP.el_ui_tap?1:1.9))osc("sine",520,t,.002,.12,.06,SG,0,380);osc("triangle",880,t+.01,.002,.035,.05,SG)}
 else if(kind==="toggle")osc("sine",1250,t,.002,.07,.045,SG,0,1450);
 else if(kind==="back"){osc("sine",640,t,.004,.08,.12,SG,0,320);noise(t,"bandpass",1200,.9,.05,.12,SG)}
 else if(kind==="pop"){osc("sine",300,t,.004,.12,.1,SG,0,720);osc("sine",900,t+.05,.003,.05,.08,SG)}
 else if(kind==="turn"){[76,83].forEach((m,i)=>{osc("sine",mf(m),t+i*.11,.004,.09,.35,SG);osc("sine",mf(m)*2,t+i*.11,.004,.025,.2,SG)})}
}
document.addEventListener("click",e=>{const b=e.target.closest("button,a.b3");if(!b||b.disabled)return;
 if(b.closest(".hand"))return;/* les dominos ont leurs propres sons */
 uiSound(b.matches(".back,.back-b")?"back":b.closest(".pill")?"toggle":"press")},true);

/* petit carillon quand c'est à toi de jouer */
function turnChime(){if(!G)return;const S=G.S,v=G.view;if(S.phase!=="play"||S.turn!==v||v<0||!S.chain.length)return;const key=S.gid+":"+S.manche+":"+S.tc;if(G.tck===key)return;G.tck=key;if(G.kind==="hot"&&localHumans().length>1)return;setTimeout(()=>{if(G&&G.S.turn===G.view)uiSound("turn")},350)}
