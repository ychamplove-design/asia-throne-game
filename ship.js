// อู่เรือ ท่าเรือ และเรือ: สะพานท่ายื่นลงน้ำ เรือจอดเทียบ และเรือแล่นไปมา เปลี่ยนแบบตามชนชาติและยุค
Object.assign(MORE,{yard:{n:'อู่ต่อเรือ',s:3,$:190,w:70,need:6,c:2,d:'ต้องติดน้ำ ต่อเรือรบถูกลง 25% และรับเรือรบเพิ่ม 6 ลำ'}});
MORE.port.d='ต้องติดน้ำ มีสะพานท่าให้เรือสำเภาจอด การค้าได้เพิ่ม 60% ยิ่งค้าขายหลายชาติ เรือยิ่งมาก';
sprite('yard',3,40,({P,gable,at})=>{P(.05,.05,0,2.9,2.9,2,'yard');P(.1,.1,2,1,.9,9,'wood');gable(.02,.02,11,1.2,1.1,'late',5);at(.6,1.03,8,'#3d271b',6,7);
  for(let i=0;i<5;i++)P(1.1+i*.36,.95,2,.08,1.5,2,'dark');P(1.1,1.35,4,1.7,.7,4,'wood');P(1.25,1.3,8,1.45,.8,3,'gold');P(1.4,1.45,11,1.1,.5,1,'dark');for(const x of[1.35,1.8,2.25])P(x,1.28,8,.07,.07,9,'wood'),P(x,2.05,8,.07,.07,9,'wood');
  P(2.5,.3,2,.12,.12,32,'dark');P(1.7,.32,33,.95,.08,2,'dark');at(1.75,.4,30,'#c9b083',1,16);for(const[x,y,z]of[[.2,2.1,2],[.2,2.3,2],[.2,2.2,4]])P(x,y,z,1,.16,2,'wood');P(1.5,2.45,2,.5,.3,3,'gold')});
// ---------- หาท่า ----------
// แนวท่า: เริ่มจากขอบอาคารยื่นลงน้ำ เลือกทิศที่น้ำลึกและกว้างที่สุด
const isSea=(x,y)=>inMap(x,y)&&S.T[I(x,y)]===1&&!S.G[I(x,y)];
function dockOf(b){const s=B[b.type].s;let best=null,bs=0;
  for(const[dx,dy]of D4)for(let i=0;i<s;i++){let x=dx?(dx>0?b.x+s:b.x-1):b.x+i,y=dy?(dy>0?b.y+s:b.y-1):b.y+i,gap=0;if(!isSea(x,y)){x+=dx;y+=dy;gap=1;if(!isSea(x,y))continue}
    const c=[];while(c.length<5&&isSea(x+dx*c.length,y+dy*c.length))c.push([x+dx*c.length,y+dy*c.length]);let side=0;for(const[a,q]of c)for(const t of[-1,1])for(let j=1;j<3;j++)if(isSea(a+dy*t*j,q+dx*t*j))side++;
    const v=c.length*3+side-(i===1?0:1)-gap*2;if(c.length&&v>bs){bs=v;best={c,dx,dy,n:c.length,gap}}}
  return best}
