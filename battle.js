// สนามรบ: วางกำลัง ให้คำสั่ง แล้วดูผลทีละตา  b = สถานะศึก (เซฟได้)  BT = สถานะหน้าจอ (ไม่เซฟ)
const BW=7,BH=9,BMAX=22;
const UT={inf:{r:1,mv:1,k:.2},cav:{r:1,mv:2,k:.21},bow:{r:3,mv:1,k:.12},gun:{r:4,mv:1,k:.13}};
const UN={inf:['พลหอก','พลหอก','พลหอก','ทหารราบ','ทหารราบ','ทหารราบ'],cav:['ทหารม้า','ทหารม้า','ทหารม้า','ทหารม้า','รถถัง','รถถัง'],bow:['พลธนู','พลปืนไฟ','พลปืนไฟ','พลปืนยาว','พลปืนกล','พลปืนกล'],gun:['เครื่องยิงหิน','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่']};
const BEAT={inf:'cav',cav:'bow',bow:'inf'};
const ORD={go:['บุกตรง','เดินเข้าหาศัตรูที่ใกล้ที่สุด'],left:['อ้อมซ้าย','เลาะขอบซ้ายไปตีด้านข้าง'],right:['อ้อมขวา','เลาะขอบขวาไปตีด้านข้าง'],hold:['ตั้งรับ','อยู่กับที่ เสียหายน้อยลง 25%'],wait:['รอแล้วสวน','ตั้งรับ 4 ตาแรก แล้วจึงบุก']};
const FORM={line:['แนวหน้ากระดาน','บุกพร้อมกันทั้งแนว'],horns:['ปีกคู่โอบล้อม','ตรงกลางบุก ปีกสองข้างอ้อมไปตีด้านข้าง'],wall:['ตั้งรับแล้วสวน','ให้เขาเดินเข้ามาหาธนูก่อน'],wedge:['ลิ่มทะลวง','รวมกำลังเจาะกลาง']};
const TER={h:'เนิน',t:'ป่า',w:'แม่น้ำ',f:'ทางข้ามน้ำ',W:'กำแพง',G:'ประตูเมือง',o:'ประตูที่พังแล้ว'};
let autoBattle=false,BT={sel:null,play:false,sp:1,timer:0,fx:null,raf:0};
const WORD={go:['ประตูใกล้สุด','พังประตูที่ใกล้ที่สุดแล้วบุกเข้าไป'],left:['ประตูซ้าย','รวมกันพังประตูซ้าย'],right:['ประตูขวา','รวมกันพังประตูขวา']},ordT=(b,o)=>b.walls&&WORD[o]||ORD[o];
const uname=t=>UN[t][S.era],bsum=(b,s)=>b.u.reduce((a,u)=>a+(u.s===s?u.str:0),0),bat=(b,x,y)=>b.u.find(u=>u.x===x&&u.y===y);
const man=(a,c)=>Math.abs(a.x-c.x)+Math.abs(a.y-c.y),ter=(b,x,y)=>b.f[y*BW+x];
const clampN=(v,a,c)=>Math.max(a,Math.min(c,v));
const cavMax=()=>NAT[S.civ].biome==='steppe'?8:2+cnt('herd'),gunMax=()=>S.era>=2?2:S.tech.treb?1:0;

// ---------- เตรียมศึก ----------
// สร้างสนามจากภูมิประเทศจริงของดินแดนนั้น
function field(kind){
  const f=Array(BW*BH).fill('.'),P={r:[2,4],m:[8,3],j:[2,12],p:[2,2],d:[4,0],c:[3,4]}[kind]||[4,4];
  if(kind==='r'){const a=R01()*3|0,c=4+(R01()*3|0);for(let x=0;x<BW;x++)f[4*BW+x]=x===a||x===c?'f':'w'}
  if(kind==='c'){const L=R01()<.5;for(const[x,y]of[[0,3],[0,4],[0,5],[1,4]])f[y*BW+(L?x:BW-1-x)]='w'}
  const put1=(c,n,y0,y1)=>{let g=0;while(n>0&&g++<80){const k=(y0+(R01()*(y1-y0+1)|0))*BW+(R01()*BW|0);if(f[k]==='.'){f[k]=c;n--}}};
  put1('h',P[0],2,6);put1('t',P[1],1,7);return f.join('')}
