// ภาพทหารแบบพิกเซลละเอียด ใช้ทั้งสนามรบและแผนที่ใหญ่  และการวาดสนามรบแบบซ้ายปะทะขวา
// ในระบบจำลอง ฝ่ายเราอยู่ y มาก (ล่าง)  บนจอหมุนให้ฝ่ายเราอยู่ซ้าย: จอ x = FH-y, จอ y = x
const VK=3,FVW=FH*VK,VS=54,VH=FW*VK+VS,VC=CS*VK;
const shade=(h,k)=>{const n=parseInt(h.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k))).toString(16).padStart(2,'0')).join('')};
const FSPR={};
const SZ={ele:[50,46],inf:[28,30],bow:[28,30],cav:[42,36],gun:[36,28],gal:[44,36],arc:[44,42],fire:[32,32],city:[34,34],dead:[24,12],debris:[22,10]};
const styleOf=n=>NAT[n]&&NAT[n].biome||'temperate';
function headArt(P,x,y,col,e,st){ // หัวกว้าง 8 สูงราว 11  x,y = มุมซ้ายบนของหมวก
  const skin='#e6b88a',sd='#c98f62',hair='#2a1a14',D=shade(col,.62),H=shade(col,1.35);
  P(skin,x+1,y+4,7,7);P(sd,x+1,y+4,2,7,x+2,y+10,5,1);P(hair,x,y+4,2,5);P('#23130c',x+6,y+6,1,2);P('#f0cda6',x+7,y+8,1,1);
  if(e>=3){P(shade(col,.5),x,y+1,9,4);P(shade(col,.72),x+1,y,7,3);P(shade(col,.35),x+6,y+4,5,1);P('#f0c35a',x+6,y+2,1,1)}
  else if(st==='steppe'){P(col,x+2,y-1,5,3);P(H,x+3,y-1,2,1);P('#f0c35a',x+4,y-3,1,2);P('#7a5133',x-1,y+2,11,3);P('#9c6d47',x,y+2,2,1,x+4,y+2,2,1,x+8,y+2,1,1);P('#5b3a24',x-1,y+5,3,3)}
  else if(st==='desert'){P('#f1e7d0',x,y,9,4);P('#cdbd9b',x,y+3,9,1,x+2,y+1,6,1);P(col,x+1,y+2,8,1);P('#f1e7d0',x-1,y+4,2,6);P('#e3b04a',x+5,y,2,2)}
  else if(st==='tropic'){P(hair,x,y+1,9,3);P(hair,x+2,y-2,4,3);P('#e9b949',x,y+3,9,1,x+3,y-1,2,1);P('#fbe29a',x+6,y+3,1,1)}
  else{P('#aeb6bd',x,y+1,9,4);P('#e3e8ec',x+3,y+1,3,2,x+2,y,5,1);P('#7e8890',x,y+4,9,1);P('#8b949b',x-1,y+4,3,5);P('#d2463a',x+4,y-3,1,3,x+2,y-3,2,2)}}
function bodyArt(P,x,y,col,e,st){ // ลำตัวกว้าง 10 สูง 11
  const D=shade(col,.62),M=shade(col,.82),H=shade(col,1.3);P(col,x,y,10,10);P(D,x,y,3,10);P(H,x+8,y+1,1,5);
  if(e<3){for(let j=2;j<6;j+=2)P(M,x+3,y+j,6,1);P(D,x+4,y+1,1,5,x+7,y+1,1,5);P('#e0b354',x+5,y+1,1,1)}else P(M,x+5,y+1,1,6,x+3,y+3,2,2,x+7,y+3,2,2);
  P('#3b2415',x,y+6,10,2);P('#e0b354',x+5,y+6,2,2);P(M,x-1,y+8,12,3);P(D,x-1,y+10,12,1,x+2,y+8,1,3,x+6,y+8,1,3)}
