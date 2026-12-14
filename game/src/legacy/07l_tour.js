/* ---------- Tour des îles : l'histoire en 10 chapitres, une île et ses règles à chaque étape ---------- */
/* Papa Lolo a perdu sa réputation au dernier tournoi : il part de Martinique et fait le tour des tables de la
   Caraïbe pour la regagner. Le joueur l'accompagne. Chaque chapitre se joue avec les vraies règles de l'île. */
const TOUR=[
 {isl:"mq",t:"Prolog : Lakou-a",lieu:"Trois-Îlets, Martinique",opp:["Man Ginette","Ti-Jo"],lv:[1,1],
  txt:"Sous le manguier, Papa Lolo frappe la table. « Man pa ka pati tousèl. Montre-moi que tu sais boudé un adversaire, et on prend le bateau demain. »"},
 {isl:"gp",t:"Chapit 1 : Bò lanmè",lieu:"Le Gosier, Guadeloupe",opp:["Lucette","Fanfan"],lv:[1,1],
  txt:"À la Guadeloupe, on joue à trois comme chez nous, mais on n'oublie jamais un cochon. Lucette tient la table depuis vingt ans."},
 {isl:"ht",t:"Chapit 2 : Lakou Ayiti",lieu:"Jacmel, Haïti",opp:["Dédé","Tonton Gaby","Ti-Paul"],lv:[1,2,1],
  txt:"Quatre joueurs, chacun pour soi. Celui qui ne gagne rien repart avec des pens accrochées au menton. Papa Lolo vérifie que ses oreilles sont libres."},
 {isl:"do",t:"Chapit 3 : Parejas",lieu:"Saint-Domingue, Rép. dominicaine",opp:["Mèt Siméon","Madan Rosette"],lv:[2,2],team:true,
  txt:"Au colmado, on joue à deux contre deux jusqu'à 200 points. Ton partenaire, c'est Papa Lolo : écoute ce qu'il pose. Et si ton dernier domino va des deux côtés… capicúa !"},
 {isl:"pr",t:"Chapit 4 : La chiva",lieu:"Ponce, Porto Rico",opp:["Fanfan","Dédé"],lv:[2,2],team:true,
  txt:"Ici la partie va jusqu'à 500, et une capicú rapporte 100. Personne ne veut se faire mettre la chiva : perdre sans avoir marqué un point."},
 {isl:"cu",t:"Chapit 5 : Doble nueve",lieu:"La Havane, Cuba",opp:["Ti-Paul","Lucette"],lv:[2,2],team:true,
  txt:"Cinquante-cinq dominos, dix chacun, le plus gros double ouvre. Les vieux du parc comptent les numéros dans leur tête. Toi aussi, maintenant."},
 {isl:"jc",t:"Chapit 6 : Cut Throat",lieu:"Kingston, Jamaïque",opp:["Tonton Gaby","Madan Rosette"],lv:[2,2],
  txt:"Chacun pour soi, premier à six. On claque fort, on parle fort. Papa Lolo te laisse la table : il regarde."},
 {isl:"jm",t:"Chapit 7 : Partner",lieu:"Montego Bay, Jamaïque",opp:["Mèt Siméon","Dédé"],lv:[2,3],team:true,
  txt:"La revanche à deux contre deux. Gagner six à zéro, c'est le six love : on en parle encore des années après."},
 {isl:"gp",t:"Chapit 8 : Lavéy tounwa",lieu:"Pointe-à-Pitre, Guadeloupe",opp:["Mèt Siméon","Madan Rosette"],lv:[3,2],
  txt:"La veille du grand tournoi, Mèt Siméon veut voir ce que tu vaux. Il ne laisse rien passer."},
 {isl:"mq",t:"Chapit 9 : Gran tounwa",lieu:"Le Lamentin, Martinique",opp:["Papa Lolo","Mèt Siméon"],lv:[3,3],
  txt:"Retour au pays. En finale, Papa Lolo est en face de toi. « Sa ou aprann, sé ta'w. Jwé kon an mèt. »",end:"Papa Lolo serre ta main. « Ou fè lantou sé zil-la. Lakou-a sé ta'w atjèlman. » Tour des îles terminé !"}
];
const tourAt=()=>Math.min(SV.tour||0,TOUR.length-1);
function tourCard(){const el=$("#tourTxt");if(!el)return;const k=SV.tour||0;el.textContent=k>=TOUR.length?"Terminé · rejoue les chapitres":TOUR[k].t+" · "+islandOf(TOUR[k].isl).name}
function tourOpen(){
 const k=SV.tour||0;
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">TOUR DES ÎLES</span><ol class="tourl">${TOUR.map((c,i)=>`<li><button class="${i<k?"ok":i===k?"cur":""}" data-a="tourGo" data-i="${i}" ${i>k?"disabled":""} aria-label="${esc(c.t)}, ${esc(c.lieu)}${i<k?", gagné":i>k?", verrouillé":""}"><b>${esc(c.t)}</b><small>${esc(c.lieu)} · règles ${esc(islandOf(c.isl).name)}</small>${i<k?icon("check"):i>k?icon("lock"):""}</button></li>`).join("")}</ol><div class="mact"><button class="b3 g sm" data-a="close">Fermer</button></div>`);
}
function tourIntro(i){
 const c=TOUR[i],I=islandOf(c.isl);
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">${esc(c.t).toUpperCase()}</span><p class="note">${esc(c.lieu)}</p><p class="story">${esc(c.txt)}</p><p class="rules"><b>Règles ${esc(I.name)} :</b> ${esc(I.txt)}</p><div class="mact"><button class="b3 g sm" data-a="close">Plus tard</button><button class="b3" data-a="tourPlay" data-i="${i}">Jouer</button></div>`);
}
function tourPlay(i){
 const c=TOUR[i],I=islandOf(c.isl);closeModal();
 const opp=c.opp.map((n,k)=>({n,k:"ai",lv:c.lv[k],av:CI[n],p:null}));
 let seats=[mySeatObj()].concat(opp);
 // en équipe : Papa Lolo est le partenaire (place 2), sauf quand il est en face
 if(c.team){const lolo={n:"Papa Lolo",k:"ai",lv:2,av:CI["Papa Lolo"],p:null};seats=[mySeatObj(),opp[0],lolo,opp[1]]}
 seats=seats.slice(0,I.n);
 startGame("solo",seats,"classic",null,null,{team:I.team,fs:"pts",isl:I.id==="mq"?undefined:I.id});G.tour=i;
}
/* appelé en fin de partie */
function tourDone(win){
 const i=G.tour;if(i==null||!win)return;const first=(SV.tour||0)===i;
 if(first){SV.tour=i+1;SV.coins+=80+20*i;if(i%3===2)giveChest(1,true)}
 save();tourCard();
 const c=TOUR[i];setTimeout(()=>toast(c.end&&first?c.end:first?"Chapitre gagné · +"+(80+20*i)+" pièces · "+(TOUR[i+1]?TOUR[i+1].t+" débloqué":""):"Chapitre rejoué"),900);
}