function mkUnits(total,k,s,types){return Array.from({length:k},(_,i)=>({id:s*10+i,s,t:types[i],x:0,y:0,str:total/k,max:total/k,o:'go'}))}
function mkBattle(kind,d){
  const n=d.n,k=clampN(Math.round(n/3),Math.min(3,n),8),fk=clampN(Math.round(d.foe/6),3,8),steppe=d.nat&&NAT[d.nat].biome==='steppe';
  const b={kind,to:d.to||null,nat:d.nat||null,fn:d.fn,n,me0:d.me,foe0:d.foe,land:d.land,f:field(LANDF[d.land][0]),turn:0,cmd:3,ci:S.com&&S.com[0]?S.com[0].id:'',fled:[0,0],phase:'ask',scout:false,log:[]};
  const mine=['inf','bow','inf','cav','bow','inf','cav','bow'].slice(0,k),cm=cavMax();let c=0;mine.forEach((t,i)=>{if(t==='cav'&&++c>cm)mine[i]='inf'});
  const mix=steppe?['cav','cav','bow','inf','cav','bow','cav','inf']:['inf','bow','inf','cav','inf','bow','cav','bow'];
  const foe=mix.slice(0,fk).map(t=>R01()<.25?rnd(['inf','cav','bow']):t);if(S.era>=1&&fk>4)foe[fk-1]='gun';
  b.u=mkUnits(d.me,k,0,mine).concat(mkUnits(d.foe,fk,1,foe));
  if(d.walls){b.walls=1;b.f=wallField();b.gate={};for(let k=3*BW;k<4*BW;k++)if(b.f[k]==='G')b.gate[k]=Math.max(3,d.foe*.24)}
  b.style=d.walls?'hold':kind==='op'?rnd(['hold','hold','mix','hook']):rnd(['go','mix','hook']);
  const F=b.u.filter(u=>u.s===1);deploy(F,1);let side=0;
  for(const u of F){u.hid=R01()<.5;u.o={hold:u.t==='cav'?'wait':'hold',mix:u.t==='cav'?'wait':'go',go:'go',hook:u.t==='cav'?(side++%2?'right':'left'):kind==='op'?'wait':'go'}[b.style]}
  formation(b,'line');return b}
// วางแถว: หอกหน้า ธนูหลัง ม้าอยู่ปีก ปืนใหญ่ท้ายสุด
function deploy(U,s,narrow){
  const row=[6,7,8],used=new Set(),mid=[3,2,4,1,5,0,6],edge=[0,6,1,5,2,4,3];
  for(const t of['inf','cav','bow','gun'])for(const u of U.filter(q=>q.t===t)){let done=false;
    for(const r of t==='inf'?[0,1,2]:t==='gun'?[2,1,0]:t==='cav'?[0,1,2]:[1,2,0]){for(const x of(t==='cav'&&!narrow?edge:narrow?mid.slice(0,3):mid)){const y=s?2-r:row[r];if(used.has(x+','+y))continue;used.add(x+','+y);u.x=x;u.y=y;done=true;break}if(done)break}}}
function formation(b,f){const U=b.u.filter(u=>u.s===0);b.form=f;deploy(U,0,f==='wedge'&&U.length<=8);
  let fl=U.filter(u=>u.t==='cav');if(f==='horns'&&fl.length<2)fl=fl.concat(U.filter(u=>u.t==='inf').slice(-(2-fl.length)));
  if(b.walls&&f!=='wall'){U.forEach(u=>{u.o=f==='line'?(u.x<3?'left':'right'):f==='horns'?(u.x<3?'left':'right'):'go'});return}
  U.forEach(u=>u.o=f==='horns'?(fl.includes(u)&&b.f[4*BW]!=='w'||fl.includes(u)&&b.f[4*BW+6]!=='w'?(u.x<3||(u.x===3&&fl.indexOf(u)%2===0)?'left':'right'):u.t==='bow'||u.t==='gun'?'go':'go'):f==='wall'?(u.t==='bow'||u.t==='gun'?'hold':'wait'):'go')}

// ---------- กติกาการรบ (ไม่แตะหน้าจอ) ----------
const urange=(b,u)=>UT[u.t].r+(UT[u.t].r>1&&(ter(b,u.x,u.y)==='h'||(b.walls&&u.s&&u.y<3))?1:0);
const still=(b,u)=>!u.free&&(u.o==='hold'||(u.o==='wait'&&b.turn<=4));
function roads(b,u){const D=new Map([[u.y*BW+u.x,null]]),q=[[u.x,u.y]];while(q.length){const[x,y]=q.shift();for(const[i,j]of[[0,-1],[0,1],[1,0],[-1,0]]){const a=x+i,c=y+j,k=c*BW+a;if(a<0||c<0||a>=BW||c>=BH||D.has(k)||'wWG'.includes(ter(b,a,c))||bat(b,a,c))continue;D.set(k,y*BW+x);q.push([a,c])}}return D}
function dmg(b,a,t){
  const d=man(a,t),far=UT[a.t].r>1,T=ter(b,t.x,t.y);let m=UT[a.t].k*a.str;
  if(far&&d===1)m*=.55;if(BEAT[a.t]===t.t||(a.t==='cav'&&t.t==='gun'))m*=1.6;
  if(!far&&ter(b,a.x,a.y)==='h')m*=1.15;if(a.t==='cav'&&a.run)m*=1.25;
  if(T==='t'&&far)m*=.65;if(T==='f'||T==='o')m*=1.25;if(b.walls&&t.s&&t.y<3)m*=far&&a.t!=='gun'?.55:.68;m*=.88;m*=a.s?comDef(b):comAtk(b);if(a.t!=='gun'){if(T==='h')m*=.8;if(still(b,t))m*=.75}
  // ตีขนาบ: มีพวกเดียวกันประชิดเป้าหมายอยู่อีกด้าน
  if(!far&&b.u.some(q=>q!==a&&q.s===a.s&&man(q,t)===1))m*=1.3;return m}