function legArt(P,x,y,f,e){const c=e>=3?'#4b4a3c':'#5d4632';if(f===1){P(c,x-1,y,4,4,x+6,y,4,3);P('#24170f',x-3,y+4,4,3,x+8,y+3,4,3)}else{P(c,x+1,y,3,5,x+6,y,3,5);P('#24170f',x+1,y+5,4,2,x+6,y+5,4,2)}}
function art(g,t,col,f,e,st){ // หันขวาเสมอ พื้นอยู่ที่ขอบล่าง
  const P=(c,...r)=>{for(let i=0;i<r.length;i+=4)PX(g,r[i],r[i+1],c,r[i+2],r[i+3])},D=shade(col,.62),H=shade(col,1.3),skin='#e6b88a',wood='#8d5c36',wl='#b98352',steel='#d8dde1',sk='#8f99a1',gold='#e9b949';
  if(t==='inf'||t==='bow'){const b=f===1?1:0;legArt(P,8,23,f,e);
    if(t==='bow'&&e<1){P('#6d4529',4,11-b,4,11);P(wl,4,11-b,1,11);P('#f2ead6',4,8-b,1,3,6,7-b,1,4);P('#d2463a',5,8-b,1,2)}
    bodyArt(P,8,13-b,col,e,st);headArt(P,9,3-b,col,e,st);
    if(e>=3||(t==='bow'&&e>=1)){P(D,14,15-b,5,3);P('#2f3036',13,15-b,13,2);P(wood,11,16-b,7,3);P(skin,18,16-b,3,3);if(f===2)P('#ffe08a',26,13,2,5);if(t==='inf')P(steel,26,15-b,2,1)}
    else if(t==='inf'){
      if(f===2){P(wood,10,14,14,2);P(steel,23,13,5,3);P('#fff',24,14,4,1);P('#d2463a',21,13,2,4)}else{P(wood,22,4-b,2,25);P(wl,22,4-b,1,25);P(steel,21,1-b,4,4,22,0,2,2);P('#fff',22,1-b,1,3);P('#d2463a',21,5-b,4,2)}
      if(st==='temperate'){P('#4a2a18',14,13-b,8,12);P(col,15,14-b,6,10);P(H,15,14-b,6,1);P(gold,17,17-b,2,4,16,18-b,4,2)}
      else{const face=st==='desert'?'#b9c0c5':st==='steppe'?'#8a5a34':'#b07a44',ed=st==='desert'?'#6f7a82':'#5a3820';P(ed,15,13-b,7,11,14,15-b,9,7);P(face,16,14-b,5,9,15,16-b,7,5);P(col,16,14-b,2,9);P(gold,18,17-b,2,3);P('#fff0c8',18,17-b,1,1)}}
    else{P(D,14,15-b,5,3);P(skin,19,15-b,3,3);P(wood,22,6-b,1,3,23,9-b,2,12,22,21-b,1,3,21,5-b,1,1,21,24-b,1,1);P(wl,23,11-b,1,8);const s=f===2?17:20;P('#f7eed2',s,9-b,1,13);if(f===2){P('#f7eed2',15,15,12,1);P(steel,26,14,2,3)}}}
  else if(t==='cav'){
    if(e>=4){P('#23281d',2,28,37,7,4,26,33,3);P('#4a5140',5,29,6,5,13,29,6,5,21,29,6,5,29,29,6,5);P('#66724f',4,19,34,8);P('#7f8c62',5,19,31,2);P('#7a8760',12,11,17,9);P('#93a078',13,11,14,2);P('#4a5239',28,14,14,3);P(col,16,13,6,5);P('#fff',18,15,2,1);P('#3b4231',8,22,4,3,14,22,4,3);if(f===2)P('#ffd24a',38,11,4,8);return}
    const h='#8f5a34',hd=shade('#8f5a34',.62),hl='#b5794a',b=f===1?1:0;P(hd,...(f===1?[7,29,4,3,4,31,4,3,14,29,3,6,25,29,4,3,28,31,4,3,30,29,3,3]:[9,29,3,6,14,29,3,6,25,29,3,6,30,29,3,6]));P('#1f1510',...(f===1?[4,33,4,2,14,34,4,2,28,33,5,2]:[9,34,4,2,14,34,4,2,25,34,4,2,30,34,4,2]));
    P(h,8,19-b,26,10);P(hl,10,19-b,22,2);P(hd,8,27-b,26,2);P(hd,4,19-b,4,3,3,21-b,3,9);P(h,29,11-b,6,11);P(hl,33,12-b,1,8);P(h,32,9-b,8,6);P(hd,37,12-b,4,3);P('#1f1510',35,10-b,2,2,33,7-b,2,3);P('#2f1c12',28,9-b,3,11);P(gold,33,13-b,6,1);
    P(col,11,20-b,15,9);P(D,11,20-b,3,9);P(gold,11,28-b,15,1,11,20-b,15,1);P(H,18,23-b,3,3);P('#4a2a18',14,18-b,9,3);
    P('#5d4632',18,20-b,4,6);P('#24170f',19,25-b,4,2);bodyArt(P,14,10-b,col,e,st);headArt(P,15,1,col,e,st);
    if(e<3){if(f===2){P(wood,20,14,17,2);P(steel,36,13,5,3);P('#d2463a',34,13,2,4)}else{P(wood,26,2,2,19);P(steel,25,0,4,3);P(col,28,3,6,4);P(H,28,3,6,1)}}else{P('#2f3036',22,13-b,13,2);P(wood,20,14-b,6,3)}}
  else if(t==='ele'){const k='#84888f',kd='#5c6068',kh='#a7abb1',b=f===1?1:0;
    P(kd,...(f===1?[9,34,7,9,17,35,6,9,28,34,7,9,35,35,6,8]:[9,34,7,10,17,34,6,10,27,34,7,10,34,34,6,10]));P('#e9e2d0',...(f===1?[9,42,7,1,28,42,7,1]:[9,43,7,1,27,43,7,1]));
    P(k,7,19-b,31,17,9,17-b,27,3);P(kh,11,17-b,23,2);P(kd,7,32-b,31,4);P(kd,4,20-b,3,3,3,23-b,2,10);
    P(k,34,13-b,11,14,36,11-b,8,3);P(kh,37,11-b,6,2);P(kd,33,15-b,5,11);P(k,34,15-b,3,9);P('#1f1510',41,17-b,2,2);
    if(f===2){P(k,44,20,5,4,47,12,3,10);P(kh,47,12,1,9)}else{P(k,43,22-b,4,14,44,35-b,5,3);P(kh,45,23-b,1,12)}P('#f7f0dc',42,26-b,7,2,47,24-b,2,2);
    P(gold,36,10-b,8,2,39,8-b,2,2);P(col,12,18-b,18,12);P(D,12,27-b,18,3);P(gold,12,29-b,18,1,12,18-b,18,1);P(H,19,21-b,4,4);P(gold,20,22-b,2,2);
    P('#5b3a22',13,11-b,15,7);P(wl,13,11-b,15,1,13,14-b,15,1);P(D,16,3-b,7,8);P(col,18,4-b,5,7);P(skin,18,0,5,4);P('#2a1a14',17,0,2,3);P(gold,17,0,6,1);P(wood,26,1,2,14);P(steel,25,0,4,3);P(col,29,2,7,4);P(gold,29,5,7,1)}
  else if(t==='gun'){
    if(e<1){P(wood,3,22,30,3);P(wl,3,22,30,1);P('#5b3a22',5,23,6,5,25,23,6,5);P(wl,7,25,2,2,27,25,2,2);P(wood,9,9,3,14,23,9,3,14,9,9,17,3);P('#5b3a22',12,14,11,2);if(f===2){P(wood,16,1,3,14);P('#8b867c',14,0,7,5);P('#b7b2a6',15,0,3,2)}else{P(wood,2,13,16,3);P('#8b867c',0,8,7,6);P('#b7b2a6',1,9,3,2)}P(col,24,3,1,6,25,3,7,4)}
    else{P('#33343b',9,11,24,7);P('#5b5d67',9,11,24,2);P('#1f2025',31,10,3,9,12,11,2,7,20,11,2,7);P(wood,1,19,16,3);P(wl,1,19,16,1);P('#4a2f1d',11,15,12,13);P(wl,13,17,8,9);P('#4a2f1d',16,15,2,13,11,20,12,2);P(gold,16,20,2,2);if(f===2){P('#ffd24a',33,9,3,11);P('#fff4d0',33,12,2,5)}}}
  else if(t==='city'){ // f=1 คือเมืองหลวงของผู้เล่น
    const R=f?'#d9a02e':D,R2=f?'#ffd977':H,wall='#efe3c8',ws='#bfae8c';if(st==='steppe'){for(const[x,y,w]of[[1,17,14],[18,18,14],[9,10,16]]){P(wall,x,y+7,w,9);P(ws,x,y+7,3,9);P(col,x,y+9,w,2);P('#d6c7a4',x+1,y+4,w-2,3,x+3,y+2,w-6,2);P(R,x+w/2-2,y,4,2);P('#4a2a18',x+w/2-2,y+11,4,5)}}
    else if(st==='desert'){P(wall,4,18,26,15);P(ws,4,18,4,15);P(R,10,9,14,9,12,6,10,3,15,4,4,2);P(R2,13,7,3,8);P(gold,16,0,2,4);for(const x of[1,28]){P(wall,x,9,5,24);P(ws,x,9,2,24);P(R,x,6,5,3,x+1,4,3,2)}P('#4a2a18',14,24,6,9);P('#7a6a4c',8,22,3,4,23,22,3,4)}
    else if(st==='tropic'){P(ws,2,29,30,4);P(wall,5,25,24,4,8,21,18,4);P(R,3,19,28,3,7,16,20,3);P(R2,7,16,20,1,3,19,28,1);P(wall,12,10,10,6);P(R,13,6,8,4,14,3,6,3,16,0,2,3);P(R2,14,4,2,10);P('#4a2a18',15,24,5,9);for(const x of[3,27]){P(wall,x,20,4,9);P(R,x,14,4,6,x+1,11,2,3)}}
    else{P(ws,4,29,26,4);P(wall,7,23,20,6,10,14,14,5);P(R,3,20,28,3,1,19,3,2,30,19,3,2);P(R2,4,20,26,1);P(R,7,11,20,3,5,10,3,2,26,10,3,2);P(R2,8,11,18,1);P(R,11,5,12,3,10,4,2,2,22,4,2,2);P(wall,13,8,8,3);P(gold,16,0,2,5);P('#4a2a18',14,25,6,8);P('#8c3a30',9,24,2,5,23,24,2,5,12,15,2,4,20,15,2,4)}}
  else if(t==='dead'){P(col,6,6,10,4);P(D,6,9,10,1);P(skin,16,5,5,5);P('#2a1a14',19,4,3,5);P('#5d4632',1,7,5,3);P(sk,17,2,6,2);P(wood,2,3,13,1)}
  else if(t==='debris'){P(wood,1,6,14,3);P(wl,1,6,14,1);P('#5b3a22',8,2,3,5,15,7,5,2);P('#e6cf9f',3,3,5,3)}
  else if(e>=3){const w=t==='fire'?24:38,x=t==='fire'?4:3,y=SZ[t][1];P('#6c7d85',x,y-10,w,7);P('#93a5ad',x,y-10,w,1);P('#6c7d85',x+w-1,y-12,4,6);P('#3d4a50',x+2,y-4,w-3,2);P('#b04a3c',x+2,y-3,w-4,1);for(let i=0;i<w-6;i+=5)P('#3d4a50',x+4+i,y-7,2,1);
    if(t!=='fire'){P('#9fb0b7',12,y-17,15,7);P('#c3d0d5',12,y-17,15,1);P('#33404a',14,y-15,3,2,19,y-15,3,2,24,y-15,2,2);P('#4b5960',16,y-26,5,9);P('#2c363b',16,y-26,5,2);P('#4b5960',28,y-14,5,4,31,y-13,9,2);if(t==='arc'){P('#4b5960',5,y-14,6,4,0,y-13,7,2);P('#9fb0b7',22,y-22,4,5)}P('#2c363b',24,y-28,1,11)}else{P('#9fb0b7',12,y-15,8,5);P('#4b5960',19,y-12,8,2)}P(col,t==='fire'?14:25,y-(t==='fire'?20:28),6,4)}
  else{const y=SZ[t][1],w=t==='fire'?22:36,x=4;P(wood,x,y-10,w,7,x-2,y-13,5,5,x+w-3,y-14,5,6);P(wl,x-1,y-10,w+2,1,x-2,y-13,4,1,x+w-3,y-14,5,1);P('#5b3a22',x+2,y-4,w-4,2,x,y-7,w,1);P('#3f2616',x+4,y-3,w-8,1);P(gold,x+w-1,y-12,2,2);
    if(t==='gal'){for(let i=0;i<5;i++){P(col,8+i*6,y-12,4,4);P(gold,9+i*6,y-11,2,2);PX(g,7+i*6+(f===1?2:0),y-5,'#e0bd84',1,5)}P('#5b3a22',21,4,2,y-14);P('#f5ecd3',11,6,22,12);P('#d8c9a2',11,16,22,2,11,6,2,12);P(col,11,10,22,4);P(gold,20,10,4,4);P(col,22,1,8,3)}
    else if(t==='arc'){P('#5b3a22',14,4,2,y-14,30,9,2,y-19);P('#ead6a8',4,6,20,20,23,11,17,15);P('#cdb482',4,24,20,2,23,24,17,2,4,6,2,20);for(let i=0;i<4;i++)P(shade(col,.9),4,9+i*4,20,1);for(let i=0;i<3;i++)P(shade(col,.9),23,14+i*4,17,1);P(col,12,14,5,5);P(gold,13,15,3,3);P(col,16,1,8,4);P('#5b3a22',6,y-13,8,4);P('#b04a3c',5,y-14,10,2)}
    else{P('#7a5c38',7,y-15,16,5);for(let i=0;i<9;i++){const h=8+((i*7+f*5)%10);PX(g,5+i*2,y-11-h,['#fff0a8','#ffc23b','#ff8b3b','#e0452b'][(i+f)%4],3,h)}P('#4a4038',10,2+f,4,3,16,0,5,3)}}}