const shipLook=()=>{const s=styleNow();return s==='islam'||s==='india'?'dhow':s==='sea'||s==='khmer'?'jong':'junk'};
const shipKinds=()=>{const a=shipLook();return S.era<3?[a,a,a+'2']:S.era===3?[a,a+'2','steam']:S.era===4?['steam','steam',a]:['cargo','cargo','steam']};
let DOCK={v:-1,piers:[],ships:[],lane:[]};
function dockCalc(){
  const n=Object.values(S.nat).filter(o=>o.tr&&!o.dead).length,key=netV+'|'+S.at+'|'+S.era+'|'+n+'|'+(S.nav||0)+'|'+(fleetOut()?1:0);if(DOCK.v===key)return DOCK;
  const D=DOCK={v:key,piers:[],ships:[],lane:[]},used=new Set(),K=shipKinds();
  for(const b of S.b){if(b.type!=='port'&&b.type!=='yard')continue;const d=dockOf(b);if(!d)continue;const L=Math.min(d.n>3?d.n-1:d.n,4),C=d.c.slice(0,L),ax=d.dx?'x':'y';
    if(d.gap)D.piers.push([C[0][0]-d.dx,C[0][1]-d.dy,ax]);for(const[x,y]of C){D.piers.push([x,y,ax]);used.add(I(x,y))}
    let want=b.type==='port'?(b.wk?1+Math.min(3,n):0):Math.min(4,fleetOut()?0:S.nav||0);
    for(const t of[1,-1])for(let i=0;i<L&&want>0;i+=2){const[x,y]=C[i],[x2,y2]=C[Math.min(i+1,L-1)],a=x+d.dy*t,q=y+d.dx*t,a2=x2+d.dy*t,q2=y2+d.dx*t;if(!isSea(a,q)||!isSea(a2,q2)||used.has(I(a,q))||used.has(I(a2,q2)))continue;used.add(I(a,q));used.add(I(a2,q2));
      D.ships.push({x:(a+a2)/2,y:(q+q2)/2,ax,k:b.type==='yard'?(S.era>=4?'war5':S.era===3?'war4':shipLook()+'w'):K[(b.id+i+(t>0?0:1))%3],m:1});want--}}
  // แนวเดินเรือ: เส้นน้ำตรงที่ยาวที่สุดและกว้างพอ
  if(D.piers.length||coastal(S.at||S.home)&&S.cnt.port){let best=null;for(const ax of[0,1])for(let a=1;a<N-1;a++){let st=-1;for(let i=0;i<=N;i++){const at=(j,o)=>ax?[a+o,j]:[j,a+o],ok=i<N&&[-1,0,1].every(o=>{const[x,y]=at(i,o);return isSea(x,y)&&!used.has(I(x,y))});if(ok&&st<0)st=i;if(!ok&&st>=0){if(i-st>=8&&(!best||i-st>best.n))best={n:i-st,ax,a,s:st};st=-1}}}
    if(best)D.lane=[0,...(best.n>16?[1]:[])].map(i=>({...best,i,k:K[i?2:0]}))}
  return D}