function bestT(b,u){let r=null,v=0;for(const t of b.u)if(t.s!==u.s&&man(u,t)<=urange(b,u)){const d=Math.min(dmg(b,u,t),t.str)*(1+.2*(1-t.str/t.max));if(d>v){v=d;r=t}}return r}
function goal(b,u,foes){
  if(!u.s&&b.walls&&!b.f.includes('o')){const G=gates(b),k=u.o==='left'?G[0]:u.o==='right'?G[G.length-1]:G.sort((a,c)=>Math.abs(a%BW-u.x)-Math.abs(c%BW-u.x))[0];if(k!==undefined)return{x:k%BW,y:4,wp:1}}
  if((u.o==='left'||u.o==='right')&&!u.wp){const x=u.o==='left'?0:BW-1,y=Math.round(foes.reduce((a,f)=>a+f.y,0)/foes.length);if((u.x===x&&(u.s?u.y>=y:u.y<=y))||b.turn>9)u.wp=1;else return{x:u.x===x||Math.abs(u.x-x)<1?x:x,y:Math.abs(u.x-x)>1?u.y:y,wp:1}}
  return foes.slice().sort((a,c)=>man(u,a)-man(u,c)-(BEAT[u.t]===a.t?2:0)+(BEAT[u.t]===c.t?2:0))[0]}
function simTurn(b){
  b.turn++;const from=new Map(b.u.map(u=>[u.id,[u.x,u.y]])),shots=[];b.u.forEach(u=>{u.run=0});
  const ord=b.u.slice().sort((a,c)=>UT[c.t].mv-UT[a.t].mv||((a.s+b.turn)%2)-((c.s+b.turn)%2)||a.id-c.id);
  for(const u of ord){if(still(b,u))continue;const foes=b.u.filter(f=>f.s!==u.s);if(!foes.length)break;
    if(foes.some(f=>man(u,f)===1))continue;if(b.walls&&!u.s&&UT[u.t].r>1&&foes.some(f=>man(u,f)<=urange(b,u)))continue;const g=goal(b,u,foes),R=urange(b,u);if(!g.wp&&man(u,g)<=R)continue;if(u.t==='gun'&&b.turn%2===0)continue;
    const D=roads(b,u);let best=null,bv=1e9;for(const k of D.keys()){const x=k%BW,y=k/BW|0,d=Math.abs(x-g.x)+Math.abs(y-g.y);let len=0,c=k;while(D.get(c)!==null){c=D.get(c);len++}const v=(g.wp?d:Math.max(0,d-R))*20+len;if(v<bv){bv=v;best=k}}
    const way=[];let c=best;while(c!==null&&D.get(c)!==null){way.unshift(c);c=D.get(c)}
    for(let i=0;i<Math.min(UT[u.t].mv,way.length);i++){u.x=way[i]%BW;u.y=way[i]/BW|0;u.run=i>0?1:0;if('tfo'.includes(ter(b,u.x,u.y))||b.u.some(f=>f.s!==u.s&&man(u,f)===1))break}}
  const hit=new Map();for(const u of b.u){const t=bestT(b,u);if(!t)continue;hit.set(t,(hit.get(t)||0)+dmg(b,u,t)*(.85+R01()*.3));shots.push([u.x,u.y,t.x,t.y,UT[u.t].r>1?1:0,u.s])}
  hitGates(b,shots);
  for(const u of b.u){if(u.m===undefined)u.m=62;if(!hit.has(u))u.m=Math.min(100,u.m+2)}
  for(const[t,d]of hit){t.str-=d;t.m-=d/t.max*(b.u.filter(q=>q.s!==t.s&&man(q,t)===1).length>1?165:118);if(t.s===1&&still(b,t)&&!bestT(b,t)&&(t.pin=(t.pin||0)+1)>=2)t.free=1}
  const gone=u=>u.str<u.max*.2||u.m<=0,dead=b.u.filter(gone);for(const d of dead)for(const q of b.u)if(q.s===d.s&&man(q,d)<=2)q.m-=9;b.u=b.u.filter(u=>!dead.includes(u));if(!b.fled)b.fled=[0,0];
  for(const u of dead){const run=u.str>=u.max*.2;if(run)b.fled[u.s]+=u.str;b.log.unshift(`กอง${uname(u.t)}ของ${u.s?'ศัตรู':'เรา'}${run?'เสียขวัญและหนี':'แตกแล้ว'}`)}b.log.length=Math.min(b.log.length,4);
  const m=bsum(b,0)/b.me0,f=bsum(b,1)/b.foe0;return{from,shots,dead,over:f<.3?1:m<.3?2:b.turn>=bmax(b)?(b.kind==='op'?2:3):0}}