function spr(t,col,f,L,st){const e=S.era,k=t+col+f+(L?1:0)+e+(st||'');if(FSPR[k])return FSPR[k];
  const[w,h]=SZ[t],c=document.createElement('canvas');c.width=w+2;c.height=h+2;const g=c.getContext('2d');g.save();if(L){g.translate(w+2,0);g.scale(-1,1)}g.translate(1,1);art(g,t,col,f,e,st);g.restore();
  const W=w+2,H=h+2,I=g.getImageData(0,0,W,H),a=I.data,A=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&a[(y*W+x)*4+3]>0,o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))o.push((y*W+x)*4);
  for(const i of o){a[i]=30;a[i+1]=19;a[i+2]=14;a[i+3]=255}g.putImageData(I,0,0);return FSPR[k]=c}
// วางให้เท้าอยู่ที่ x,y
const stamp=(g,t,col,f,x,y,L,k=1,st)=>{const c=spr(t,col,f,L,st);if(k===1)g.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height+1));else g.drawImage(c,x-c.width*k/2,y-c.height*k+1,c.width*k,c.height*k)};

const TCOL={tropic:['#6f9f48','#80b254','#5d8a3c','#94c264'],temperate:['#7c9d52','#8fb062','#698742','#a5c274'],steppe:['#a8a45b','#bab56c','#928d49','#cdc87f'],desert:['#d0b478','#e0c68f','#ba9d60','#eed9a8']};
const vx=y=>(FH-y)*VK,vy=x=>x*VK+VS;
const disc=(g,c,x,y,rx,ry)=>{g.fillStyle=c;for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+.4))**2)));g.fillRect(Math.round(x)-w,Math.round(y)+j,w*2+1,1)}};
function treeArt(g,x,y,s,bio,seed){ // x,y = โคนต้น
  g.fillStyle='#0000002e';g.beginPath();g.ellipse(x+3*s,y,9*s,3.4*s,0,0,7);g.fill();const pal=bio==='desert'||(bio==='tropic'&&seed%3===0);
  if(pal){for(let i=0;i<14*s;i++)PX(g,x-1+Math.sin(i/7)*2,y-i,i%3?'#8a6238':'#6d4a29',3,1);const X=x+Math.sin(2)*2,Y=y-14*s;for(const[a,l]of[[-2.9,10],[-2.3,10],[-.8,10],[-.2,10],[.4,8],[2.7,8]])for(let i=0;i<l*s;i++){const px=X+Math.cos(a)*i,py=Y+Math.sin(a)*i*.7+i*i*.045/s;PX(g,px-1,py,i%2?'#3f7a3c':'#5b9b4c',3,2)}disc(g,'#7a4b28',X,Y+1,1,1);return}
  if(bio==='steppe'){disc(g,'#5c6b35',x,y-4*s,7*s|0,4*s|0);disc(g,'#76864a',x-1,y-6*s,5*s|0,3*s|0);disc(g,'#93a25f',x-2,y-7*s,2,1);return}
  PX(g,x-1,y-8*s,'#5a3a22',3,8*s);PX(g,x-1,y-8*s,'#7a5232',1,8*s);const c=bio==='temperate'&&seed%4===1?['#2c4f33','#3f6f45','#57905a','#7bb175']:['#24472c','#34653a','#4b874a','#6fae62'];
  if(bio==='temperate'&&seed%2){for(let i=0;i<4;i++){const w=(9-i*2)*s;disc(g,c[0],x,y-(6+i*5)*s,w|0,3);disc(g,c[1],x-1,y-(7+i*5)*s,(w-1)|0,2);disc(g,c[2],x-2,y-(8+i*5)*s,(w-4)|0,1)}return}
  disc(g,c[0],x,y-13*s,10*s|0,8*s|0);disc(g,c[1],x-1,y-15*s,9*s|0,7*s|0);disc(g,c[2],x-3*s,y-17*s,5*s|0,4*s|0);disc(g,c[1],x+5*s,y-13*s,4*s|0,3*s|0);disc(g,c[3],x-4*s,y-19*s,2*s|0,1);for(let i=0;i<7;i++)PX(g,x-7*s+((seed*7+i*5)%(14*s|0)),y-(9+((seed+i*3)%9))*s,i%2?c[3]:c[0],2,1)}
