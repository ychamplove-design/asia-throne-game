// ภาพพิกเซลทั้งหมดวาดด้วยโค้ด: 1 ช่อง = 32x16 พิกเซล มุมมอง 2.5D
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const PX=(g,x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};

function diamond(g,px,py,col){
  g.fillStyle=col;
  for(let y=0;y<16;y++){const h=y<8?2*(y+1):2*(16-y);g.fillRect(px-h,py+y,h*2,1)}
}
// เส้นขอบช่อง: 0=บนขวา 1=ล่างขวา 2=ล่างซ้าย 3=บนซ้าย
function edge(g,px,py,side,col,t=1){
  g.fillStyle=col;
  for(let i=0;i<8;i++){
    if(side===0)g.fillRect(px+i*2,py+i,2,t);
    if(side===3)g.fillRect(px-2-i*2,py+i,2,t);
    if(side===1)g.fillRect(px+14-i*2,py+8+i-t+1,2,t);
    if(side===2)g.fillRect(px-16+i*2,py+8+i-t+1,2,t);
  }
}
// กล่อง 2.5D วาดทีละคอลัมน์ ขอบจึงคมแบบพิกเซล
function prism(g,ox,oy,w,d,h,[top,left,right]){
  const L=Math.round(-d*16),R=Math.round(w*16),M=(w-d)*16;
  for(let x=L;x<R;x++){
    const t=Math.floor(x<0?-x/2:x/2),b=Math.floor(x<M?d*8+(x+d*16)/2:w*8+(w*16-x)/2);
    g.fillStyle=top;g.fillRect(ox+x,oy+t-h,1,Math.max(1,b-t));
    g.fillStyle=x<M?left:right;g.fillRect(ox+x,oy+b-h,1,h);
  }
}
const COL={
  wood:['#a9764a','#7d5130','#92623b'],dark:['#5b3b28','#3d271b','#4b3022'],thatch:['#d8b565','#a88341','#c39d50'],
  stone:['#c9bfa4','#8f8a78','#aca48d'],late:['#b8674a','#7c3f30','#99523c'],gold:['#ffd977','#c8923a','#e6b34e'],
  red:['#c5483f','#852b2f','#a63838'],plum:['#8b5a8f','#573a60','#704a78'],white:['#f3eedd','#b9b6aa','#d8d3c3'],
  yard:['#c5a878','#8d7350','#a58a61'],green:['#6fa35a','#44703f','#58894b'],blue:['#5b9cb8','#39687f','#4a8299'],pink:['#ee86a0','#ae536e','#d06d88']
};
const SPR={};
sprite('house',2,22,({P,gable,at})=>{
  P(.4,.4,0,1.2,1.2,3,'dark');P(.3,.3,3,1.4,1.4,7,'wood');at(.95,1.7,7,'#2e1c14',4,6);at(1.7,1,9,'#f0c35a',3,3);gable(.12,.12,10,1.76,1.76,'thatch');
});
sprite('granary',2,30,({P,gable,at})=>{
  for(const[x,y]of[[.3,.3],[1.4,.3],[.3,1.4],[1.4,1.4]])P(x,y,0,.25,.25,7,'dark');
  P(.2,.2,7,1.6,1.6,10,'thatch');P(.15,.15,11,1.7,1.7,1,'dark');gable(.05,.05,17,1.9,1.9,'wood',6);at(.95,1.8,14,'#4b3022',4,7);
});
sprite('market',2,18,({P,at})=>{
  P(.05,.05,0,1.9,1.9,1,'yard');
  [[.15,.15,'pink'],[1.05,.15,'blue'],[.15,1.05,'gold'],[1.05,1.05,'red']].forEach(([x,y,c])=>{P(x+.1,y+.1,1,.6,.6,3,'wood');at(x+.35,y+.45,5,'#7fc15e',3,2);P(x,y,9,.8,.8,2,c);P(x+.2,y,11,.4,.8,1,'white')});
});
sprite('lumber',2,18,({P,gable,at})=>{
  P(.05,.05,0,1.9,1.9,1,'yard');P(.2,.2,1,.9,1.5,7,'wood');gable(.1,.1,8,1.1,1.7,'dark',4);
  for(let i=0;i<4;i++)P(1.3,.35+i*.32,1,.55,.25,3,'wood');P(1.3,.5,4,.55,.25,3,'wood');P(1.3,.85,4,.55,.25,3,'wood');
});
sprite('hospital',2,34,({P,tower,at,g})=>{
  P(.05,.05,0,1.9,1.9,3,'late');P(.4,.4,3,1.2,1.2,8,'stone');at(.95,1.6,9,'#4b3022',4,6);tower(1,1,11,1,18,'stone');P(1.6,1.6,3,.1,.1,14,'dark');at(1.65,1.65,17,'#f3eedd',5,7);at(1.65,1.65,15,'#5aa06a',5,2);
});
sprite('temple',3,62,({P,tower,at})=>{
  P(.05,.05,0,2.9,2.9,4,'late');P(.3,.3,4,2.4,2.4,5,'stone');P(.7,.7,9,1.6,1.6,5,'stone');
  tower(.6,.6,9,.55,18,'stone');P(1.3,2.3,0,.4,.68,6,'late');
  tower(1.5,1.5,14,1.15,36,'stone');tower(2.4,.6,9,.55,18,'stone');tower(.6,2.4,9,.55,18,'stone');tower(2.4,2.4,9,.55,18,'stone');
  at(1.4,2,18,'#3d2a22',3,6);
});
sprite('barracks',3,26,({P,gable,at})=>{
  P(.05,.05,0,2.9,2.9,1,'yard');P(.05,.05,1,2.9,.15,8,'dark');P(.05,.05,1,.15,2.9,8,'dark');
  P(.4,.4,1,2.1,.8,8,'wood');gable(.3,.3,9,2.3,1,'red',4);
  P(.5,1.7,1,.5,.5,5,'thatch');P(2.75,.05,1,.15,2.9,8,'dark');P(.05,2.75,1,1.1,.15,8,'dark');P(1.8,2.75,1,1.1,.15,8,'dark');
  P(1.15,2.7,1,.1,.1,20,'dark');at(1.2,2.75,21,'#c5483f',7,5);P(1.75,2.7,1,.1,.1,20,'dark');at(1.8,2.75,21,'#c5483f',7,5);
});
sprite('estate',3,24,({P,gable,at})=>{
  P(.05,.05,0,2.9,2.9,1,'green');P(.05,.05,1,2.9,.12,5,'white');P(.05,.05,1,.12,2.9,5,'white');
  P(.6,.6,1,1.7,1.1,9,'wood');gable(.45,.45,10,2,1.4,'plum',5,'gold');P(.5,2.1,1,.9,.5,1,'blue');at(2.4,2.2,9,'#44703f',7,8);
  P(2.83,.05,1,.12,2.9,5,'white');P(.05,2.83,1,2.9,.12,5,'white');
});
sprite('palace',4,62,({P,gable,tower,at})=>{
  P(.05,.05,0,3.9,3.9,4,'late');P(.25,.25,4,3.5,3.5,3,'stone');
  P(.5,.5,7,3,.8,9,'white');gable(.4,.4,16,3.2,1,'red',5,'gold');
  P(.5,1,7,.8,2.4,8,'white');gable(.4,1,15,1,2.5,'red',5,'gold');
  P(1.5,1.5,7,1.4,1.4,13,'white');gable(1.3,1.3,20,1.8,1.8,'red',6,'gold');tower(2.2,2.2,30,.7,27,'gold');
  P(2.8,1.2,7,.7,2.2,8,'white');gable(2.7,1.1,15,.9,2.4,'red',5,'gold');
  P(1.7,3.6,0,.7,.4,5,'stone');at(2.05,2.9,16,'#5b2a22',5,9);
});
sprite('wall',1,16,({P})=>{P(0,0,0,1,1,10,'late');P(0,0,10,.35,.35,3,'late');P(.65,0,10,.35,.35,3,'late');P(0,.65,10,.35,.35,3,'late');P(.65,.65,10,.35,.35,3,'late')});
sprite('gate',1,24,({P,at})=>{P(0,0,0,.3,.3,15,'late');P(.7,0,0,.3,.3,15,'late');P(0,.7,0,.3,.3,15,'late');P(.7,.7,0,.3,.3,15,'late');P(0,0,15,1,1,4,'stone');P(.25,.25,19,.5,.5,3,'gold')});
// ป่า: แต่ละแบบมีหลายต้นในช่องเดียว
const TREEG=['#5d9a4c','#6da653','#4f8a47'];
for(let v=0;v<3;v++){
  sprite('oak'+v,1,30,({leaf,trunk,blobSh})=>{const L=[[[.3,.32,11,14],[.68,.64,13,16]],[[.5,.5,15,19]],[[.7,.26,10,12],[.3,.5,13,15],[.74,.78,8,10]]][v];for(const[x,y,z,r]of L){blobSh(x,y,r);trunk(x,y,z*1.6|0,4)}for(const[x,y,z,r]of L)leaf(x,y,z,r,TREEG[(v+r)%3],r*9)});
  sprite('pine'+v,1,34,({pine})=>{const L=[[[.3,.35,30,9],[.7,.66,38,11]],[[.5,.5,46,13]],[[.7,.28,28,9],[.3,.5,36,10],[.72,.78,26,8]]][v];for(const q of L)pine(...q)});
  sprite('palm'+v,1,34,({palm,leaf,trunk,blobSh})=>{if(v===1)palm(.5,.5,44,7);else if(v===0){palm(.3,.4,34,-6);palm(.68,.66,40,6,'#6fa84c')}else{palm(.64,.34,38,5);blobSh(.36,.66,9);trunk(.36,.66,14,3);leaf(.36,.66,12,10,'#5d9a4c',4)}});
  sprite('birch'+v,1,30,({leaf,trunk,blobSh})=>{const L=[[[.34,.34,13,12],[.68,.66,15,13]],[[.5,.5,16,16]],[[.7,.28,12,11],[.34,.6,15,14]]][v];for(const[x,y,z,r]of L){blobSh(x,y,r);trunk(x,y,z*1.6|0,2,'#d9d2c0')}for(const[x,y,z,r]of L)leaf(x,y,z,r,['#a7ad52','#8fae52','#c2a94c'][(v+r)%3],r*5)});
  sprite('hill'+v,1,20,({tri,pt,blobSh,hex,leaf})=>{const c=hex('#b3aa96'),d=hex('#7d7668'),k=(x,y,w,h)=>{blobSh(x,y,w);const[X,Y]=pt(x,y,0),q=(v-1)*3;tri([X-w,Y+2],[X+q,Y-h],[X+q*.4,Y+w*.5],d);tri([X+w,Y+1],[X+q,Y-h],[X+q*.4,Y+w*.5],c);tri([X+q,Y-h],[X+w*.45,Y-h*.45],[X+q*.6,Y-h*.4],hex('#d2cab6'))};if(v===0){k(.35,.3,11,17);k(.66,.6,14,21)}else if(v===1)k(.5,.45,19,28);else{k(.7,.3,10,13);k(.3,.42,13,20);k(.68,.74,10,12)}leaf(.22,.8,2,5,'#6da653',v)});
}
// ภาพปุ่มของสิ่งที่แบนราบ
function flatIcon(name,n,fn){const c=mkCanvas(n*32,n*16+2),g=c.getContext('2d');for(let x=0;x<n;x++)for(let y=0;y<n;y++)fn(g,n*16+(x-y)*16,(x+y)*8,x,y);SPR[name]={c,ax:n*16,ay:0,n}}
function flatTiles(name,n,fn){CART.define(name,()=>{const c=mkCanvas(n*64,n*32+12),g=c.getContext('2d');for(let y=0;y<n;y++)for(let x=0;x<n;x++)g.drawImage(fn(x,y),n*32+(x-y)*32-32,(x+y)*16);return{c,ax:n*16,ay:6,w:n*32,h:n*16+6,n}})}
const boxM=(x,y,n)=>(y?0:1)|(x===n-1?2:0)|(y===n-1?4:0)|(x?0:8);
flatTiles('road',1,()=>CART.road(10,0,1));flatTiles('canal',1,()=>CART.canal(10,1,1));
flatTiles('farm',3,(x,y)=>CART.farm(boxM(x,y,3),2,x+y));flatTiles('baray',4,(x,y)=>CART.pond(boxM(x,y,4),2,x+y));
for(const ax of[0,1])sprite('bridge'+ax,1,12,({P})=>{
  if(ax){P(0,.08,0,1,.1,8,'dark');P(0,.18,0,1,.66,4,'wood');for(const i of[0,.25,.5,.75])P(i,.18,4,.06,.66,.5,'dark');P(0,.84,0,1,.09,7,'dark');for(const i of[.02,.46,.9])P(i,.84,7,.08,.09,2,'wood')}
  else{P(.08,0,0,.1,1,8,'dark');P(.18,0,0,.66,1,4,'wood');for(const i of[0,.25,.5,.75])P(.18,i,4,.66,.06,.5,'dark');P(.84,0,0,.09,1,7,'dark');for(const i of[.02,.46,.9])P(.84,i,7,.09,.08,2,'wood')}});
