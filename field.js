// ภาพทหารแบบพิกเซลมีขอบ ใช้ทั้งสนามรบและแผนที่ใหญ่  และการวาดสนามรบแบบซ้ายปะทะขวา
// ในระบบจำลอง ฝ่ายเราอยู่ y มาก (ล่าง)  บนจอหมุนให้ฝ่ายเราอยู่ซ้าย: จอ x = FH-y, จอ y = x
const VK=2,FVW=FH*VK,VS=34,VH=FW*VK+VS,VC=CS*VK;
const shade=(h,k)=>{const n=parseInt(h.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k))).toString(16).padStart(2,'0')).join('')};
const FSPR={};
const SZ={inf:[17,17],bow:[17,17],cav:[26,21],gun:[24,18],gal:[28,22],arc:[28,26],fire:[20,20],dead:[15,8],debris:[14,7]};
function art(g,t,col,f,e){ // หันขวาเสมอ พื้นอยู่ที่ขอบล่าง
  const P=(c,...r)=>{for(let i=0;i<r.length;i+=4)PX(g,r[i],r[i+1],c,r[i+2],r[i+3])},D=shade(col,.68),H=shade(col,1.3),skin='#e3b183',wood='#94633a',steel='#cfd3d6';
  if(t==='inf'||t==='bow'){const b=f===1?1:0;
    P('#46301f',...(f===1?[4,13,2,2,9,13,2,3]:[5,13,2,3,8,13,2,3]));P(col,4,8-b,7,6);P(D,4,8-b,2,6,4,12-b,7,1);P(H,7,8-b,2,1);P(skin,5,4-b,5,4);P('#2a1810',8,5-b,1,1);
    if(e>=3){P(shade(col,.5),4,3-b,6,2,9,4-b,2,1)}else if(t==='inf'){P(steel,5,2-b,5,2,4,3-b,1,3);P('#fff',7,2-b,2,1);P(H,6,1-b,2,1)}else{P('#7a4b2a',4,3-b,7,1,6,2-b,3,1)}
    if(e>=3||(t==='bow'&&e>=1)){P('#3a3a40',8,9-b,8,1);P(wood,7,10-b,4,1);if(f===2)P('#ffe08a',15,8,2,3);if(t==='inf')P(steel,15,9-b,2,1)}
    else if(t==='inf'){if(f===2){P(wood,6,9,8,1);P(steel,14,9,3,1,14,8,1,3)}else{P(wood,12,2-b,1,12);P(steel,12,1-b,1,3)}P('#a8713d',8,8-b,4,5);P('#6d4423',8,8-b,1,5,8,12-b,4,1);P('#e7d08f',10,10-b,1,1)}
    else{P(wood,13,5-b,1,7,12,4-b,1,1,12,12-b,1,1);P('#f2e6c4',f===2?9:11,5-b,1,7);if(f===2)P('#f5f0dc',8,8,7,1)}}
  else if(t==='cav'){if(e>=4){P('#3b4231',2,14,21,5);P('#1f241b',4,16,2,2,9,16,2,2,14,16,2,2,19,16,2,2);P('#66724f',3,9,18,5);P('#7a8760',7,5,9,4);P('#3b4231',16,6,9,2);P(col,8,6,3,3);if(f===2)P('#ffd24a',24,5,2,4);return}
    const h='#8a552f',b=f===1?1:0;P(shade(h,.6),...(f===1?[4,16,3,2,8,17,2,3,14,16,2,2,18,16,3,2]:[6,16,2,4,9,16,2,4,15,16,2,4,18,16,2,4]));P(h,5,10-b,15,6);P(shade(h,.6),3,10-b,2,5);P(h,17,6-b,4,6,19,6-b,5,3);P('#2a1810',22,7-b,1,1);P(shade(h,.5),17,5-b,1,5);
    P(col,6,11-b,10,5);P(H,6,11-b,10,1);P(D,6,15-b,10,1);P(col,9,5-b,5,6);P(D,9,5-b,1,6);P(skin,10,2-b,4,3);P(steel,10,0,4,2);if(e<3){if(f===2){P(wood,12,7,11,1);P(steel,23,7,3,1)}else{P(wood,15,1,1,9);P(steel,15,0,1,2)}}else P(steel,14,6-b,6,1)}
  else if(t==='gun'){if(e<1){P(wood,2,13,18,2,5,8,2,6,14,8,2,6,5,8,11,1);P('#5b3a22',3,15,4,2,15,15,4,2);if(f===2){P(wood,10,1,2,8);P('#8b867c',9,0,4,3)}else{P(wood,1,8,10,2);P('#8b867c',0,6,4,3)}}
    else{P('#3e3e45',6,8,15,4);P('#5a5a63',6,8,15,1);P('#26262b',20,7,2,6);P(wood,1,12,10,2);P('#5b3a22',7,10,7,7);P('#a8713d',9,12,3,3);if(f===2)P('#ffd24a',22,7,2,5)}}
  else if(t==='dead'){P(col,3,4,6,3);P(D,3,6,6,1);P(skin,9,4,3,3);P('#46301f',0,5,3,2);P(steel,11,3,2,3)}
  else if(t==='debris'){P(wood,1,4,9,2);P('#5b3a22',5,2,2,3,10,5,3,1)}
  else if(e>=3){const w=t==='fire'?14:24,x=t==='fire'?3:2,y=SZ[t][1];P('#77888f',x,y-6,w,4,x+w-1,y-7,3,3);P('#46545a',x+1,y-2,w-1,1);if(t!=='fire'){P('#97a8ae',8,y-10,9,4);P('#46545a',11,y-15,3,5,18,y-8,6,1);if(t==='arc')P('#46545a',3,y-8,5,1,4,y-9,3,2)}P(col,9,y-13,4,3)}
  else{const y=SZ[t][1],w=t==='fire'?14:22,x=3;P(wood,x,y-6,w,4,x-1,y-8,3,3,x+w-2,y-9,3,4);P('#5b3a22',x+1,y-2,w-2,1,x,y-4,w,1);P('#c98f55',x,y-6,w,1);
    if(t==='gal'){for(let i=0;i<5;i++)PX(g,5+i*4+(f===1?1:0),y-2,'#e0bd84',1,2);P('#5b3a22',13,3,1,13);P('#f3e8cc',7,4,13,7);P(col,7,6,13,3);P(col,14,1,4,2)}
    else if(t==='arc'){P('#5b3a22',9,3,1,17,19,6,1,14);P('#e6cf9f',3,4,12,12,15,7,10,9);for(let i=0;i<3;i++)P(col,3,6+i*4,12,1);for(let i=0;i<2;i++)P(col,15,9+i*4,10,1);P(col,10,1,4,2)}
    else for(let i=0;i<6;i++){const h=5+((i*5+f*3)%6);PX(g,4+i*2,y-6-h,['#ffd24a','#ff8b3b','#e0452b'][(i+f)%3],2,h)}}}
