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
function sprite(name,n,up,draw){
  const c=mkCanvas(n*32+8,n*16+up+8),g=c.getContext('2d'),ax=n*16+4,ay=up+2;
  const P=(x,y,z,w,d,h,col)=>prism(g,Math.round(ax+(x-y)*16),Math.round(ay+(x+y)*8-z),w,d,h,COL[col]);
  const gable=(x,y,z,w,d,col,steps=6,ridge)=>{for(let i=0;i<steps;i++){const k=i*w/2/steps;P(x+k,y,z+i*1.6,w-2*k,d,2,i===steps-1&&ridge?ridge:col)}};
  const tower=(x,y,z,s,h,col)=>{const n=Math.round(h/3);for(let i=0;i<n;i++){const k=s*Math.sqrt(1-i/n);P(x-k/2,y-k/2,z+i*3,k,k,3,i===n-1?'gold':col)}};
  const at=(x,y,z,c,w=1,h=1)=>PX(g,ax+(x-y)*16,ay+(x+y)*8-z,c,w,h);
  draw({P,gable,tower,at,g});
  SPR[name]={c,ax,ay,n};
}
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
sprite('tree0',1,20,({P})=>{P(.42,.42,0,.16,.16,7,'dark');P(.2,.2,6,.6,.6,5,'green');P(.3,.3,11,.4,.4,4,'green')});
sprite('tree1',1,26,({P,at})=>{P(.45,.45,0,.1,.1,15,'wood');for(const[x,y]of[[-6,-1],[-4,-3],[2,-3],[4,-1],[-5,2],[4,2],[-1,-4]])at(.5,.5,16-y,'#58894b',4,2),0;P(.35,.35,15,.3,.3,3,'green')});
sprite('hill',1,16,({P})=>{P(.05,.05,0,.9,.9,4,'stone');P(.2,.15,4,.55,.6,5,'stone');P(.3,.25,9,.3,.3,2,'green')});
// ภาพปุ่มของสิ่งที่แบนราบ
function flatIcon(name,n,fn){const c=mkCanvas(n*32,n*16+2),g=c.getContext('2d');for(let x=0;x<n;x++)for(let y=0;y<n;y++)fn(g,n*16+(x-y)*16,(x+y)*8,x,y);SPR[name]={c,ax:n*16,ay:0,n}}
flatIcon('road',1,(g,x,y)=>{diamond(g,x,y,'#b98a5c');edge(g,x,y,1,'#8e6440');edge(g,x,y,2,'#8e6440')});
flatIcon('canal',1,(g,x,y)=>{diamond(g,x,y,'#4a9db0');edge(g,x,y,1,'#c9a06b',2);edge(g,x,y,2,'#c9a06b',2)});
flatIcon('farm',3,(g,x,y)=>{diamond(g,x,y,'#8fc04e');for(const s of[0,1,2,3])edge(g,x,y,s,'#7d6a3c')});
flatIcon('baray',4,(g,x,y,i,j)=>{diamond(g,x,y,'#3f8fab');if(!j)edge(g,x,y,0,'#b8674a',2);if(!i)edge(g,x,y,3,'#b8674a',2);if(i===3)edge(g,x,y,1,'#b8674a',2);if(j===3)edge(g,x,y,2,'#b8674a',2)});

function bridgeTile(g,px,py,alongX){
  const P=(x,y,w,d,h,c)=>prism(g,Math.round(px+(x-y)*16),Math.round(py+(x+y)*8),w,d,h,COL[c]);
  if(alongX){P(0,.1,1,.1,7,'dark');P(0,.2,1,.65,4,'wood');for(const i of[.2,.45,.7,.95])P(i,.2,.05,.65,4,'dark');P(0,.85,1,.08,6,'dark')}
  else{P(.1,0,.1,1,7,'dark');P(.2,0,.65,1,4,'wood');for(const i of[.2,.45,.7,.95])P(.2,i,.65,.05,4,'dark');P(.85,0,.08,1,6,'dark')}
}
{const c=mkCanvas(32,24),q=c.getContext('2d');diamond(q,16,7,'#4a9db0');bridgeTile(q,16,7,true);SPR.bridge={c,ax:16,ay:7,n:1}}
function person(g,x,y,kind,col,step){
  x|=0;y|=0;
  PX(g,x-1,y,'#00000040',4,1);
  PX(g,x+(step?0:1),y-2,'#7a4a30',1,2);PX(g,x-(step?1:0),y-2,'#7a4a30',1,2);
  PX(g,x-1,y-6,col,3,4);PX(g,x-1,y-9,'#a96b45',3,3);PX(g,x-1,y-9,'#21140f',3,1);
  if(kind==='carry')PX(g,x-2,y-12,'#e8c66a',5,3);
  if(kind==='soldier'||kind==='raid')PX(g,x+3,y-13,'#d9d9cf',1,12);
}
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