// ---------- ผลของศึก ----------
const bmax=b=>b.walls?30:BMAX;
function endBattle(b,how){ // how: win lose time back
  const fl=b.fled||[0,0],m=clampN((bsum(b,0)+fl[0]*.85)/b.me0,0,1),f=clampN((bsum(b,1)+fl[1]*.5)/b.foe0,0,1),win=how==='win',loss=b.phase==='ask'||b.phase==='plan'?0:clampN(Math.round(b.n*(1-m)*(win?.6:.8)),0,b.n);
  b.res={how,loss,foe:Math.round((1-f)*100),fled:Math.round(fl[1]/b.foe0*100),com:b.yielded?'':comResult(b,win,how==='back')};b.phase='end';BT.play=false;
  if(b.kind==='op'){if(how==='back'&&!loss)note(`ทัพถอยจาก${PROV[b.to][0]}โดยไม่ได้รบ`);else opEnd(b.to,win,loss)}
  else{killPop(loss);S.exp=Math.min(.3,S.exp+.015);const R=S.walk.filter(w=>w.kind==='raid'),F=S.nat[b.nat];
    if(win){S.walk=S.walk.filter(w=>w.kind!=='raid');pow(1,4);S.stab=Math.min(100,S.stab+4);mood(2);if(F)F.pow*=.84;note(`คุณสกัด${b.fn}ได้นอกเมือง เสียทหาร ${loss} หมวด`,'good')}
    else{for(const w of R)if(w.str)w.str=Math.max(1,Math.round(w.str*f));if(loss){S.stab-=2;note(`ทัพถอยกลับเข้าเมือง เสียทหาร ${loss} หมวด ผู้บุกรุกเหลือกำลัง ${Math.max(1,Math.round(b.foe0*f))} และยังเดินหน้าต่อ`,'bad')}}}
  dirty=true;save()}
function raidBattle(p){ // เรียกตอนผู้บุกรุกโผล่ที่ขอบแผนที่
  const n=homeSol();if(autoBattle||S.autoB||n<3||S.battle)return;const nat=Object.keys(S.nat).find(k=>NAT[k].n===p.n)||null;
  S.battle=mkBattle('raid',{n,me:myPow()-fortDef(),foe:p.str,nat,fn:p.n,land:S.home})}
function opBattle(o,say){const p=o.to,n=S.own[p];S.battle=mkBattle('op',{n:o.n,me:atkPow(o.n),walls:fortified(p)&&!o.open,foe:o.foe||provDef(p)*(.9+R01()*.2),to:p,nat:S.nat[n]?n:null,fn:n==='free'?'ชาวเมือง':NAT[n].n,land:p});S.battle.sg=o.sg||0;S.battle.say=say||'';if(o.ci!==undefined)S.battle.ci=o.ci}

// ---------- ภาพ ----------
const TCOL={tropic:['#7fa552','#86ad58'],temperate:['#8ca25f','#94aa66'],steppe:['#aea861','#b5af68'],desert:['#d2b87e','#d9c087']};
function drawUnit(g,u,x,y,hid){
  const col=u.s?'#c23b35':'#2f6fb5',n=Math.max(1,Math.ceil(u.str/u.max*5)),P=[[16,16],[8,18],[24,18],[12,27],[21,27]];
  PX(g,x+3,y+27,'#00000038',26,3);PX(g,x+2,y+1,col,28,1);PX(g,x+2,y+30,col,28,1);PX(g,x+1,y+2,col,1,28);PX(g,x+30,y+2,col,1,28);
  if(hid){PX(g,x+15,y+6,'#3a2a1c',2,22);PX(g,x+17,y+7,col,10,8);g.fillStyle='#fff';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('?',x+22,y+14);return}
  if(u.t==='cav'&&S.era>=4){PX(g,x+6,y+15,'#4d5a3e',20,9);PX(g,x+5,y+22,'#2c3226',22,4);PX(g,x+11,y+10,'#5d6b4a',10,6);PX(g,x+15,y+3,'#2c3226',2,8);PX(g,x+13,y+12,col,4,3)}
  else if(u.t==='gun'){if(S.era<1){PX(g,x+7,y+20,'#6b4429',18,4);PX(g,x+15,y+6,'#8a5a35',2,16);PX(g,x+12,y+4,'#77736a',7,5)}else{PX(g,x+13,y+6,'#3b3b40',6,16);PX(g,x+12,y+5,'#55555c',8,3)}PX(g,x+6,y+19,'#4a2f1d',5,7);PX(g,x+21,y+19,'#4a2f1d',5,7);person(g,x+6,y+17,'',col,0);if(n>2)person(g,x+26,y+17,'',col,0)}
  else if(u.t==='cav')for(const[a,c]of P.slice(0,Math.max(1,Math.ceil(n*.6)))){const X=x+a-1,Y=y+c;PX(g,X-5,Y-6,'#5a3a24',10,4);PX(g,X+4,Y-10,'#5a3a24',3,5);PX(g,X-5,Y-2,'#3f2818',2,3);PX(g,X+3,Y-2,'#3f2818',2,3);PX(g,X-1,Y-10,col,3,5);PX(g,X-1,Y-13,'#a96b45',3,3);PX(g,X+3,Y-15,'#d9d9cf',1,9)}
  else for(const[a,c]of P.slice(0,n)){const X=x+a,Y=y+c;person(g,X,Y,u.t==='inf'?'soldier':'',col,0);if(u.t==='bow'){if(S.era<1){PX(g,X+3,Y-9,'#e8c66a',1,7);PX(g,X+4,Y-10,'#e8c66a',1,1);PX(g,X+4,Y-2,'#e8c66a',1,1)}else PX(g,X+2,Y-7,'#2b2b2e',5,1)}}
  const w=Math.round(26*clampN(u.str/u.max,0,1));PX(g,x+3,y+28,'#1a1210',26,2);PX(g,x+3,y+28,u.str>u.max*.5?'#8fd694':'#ff8b6b',w,2);if(u.m!==undefined&&!hid){PX(g,x+3,y+26,'#1a1210',26,1);PX(g,x+3,y+26,u.m>30?'#7cc4ff':'#ffd24a',Math.round(26*clampN(u.m/100,0,1)),1)}}