// ---------- ภาพเรือ วาดครั้งเดียวแล้วเก็บไว้ ----------
const SHIPC={};
function shipSp(k,ax,rev){const id=k+ax+(rev?1:0);if(SHIPC[id])return SHIPC[id];const Q=4,W=76,H=70,c=mkCanvas(W*Q,H*Q),q=c.getContext('2d');q.scale(Q,Q);q.translate(W/2,H-16);if(ax==='y')q.scale(-1,1);const f=rev?-1:1;shipDraw(q,k,f);return SHIPC[id]={c,w:W,h:H}}
// แกนเรือวางตามแกน x ของแผนที่: เดินขวา 16 ลง 8 ต่อหนึ่งช่อง
function shipDraw(q,k,f){
  const big=/2$|cargo|war5|war4|steam/.test(k)?1.12:/w$/.test(k)?1:.92,a=k.replace(/[2w]$/,''),P=(u,v,z)=>[(u-v)*16*big,(u+v)*8*big-z*big],poly=(L,c)=>{q.fillStyle=c;q.beginPath();L.forEach((p,i)=>i?q.lineTo(...P(...p)):q.moveTo(...P(...p)));q.closePath();q.fill()},line=(A,b,c,w)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.beginPath();q.moveTo(...P(...A));q.lineTo(...P(...b));q.stroke()};
  const iron=/steam|cargo|war[45]/.test(k),sleek=a==='dhow',L=1.05,w=.3,hz=iron?6:7,col=iron?(k==='cargo'?['#8c3b34','#6d2b28','#b9b4a6']:k[0]==='w'?['#7d8a90','#5f6b71','#9aa6ab']:['#3b4146','#2a2f33','#a98d62']):a==='junk'?['#8a5a34','#6a4226','#c39a63']:a==='jong'?['#7a4a2b','#5a341d','#b98a54']:['#a06a3c','#7c4f2b','#caa06a'];
  q.fillStyle='#0b2a3a44';q.beginPath();q.ellipse(...P(.12,.12,0),22*big,8*big,Math.PI*.148,0,7);q.fill();
  const bow=f*(L+(sleek?.28:.14)),st=-f*L,bz=sleek?12:iron?9:10,sz=iron?8:a==='junk'?14:11;
  // ตัวเรือ: ด้านที่หันหาผู้เล่น ดาดฟ้า และขอบ
  poly([[st,w,sz],[st*.55,w*1.15,hz],[f*.5,w*1.1,hz],[bow,0,bz],[f*.72,w*.7,0],[st*.85,w*.8,0]],col[0]);poly([[st*.85,w*.8,0],[f*.72,w*.7,0],[bow,0,bz],[f*.8,w*.75,2.4],[st*.9,w*.9,2.4]],col[1]);
  if(f<0)poly([[st,-w,sz],[st,w,sz],[st*.86,w*.8,0],[st*.86,-w*.6,0]],col[1]);
  poly([[st,-w,sz],[st*.55,-w*1.1,hz],[f*.5,-w*1.05,hz],[bow,0,bz],[f*.5,w*1.1,hz],[st*.55,w*1.15,hz],[st,w,sz]],col[2]);line([st*.9,w*1.02,hz-2.2],[f*.66,w*.85,hz-2.4],iron?'#d8d3c3':'#e0b766',.8);
  const box=(u,v,z,l,b,h,c)=>{const[t,s1,s2]=c;poly([[u,v+b,z],[u+l,v+b,z],[u+l,v+b,z+h],[u,v+b,z+h]],s1);poly([[u+l,v,z],[u+l,v+b,z],[u+l,v+b,z+h],[u+l,v,z+h]],s2);poly([[u,v,z+h],[u+l,v,z+h],[u+l,v+b,z+h],[u,v+b,z+h]],t)};
  if(iron){const W=['#f1eee2','#d9d4c5','#b9b3a3'];
    if(k==='cargo'){const C=[['#d9734f','#bd5c3c','#98482f'],['#4f8fb8','#3d769b','#2f5d7b'],['#e0b64f','#c39a3a','#9d7b2c'],['#6fa267','#588a51','#456d40']];for(let r=0;r<2;r++)for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(-.72+i*.32+(f>0?.12:-.02),-.24+j*.24,hz+r*4.4,.29,.22,4.2,C[(i*3+j+r*2)%4]);box(st*.94-(f>0?0:.2),-.22,hz,.24,.44,15,W)}
    else{box(-.38,-.17,hz,.76,.34,5,W);box(-.22,-.12,hz+5,.4,.24,4,W);const fn=u=>{box(u,-.06,hz+8,.13,.13,10,k[0]==='w'?['#6b767b','#8a959a','#59646a']:['#222','#c5483f','#9b352e'])};fn(-.12);if(k!=='war5')fn(.14);line([f*.55,0,hz],[f*.55,0,30],'#4a4037',1);line([-f*.6,0,hz],[-f*.6,0,25],'#4a4037',1);if(k[0]==='w')for(const s of[.62,-.62]){box(s-.1,-.09,hz,.2,.18,3.4,['#a7b2b7','#87939a','#67737a']);line([s,0,hz+3],[s+f*.38*Math.sign(s*f),0,hz+4.4],'#4c565b',1.2)}}}
  else{if(a==='junk')box(st*.96-(f>0?0:.34),-.22,hz+2,.34,.44,6,['#a6433a','#d8c6a0','#b9a67f']);else box(st*.92-(f>0?0:.3),-.2,hz,.34,.42,6,['#c9a765','#8d6138','#6e4a2a']);
    const two=/2$/.test(k),war=/w$/.test(k),cl=a==='junk'?(war?['#c5483f','#8f2f2b']:two?['#d3a35a','#a67a3c']:['#b9683e','#854628']):a==='jong'?['#e6d6ad','#b9a478']:['#f1ead6','#c9bfa4'];
    const ms=two||war?[[-.55*f,.8],[.02,1.12],[.58*f,.8]]:[[-.22*f,.86],[.34*f,1]];
    for(const[u,s]of ms){const top=hz+33*s;line([u,0,hz],[u,0,top+2],'#4b3120',1.3);
      if(a==='dhow'){poly([[u+f*.52*s,.0,hz+5],[u-f*.5*s,.12,hz+9],[u+f*.02,0,top]],cl[0]);poly([[u-f*.5*s,.12,hz+9],[u+f*.02,0,top],[u-f*.16,.02,hz+14]],cl[1]);line([u+f*.56*s,0,hz+3],[u-f*.06,0,top+2],'#5a3b25',1)}
      else{const n=a==='jong'?4:6,b=hz+6,h=top-b;for(let i=0;i<n;i++){const z0=b+h*i/n,z1=b+h*(i+1)/n-.5,t=i/n,g0=.36*s*(1-t*(a==='jong'?.1:.34)),g1=.36*s*(1-(t+1/n)*(a==='jong'?.1:.34));poly([[u-f*g0*1.25,.1,z0-t*1.2],[u+f*g0*.7,-.03,z0],[u+f*g1*.7,-.03,z1],[u-f*g1*1.25,.1,z1-t*1.2]],i%2?cl[0]:cl[0]);line([u-f*g0*1.25,.1,z0-t*1.2],[u+f*g0*.7,-.03,z0],cl[1],.9)}}
      const[x,y]=P(u,0,top+2);q.fillStyle=war?'#f0c35a':'#c5483f';q.beginPath();q.moveTo(x,y);q.lineTo(x-f*7,y+1.6);q.lineTo(x,y+3.6);q.fill()}}
}
// ---------- วาดลงฉาก ----------
function pier(x,y,ax){const[px,py]=scr(x,y),q=(a,b,z)=>[px+(a-b)*16,py+(a+b)*8-z],f=(L,c)=>{g.fillStyle=c;g.beginPath();L.forEach((p,i)=>i?g.lineTo(...q(...p)):g.moveTo(...q(...p)));g.closePath();g.fill()},X=ax==='x',R=(a,b)=>X?[a,b]:[b,a];
  for(const t of[.15,.65])for(const s of[.2,.78]){const[a,b]=R(t,s),[u,v]=q(a,b,0);g.fillStyle='#3d2a1b';g.fillRect(u-1,v-4,2,8)}
  f([[...R(0,.2),5],[...R(1,.2),5],[...R(1,.8),5],[...R(0,.8),5]],'#a87c4c');f(X?[[0,.8,5],[1,.8,5],[1,.8,3],[0,.8,3]]:[[.8,0,5],[.8,1,5],[.8,1,3],[.8,0,3]],'#6f4c2c');
  g.strokeStyle='#7d5834';g.lineWidth=.6;for(let i=1;i<5;i++){const a=q(...R(i/5,.2),5),b=q(...R(i/5,.8),5);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}}