let GROUND=null;
function fieldBg(b){ // พื้นสนาม วาดครั้งเดียวจนกว่าสนามจะเปลี่ยน
  const key=b.f+b.land+S.era+(b.walls?1:0)+(b.sea?1:0);if(GROUND&&GROUND.key===key)return GROUND;const c=document.createElement('canvas');c.width=FVW;c.height=VH;c.key=key;const g=c.getContext('2d'),bio=LANDF[b.land][1],C=TCOL[bio]||TCOL.temperate,dry=bio==='desert',H=(a,m)=>{const v=Math.sin(a*127.1+m*311.7)*43758.5453;return v-Math.floor(v)},FHt=VH-VS;
  // ฟ้า แสง เมฆ และทิวเขาไกล
  const sky=(b.sea?['#4f86b3','#78a9c8','#a9ccd6','#e0e6cf','#f4dcae']:dry?['#6f9fc0','#9dbccb','#cfd0bd','#f0d8a6','#f7c98a']:['#5a8bb5','#86adc6','#b4cdd0','#e4dcc0','#f5cf9d']).map(rgb),I=g.createImageData(FVW,VH),d=I.data;
  for(let y=0;y<VS;y++)for(let x=0;x<FVW;x++){const v=clampN(y/VS*4+((x+y)%2?.14:-.14),0,3.99),i=v|0,k=Math.floor((v-i)*4)/4,o=(y*FVW+x)*4;for(let m=0;m<3;m++)d[o+m]=sky[i][m]+(sky[i+1][m]-sky[i][m])*k;d[o+3]=255}
  const P=C.map(rgb),dirt=rgb(dry?'#c19a5c':'#a58a57'),W=[rgb('#1f6f8f'),rgb('#2c83a2'),rgb('#3d97b2'),rgb('#5fb1c4')],sand=rgb(dry?'#a88650':'#d3bf86'),wet=rgb('#8fae7a');
  const wat=(x,y)=>{const X=x+(vn(y/13,7)-.5)*13+(vn(y/4,3)-.5)*3,Y=y+(vn(x/13,11)-.5)*11,cx=BH-1-Math.floor(X/VC),cy=Math.floor(Y/VC);if(cx<0||cx>=BH)return false;const t=b.f[cx*BW+clampN(cy,0,BW-1)];return t==='w'||t==='f'},river=/[wf]/.test(b.f);
  for(let y=0;y<FHt;y++)for(let x=0;x<FVW;x++){const o=((y+VS)*FVW+x)*4;let q,l=1;d[o+3]=255;
    if(b.sea){const v=vn(x/60,y/24)*.6+vn(x/11+y/30,y/4)*.4;q=W[v<.36?0:v<.56?1:v<.72?2:v<.76?3:1];l=.86+y/FHt*.2}
    else{const v=vn(x/46,y/34)*.55+vn(x/12,y/8)*.3+vn(x/3,y/2)*.15+((x+y)%2)*.02;q=v<.36?P[2]:v<.55?P[0]:v<.69?P[1]:P[3];const m=vn(x/40+50,y/16+9);if(m>.73&&(x*7+y*3)%5<(m-.73)*26)q=dirt;l=.9+y/FHt*.14;
      if(river){if(wat(x,y)){const s=!wat(x-4,y)||!wat(x+4,y)||!wat(x,y-4)||!wat(x,y+4),v2=vn(x/5,y/16)*.7+vn(x/2,y/5)*.3;q=s?W[3]:W[v2<.4?0:v2<.62?1:2];l=1}else if(wat(x-3,y)||wat(x+3,y)||wat(x,y-3)||wat(x,y+3))q=sand;else if(wat(x-6,y)||wat(x+6,y))q=wet}}
    for(let m=0;m<3;m++)d[o+m]=q[m]*l}
  g.putImageData(I,0,0);
  disc(g,'#fff3cf',b.sea?88:70,17,8,8);disc(g,'#ffffff',b.sea?88:70,17,6,6);for(let i=0;i<5;i++){const x=H(i,4)*FVW,y=8+H(i,9)*18;for(let j=0;j<5;j++)disc(g,j<3?'#ffffffa0':'#ffffff70',x+j*9-18,y+(j%2)*2,8-Math.abs(j-2)*2,3)}
  const ridge=(cl,hi,amp,base,s,seed)=>{for(let x=0;x<FVW;x++){const h=base+vn(x/s+seed,seed)*amp+vn(x/(s/4)+seed,2)*amp*.25|0,h2=base+vn((x+2)/s+seed,seed)*amp+vn((x+2)/(s/4)+seed,2)*amp*.25|0;PX(g,x,VS-h,h2>h?cl:hi,1,h)}};
  if(b.sea){PX(g,0,VS-2,'#5fa3ba',FVW,2);for(let i=0;i<3;i++){const x=40+i*120+H(i,3)*40|0;for(let k=0;k<60;k++){const h=Math.sin(k/60*3.14)*(7+vn(k/8+i*9,1)*6)|0;PX(g,x+k,VS-2-h,k%3?'#7899a0':'#86a7aa',1,h)}}}
  else{ridge('#8aa3b4','#9bb3c0',22,12,44,3);if(dry)ridge('#d9b77c','#e8cc97',11,5,60,8);else{ridge('#6f9189','#7fa196',14,7,36,9);ridge(shade(C[2],.82),C[2],6,3,22,5);for(let i=0;i<46;i++)treeArt(g,H(i,8)*FVW|0,VS+1+H(i,5)*3|0,.45+H(i,2)*.25,bio,i+1)}
    if(b.walls){const s='#b3a78e',e='#7d725d',x0=262;PX(g,x0,VS-26,s,116,28);for(let j=0;j<5;j++)for(let i=0;i<16;i++)PX(g,x0+i*8+(j%2)*4,VS-22+j*5,e,1,4);for(let j=0;j<5;j++)PX(g,x0,VS-18+j*5,'#9c9079',116,1);for(let i=0;i<15;i++)PX(g,x0+i*8,VS-30,s,5,4);
      for(const x of[x0+6,x0+50,x0+92]){PX(g,x,VS-40,s,18,42);PX(g,x,VS-40,e,4,42);PX(g,x+14,VS-40,'#cabfa6',2,42);PX(g,x+7,VS-30,'#2a1c12',4,7);for(const[k,w]of[[0,28],[5,20]]){PX(g,x+9-w/2,VS-42-k*1.6,'#7f2f2a',w,4);PX(g,x+9-w/2,VS-43-k*1.6,'#b84c40',w,2);PX(g,x+8-w/2,VS-45-k*1.6,'#b84c40',3,2);PX(g,x+8+w/2,VS-45-k*1.6,'#b84c40',3,2)}PX(g,x+8,VS-54,'#e0b354',2,4)}}
    // พืช ดอกไม้ และหินเล็กๆ
    for(let i=0;i<230;i++){const x=H(i,5)*FVW|0,y=VS+6+H(i,6)*(FHt-8)|0;if(river&&wat(x,y-VS))continue;const k=i%9;if(k<6){PX(g,x,y-3,C[2],1,4);PX(g,x+2,y-4,C[3],1,5);PX(g,x+4,y-2,C[2],1,3)}else if(k<8&&!dry){PX(g,x,y,['#fff2b8','#f7a8b8','#ffffff'][i%3],2,2);PX(g,x+1,y+2,C[2],1,2)}else{disc(g,'#6f6b60',x,y,3,2);disc(g,'#a39e90',x-1,y-1,2,1)}}}
  const L=[];for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const t=b.f[y*BW+x],X=(BH-1-y)*VC,Y=x*VC+VS;
    if(t==='f'){L.push([Y,()=>{PX(g,X-6,Y+36,'#0000003a',VC+12,5);PX(g,X-6,Y+7,'#5b3a22',VC+12,30);for(let i=0;i<9;i++){PX(g,X-6+i*6,Y+8,i%2?'#b98a55':'#a87a48',5,27);PX(g,X-6+i*6,Y+8,'#d0a36c',5,1);PX(g,X-3+i*6,Y+14+(i*7)%15,'#7d5832',1,4)}for(const e of[4,33]){PX(g,X-6,Y+e,'#7a5030',VC+12,3);PX(g,X-6,Y+e,'#c08d58',VC+12,1);for(let i=0;i<4;i++)PX(g,X-6+i*16,Y+e-4,'#6b4429',3,8)}}])}
    if(t==='W'||t==='G'||t==='o')L.push([Y,()=>{const s='#b3a78e',e='#7d725d',l='#cfc4ab';const col=(yy,h)=>{PX(g,X+33,yy,'#00000038',8,h);PX(g,X+7,yy,s,26,h);PX(g,X+7,yy,e,5,h);PX(g,X+30,yy,l,2,h);for(let j=0;j<h;j+=6){PX(g,X+12,yy+j,'#9c9079',18,1);PX(g,X+15+(j/6%2)*7,yy+j,'#9c9079',1,6)}for(let j=0;j<h;j+=10){PX(g,X+3,yy+j,s,7,6);PX(g,X+3,yy+j,l,7,1);PX(g,X+3,yy+j+6,e,7,1)}};
      if(t==='o'){col(Y,6);col(Y+36,6);PX(g,X+10,Y+13,'#4a2f1d',13,4);PX(g,X+20,Y+25,'#6b4429',12,4);disc(g,'#8d826d',X+15,Y+31,4,2)}else col(Y,VC)}]);
    if(t==='h')L.push([Y,()=>{disc(g,'#0000002c',X+24,Y+28,21,13);disc(g,shade(C[2],.8),X+21,Y+25,21,14);disc(g,C[2],X+21,Y+22,20,13);disc(g,C[0],X+20,Y+18,17,10);disc(g,C[1],X+18,Y+15,12,7);disc(g,C[3],X+15,Y+12,7,3);for(let i=0;i<6;i++){const a=X+6+H(i+x,y)*28|0;PX(g,a,Y+27+H(i,x)*6|0,'#7b7565',4,2);PX(g,a,Y+26+H(i,x)*6|0,'#aaa390',3,1)}}]);
    if(t==='t')for(const[a,e]of[[9,14],[29,11],[18,25],[36,28],[7,36],[27,40]])L.push([Y+e,()=>treeArt(g,X+a,Y+e,.85+H(a,e)*.3,bio,x*7+y*3+a)]);
    if(t==='s')L.push([Y-900,()=>{for(let j=0;j<VC;j++)for(let i=0;i<VC;i++){const r=Math.hypot(i-21,(j-21)*1.2)+(vn(i/5+x*9,j/5+y*9)-.5)*10;if(r<19)PX(g,X+i,Y+j,r<9?'#a6dcd0':r<14?'#79c4c2':'#55aab8',1,1)}for(let i=0;i<4;i++)PX(g,X+10+i*6,Y+14+i*5,'#eafaf4',6,1)}]);
    if(t==='i')L.push([Y-900,()=>{for(let j=0;j<VC;j++)for(let i=0;i<VC;i++){const r=Math.hypot(i-21,(j-21)*1.15)+(vn(i/6+x*9,j/6+y*9)-.5)*9;if(r<21)PX(g,X+i,Y+j,r<11?((i+j)%5?C[0]:C[1]):r<15?'#ead7a0':r<17?'#d8c188':'#8fd0cc',1,1)}treeArt(g,X+16,Y+22,.8,'desert',3);treeArt(g,X+27,Y+25,.7,'tropic',1)}])}
  L.sort((a,z)=>a[0]-z[0]).forEach(q=>q[1]());
  const v=g.createRadialGradient(FVW/2,VH*.55,FVW*.33,FVW/2,VH*.55,FVW*.72);v.addColorStop(0,'#0000');v.addColorStop(1,'#1a0f0838');g.fillStyle=v;g.fillRect(0,0,FVW,VH);return GROUND=c}