/* ---------- Pawòl domino : ce qu'on dit à table, île par île (à faire relire par des joueurs de chaque île) ---------- */
const PAWOL={
 mq:[["Boudé !","Je ne peux pas jouer, je passe."],["Fèmé !","Plus personne ne peut jouer : on compte les points."],["Kochon !","Finir la partie sans avoir gagné une manche."],["Pran sa !","Prends ça ! (on claque le domino)"],["Domino !","J'ai posé mon dernier domino."]],
 gp:[["Mwen boudé","Je passe."],["Fèmé !","Plus personne ne peut jouer : on compte les points."],["Kochon !","Zéro manche à la fin de la partie."],["An nou jwé !","Allez, on joue !"]],
 ht:[["Mwen pase","Je passe."],["Bloke !","Le jeu est fermé."],["Pens pou ou !","Les pinces à linge pour toi : tu n'as rien gagné."],["Domino !","J'ai fini ma main."]],
 do:[["¡Capicúa!","Le dernier domino allait des deux côtés : +30."],["¡Tranque!","Le jeu est bloqué : l'équipe avec le moins de points gagne."],["Paso","Je passe."],["¡Zapato!","Perdre la partie sans avoir marqué."],["Dale agua","Mélange les dominos."]],
 pr:[["¡Capicú!","Le dernier domino allait des deux côtés : +100."],["¡Chiva!","Perdre sans avoir marqué un point."],["Paso","Je passe."],["¡Tranque!","Partie bloquée."]],
 cu:[["Botar la gorda","Se débarrasser du gros domino."],["¡Se trancó!","Le jeu est bloqué."],["Paso","Je passe."],["Doble nueve","Le 9-9, le plus gros domino du jeu."],["Dale agua","Mélange les dominos."]],
 jm:[["Six love!","Gagner 6 à 0."],["Mi pass","Je passe."],["Game lock!","Le jeu est bloqué."],["Domino!","J'ai fini."]],
};
PAWOL.jc=PAWOL.jm;
function pawolOpen(){
 const isl=ISLANDS.filter(I=>I.id!=="jc");
 modal(`<span class="sign c ol lil" style="--o:#5a2a0a">PAWÒL DOMINO</span><div class="pawol">${isl.map(I=>`<h3 class="lil">${esc(I.name)}</h3><dl>${(PAWOL[I.id]||[]).map(([e,d])=>`<dt>${esc(e)}</dt><dd>${esc(d)}</dd>`).join("")}</dl>`).join("")}</div><p class="note">Une expression manque ou n'est pas juste chez toi ? Dis-le nous depuis « Plis ».</p><div class="mact"><button class="b3" data-a="close">Fermer</button></div>`);
}
/* bulle d'un ordi : expression de l'île quand on joue avec ses règles */
const islLine=S=>{const L=S&&S.isl&&PAWOL[S.isl];return L&&Math.random()<.5?pick(L)[0]:null};