function drawBattle(now){
  const b=S.battle,cv=$('bcv');if(!b||!cv){BT.raf=0;return}const g=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);
  const L=LANDF[b.land],C=TCOL[L[1]]||TCOL.temperate,dry=L[1]==='desert';
  for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const X=x*32,Y=y*32,t=ter(b,x,y),wt=t==='w'||t==='f';PX(g,X,Y,wt?'#3d8aa3':C[(x+y)%2],32,32);
    for(let i=0;i<4;i++)PX(g,X+(x*37+y*17+i*41)%29,Y+(x*13+y*29+i*23)%30,wt?'#6fb0c2':'#00000018',wt?5:2,1);
    if(t==='f'){PX(g,X+7,Y,'#b08a55',18,32);for(let i=0;i<8;i++)PX(g,X+7,Y+i*4,'#8a683c',18,1)}
    if(t==='W'||t==='G'||t==='o'){const s='#9a8f7a',d='#6f6656';if(t!=='o'){PX(g,X,Y+4,s,32,24);PX(g,X,Y+26,d,32,4);for(let i=0;i<4;i++)PX(g,X+i*8,Y,s,5,5);for(let j=0;j<4;j++)for(let i=0;i<4;i++)PX(g,X+i*8+(j%2)*4,Y+7+j*5,d,1,4)}
      if(t==='G'){const hp=clampN((b.gate&&b.gate[y*BW+x]||0)/Math.max(3,b.foe0*.24),0,1);PX(g,X+7,Y+8,'#4a2f1d',18,22);for(let i=0;i<3;i++)PX(g,X+9+i*6,Y+9,'#6b4429',3,20);PX(g,X+4,Y+1,'#1a1210',24,3);PX(g,X+4,Y+1,'#f0c35a',Math.round(24*hp),3)}
      if(t==='o'){PX(g,X,Y+4,s,6,26);PX(g,X+26,Y+4,s,6,26);PX(g,X+8,Y+22,'#4a2f1d',7,3);PX(g,X+16,Y+12,'#4a2f1d',8,3)}}
    if(t==='h'){PX(g,X+2,Y+8,dry?'#a88a55':'#8a7a50',28,22);PX(g,X+4,Y+3,dry?'#cdae74':'#b3a26d',24,22);PX(g,X+7,Y+5,dry?'#e0c48c':'#c4b47e',16,4)}
    if(t==='t')for(const[a,c]of[[3,4],[19,2],[11,14],[24,18],[1,20]]){PX(g,X+a+2,Y+c+8,'#4b301f',2,3);PX(g,X+a,Y+c+2,'#2f5a35',7,6);PX(g,X+a+1,Y+c,'#437a45',5,4)}
    if(b.phase==='plan'&&y>5){g.fillStyle='#ffffff22';g.fillRect(X+1,Y+1,30,30)}}
  const fx=BT.fx,p=fx?clampN((now-fx.t0)/(fx.d*.55),0,1):1,all=fx&&p<1?b.u.concat(fx.r.dead):b.u;
  for(const u of all){const f=fx&&fx.r.from.get(u.id),x=(f?f[0]+(u.x-f[0])*p:u.x)*32,y=(f?f[1]+(u.y-f[1])*p:u.y)*32;
    if(b.phase!=='end'&&u.s===0&&(BT.sel===u.id||BT.sel==='all')){g.fillStyle='#ffffff66';g.fillRect(x,y,32,32)}drawUnit(g,u,x,y,b.phase==='plan'&&u.hid&&!b.scout);
    if(b.phase==='plan'&&u.s===0){const X=x+26,Y=y-3;PX(g,X-3,Y-1,'#fff8e6',9,9);const k='#2b0f18';if(u.o==='go'||u.o==='left'||u.o==='right'){PX(g,X+1,Y,k,1,7);PX(g,X,Y+1,k,3,1);if(u.o!=='go'){PX(g,u.o==='left'?X-2:X+1,Y+6,k,4,1);PX(g,u.o==='left'?X-2:X+4,Y+4,k,1,3)}}else if(u.o==='hold')PX(g,X-1,Y+1,k,5,5);else{PX(g,X-1,Y+3,k,1,2);PX(g,X+1,Y+3,k,1,2);PX(g,X+3,Y+3,k,1,2)}}}
  if(fx){const q=(now-fx.t0)/fx.d;if(q>.5&&q<1)for(const[a,c,e,f,far,s]of fx.r.shots){const r=(q-.5)*2,X=a*32+16,Y=c*32+14,E=e*32+16,F=f*32+14;if(far)for(let i=0;i<3;i++){const z=clampN(r*1.3-i*.1,0,1);PX(g,X+(E-X)*z+i*4-4,Y+(F-Y)*z-Math.sin(z*3.14)*10,s?'#ffb199':'#fff4d0',2,2)}else if((r*6|0)%2){PX(g,(X+E)/2-5,(Y+F)/2,'#fff4d0',10,2);PX(g,(X+E)/2-1,(Y+F)/2-4,'#fff4d0',2,10)}}}
  BT.raf=requestAnimationFrame(drawBattle)}