const LINEUP=[[0,10],[-14,10],[14,10],[0,-9],[-14,-9],[14,-9]];
function troopSprites(b,u,now,out){
  const X=vx(u.y),Y=vy(u.x)+11,col=u.s?'#c93a31':'#2f78c8',st=u.s?styleOf(b.nat):styleOf(S.civ),q=clampN(u.str/u.max,0,1),fight=u.eng&&!u.fl,mv=u.mo>0||u.fl,fx=-Math.sin(u.a),fy=Math.cos(u.a),L=fx<-.12?true:fx>.12?false:!!u.s,sp=u.fl?1.5:1;
  const el=ab(u)==='ele'&&S.era<3,big=u.t==='cav',N=b.sea?Math.ceil(q*3):u.t==='gun'?Math.ceil(q*3):el?Math.ceil(q*3):big?Math.ceil(q*4):Math.max(1,Math.ceil(q*6));
  for(let i=0;i<N;i++){const s=b.sea?[[-14,-9],[2,9],[17,-9]][i]:el?[[0,13],[-14,-13],[14,-13]][i]:big?[[-11,13],[11,13],[-11,-15],[11,-15]][i]:u.t==='gun'?[[0,6],[-12,-11],[12,-11]][i]:LINEUP[i];
    const j=((u.id*7+i*13)%5-2)*.8,lat=s[0]*sp+j,dep=s[1]*sp+(fight?Math.sin(now/120+i*2.3+u.id)*3:0),x=b.sea?X+s[1]*1.6:X+fx*dep-fy*lat,y=Y+(b.sea?s[0]:fy*dep+fx*lat);
    const t=el?'ele':u.t==='gun'&&i?'bow':u.t,ph=(now/170+i*1.7+u.id|0);let f=fight?(ph%3===0?2:0):mv?ph%2:0;if(b.sea)f=(now/260+i|0)%2;else if(t==='gun'&&!i)f=fight||u.sh>0?2:0;
    out.push([y,()=>{if(b.sea){PX(g0,x-20,y-1,'#ffffff55',40,2);PX(g0,x-16,y+1,'#ffffff2a',32,1);for(let w=1;w<4;w++)PX(g0,L?x+18+w*5:x-22-w*5,y-1+(w%2),'#ffffff40',4,1)}else{g0.fillStyle='#00000038';g0.beginPath();g0.ellipse(x+1,y-1,big?16:8,big?4:2.6,0,0,7);g0.fill()}stamp(g0,t,col,f,x,y+(b.sea?Math.sin(now/420+x)*1.4:0),L,1,st)}])}}