function spr(t,col,f,L){const e=S.era,k=t+col+f+(L?1:0)+e;if(FSPR[k])return FSPR[k];
  const[w,h]=SZ[t],c=document.createElement('canvas');c.width=w+2;c.height=h+2;const g=c.getContext('2d');g.save();if(L){g.translate(w+2,0);g.scale(-1,1)}g.translate(1,1);art(g,t,col,f,e);g.restore();
  const W=w+2,H=h+2,I=g.getImageData(0,0,W,H),a=I.data,A=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&a[(y*W+x)*4+3]>0,o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))o.push((y*W+x)*4);
  for(const i of o){a[i]=34;a[i+1]=22;a[i+2]=16;a[i+3]=255}g.putImageData(I,0,0);return FSPR[k]=c}
// วางให้เท้าอยู่ที่ x,y
const stamp=(g,t,col,f,x,y,L,k=1)=>{const c=spr(t,col,f,L);g.drawImage(c,Math.round(x-c.width*k/2),Math.round(y-c.height*k+1),c.width*k,c.height*k)};

const TCOL={tropic:['#6d9a45','#7fae52','#5c8739'],temperate:['#7b9a4f','#8dac5e','#69873f'],steppe:['#a5a055','#b6b167','#8f8a45'],desert:['#cdb074','#dcc189','#b89a5f']};
const vx=y=>(FH-y)*VK,vy=x=>x*VK+VS;
let GROUND=null;
function fieldBg(b){ // พื้นสนาม วาดครั้งเดียวจนกว่าสนามจะเปลี่ยน
  const key=b.f+b.land+S.era+(b.walls?1:0)+(b.sea?1:0);if(GROUND&&GROUND.key===key)return GROUND;const c=document.createElement('canvas');c.width=FVW;c.height=VH;c.key=key;const g=c.getContext('2d'),LD=LANDF[b.land],C=TCOL[LD[1]]||TCOL.temperate,dry=LD[1]==='desert',H=(a,m)=>{const v=Math.sin(a*127.1+m*311.7)*43758.5453;return v-Math.floor(v)};
  // ฟ้าและเนินไกล
  const sky=b.sea?['#5c7f9c','#7fa0b2','#a9c0c4','#d8cfae']:['#566b86','#7d8a9b','#b09f95','#dcb98c'];for(let y=0;y<VS;y++)for(let x=0;x<FVW;x+=2){const v=y/VS*3.4+((x/2+y)%2?.35:0);PX(g,x,y,sky[Math.min(3,v|0)],2,1)}
  if(b.sea){PX(g,0,VS-3,'#3b88a3',FVW,3);for(let i=0;i<4;i++){const x=20+H(i,3)*200|0;PX(g,x,VS-7,'#6d8a86',26,4);PX(g,x+6,VS-10,'#6d8a86',12,3)}}
  else{for(let x=0;x<FVW;x++){const h=9+Math.sin(x/23+1)*5+Math.sin(x/9)*2;PX(g,x,VS-h-3,'#5d7d76',1,h+3);const q=4+Math.sin(x/15+4)*3;PX(g,x,VS-q-1,shade(C[2],.8),1,q+1)}
    for(let i=0;i<26;i++){const x=H(i,8)*FVW|0,s=5+H(i,2)*5|0;PX(g,x+2,VS-3,'#4b301f',2,4);PX(g,x-1,VS-3-s,'#2f5237',7,s);PX(g,x,VS-4-s,'#41704a',4,3)}
    if(b.walls){const s='#8d8371',d='#6b6252';PX(g,176,VS-20,s,76,21);for(let i=0;i<10;i++)PX(g,176+i*8,VS-23,s,5,4);for(let i=0;i<30;i++)PX(g,178+(i*23)%72,VS-17+(i*7)%15,d,4,1);for(const x of[182,214,238]){PX(g,x,VS-31,s,10,32);PX(g,x,VS-31,d,2,32);PX(g,x-1,VS-34,'#8f3b34',12,3);PX(g,x+2,VS-37,'#8f3b34',6,3);PX(g,x+4,VS-26,'#2a1c12',2,4)}}}
  PX(g,0,VS,b.sea?'#2f7d98':C[0],FVW,VH-VS);if(!b.sea){for(let i=0;i<620;i++)PX(g,H(i,1)*FVW,VS+H(i,2)*(VH-VS),C[1+(i%5>2?1:0)],3+(i%4),1);for(let i=0;i<60;i++){const x=H(i,5)*FVW,y=VS+H(i,6)*(VH-VS);PX(g,x,y-2,C[2],1,3);PX(g,x+2,y-1,C[2],1,2)}}
  for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const t=b.f[y*BW+x],X=(BH-1-y)*VC,Y=x*VC+VS;
    if(t==='w'||t==='f'){PX(g,X,Y,'#3d8aa3',VC,VC);for(let i=0;i<8;i++)PX(g,X+H(i+x,y)*24,Y+H(i,x*9+y)*27,'#6fb0c2',4,1);const R=(a,c)=>{const q=a<0||c<0||a>=BW||c>=BH?'w':b.f[c*BW+a];return q==='w'||q==='f'};if(!R(x,y+1))PX(g,X,Y,dry?'#a58a55':'#c8b27a',2,VC);if(!R(x,y-1))PX(g,X+VC-2,Y,dry?'#a58a55':'#c8b27a',2,VC);if(!R(x-1,y))PX(g,X,Y,'#c8b27a',VC,2);if(!R(x+1,y))PX(g,X,Y+VC-2,'#c8b27a',VC,2);
      if(t==='f'){PX(g,X-2,Y+4,'#b98f57',VC+4,20);for(let i=0;i<8;i++)PX(g,X-2+i*4,Y+4,'#8a683c',1,20);PX(g,X-2,Y+3,'#6b4c2a',VC+4,2);PX(g,X-2,Y+23,'#6b4c2a',VC+4,2)}}
    if(t==='W'||t==='G'||t==='o'){const s='#a39882',d='#7a705e';if(t==='W'||t==='G'){PX(g,X+5,Y,s,17,VC);PX(g,X+5,Y,d,3,VC);PX(g,X+22,Y,'#0003',5,VC);for(let i=0;i<4;i++){PX(g,X+3,Y+i*7,s,5,4);PX(g,X+3,Y+i*7+4,d,5,1);PX(g,X+10+(i%2)*4,Y+3+i*7,d,5,1)}}else{PX(g,X+5,Y,s,17,4);PX(g,X+5,Y+24,s,17,4);PX(g,X+7,Y+9,'#4a2f1d',8,3);PX(g,X+14,Y+17,'#5b3a22',8,3)}}
    if(t==='h'){const e=(c,cy,rx,ry)=>{g.fillStyle=c;for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-(j/ry)**2));g.fillRect(X+14-w,Y+cy+j,w*2,1)}};e(shade(C[2],.8),17,15,10);e(C[2],14,14,10);e(C[1],11,11,7);PX(g,X+8,Y+8,shade(C[1],1.12),8,1)}
    if(t==='t')for(const[a,c]of[[2,2],[17,0],[9,10],[20,13],[1,18],[13,20]]){PX(g,X+a+3,Y+c+6,'#4b301f',2,4);PX(g,X+a-1,Y+c,'#22402a',10,8);PX(g,X+a,Y+c-1,'#2f5a35',8,8);PX(g,X+a+1,Y+c-1,'#4c8650',4,3)}
    if(t==='s'){for(let i=0;i<5;i++)PX(g,X+3+i*2,Y+6+i*4,'#7cc4c0',20-i*2,3);for(let i=0;i<3;i++)PX(g,X+6+i*6,Y+10+i*5,'#d9f0ea',5,1)}
    if(t==='i'){const e=(c,rx,ry)=>{g.fillStyle=c;for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-(j/ry)**2));g.fillRect(X+14-w,Y+14+j,w*2,1)}};e('#9ad2cc',14,12);e('#dcc68c',11,9);e('#6d9a4c',8,6);PX(g,X+12,Y+8,'#4b301f',2,8);PX(g,X+8,Y+5,'#2f5a35',10,5)}}
  return GROUND=c}