CART.define('bridge',()=>SPR.bridge1);
function person(g,x,y,kind,col,step,v=0){g.drawImage(CART.man(kind,col,step?1:0,v),(x|0)-6,(y|0)-19,14,22)}
// ภาพท้องพระโรง
function drawHall(cv,sel){
  cv.width=470;cv.height=112;const g=cv.getContext('2d');
  PX(g,0,0,'#2b1a20',470,112);PX(g,0,78,'#6e3a33',470,34);
  for(let x=0;x<470;x+=16)PX(g,x,78+((x/16)%2)*8,'#7c453b',16,8);
  for(let x=14;x<470;x+=63){PX(g,x,10,'#8c3336',12,70);PX(g,x+2,10,'#b0474a',3,70);PX(g,x-2,8,'#e6b34e',16,4);PX(g,x-2,76,'#e6b34e',16,5)}
  PX(g,0,0,'#e6b34e',470,2);for(let x=0;x<470;x+=10)PX(g,x,2,'#c8923a',5,4);
  PX(g,195,66,'#c9bfa4',80,16);PX(g,203,58,'#e6b34e',64,10);PX(g,217,24,'#c5483f',36,36);PX(g,213,20,'#ffd977',44,5);PX(g,231,8,'#ffd977',8,14);PX(g,234,2,'#fff0b8',2,8);
  // ผู้ปกครอง
  PX(g,227,46,'#f3eedd',16,16);PX(g,230,34,'#a96b45',10,11);PX(g,229,28,'#ffd977',12,7);PX(g,233,22,'#ffd977',4,7);PX(g,232,38,'#21140f',2,2);PX(g,236,38,'#21140f',2,2);PX(g,224,60,'#8b5a8f',22,6);
  const C={gen:'#b6403c',tre:'#3f7f8f',pri:'#efe9d6',civ:'#6d9a55'},X={gen:88,tre:150,pri:304,civ:366};
  for(const k in C){const x=X[k];
    PX(g,x-9,98,'#0004',22,3);PX(g,x-7,74,C[k],18,25);PX(g,x-4,60,'#a96b45',12,13);PX(g,x-5,57,'#21140f',14,5);PX(g,x-1,53,'#21140f',6,5);PX(g,x-1,66,'#21140f',2,2);PX(g,x+4,66,'#21140f',2,2);PX(g,x-9,78,C[k],3,13);PX(g,x+10,78,C[k],3,13);
    if(k==='gen')PX(g,x+15,40,'#d9d9cf',2,58);if(k==='tre')PX(g,x-6,84,'#e6b34e',16,8);if(k==='pri')PX(g,x,69,'#d9d3c0',4,9);if(k==='civ')PX(g,x-5,82,'#5bb0cf',14,4);
    if(sel===k)PX(g,x-1,44,'#f07f9f',6,5)}
}