// ---------- หน้าจอศึก ----------
const bodds=b=>{const r=b.me0/Math.max(1,b.foe0)/(b.walls?1.3:1);return r>1.35?['g','ได้เปรียบมาก']:r>1.1?['g','ได้เปรียบ']:r>.9?['','สูสี']:r>.7?['r','เสียเปรียบ ต้องวางแผนดีมาก']:['r','เสียเปรียบมาก']};
const bPlace=b=>b.kind==='op'?`ศึกชิง${PROV[b.to][0]}`:`สกัด${b.fn}นอกเมือง`;
const scoutCost=()=>40*(1+S.era);
function showBattle(){
  const b=S.battle,el=$('modal');if(!b)return;setTool(null);select(null);closePanel();el.hidden=false;clearTimeout(BT.timer);
  if(b.phase==='ask'){const[c,t]=bodds(b);
    el.innerHTML=`<div class="sheet"><div class="in"><h2>${bPlace(b)}</h2><p>${b.kind==='op'?`ทัพ ${b.n} หมวดของคุณมาถึงแล้ว ฝ่าย${b.fn}ตั้งทัพรออยู่`:`ผู้บุกรุกยังอยู่นอกเมือง คุณมีทหาร ${b.n} หมวด จะยกออกไปสกัด หรือตั้งรับในเมืองก็ได้`}</p>
    <p>กำลังเรา <b>${Math.round(b.me0)}</b> · กำลังเขา <b>${Math.round(b.foe0)}</b> · <span class="${c}">${t}</span></p>
    ${b.say?`<p class="truth">${b.say}</p>`:''}${b.walls?`<p>เมืองนี้มีกำแพง บุกเลยต้องพังประตูใต้ลูกธนู${b.sg?` · ล้อมมาแล้ว ${b.sg} ช่วง`:''}</p>`:''}
    <h3>ใครนำทัพ</h3><div class="acts chips">${S.com.map(c=>`<button data-b="com:${c.id}" class="${b.ci===c.id?'on':''}">${c.n}<small>${GT[c.tr][0]} ฝีมือ ${c.lv}</small></button>`).join('')}${rulerOK()?`<button data-b="com:r" class="${b.ci==='r'?'on':''}">คุณไปเอง<small>ขวัญสูงมาก แต่อาจตาย</small></button>`:''}</div>
    <p class="d">${b.ci==='r'?'ถ้าแพ้ มีโอกาสตายราว 3 ใน 10 แล้วทายาทจะขึ้นแทน':comOf(b)?GT[comOf(b).tr][1]:'ไม่มีแม่ทัพ ทหารขวัญเสียเล็กน้อย'} · ขวัญทหารเรา ${morale0(b)} (มาจากความสุขและความมั่นคงของเมือง)</p>
    <div class="acts"><button class="go" data-b="plan">${b.walls?'บุกกำแพง':'วางแผนรบเอง'}</button>${b.walls?`<button data-b="siege" ${S.money<siegeCost(b)?'disabled':''}>ล้อมให้อดข้าว (${siegeCost(b)})</button><button data-b="yield" ${b.asked?'disabled':''}>เรียกให้ยอมแพ้ ${Math.round(yieldP(b)*100)}%</button>`:''}${b.kind==='op'?'<button data-b="auto">ให้แม่ทัพจัดการ</button><button data-b="back">ยกทัพกลับ</button>':'<button data-b="stay">ตั้งรับในเมือง</button>'}</div>
    <p class="d">${b.kind==='op'?''+(b.walls?'ล้อมเมืองทำให้เขาอ่อนแรงลงทุก 40 วินาที แต่ทหารคุณอาจป่วย ทัพช่วยอาจมา และเมืองหลวงไม่มีคนเฝ้า':'ให้แม่ทัพจัดการ คือตัดสินจากกำลังสองฝ่ายกับโชคเล็กน้อย'):`ตั้งรับในเมืองจะได้กำแพงและป้อมช่วย กำลังป้องกันรวม ${Math.round(myPow())}`}</p>
    <label class="chk"><input type="checkbox" id="bAuto" ${S.autoB?'checked':''}> ครั้งต่อไปไม่ต้องถาม ให้แม่ทัพจัดการเลย (เปลี่ยนได้ในหน้าแผนที่)</label></div></div>`;
    $('bAuto').onchange=e=>{S.autoB=e.target.checked?1:0};el.onclick=null}
  else if(b.phase==='end'){const r=b.res,w=r.how==='win';
    el.innerHTML=`<div class="sheet"><div class="in"><h2>${b.yielded?'เขาเปิดประตูเมือง':w?'ชนะศึก':r.how==='back'?'ถอยทัพ':r.how==='time'?'รบกันจนหมดวัน':'พ่ายศึก'}</h2><p>${bPlace(b)}${b.yielded?' จบโดยไม่มีใครต้องตาย':` จบใน ${b.turn} ตา`}</p>${r.com?`<p class="truth">${r.com}</p>`:''}<p>เสียทหาร <b>${r.loss}</b> จาก ${b.n} หมวด · ศัตรูเสียกำลัง ${r.foe}%${r.fled?` (หนีไป ${r.fled}%)`:''}</p><p>${b.kind==='op'?(w?`${PROV[b.to][0]}เป็นของคุณแล้ว`:'ทัพที่เหลือกำลังเดินทางกลับ'):w?'ผู้บุกรุกแตกพ่ายก่อนถึงเมือง':'ผู้บุกรุกที่เหลือยังมุ่งหน้าเข้าเมือง เตรียมกำแพงให้พร้อม'}</p>${w||!r.loss?'':`<p class="d">${b.form==='wedge'?'ลิ่มแพ้ทางธนูที่ตั้งรับ ลองอ้อมปีก':'ลองส่งสายสืบก่อนรบ แล้วเลือกกองที่ชนะทางเขา'}</p>`}<div class="acts"><button class="go" data-b="done">กลับเมือง</button></div></div></div>`}
  else{el.innerHTML=`<div class="sheet wide"><div class="in battle"><canvas id="bcv" width="${BW*64}" height="${BH*64}" role="img" aria-label="สนามรบ ฝ่ายเราอยู่ล่าง ศัตรูอยู่บน"></canvas><div class="bside"><h2>${bPlace(b)}</h2><p class="d">${TKIND[LANDF[b.land][0]]} · ${LANDF[b.land][2]}</p><div id="bHead"></div><div id="bBody"></div></div></div></div>`;
    $('bcv').onclick=e=>{const r=e.currentTarget.getBoundingClientRect(),x=clampN((e.clientX-r.left)/r.width*BW|0,0,BW-1),y=clampN((e.clientY-r.top)/r.height*BH|0,0,BH-1),u=bat(b,x,y);
      if(u&&u.s===0){BT.sel=BT.sel===u.id?null:u.id}else if(b.phase==='plan'){const m=b.u.find(q=>q.id===BT.sel);if(u)BT.tip=u.hid&&!b.scout?'ยังไม่รู้ว่ากองนี้คืออะไร ส่งสายสืบเพื่อดู':`กองนี้คือ${uname(u.t)}`;else if(m){if(y>5){m.x=x;m.y=y;BT.tip='';save()}else BT.tip='วางได้เฉพาะ 3 แถวล่าง'}}
      paintBattle()};
    if(!BT.raf)BT.raf=requestAnimationFrame(drawBattle);paintBattle()}
  el.querySelectorAll('.in')[0].onclick=e=>{const t=e.target.closest('[data-b]');if(t&&!t.disabled)BA[t.dataset.b.split(':')[0]](t.dataset.b.split(':')[1])}}