function putShip(x,y,k,ax,rev,bob){const[px,py]=scr(x+.5,y+.5);if(px<-60||py<-50||px>CW+60||py>CH+80)return;const s=shipSp(k,ax,rev);g.drawImage(s.c,px-s.w/2,py-s.h+16+bob,s.w,s.h)}
// ใส่ท่าและเรือที่จอดลงในลำดับวาดของเมือง ให้บังกันถูกต้อง
function dockL(L){const D=dockCalc();for(const[x,y,ax]of D.piers)L.push([x+y+.6,'#',x,y,()=>{g.globalAlpha=view?.5:1;pier(x,y,ax);g.globalAlpha=1}]);
  for(const s of D.ships)L.push([s.x+s.y+1.1,'#',s.x,s.y,()=>{g.globalAlpha=view?.4:1;putShip(s.x,s.y,s.k,s.ax,s.x*7%2>1,isBake?0:Math.sin(performance.now()/900+s.x*3)*.7);g.globalAlpha=1}])}
let isBake=0;
function shipsL(L,now){if(view)return;for(const l of dockCalc().lane){const T=l.n*2600,t=((now+l.i*T*.9)/T)%2,bk=t>1,p=l.s+.5+(l.n-2)*(bk?2-t:t)+(l.i?0:0),x=l.ax?l.a+(l.i?.9:-.3):p,y=l.ax?p:l.a+(l.i?.9:-.3);
  L.push([x+y+1,'#',x,y,()=>{const[px,py]=scr(x+.5,y+.5),d=bk?-1:1;g.strokeStyle='#e8fafc55';g.lineWidth=1;for(let i=1;i<4;i++){const u=px-(l.ax?-1:1)*d*(10+i*7),v=py-d*(5+i*3.5);g.beginPath();g.moveTo(u-3,v);g.lineTo(u+3,v);g.stroke()}putShip(x,y,l.k,l.ax?'y':'x',bk,Math.sin(now/800+l.i)*.6)}])}}
const yardN=()=>S.b.filter(b=>b.type==='yard'&&b.wk).length+tcnt('yard');