// ภูเขาใหญ่ปั้นจากความสูงจริง: สันเขา ร่องน้ำ แสงด้านขวา ยอดหิมะ และภูเขาไฟ
{const mount=(n,H,rock,o,v)=>({plot,vn,pt,blobSh,hex,leaf})=>{const Q=n*44,hf=new Float32Array((Q+1)*(Q+1)),px=.5+(v-1)*.05,py=.5-(v-1)*.04,sd=v*23+n*7;
  for(let j=0;j<=Q;j++)for(let i=0;i<=Q;i++){const u=i/Q,w=j/Q,dx=(u-px)*2,dy=(w-py)*2,d=Math.hypot(dx,dy)*(.94+vn(i/19+sd,j/19)*.24),e=Math.min(u,w,1-u,1-w),a=Math.atan2(dy,dx),r1=Math.abs(vn(Math.cos(a)*3+sd,Math.sin(a)*3+d*1.3)-.5)*2,r2=Math.abs(vn(i/9+sd*2,j/9)-.5)*2;
    let t=Math.max(0,1-d);const second=v===1?0:Math.max(0,1-Math.hypot(u-(v?.7:.3),w-(v?.36:.62))*4.2)*.55;t=Math.max(o.fire?Math.pow(t,1.1):Math.pow(t,.92),second);let h=t*H*(1-(1-t)*(.42*r1+.2*r2))+t*(vn(i/4,j/4)-.5)*9;if(o.fire&&d<.12)h=Math.min(h,H*.74-(.12-d)*160);hf[j*(Q+1)+i]=h*Math.min(1,e*9)}
  blobSh(n/2,n/2+.12,n*26);const C=rock.map(hex),ice=hex('#f3f6fa'),grass=hex(o.grass),lava=hex('#f08a34');
  for(let s=0;s<=Q*2-2;s++)for(let i=Math.max(0,s-Q+1);i<=Math.min(Q-1,s);i++){const j=s-i,k=j*(Q+1)+i,h=hf[k];if(h<1)continue;const gx=hf[k+1]-h,gy=hf[k+Q+1]-h,[X,Y]=pt(i/Q*n,j/Q*n,0),z=h/H,nn=vn(i/5,j/5);
    let m=1-(gx*.15-gy*.13),c=C[(z*3+nn*1.2|0)%C.length];m=m<.52?.52:m>1.34?1.34:m;m=Math.round(m*9)/9*(.96+nn*.08);
    if(z<.2+nn*.16)c=grass;if(o.snow&&z>.5+nn*.2-(gx>0?.05:0)&&Math.abs(gx)+Math.abs(gy)<11){c=ice;m=m<.8?.76:m<1?.9:1.02}
    if(o.fire){const d=Math.hypot(i/Q-px,j/Q-py)*2;if(d<.085){c=lava;m=1+nn*.2}else if(Math.abs(i/Q-px-.02-(vn(j/8,3)-.5)*.05)<.007&&j/Q>py&&j/Q<py+.26){c=lava;m=.95}}
    const drop=Math.max(4,Math.min(16,Math.abs(gx)+Math.abs(gy)+3));for(let q=0;q<drop;q++)plot(X,Y-h+q,c,m);plot(X+1,Y-h,c,m);plot(X+1,Y-h+1,c,m)}
  for(let i=0;i<n*4;i++){const a=(i*37+v*11)%97/97,b=(i*53+v*29)%89/89;if(Math.max(Math.abs(a-.5),Math.abs(b-.5))>.36&&a+b>.7)leaf(a*n*.94+.1,b*n*.94+.1,3,6+i%4,o.grass==='#8f8c5c'?'#7f8d50':'#5d9a4c',i)}};
 const R1=['#8a8172','#9b917f','#aca28f','#bdb4a1'],R2=['#7d8088','#8d9097','#9fa1a5','#b2b3b4'],R3=['#5a4a45','#665550','#74625b','#7f6d64'];
 for(let v=0;v<3;v++){sprite('peak'+v,3,64,mount(3,94+v*15,R1,{grass:'#7f9a55'},v));sprite('dryp'+v,3,64,mount(3,90+v*15,['#8f7a60','#a58d6e','#b9a07d','#c9b28c'],{grass:'#c4a977'},v));sprite('snow'+v,3,78,mount(3,120+v*15,R2,{snow:1,grass:'#8f8c5c'},v))}
 sprite('volcano',6,120,mount(6,215,R3,{fire:1,grass:'#5f8a45'},1))}