const LINEUP=[[0,7],[-9.5,7],[9.5,7],[0,-6],[-9.5,-6],[9.5,-6]];
function troopSprites(b,u,now,out){
  const X=vx(u.y),Y=vy(u.x)+7,col=u.s?'#c5372f':'#2f74c4',q=clampN(u.str/u.max,0,1),fight=u.eng&&!u.fl,mv=u.mo>0||u.fl,fx=-Math.sin(u.a),fy=Math.cos(u.a),L=fx<-.12?true:fx>.12?false:!!u.s,sp=u.fl?1.6:1;
  const big=u.t==='cav',N=b.sea?Math.ceil(q*3):u.t==='gun'?Math.ceil(q*3):big?Math.ceil(q*4):Math.max(1,Math.ceil(q*6));
  for(let i=0;i<N;i++){const s=b.sea?[[-9,-6],[1,6],[11,-6]][i]:big?[[-7.5,9],[7.5,9],[-7.5,-10],[7.5,-10]][i]:u.t==='gun'?[[0,4],[-8,-7],[8,-7]][i]:LINEUP[i];
    const j=((u.id*7+i*13)%5-2)*.5,lat=s[0]*sp+j,dep=s[1]*sp+(fight?Math.sin(now/120+i*2.3+u.id)*2.2:0),x=b.sea?X+s[1]*1.6:X+fx*dep-fy*lat,y=Y+(b.sea?s[0]:fy*dep+fx*lat);
    const t=u.t==='gun'&&i?'bow':u.t,ph=(now/170+i*1.7+u.id|0),shot=UT[u.t].r&&u.cd!==undefined;let f=fight?(ph%3===0?2:0):mv?ph%2:0;if(b.sea)f=(now/260+i|0)%2;else if(t==='gun'&&!i)f=fight||u.sh>0?2:0;
    out.push([y,()=>{if(b.sea){PX(g0,x-12,y,'#ffffff44',24,1);PX(g0,L?x+12:x-16,y-1,'#ffffff33',5,1)}else PX(g0,x-5,y-1,'#00000033',big?13:10,2);stamp(g0,t,col,f,x,y+(b.sea?Math.sin(now/420+x):0),L)}])}}