const fillH=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
function paintBattle(){
  const b=S.battle;if(!b||!$('bHead'))return;const bar=(s,c,t)=>{const v=bsum(b,s),m=s?b.foe0:b.me0;return`<div class="bbar"><span>${t} ${Math.round(v)}</span><i><u style="width:${clampN(v/m*100,0,100)}%;background:${c}"></u><s></s></i></div>`};
  const plan=b.phase==='plan',U=b.u.filter(u=>u.s===0),sel=U.find(u=>u.id===BT.sel),all=BT.sel==='all';
  fillH($('bHead'),bar(0,'#4f94dc','เรา')+bar(1,'#d9534a','เขา')+`<p class="d">${plan?'ฝ่ายไหนเหลือกำลังไม่ถึงขีด 30% จะแตกทัพ · แถบฟ้าคือขวัญ ถ้าหมดกองนั้นจะหนี':`ตาที่ ${b.turn} จาก ${bmax(b)}${b.log.length?' · '+b.log[0]:''}`}</p>`);
  const ob=(sel||all)?`<div class="acts">${Object.keys(ORD).map(k=>[k,ordT(b,k)]).map(([k,v])=>`<button data-b="ord:${k}" title="${v[1]}" class="${sel&&sel.o===k?'on':''}" ${!plan&&!b.cmd?'disabled':''}>${v[0]}</button>`).join('')}</div>`:'';
  const cavN=U.filter(u=>u.t==='cav').length,gunN=U.filter(u=>u.t==='gun').length;
  const tb=plan&&sel?`<div class="acts">${Object.keys(UT).map(t=>{const full=sel.t!==t&&(t==='cav'?cavN>=cavMax():t==='gun'?gunN>=gunMax():0);return`<button data-b="type:${t}" class="${sel.t===t?'on':''}" ${full?'disabled':''}>${uname(t)}</button>`}).join('')}</div><p class="d">ม้าได้สูงสุด ${cavMax()} กอง (ทุ่งเลี้ยงสัตว์เพิ่มได้) · ${gunMax()?`${uname('gun')}ได้ ${gunMax()} กอง`:'เครื่องยิงหินต้องวิจัยก่อน'}</p>`:'';
  const chips=`<div class="acts chips"><button data-b="sel:all" class="${all?'on':''}">ทุกกอง</button>${U.map((u,i)=>`<button data-b="sel:${u.id}" class="${BT.sel===u.id?'on':''}">${i+1}. ${uname(u.t)}<small>${ordT(b,u.o)[0]} · ขวัญ ${Math.round(u.m??62)}</small></button>`).join('')}</div>`;
  const ground=sel&&TER[ter(b,sel.x,sel.y)]?` · อยู่บน${TER[ter(b,sel.x,sel.y)]}`:'';
  fillH($('bBody'),(plan?`<h3>1. เลือกรูปขบวน</h3><div class="acts">${Object.entries(FORM).map(([k,v])=>`<button data-b="form:${k}" title="${v[1]}" class="${b.form===k?'on':''}">${v[0]}</button>`).join('')}</div><p class="d">${b.walls?{line:'แบ่งพังสองประตูพร้อมกัน',horns:'แบ่งพังสองประตูพร้อมกัน',wall:'รออยู่นอกกำแพง ไม่พังประตูจนกว่าจะบุก',wedge:'ทุกกองรุมประตูที่ใกล้ที่สุด'}[b.form]||'จัดเอง':b.form?FORM[b.form][1]:'จัดเอง'}</p><h3>2. ปรับทีละกอง</h3>`:`<h3>สั่งใหม่ได้อีก ${b.cmd} ครั้ง</h3>`)
   +chips+(sel||all?`<p class="d">${all?'สั่งพร้อมกันทุกกอง':ordT(b,sel.o)[1]+ground+(plan?' · แตะช่องใน 3 แถวล่างเพื่อย้าย':'')}</p>`:`<p class="d">แตะกองบนสนามหรือในรายการเพื่อ${plan?'ย้าย เปลี่ยนชนิด หรือให้คำสั่ง':'เปลี่ยนคำสั่ง'}</p>`)+tb+ob+(BT.tip&&plan?`<p class="truth">${BT.tip}</p>`:'')
   +`<p class="rule">หอกชนะม้า · ม้าชนะธนู · ธนูชนะหอก<br>ตีขนาบแรงขึ้น 30% และทำให้เสียขวัญ · เนินยิงไกลและทนขึ้น · ป่ากันลูกธนู</p>`
   +(plan?`${b.scout?`<p class="g">สายสืบรายงาน: ${{hold:'เขาตั้งรับ ม้ารอสวน',mix:'ทัพหลักบุก ม้ารอสวน',hook:'เขาจะส่งม้าอ้อมสองข้าง',go:'เขาจะบุกตรงทั้งทัพ'}[b.style]}</p>`:''}<div class="acts"><button class="go" data-b="fight">เริ่มรบ</button>${b.scout?'':`<button data-b="scout" ${S.money<scoutCost()?'disabled':''}>ส่งสายสืบ (${scoutCost()})</button>`}<button data-b="back">${b.kind==='op'?'ยกทัพกลับ':'กลับไปตั้งรับในเมือง'}</button></div>`
     :`<div class="acts"><button class="go" data-b="play">${BT.play?'หยุดเพื่อสั่งการ':'รบต่อ'}</button>${b.rally?'<button data-b="rally">ปลุกใจทหาร (ครั้งเดียว)</button>':''}<button data-b="speed">ความเร็ว ${BT.sp}x</button><button data-b="back" class="bad">ถอยทัพ</button></div>`))}