let g0=null;
function troopTag(g,b,u,now,on){const X=vx(u.y)|0,Y=vy(u.x)|0,col=u.s?'#c93a31':'#2f78c8',q=clampN(u.str/u.max,0,1),ty=Y-(b.sea?40:u.t==='cav'?40:32),t=u.fl?'!':u.last?'★':u.s?'':u.id;
  if(!u.s||u.fl||u.last){const w=Math.sin(now/200+u.id);PX(g,X-1,ty-1,'#1e130e',2,17);PX(g,X,ty-2,'#e9b949',2,2);PX(g,X+1,ty,'#1e130e',17,13);PX(g,X+2,ty+1,u.fl?'#f4f1e6':on?'#f0a92c':col,14,11);PX(g,X+16,ty+3+w,'#1e130e',3,7);PX(g,X+16,ty+4+w,u.fl?'#d5d0c0':shade(col,.75),2,5);g.fillStyle=u.fl?'#444':'#fff';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText(t,X+9,ty+10)}
  if(u.sp){PX(g,X-9,ty+1,'#1e130e',8,8);PX(g,X-8,ty+2,'#f0c35a',6,6);PX(g,X-6,ty+4,u.s?'#c93a31':'#2f78c8',2,2)}
  g.fillStyle='#1e130ed8';g.beginPath();g.roundRect(X-19,Y+27,38,7,3);g.fill();PX(g,X-17,Y+28,q>.5?'#8fdc8a':q>.25?'#ffc94f':'#ff7a5c',Math.round(34*q),3);PX(g,X-17,Y+32,u.m>30?'#7cc4ff':'#ffd24a',Math.round(34*clampN(u.m/100,0,1)),1)}
