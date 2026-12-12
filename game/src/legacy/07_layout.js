/* serpent de dominos */
function layoutChain(S){
 const felt=$("#felt"),W=felt.clientWidth,H=felt.clientHeight,box=$("#chain");
 if(!S.chain.length){if(T3)T3.set([],t3Skin());setH(box,`<div class="empty">${S.forced!=null?esc(S.seats[S.turn].n)+" ouvre avec le "+tt(S.forced):""}</div>`);return}
 const n=S.chain.length;let s=Math.min(30,Math.floor(H/7)),pos;
 for(;s>=9;s--){pos=tryLay(S.chain,s,W,H);if(pos)break}
 if(!pos)pos=tryLay(S.chain,9,W,1e5);
 const minY=Math.min(...pos.map(p=>p.y)),maxY=Math.max(...pos.map(p=>p.y+p.h)),oy=(H-(maxY-minY))/2-minY-8;
 const minX=Math.min(...pos.map(p=>p.x)),maxX=Math.max(...pos.map(p=>p.x+p.w)),ox=pos.rows===1?(W-(maxX-minX))/2-minX:0;
 if(T3)T3.set(pos.map((p,k)=>{const c=S.chain[k],a=Math.floor(c/10),b=c%10;return{id:c,a:p.flip?b:a,b:p.flip?a:b,x:p.x+ox,y:p.y+oy,w:p.w,h:p.h}}),t3Skin());
 setH(box,pos.map((p,k)=>{const c=S.chain[k],a=Math.floor(c/10),b=c%10,d=a===b;const x=p.flip?b:a,y=p.flip?a:b;return tileAB(x,y,d,k===S.hi&&S.clk?" new":"",`style="--s:${s}px;left:${(p.x+ox).toFixed(1)}px;top:${(p.y+oy).toFixed(1)}px"`)}).join(""));
}
function tryLay(chain,s,W,H){
 const g=Math.max(2,s*.12),m=s*.6,L=2*s+s*.06+2,Sh=s+2,rowH=2*s+8;
 let x=m,y=m,dir=1,rows=1;const out=[];
 for(const c of chain){
  const d=Math.floor(c/10)===c%10,w=d?Sh:L,h=d?2*s+4:Sh;
  if(dir>0&&x+w>W-m||dir<0&&x-w<m){rows++;y+=rowH+g;dir=-dir;x=dir>0?m:W-m}
  const px=dir>0?x:x-w;out.push({x:px,y:y+(rowH-h)/2,w,h,flip:dir<0});x+=dir*(w+g);
  if(y+rowH>H-m)return null;
 }
 out.rows=rows;return out;
}