function battleTick(){
  const b=S.battle;clearTimeout(BT.timer);if(!b||b.phase!=='fight'||!BT.play)return;const r=simTurn(b),d=950/BT.sp;BT.fx={r,t0:performance.now(),d};
  if(b.u.every(u=>u.id!==BT.sel)&&BT.sel!=='all')BT.sel=null;paintBattle();if(!r.over)save();
  BT.timer=setTimeout(()=>{if(S.battle!==b||b.phase!=='fight')return;if(r.over){endBattle(b,r.over===1?'win':r.over===2?'lose':'time');showBattle()}else battleTick()},d)}
const BA={
  plan:()=>{readyCom(S.battle);S.battle.phase='plan';BT={...BT,sel:null,play:false,fx:null,tip:''};showBattle();save()},
  auto:()=>{const b=S.battle;S.battle=null;$('modal').hidden=true;$('modal').innerHTML='';opAuto(b.to,b.n,b.foe0,b.ci);save()},
  stay:()=>{S.battle=null;$('modal').hidden=true;$('modal').innerHTML='';save()},
  back:()=>{endBattle(S.battle,'back');if(S.battle.res.loss)showBattle();else BA.done()},
  done:()=>{S.battle=null;$('modal').hidden=true;$('modal').innerHTML='';save();ui()},
  form:f=>{formation(S.battle,f);BT.tip='';paintBattle();save()},
  sel:i=>{const v=i==='all'?'all':+i;BT.sel=BT.sel===v?null:v;BT.tip='';paintBattle()},
  type:t=>{const b=S.battle,u=b.u.find(q=>q.id===BT.sel);if(u){u.t=t;paintBattle();save()}},
  ord:o=>{const b=S.battle,U=b.u.filter(u=>u.s===0&&(BT.sel==='all'||u.id===BT.sel)&&u.o!==o);if(!U.length)return;if(b.phase==='fight'){if(!b.cmd)return;b.cmd--}else b.form=null;U.forEach(u=>{u.o=o;u.wp=0;u.free=b.phase==='fight'&&o==='wait'?0:u.free});paintBattle();save()},
  scout:()=>{const c=scoutCost();if(S.money<c||S.battle.scout)return;S.money-=c;S.battle.scout=true;paintBattle();save()},
  fight:()=>{const b=S.battle;b.phase='fight';BT.sel=null;BT.play=true;paintBattle();battleTick()},
  play:()=>{BT.play=!BT.play;paintBattle();if(BT.play)battleTick();else clearTimeout(BT.timer)},
  speed:()=>{BT.sp=BT.sp===1?2:BT.sp===2?4:1;paintBattle()}};