/* ---------- fêtes de toute la Caraïbe : bandeau sur l'accueil et petit cadeau une fois par fête ---------- */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da)}
function fetesOf(y){
 const E=easter(y),off=n=>new Date(E.getFullYear(),E.getMonth(),E.getDate()+n),D=(m,d)=>new Date(y,m-1,d),kad=1+(8-new Date(y,7,1).getDay())%7,sseb=1+(11-new Date(y,0,1).getDay())%7+14;
 return [
  {id:"kanaval",n:"Kanaval",o:"Martinique, Guadeloupe, Haïti, Trinidad",a:off(-49),b:off(-46),t:"Les jours gras : vidé, mas, et dominos sous les tentes."},
  {id:"sansebastian",n:"Fiestas de la Calle San Sebastián",o:"Porto Rico",a:new Date(y,0,sseb),b:new Date(y,0,sseb+3),t:"Quatre jours de fête dans le Vieux San Juan."},
  {id:"indepdo",n:"Día de la Independencia",o:"Rép. dominicaine",a:D(2,27),b:D(2,27),t:"Fête nationale dominicaine : partie de parejas obligatoire."},
  {id:"abolmq",n:"22 Mé",o:"Martinique",a:D(5,22),b:D(5,22),t:"Fête de l'abolition de l'esclavage en Martinique."},
  {id:"abolgp",n:"27 Mé",o:"Guadeloupe",a:D(5,27),b:D(5,27),t:"Fête de l'abolition de l'esclavage en Guadeloupe."},
  {id:"emancip",n:"Emancipation Day",o:"Jamaïque, Trinidad, Barbade",a:D(8,1),b:D(8,1),t:"Jour de l'émancipation dans la Caraïbe anglophone."},
  {id:"cropover",n:"Crop Over",o:"Barbade",a:new Date(y,7,kad-3),b:new Date(y,7,kad),t:"La fin de la récolte de canne, jusqu'au Grand Kadooment."},
  {id:"indepjm",n:"Independence Day",o:"Jamaïque",a:D(8,6),b:D(8,6),t:"Fête de l'indépendance jamaïcaine."},
  {id:"kuizin",n:"Fèt a kuizinyè",o:"Guadeloupe",a:D(8,8),b:D(8,12),t:"La fête des cuisinières de Pointe-à-Pitre."},
  {id:"gede",n:"Fèt Gede",o:"Haïti",a:D(11,1),b:D(11,2),t:"La fête des Gede, les esprits des morts, à la Toussaint."},
  {id:"nwel",n:"Chanté Nwèl",o:"Toute la Caraïbe",a:D(12,1),b:D(12,24),t:"Les cantiques de Noël, et la table de dominos dans la cour."},
  {id:"junkanoo",n:"Junkanoo",o:"Bahamas, Jamaïque",a:D(12,26),b:D(12,26),t:"Le défilé du lendemain de Noël."},
  {id:"lindepht",n:"Premye janvye",o:"Haïti",a:D(1,1),b:D(1,1),t:"Fête de l'indépendance d'Haïti : soupe joumou et dominos."}
 ];
}
function feteNow(d=new Date()){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();return fetesOf(d.getFullYear()).filter(f=>t>=f.a.getTime()&&t<=f.b.getTime())}
function feteCard(){
 const el=$("#fete");if(!el)return;const f=feteNow();el.hidden=!f.length;if(!f.length)return;
 const x=f[0],y=new Date().getFullYear(),key=x.id+y;
 el.innerHTML=`<b>${esc(x.n)}</b> · ${esc(x.o)}<small>${esc(x.t)}</small>`;
 SV.fete=SV.fete||{};if(!SV.fete[key]){SV.fete[key]=1;SV.coins+=50;save();setTimeout(()=>toast("Bònn fèt ! "+x.n+" : +50 pièces"),1800)}
}