function drawBattle(now){
  const b=S.battle,cv=$('bcv');if(!b||!cv){BT.raf=0;return}const raw=Math.min(.18,(now-(BT.last||now))/1000),cut3=Math.ceil(raw/.06)||1,dt0=raw/cut3;BT.last=now;
  if(b.phase==='fight'&&BT.play){for(let i=0;i<BT.sp*cut3;i++){const r=stepFight(b,dt0);for(const s of r.shots)sfx(s[4]>1?'cannon':'arrow'),BT.fx.push({s,t:now+R01()*180,d:s[4]===3?260:s[4]===2?800:s[4]?620:480});for(const u of r.dead)for(let k=0;k<(b.sea?2:4);k++)BT.mark.push([u.x+(R01()-.5)*13,u.y+(R01()-.5)*10,u.s]);
      if(!(b.t%1.1>dt0)&&!b.sea)for(const u of b.u)if(u.eng&&R01()<.4)BT.mark.push([u.x+(R01()-.5)*13,u.y+(R01()-.5)*10,u.s]);
      if(r.over){BT.play=false;const over=r.over;BT.timer=setTimeout(()=>{if(S.battle===b&&b.phase==='fight'){endBattle(b,over===1?'win':'lose');showBattle()}},900);break}}
    if(BT.mark.length>90)BT.mark.splice(0,BT.mark.length-90);if(now-(BT.pt||0)>350){BT.pt=now;if(BT.sel!=='all'&&!b.u.some(u=>u.id===BT.sel))BT.sel=null;paintBattle()}if(now-(BT.sv||0)>4000){BT.sv=now;save()}}
  const g=g0=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;g.drawImage(fieldBg(b),0,0);
  if(b.sea)for(let i=0;i<120;i++){const w=(Math.sin(now/600+i*1.7)+1)*4;PX(g,(i*97+now/140*(i%3+1)*.5)%FVW,VS+(i*71)%(VH-VS),i%4?'#7cc0d066':'#e2f4f499',4+w,1)}
  else if(/w/.test(b.f))for(let i=0;i<30;i++){const k=(i*17+(now/900|0))%(BW*BH);if(b.f[k]==='w'){const X=(BH-1-(k/BW|0))*VC+10+(i*7)%22,Y=k%BW*VC+VS+(i*11+now/60)%VC;PX(g,X,Y,'#dff3f688',5,1)}}
  for(let k=0;k<b.f.length;k++)if(b.f[k]==='G'){const X=(BH-1-(k/BW|0))*VC,Y=k%BW*VC+VS,hp=clampN((b.gate&&b.gate[k]||0)/gateHP(b.foe0),0,1);PX(g,X+9,Y+5,'#1e130e',22,32);for(let i=0;i<5;i++){PX(g,X+11,Y+7+i*6,'#7a5030',18,5);PX(g,X+11,Y+7+i*6,'#a87044',18,1)}PX(g,X+16,Y+6,'#3a3a40',3,30);PX(g,X+24,Y+6,'#3a3a40',2,30);g.fillStyle='#1e130e';g.beginPath();g.roundRect(X,Y-4,42,7,3);g.fill();PX(g,X+2,Y-3,'#f0c35a',Math.round(38*hp),4)}
  const plan=b.phase==='plan';
  if(plan){g.fillStyle='#ffffff24';g.fillRect(0,VS,(FH-86)*VK,VH-VS);for(let y=VS;y<VH;y+=8)PX(g,(FH-86)*VK,y,'#fff4d0',2,4)}
  for(const[x,y,s]of BT.mark)stamp(g,b.sea?'debris':'dead',s?'#9c332c':'#2a5f9c',0,vx(y),vy(x)+11,s);
  const SEL=b.phase==='end'?[]:b.u.filter(u=>u.s===0&&(BT.sel==='all'||BT.sel===u.id));
  for(const u of SEL){const X=vx(u.y),Y=vy(u.x)+3,p=1+Math.sin(now/220)*.04;g.fillStyle='#fff2b026';g.strokeStyle='#ffe48a';g.lineWidth=2;g.beginPath();g.ellipse(X,Y+4,28*p,25*p,0,0,7);g.fill();g.stroke();const t=u.o==='mv'?{x:u.tx,y:u.ty}:u.o==='at'?b.u.find(q=>q.id===u.tg):null;if(t){g.setLineDash([6,5]);g.lineDashOffset=-now/50;g.lineWidth=2.4;g.strokeStyle=u.o==='at'?'#ff8a6a':'#fff8d0';g.beginPath();g.moveTo(X,Y);g.lineTo(vx(t.y),vy(t.x));g.stroke();g.setLineDash([]);if(u.o==='at'){g.beginPath();g.ellipse(vx(t.y),vy(t.x)+6,26,23,0,0,7);g.stroke()}}}
  const L=[],hid=u=>plan&&u.hid&&!b.scout;for(const u of b.u)if(!hid(u))troopSprites(b,u,now,L);L.sort((a,c)=>a[0]-c[0]);for(const q of L)q[1]();
  for(const u of b.u){if(hid(u)){const X=vx(u.y),Y=vy(u.x);g.fillStyle='#0003';g.beginPath();g.ellipse(X+4,Y+16,16,5,0,0,7);g.fill();PX(g,X-2,Y-22,'#1e130e',4,38);PX(g,X+1,Y-23,'#1e130e',26,21);PX(g,X+3,Y-21,'#c93a31',22,17);g.fillStyle='#fff';g.font='bold 14px sans-serif';g.textAlign='center';g.fillText('?',X+14,Y-7)}else troopTag(g,b,u,now,SEL.includes(u))}
  // ฝุ่นและประกายดาบตรงจุดปะทะ
  if(b.phase==='fight'&&!b.sea)for(const u of b.u)if(u.eng&&!u.fl){const fx=-Math.sin(u.a),fy=Math.cos(u.a),z=(now/260+u.id*.37)%1,k=(now/260+u.id*.37|0),j=((k*37+u.id*11)%31)-15,X=vx(u.y)+fx*22-fy*j,Y=vy(u.x)+fy*22+fx*j,a=Math.atan2(fy,fx);
    for(let i=0;i<3;i++){const y=(now/700+i*.33+u.id*.2)%1;g.fillStyle=`rgba(226,208,172,${.38*(1-y)})`;g.beginPath();g.arc(vx(u.y)+fx*18+(i-1)*13*Math.abs(fy)+(i-1)*5,vy(u.x)+14-y*10+(i-1)*12*Math.abs(fx),4+y*7,0,7);g.fill()}
    if(z<.55){g.strokeStyle=`rgba(255,240,180,${1-z*1.5})`;g.lineWidth=2.6;g.beginPath();g.arc(X-fx*7,Y-5-fy*7,11,a-1.2+z*2.6,a+.1+z*2.6);g.stroke();for(let i=0;i<4;i++){const r=z*14,w=i*1.57+.6;PX(g,X+Math.cos(w)*r,Y-5+Math.sin(w)*r,'#fff6cf',2,2)}}}
  if(plan)for(const u of b.u)if(u.s===0){const X=vx(u.y)+25,Y=vy(u.x)+4,q=u.o;g.fillStyle='#fff8e6';if(q==='hold')PX(g,X,Y-8,'#fff8e6',4,16);else if(q==='wait')for(let i=0;i<3;i++)PX(g,X,Y-7+i*6,'#fff8e6',3,3);else{const d=q==='left'?-9:q==='right'?9:0;g.beginPath();g.moveTo(X+11,Y+d);g.lineTo(X+2,Y+d-6);g.lineTo(X+2,Y+d+6);g.fill();if(d)PX(g,X-2,Math.min(Y,Y+d),'#fff8e6',3,Math.abs(d)+1)}}
  BT.fx=BT.fx.filter(f=>now<f.t+f.d);for(const f of BT.fx){if(now<f.t)continue;const[x,y,X,Y,k,s]=f.s,z=(now-f.t)/f.d,ax=vx(y),ay=vy(x),ex=vx(Y),ey=vy(X);
    if(k===3){if(z<.8)for(let i=0;i<7;i++)PX(g,(ax+ex)/2+Math.cos(i*.9+ax)*14*z,(ay+ey)/2+Math.sin(i*.9)*12*z,'#fff4d0',2,2)}
    else if(k===2){for(const[c,r]of[['#e0452b88',36],['#ff8b3baa',27],['#ffd24acc',17],['#fff6cf',8]]){g.fillStyle=c;g.globalAlpha=1-z*.8;g.beginPath();g.arc(ex,ey,6+r*Math.min(1,z*1.6),0,7);g.fill()}g.globalAlpha=1}
    else for(let i=0;i<(k?2:6);i++){const w=clampN(z*1.15-i*.02,0,1),w2=Math.max(0,w-.035),j=(i-2.5)*5,H2=k?36:24,px=v=>ax+(ex-ax)*v,py=v=>ay-8+(ey-ay)*v+j-Math.sin(v*3.14)*H2;if(k){disc(g,'#1e130e',px(w),py(w),2,2);PX(g,px(w2),py(w2),'#cfc8b888',2,2)}else{g.strokeStyle=s?'#ffd0b8':'#fff6da';g.lineWidth=1.3;g.beginPath();g.moveTo(px(w2),py(w2));g.lineTo(px(w),py(w));g.stroke()}}
    if(k===1&&z>.86){disc(g,'#ff8b3bcc',ex,ey,12,10);disc(g,'#ffd24a',ex,ey-1,8,7);disc(g,'#fff6cf',ex,ey-2,4,3)}}
  if(b.sea&&S.era<3){g.save();g.translate(FVW-26,26);g.fillStyle='#14231fd8';g.beginPath();g.arc(0,0,20,0,7);g.fill();g.strokeStyle='#e9b949';g.lineWidth=1.5;g.stroke();g.rotate(b.wind+Math.PI/2);g.fillStyle='#fff4d0';g.beginPath();g.moveTo(15,0);g.lineTo(-2,-9);g.lineTo(-2,9);g.closePath();g.fill();g.fillRect(-13,-2,12,4);g.restore()}
  if(b.phase==='fight'&&!BT.play&&!BT.end){g.fillStyle='#14231fd8';g.beginPath();g.roundRect(6,6,86,22,6);g.fill();g.fillStyle='#f0c35a';g.font='bold 13px "Leelawadee UI",sans-serif';g.textAlign='left';g.fillText('หยุดสั่งการ',14,22)}
  BT.raf=requestAnimationFrame(drawBattle)}