let g0=null;
function troopTag(g,b,u){const X=vx(u.y)|0,Y=vy(u.x)|0,col=u.s?'#c5372f':'#2f74c4',q=clampN(u.str/u.max,0,1),ty=Y-(b.sea?26:23),t=u.fl?'!':u.last?'★':u.s?'':u.id;
  if(!u.s||u.fl||u.last){PX(g,X-1,ty,'#22160f',1,11);PX(g,X,ty-1,'#22160f',13,10);PX(g,X+1,ty,u.fl?'#f4f1e6':col,11,8);if(t!==''){g.fillStyle=u.fl?'#444':'#fff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText(t,X+6.5,ty+6.6)}}
  PX(g,X-13,Y+18,'#22160f',26,5);PX(g,X-12,Y+19,q>.5?'#8fd694':'#ff8b6b',Math.round(24*q),2);PX(g,X-12,Y+21,u.m>30?'#7cc4ff':'#ffd24a',Math.round(24*clampN(u.m/100,0,1)),1)}
function drawBattle(now){
  const b=S.battle,cv=$('bcv');if(!b||!cv){BT.raf=0;return}const raw=Math.min(.18,(now-(BT.last||now))/1000),cut3=Math.ceil(raw/.06)||1,dt0=raw/cut3;BT.last=now;
  if(b.phase==='fight'&&BT.play){for(let i=0;i<BT.sp*cut3;i++){const r=stepFight(b,dt0);for(const s of r.shots)BT.fx.push({s,t:now+R01()*180,d:s[4]===3?260:s[4]===2?800:s[4]?620:480});for(const u of r.dead)for(let k=0;k<(b.sea?2:5);k++)BT.mark.push([u.x+(R01()-.5)*13,u.y+(R01()-.5)*10,u.s]);
      if(!(b.t%1.1>dt0)&&!b.sea)for(const u of b.u)if(u.eng&&R01()<.5)BT.mark.push([u.x+(R01()-.5)*13,u.y+(R01()-.5)*10,u.s]);
      if(r.over){BT.play=false;const over=r.over;BT.timer=setTimeout(()=>{if(S.battle===b&&b.phase==='fight'){endBattle(b,over===1?'win':'lose');showBattle()}},900);break}}
    if(BT.mark.length>110)BT.mark.splice(0,BT.mark.length-110);if(now-(BT.pt||0)>350){BT.pt=now;if(BT.sel!=='all'&&!b.u.some(u=>u.id===BT.sel))BT.sel=null;paintBattle()}if(now-(BT.sv||0)>4000){BT.sv=now;save()}}
  const g=g0=cv.getContext('2d');g.setTransform(3,0,0,3,0,0);g.imageSmoothingEnabled=false;g.drawImage(fieldBg(b),0,0);
  if(b.sea)for(let i=0;i<130;i++)PX(g,(i*61+(now/90|0)*(i%3+1)*.4)%FVW,VS+(i*47)%(VH-VS),i%4?'#4d9ab2':'#8cc6d4',4+i%3,1);
  for(let k=0;k<b.f.length;k++)if(b.f[k]==='G'){const X=(BH-1-(k/BW|0))*VC,Y=k%BW*VC+VS,hp=clampN((b.gate&&b.gate[k]||0)/gateHP(b.foe0),0,1);PX(g,X+7,Y+4,'#2a1c12',12,20);for(let i=0;i<4;i++)PX(g,X+8,Y+5+i*5,'#7a5030',10,4);PX(g,X+1,Y-1,'#22160f',26,4);PX(g,X+2,Y,'#f0c35a',Math.round(24*hp),2)}
  const plan=b.phase==='plan';
  if(plan){g.fillStyle='#ffffff20';g.fillRect(0,VS,(FH-86)*VK,VH-VS);for(let y=VS;y<VH;y+=6)PX(g,(FH-86)*VK,y,'#fff4d0',1,3)}
  for(const[x,y,s]of BT.mark)stamp(g,b.sea?'debris':'dead',s?'#a3332c':'#2a5f9c',0,vx(y),vy(x)+7,s);
  const SEL=b.phase==='end'?[]:b.u.filter(u=>u.s===0&&(BT.sel==='all'||BT.sel===u.id));
  for(const u of SEL){const X=vx(u.y),Y=vy(u.x);g.strokeStyle='#fff8d0';g.lineWidth=1.4;g.beginPath();g.ellipse(X,Y+4,18,17,0,0,7);g.stroke();const t=u.o==='mv'?{x:u.tx,y:u.ty}:u.o==='at'?b.u.find(q=>q.id===u.tg):null;if(t){g.setLineDash([4,3]);g.strokeStyle=u.o==='at'?'#ff9a7a':'#fff8d0';g.beginPath();g.moveTo(X,Y);g.lineTo(vx(t.y),vy(t.x));g.stroke();g.setLineDash([])}}
  const L=[],hid=u=>plan&&u.hid&&!b.scout;for(const u of b.u)if(!hid(u))troopSprites(b,u,now,L);L.sort((a,c)=>a[0]-c[0]);for(const q of L)q[1]();
  for(const u of b.u){if(hid(u)){const X=vx(u.y),Y=vy(u.x);PX(g,X-1,Y-14,'#22160f',2,24);PX(g,X,Y-15,'#22160f',16,13);PX(g,X+1,Y-14,'#c5372f',14,11);g.fillStyle='#fff';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('?',X+8,Y-5)}else troopTag(g,b,u)}
  // ฝุ่นและประกายดาบตรงจุดปะทะ
  if(b.phase==='fight'&&!b.sea)for(const u of b.u)if(u.eng&&!u.fl){const fx=-Math.sin(u.a),fy=Math.cos(u.a),z=(now/240+u.id*.37)%1,k=(now/240+u.id*.37|0),j=((k*37+u.id*11)%21)-10,X=vx(u.y)+fx*15-fy*j,Y=vy(u.x)+fy*15+fx*j;if(z<.5){g.strokeStyle='#ffe08a';g.lineWidth=2;g.beginPath();g.arc(X-fx*5,Y-3-fy*5,7,Math.atan2(fy,fx)-1+z*2,Math.atan2(fy,fx)+z*2);g.stroke();PX(g,X-2,Y-3,'#fff8d8',5,1);PX(g,X,Y-5,'#fff8d8',1,5)}else PX(g,X-4,Y+4-z*6,'#e8dcc055',8,4)}
  if(plan)for(const u of b.u)if(u.s===0){const X=vx(u.y)+17,Y=vy(u.x)+3,q=u.o;g.fillStyle='#fff8e6';if(q==='hold')PX(g,X,Y-5,'#fff8e6',3,10);else if(q==='wait')for(let i=0;i<3;i++)PX(g,X,Y-5+i*4,'#fff8e6',2,2);else{const d=q==='left'?-6:q==='right'?6:0;g.beginPath();g.moveTo(X+7,Y+d);g.lineTo(X+1,Y+d-4);g.lineTo(X+1,Y+d+4);g.fill();if(d)PX(g,X-2,Math.min(Y,Y+d),'#fff8e6',2,Math.abs(d)+1)}}
  BT.fx=BT.fx.filter(f=>now<f.t+f.d);for(const f of BT.fx){if(now<f.t)continue;const[x,y,X,Y,k,s]=f.s,z=(now-f.t)/f.d,ax=vx(y),ay=vy(x),ex=vx(Y),ey=vy(X);
    if(k===3){if(z<.8)for(let i=0;i<5;i++)PX(g,(ax+ex)/2+Math.cos(i*1.3+ax)*9*z,(ay+ey)/2+Math.sin(i*1.3)*8*z,'#fff4d0',2,2)}
    else if(k===2){g.fillStyle=z<.4?'#ffd24acc':'#ff7a3b88';g.beginPath();g.arc(ex,ey,6+24*z,0,7);g.fill()}
    else for(let i=0;i<(k?2:5);i++){const w=clampN(z*1.15-i*.02,0,1),j=(i-2)*4,px=ax+(ex-ax)*w,py=ay-4+(ey-ay)*w+j-Math.sin(w*3.14)*(k?24:16);if(k)PX(g,px,py,'#2a1c12',3,3);else{PX(g,px,py,s?'#ffc9b0':'#fff4d0',5,1);PX(g,ex>ax?px+5:px-1,py,'#3a2a1c',1,1)}}
    if(k===1&&z>.88){PX(g,ex-7,ey-7,'#ffd24acc',14,12);PX(g,ex-4,ey-10,'#fff4d0cc',8,18)}}
  if(b.sea&&S.era<3){g.save();g.translate(FVW-17,17);g.fillStyle='#14231fcc';g.beginPath();g.arc(0,0,14,0,7);g.fill();g.rotate(b.wind+Math.PI/2);g.fillStyle='#fff4d0';g.beginPath();g.moveTo(10,0);g.lineTo(-2,-6);g.lineTo(-2,6);g.closePath();g.fill();g.fillRect(-9,-1.5,8,3);g.restore()}
  if(b.phase==='fight'&&!BT.play&&!BT.end){g.fillStyle='#14231fcc';g.fillRect(4,4,58,14);g.fillStyle='#f0c35a';g.font='bold 9px sans-serif';g.textAlign='left';g.fillText('หยุดสั่งการ',9,14)}
  BT.raf=requestAnimationFrame(drawBattle)}
