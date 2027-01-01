// สนามรบแบบต่อเนื่อง: กองทหารเดิน ปะทะ แตกหนี และรวมแถวได้  b = สถานะศึก (เซฟได้)  BT = สถานะหน้าจอ (ไม่เซฟ)
// สนามกว้าง 98 สูง 126 หน่วย ภูมิประเทศเป็นช่องละ 14 หน่วย (7 x 9 ช่อง)  ฝ่ายเรา s=0 อยู่ล่าง ศัตรู s=1 อยู่บน
const BW=7,BH=9,CS=14,FW=98,FH=126;
// sp ความเร็วต่อวินาที  r ระยะยิง  k แรงตีหลัก  mk แรงตอนถูกประชิด (เฉพาะกองยิง)
const UT={inf:{sp:6.5,r:0,k:.05},cav:{sp:12,r:0,k:.05},bow:{sp:6.5,r:36,k:.05,mk:.02},gun:{sp:3.6,r:54,k:.055,mk:.01},
 gal:{sp:9,r:0,k:.055,sea:1},arc:{sp:6.5,r:38,k:.05,mk:.022,sea:1},fire:{sp:11,r:0,k:.01,sea:1}};
const UN={inf:['พลหอก','พลหอก','พลหอก','ทหารราบ','ทหารราบ','ทหารราบ'],cav:['ทหารม้า','ทหารม้า','ทหารม้า','ทหารม้า','รถถัง','รถถัง'],bow:['พลธนู','พลปืนไฟ','พลปืนไฟ','พลปืนยาว','พลปืนกล','พลปืนกล'],gun:['เครื่องยิงหิน','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่'],
 gal:['เรือพายรบ','เรือพายรบ','เรือเร็วบุก','เรือกลไฟ','เรือพิฆาต','เรือพิฆาต'],arc:['เรือธนู','เรือปืนไฟ','เรือปืนใหญ่','เรือหุ้มเกราะ','เรือประจัญบาน','เรือลาดตระเวน'],fire:['เรือไฟ','เรือไฟ','เรือไฟ','เรือตอร์ปิโด','เรือตอร์ปิโด','เรือตอร์ปิโด']};
const BEAT={inf:'cav',cav:'bow',bow:'inf',gal:'arc',arc:'fire',fire:'gal'};
const ORD={go:['บุก','เข้าตีกองที่ใกล้และได้เปรียบที่สุด'],left:['อ้อมบน','เลาะขอบบนไปตีด้านข้างหรือด้านหลัง'],right:['อ้อมล่าง','เลาะขอบล่างไปตีด้านข้างหรือด้านหลัง'],hold:['ตั้งรับ','หันหน้ารับ เสียหายน้อยลง และหยุดม้าได้ดี'],wait:['รอแล้วสวน','อยู่กับที่จนศัตรูเข้ามาใกล้ แล้วจึงบุก'],mv:['เดินไปจุดที่สั่ง','ถึงแล้วจะตั้งรับ'],at:['ตีเป้าที่สั่ง','ไล่ตีกองนั้นจนแตก']};
const FORM={line:['แนวหน้ากระดาน','บุกพร้อมกันทั้งแนว'],horns:['ปีกคู่โอบล้อม','ตรงกลางบุก ปีกสองข้างอ้อมไปตีด้านข้าง'],wall:['ตั้งรับแล้วสวน','ให้เขาเดินเข้ามาหากองยิงก่อน'],wedge:['ลิ่มทะลวง','รวมกำลังเจาะกลาง']};
const TER={h:'เนิน',t:'ป่า',w:'แม่น้ำ',f:'ทางข้ามน้ำ',W:'กำแพง',G:'ประตูเมือง',o:'ประตูที่พังแล้ว',s:'น้ำตื้น',i:'เกาะ'};
const WORD={go:['ประตูใกล้สุด','พังประตูที่ใกล้ที่สุดแล้วบุกเข้าไป'],left:['ประตูบน','รวมกันพังประตูบน'],right:['ประตูล่าง','รวมกันพังประตูล่าง']},ordT=(b,o)=>b.walls&&WORD[o]||ORD[o];
let autoBattle=false,BT={sel:null,play:false,sp:1,fx:[],mark:[],raf:0};
const uname=t=>UN[t][S.era],bsum=(b,s)=>b.u.reduce((a,u)=>a+(u.s===s?u.str:0),0),stand=(b,s)=>b.u.filter(u=>u.s===s&&!u.fl);
const dist2=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y),clampN=(v,a,c)=>Math.max(a,Math.min(c,v));
const tcell=(x,y)=>clampN(y/CS|0,0,BH-1)*BW+clampN(x/CS|0,0,BW-1),ter=(b,x,y)=>b.f[tcell(x,y)],mid=k=>[k%BW*CS+7,(k/BW|0)*CS+7];
const cavMax=()=>NAT[S.civ].biome==='steppe'?8:2+cnt('herd'),gunMax=()=>S.era>=2?2:S.tech.treb?1:0;
const unear=(b,x,y,r,f=()=>1)=>{let q=null,d=r;for(const u of b.u){const e=Math.hypot(u.x-x,u.y-y);if(e<d&&f(u)){d=e;q=u}}return q};

// ---------- เตรียมศึก ----------
// สร้างสนามจากภูมิประเทศจริงของดินแดนนั้น
function field(kind){
  const f=Array(BW*BH).fill('.'),P={r:[2,4],m:[8,3],j:[2,12],p:[2,2],d:[4,0],c:[3,4]}[kind]||[4,4];
  if(kind==='r'){const a=R01()*3|0,c=4+(R01()*3|0);for(let x=0;x<BW;x++)f[4*BW+x]=x===a||x===c?'f':'w'}
  if(kind==='c'){const L=R01()<.5;for(const[x,y]of[[0,3],[0,4],[0,5],[1,4]])f[y*BW+(L?x:BW-1-x)]='w'}
  const put1=(c,n,y0,y1)=>{let g=0;while(n>0&&g++<80){const k=(y0+(R01()*(y1-y0+1)|0))*BW+(R01()*BW|0);if(f[k]==='.'){f[k]=c;n--}}};
  put1('h',P[0],2,6);put1('t',P[1],1,7);return f.join('')}
function seaField(){const f=Array(BW*BH).fill('~');for(let i=0,n=1+(R01()*2|0);i<n;i++){const x=1+(R01()*5|0),y=3+(R01()*3|0);f[y*BW+x]='i';for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(R01()<.6&&f[(y+c)*BW+x+a]==='~')f[(y+c)*BW+x+a]='s'}
  for(let i=0;i<2;i++){const k=(3+(R01()*3|0))*BW+(R01()*BW|0);if(f[k]==='~')f[k]='s'}return f.join('')}
function mkUnits(total,k,s,types){return Array.from({length:k},(_,i)=>({id:s*10+i+1,s,t:types[i],x:0,y:0,a:s?1.571:-1.571,str:total/k,max:total/k,m:62,o:'go'}))}
function mkBattle(kind,d){
  const n=d.n,sea=d.sea,k=sea?clampN(Math.round((d.sh||2)/1.5),2,7):clampN(Math.round(n/3),Math.min(3,n),8),fk=sea?clampN(Math.round(d.foe/5),2,7):clampN(Math.round(d.foe/6),3,8),steppe=d.nat&&NAT[d.nat].biome==='steppe';
  const b={v:2,kind,to:d.to||null,nat:d.nat||null,fn:d.fn,n,me0:d.me,foe0:d.foe,land:d.land,f:sea?seaField():field(LANDF[d.land][0]),t:0,turn:0,ci:S.com&&S.com[0]?S.com[0].id:'',fled:[0,0],phase:'ask',scout:false,log:[]};
  if(sea){b.sea=1;b.sh=d.sh||0;b.wind=[0,1.571,3.142,-1.571][R01()*4|0];
    const mine=['gal','arc','gal','arc','fire','gal','arc'].slice(0,k),foe=['gal','arc','gal','fire','arc','gal','arc'].slice(0,fk).map(t=>R01()<.25?rnd(['gal','arc','arc']):t);
    b.u=mkUnits(d.me,k,0,mine).concat(mkUnits(d.foe,fk,1,foe));b.src=d.src||null;garUnits(b,b.src);b.style=rnd(['hold','mix','hook','go'])}
  else{
    const mine=['inf','bow','inf','cav','bow','inf','cav','bow'].slice(0,k),cm=cavMax();let c=0;mine.forEach((t,i)=>{if(t==='cav'&&++c>cm)mine[i]='inf'});
    const mix=steppe?['cav','cav','bow','inf','cav','bow','cav','inf']:['inf','bow','inf','cav','inf','bow','cav','bow'];
    const foe=mix.slice(0,fk).map(t=>R01()<.25?rnd(['inf','cav','bow']):t);if(S.era>=1&&fk>4)foe[fk-1]='gun';
    b.u=mkUnits(d.me,k,0,mine).concat(mkUnits(d.foe,fk,1,foe));
    if(d.walls){b.walls=1;b.f=wallField();b.gate={};for(let k=3*BW;k<4*BW;k++)if(b.f[k]==='G')b.gate[k]=gateHP(d.foe)}
    b.src=d.src||null;garUnits(b,b.src);garFoe(b);b.style=d.walls?'hold':kind==='op'?rnd(['hold','hold','mix','hook']):rnd(['go','mix','hook'])}
  const F=b.u.filter(u=>u.s===1),fast=u=>u.t==='cav'||u.t==='fire',wing=sea?F.filter(u=>u.t==='gal').slice(0,2):F.filter(u=>u.t==='cav');deploy(F,1);
  for(const u of F){u.hid=R01()<.5;u.o={hold:fast(u)?'wait':'hold',mix:fast(u)?'wait':'go',go:'go',hook:wing.includes(u)?(u.x<49?'left':'right'):kind==='op'?'wait':'go'}[b.style]}
  formation(b,'line');return b}
const gateHP=foe=>Math.max(3,foe*.24);
// วางแถว: กองประชิดอยู่หน้า กองยิงอยู่หลัง กองเร็วอยู่ปีก
function deploy(U,s,narrow){
  const row=[6,7,8],used=new Set(),md=[3,2,4,1,5,0,6],edge=[0,6,1,5,2,4,3];
  for(const t of['inf','gal','cav','fire','bow','arc','gun'])for(const u of U.filter(q=>q.t===t)){let done=false;
    for(const r of UT[t].r?(t==='gun'?[2,1,0]:[1,2,0]):[0,1,2]){for(const x of(t==='cav'&&!narrow?edge:narrow?md.slice(0,3):md)){const y=s?2-r:row[r];if(used.has(x+','+y))continue;used.add(x+','+y);u.x=clampN(x*CS+7,10,FW-10);u.y=y*CS+7;done=true;break}if(done)break}}}
function formation(b,f){const U=b.u.filter(u=>u.s===0);b.form=f;deploy(U,0,f==='wedge'&&U.length<=8);U.forEach(u=>{u.wp=0});
  let fl=U.filter(u=>u.t==='cav'||u.t==='gal');if(f==='horns'&&fl.length<2)fl=fl.concat(U.filter(u=>u.t==='inf').slice(-(2-fl.length)));
  if(b.sea)fl=fl.sort((a,c)=>Math.abs(c.x-49)-Math.abs(a.x-49)).slice(0,2);
  if(b.walls&&f!=='wall'){U.forEach(u=>{u.o=f==='wedge'?'go':u.x<49?'left':'right'});return}
  U.forEach(u=>{u.o=f==='horns'?(fl.includes(u)?(u.x<49||(u.x===49&&fl.indexOf(u)%2===0)?'left':'right'):'go'):f==='wall'?(UT[u.t].r?'hold':'wait'):'go'})}

// ---------- กติกาการรบ (ไม่แตะหน้าจอ) ----------
const CT=12.5; // ระยะประชิด
const blockC=b=>b.sea?'i':'wWG',solid=(b,x,y)=>blockC(b).includes(ter(b,x,y));
const urange=(b,u)=>UT[u.t].r?UT[u.t].r+(ter(b,u.x,u.y)==='h'||(b.walls&&u.s&&u.y<42)?8:0)+(ab(u)==='far'?5:0):0;
// กำแพงคั่นอยู่ระหว่างสองกองหรือไม่
const cut=(b,a,c)=>b.walls&&(a.y<49)!==(c.y<49)&&!(ter(b,a.x,49)==='o'&&ter(b,c.x,49)==='o');
const touch=(b,a,c)=>dist2(a,c)<CT&&!cut(b,a,c);
function clearL(b,x,y,X,Y){const n=Math.ceil(Math.hypot(X-x,Y-y)/3);for(let i=1;i<=n;i++)if(solid(b,x+(X-x)*i/n,y+(Y-y)*i/n))return false;return true}
function steer(b,u,X,Y){ // จุดถัดไปที่ต้องเดินไป เลี่ยงน้ำ กำแพง และเกาะ
  if(clearL(b,u.x,u.y,X,Y))return[X,Y];const s=tcell(u.x,u.y),g=tcell(X,Y),D=new Map([[s,null]]),q=[s];let best=s,bd=1e9;
  while(q.length){const k=q.shift(),x=k%BW,y=k/BW|0,d=Math.hypot(x-g%BW,y-(g/BW|0));if(d<bd-.01){bd=d;best=k}for(const[i,j]of[[0,-1],[0,1],[1,0],[-1,0]]){const a=x+i,c=y+j,n=c*BW+a;if(a<0||c<0||a>=BW||c>=BH||D.has(n)||blockC(b).includes(b.f[n]))continue;D.set(n,k);q.push(n)}}
  const way=[];for(let k=best;k!==null&&k!==s;k=D.get(k))way.push(k);for(const k of way){const m=mid(k);if(clearL(b,u.x,u.y,...m))return m}return way.length?mid(way[way.length-1]):[u.x,u.y]}
const angD=(a,c)=>{let d=(a-c)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;return Math.abs(d)};
// ตีจากด้านไหนของเป้า: 0 หน้า 1 ข้าง 2 หลัง
const side=(a,t)=>{const d=angD(Math.atan2(a.y-t.y,a.x-t.x),t.a);return d>2.3?2:d>1.15?1:0};
function hitK(b,a,t,far){
  const T=ter(b,t.x,t.y),sd=far?0:side(a,t),A=ab(a),X=ab(t),H=ter(b,a.x,a.y);let m=[1,1.4,1.8][sd];
  if(A==='spear')m*=t.t==='cav'?1.6:1.06;if(A==='flank'&&sd)m*=1.35;if(A==='fast'&&sd)m*=1.2;if(A==='hill')m*=H==='h'||T==='h'?1.35:1.05;if(A==='wood'&&(H==='t'||T==='t'))m*=1.3;if(A==='ele'&&!far)m*=1.05;if(A==='water'&&b.sea)m*=1.2;if(X==='tough')m*=.82;if(X==='ele')m*=.93;
  if(BEAT[a.t]===t.t||(a.t==='cav'&&t.t==='gun'))m*=1.5;if(!far&&ter(b,a.x,a.y)==='h')m*=1.15;
  if(far&&T==='t')m*=.6;if((T==='f'&&X!=='water')||T==='o')m*=1.25;if(T==='h'&&a.t!=='gun')m*=.82;
  if(b.walls&&t.s&&t.y<42)m*=far&&a.t!=='gun'?.58:.84;if(!sd&&!t.mo&&(t.o==='hold'||t.o==='wait'))m*=.8;
  if(far&&b.u.some(q=>q.s===a.s&&!q.fl&&touch(b,q,t)))m*=.75;if(t.fl)m*=2.2;if(a.last)m*=1.15;
  return m*(a.s?comDef(b):comAtk(b))}
const hurt=(b,t,d,sd)=>{d=Math.min(d,t.str);t.str-=d;t.hit=b.t;if(!t.fl)t.m-=d/t.max*92*[1,1.35,1.7][sd||0]*(ab(t)==='brave'?.6:1)};
const blog=(b,t)=>{b.log.unshift(t);b.log.length=Math.min(b.log.length,4)},who=u=>`${unm(u)}ของ${u.s?'เขา':'เรา'}`;
function pickT(b,u,F){let r=null,v=1e9;for(const f of F){const d=dist2(u,f)-(BEAT[u.t]===f.t?16:0)+(BEAT[f.t]===u.t?14:0)+(f.eng&&!UT[u.t].r?-6:0)+(u.tg===f.id?-6:0);if(d<v){v=d;r=f}}return r}
function goalOf(b,u,F){ // คืน [x,y] ที่อยากไป หรือ null ถ้าอยู่กับที่
  if(u.o==='hold')return null;
  if(u.o==='mv'){if(Math.hypot(u.x-u.tx,u.y-u.ty)<2.5){u.o='hold';return null}return[u.tx,u.ty]}
  if(u.o==='wait'){if(b.t>30||F.some(f=>dist2(u,f)<34&&!cut(b,u,f)))u.o='go';else return null}
  if(!u.s&&b.walls&&u.o!=='at'){const G=gates(b);if(!b.f.includes('o')&&G.length){const k=u.o==='left'?G[0]:u.o==='right'?G[G.length-1]:G.sort((a,c)=>Math.abs(mid(a)[0]-u.x)-Math.abs(mid(c)[0]-u.x))[0],gx=mid(k)[0];
    if(u.t==='gun')return Math.hypot(gx-u.x,49-u.y)<50?null:[gx,90];if(u.t==='bow')return u.y<72?null:[u.x,70];return[gx,60]}}
  else if((u.o==='left'||u.o==='right')&&!u.wp){const x=u.o==='left'?10:88,y=F.reduce((a,f)=>a+f.y,0)/F.length;if((Math.abs(u.x-x)<4&&(u.s?u.y>=y-6:u.y<=y+6))||b.t>32)u.wp=1;else return Math.abs(u.x-x)>8?[x,u.y+(u.s?6:-6)]:[x,y]}
  let t=u.o==='at'?b.u.find(q=>q.id===u.tg&&!q.fl):null;if(u.o==='at'&&!t)u.o='go';
  if(!t){if(!(u.th>b.t)){u.th=b.t+.7;t=pickT(b,u,F);u.tg=t.id}else t=F.find(f=>f.id===u.tg)||pickT(b,u,F)}
  if(UT[u.t].r&&dist2(u,t)<urange(b,u)*.93)return null;return[t.x,t.y]}
function stepFight(b,dt){ // เดินเวลาในสนามรบ คืนเหตุการณ์ไว้วาดภาพ
  b.t+=dt;b.turn=1+(b.t|0);const ev={shots:[],dead:[]},A=stand(b,0),E=stand(b,1);if(!A.length||!E.length)return{...ev,over:E.length?2:1};
  // กองสุดท้ายไม่หนี ผลจึงตัดสินกันที่การปะทะสุดท้าย
  for(const L of[A,E])if(L.length===1&&!L[0].last){L[0].last=1;L[0].m=Math.max(L[0].m,30);blog(b,`${who(L[0])}เป็นกองสุดท้าย จะสู้จนถึงที่สุด`)}
  if(b.t>65&&!b.walls||b.t>150)for(const u of E)if(u.o==='hold'||u.o==='wait')u.o='go';
  if(b.walls&&b.t>150&&!b.f.includes('o')){for(const k of gates(b))b.f=b.f.slice(0,k)+'o'+b.f.slice(k+1);blog(b,'เขาเปิดประตูออกมาสู้')}
  for(const u of b.u){u.eng=0;u.m0=u.mo||0;if(u.fl)continue;let d=CT;for(const f of u.s?A:E){const e=dist2(u,f);if(e<d&&!cut(b,u,f)){d=e;u.eng=f.id}}}
  const byI=new Map(b.u.map(u=>[u.id,u]));
  // สลับลำดับทุกจังหวะ ไม่ให้ฝ่ายใดได้เปรียบเพราะคิดก่อน
  for(const u of R01()<.5?b.u:b.u.slice().reverse()){if(u.str<=0)continue;
    const F=u.s?A:E,T=UT[u.t],t0=ter(b,u.x,u.y),foe=byI.get(u.eng);let g=null,fast=1;
    if(u.fl){g=[u.x,u.s?-9:FH+9];fast=1.25;if(!u.ral&&b.t-u.fl>4&&!F.some(f=>dist2(u,f)<36)&&u.str>u.max*.3){u.fl=0;u.ral=1;u.m=30;u.o='go';blog(b,`${who(u)}รวมแถวได้และกลับมาสู้`)}}
    else if(foe&&u.o!=='mv')g=null;else g=goalOf(b,u,F);
    let want=null;
    if(g){const w=u.fl&&!solid(b,u.x,clampN(u.y+(u.s?-6:6),1,FH-1))?g:steer(b,u,...(u.fl?[u.x,u.s?7:FH-7]:g)),dx=w[0]-u.x,dy=w[1]-u.y,L=Math.hypot(dx,dy);
      if(L>.4){want=Math.atan2(dy,dx);const A=ab(u);let v=T.sp*fast*dt*(A==='fast'?1.25:A==='ele'?.72:1)*({t:T.sea||A==='wood'?1:u.t==='cav'?.55:.8,f:A==='water'?1:.6,o:.6,h:.85,s:.55}[t0]||1)*(foe?.55:1);if(b.sea&&S.era<3)v*=1+.3*Math.cos(want-b.wind);v=Math.min(v,L);
        const nx=u.x+dx/L*v,ny=u.y+dy/L*v,ok=(x,y)=>u.fl&&(y<0||y>FH)||!solid(b,x,y);if(ok(nx,ny)){u.x=nx;u.y=ny}else if(ok(nx,u.y))u.x=nx;else if(ok(u.x,ny))u.y=ny;u.mo=(u.mo||0)+dt}else u.mo=0}
    else if(!foe||foe&&!(u.mo>0))u.mo=0;
    // หันหน้าหาศัตรูที่ประชิด หรือทิศที่เดิน
    if(foe&&!u.fl&&u.o!=='mv')want=Math.atan2(foe.y-u.y,foe.x-u.x);
    if(want!==null){let d=(want-u.a)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;u.a+=clampN(d,-1,1)*Math.min(Math.abs(d),(foe?1.1:4)*dt)}
    if(u.fl)continue;
    if(foe){
      if(u.t==='fire'){const bang=u.str*2.1*(b.sea&&S.era<3?1+.3*Math.cos(Math.atan2(foe.y-u.y,foe.x-u.x)-b.wind):1);for(const f of F){const d=dist2(u,f);if(d<17){hurt(b,f,bang*(f===foe?1:.4)*hitK(b,u,f,0),0);f.m-=f===foe?26:10}}ev.shots.push([u.x,u.y,foe.x,foe.y,2,u.s]);u.str=0;blog(b,`${who(u)}พุ่งชน${who(foe)}`);continue}
      if(!T.r&&u.mo>.9&&u.o!=='mv'){const sd=side(u,foe),brace=!sd&&foe.t==='inf'&&!foe.m0,k=u.t==='cav'||u.t==='gal'?.2:.05;hurt(b,foe,u.str*k*(ab(u)==='charge'?1.3:1)*hitK(b,u,foe,0)*(brace?.3:1),sd);foe.m-=u.t==='cav'&&!brace?9:3;if(brace&&u.t==='cav')hurt(b,u,foe.str*.12,0);ev.shots.push([u.x,u.y,foe.x,foe.y,3,u.s])}
      if(u.o!=='mv')hurt(b,foe,(T.r?T.mk:T.k)*u.str*hitK(b,u,foe,0)*(.6+R01()*.8)*dt,side(u,foe));if(ab(u)==='fear'&&!foe.fl)foe.m-=1.6*dt;u.mo=0}
    else if(T.r&&!g){u.cd=(u.cd??R01())-dt;if(u.cd<=0){const R=urange(b,u),C=F.filter(f=>dist2(u,f)<R);const t=C.find(f=>f.id===u.tg)||pickT(b,u,C);
        if(t){u.cd=u.t==='gun'?2.6:ab(u)==='volley'?1.32:1.5;want=Math.atan2(t.y-u.y,t.x-u.x);u.a=want;hurt(b,t,T.k*u.str*(u.t==='gun'?2.6:1.5)*hitK(b,u,t,1)*(.6+R01()*.8),0);if(ab(u)==='fear'&&!t.fl)t.m-=2;ev.shots.push([u.x,u.y,t.x,t.y,u.t==='gun'||u.t==='arc'&&S.era>1?1:0,u.s]);
          if(t.s&&t.o==='hold'&&!b.walls&&(t.pin=(t.pin||0)+1)>5)t.o='go'}else u.cd=.3}}}
  hitGates(b,dt,ev);
  // ไม่ให้กองซ้อนกัน
  for(let i=0;i<b.u.length;i++)for(let j=i+1;j<b.u.length;j++){const p=b.u[i],q=b.u[j];if(p.fl||q.fl)continue;const D=p.s===q.s?11.5:9,d=dist2(p,q)||.1;if(d>=D)continue;const k=(D-d)*.5*Math.min(1,dt*5),ux=(p.x-q.x)/d||.7,uy=(p.y-q.y)/d||.1;
    for(const[w,s]of[[p,1],[q,-1]]){const x=clampN(w.x+ux*k*s,9,FW-9),y=clampN(w.y+uy*k*s,5,FH-5);if(!solid(b,x,y)){w.x=x;w.y=y}}}
  for(const u of b.u){if(!u.fl&&b.t-(u.hit||0)>4)u.m=Math.min(100,u.m+1.5*dt);if(u.last&&!u.fl)u.m=Math.max(u.m,8);
    if(u.str<=u.max*(u.last?.04:.1)){u.x0=1;ev.dead.push(u);if(u.t!=='fire'||u.str>0)blog(b,`${who(u)}${b.sea?'จมแล้ว':'แตกแล้ว'}`)}
    else if(!u.fl&&u.m<=0){u.fl=b.t;u.eng=0;blog(b,`${who(u)}เสียขวัญและหนี`);for(const q of b.u)if(q!==u&&q.s===u.s&&!q.fl&&dist2(q,u)<30)q.m-=7}
    else if(u.fl&&(u.y<1||u.y>FH-1)){b.fled[u.s]+=u.str;u.x0=1}}
  for(const u of ev.dead)if(u.t!=='fire')for(const q of b.u)if(q!==u&&q.s===u.s&&!q.fl&&dist2(q,u)<30)q.m-=7;
  b.u=b.u.filter(u=>!u.x0);
  const a=stand(b,0).length,e=stand(b,1).length;return{...ev,over:!e?1:!a?2:b.t>400?(bsum(b,0)>bsum(b,1)?1:2):0}}
const gates=b=>Object.keys(b.gate||{}).map(Number).filter(k=>b.f[k]==='G');
function hitGates(b,dt,ev){if(!b.gate)return;const sg=comOf(b)&&comOf(b).tr==='siege'?1.8:1;
  for(const u of b.u){if(u.s||u.fl||u.eng||u.o==='mv')continue;const gun=u.t==='gun',k=gates(b).find(k=>{const m=mid(k);return Math.hypot(m[0]-u.x,m[1]-u.y)<(gun?54:19)});if(k===undefined||(UT[u.t].r&&!gun))continue;
    b.gate[k]-=u.str*(gun?.055:.042)*sg*(ab(u)==='siege'?1.8:1)*dt;u.gc=(u.gc||0)-dt;if(u.gc<=0){u.gc=gun?2.4:.8;ev.shots.push([u.x,u.y,...mid(k),gun?1:3,0])}
    if(b.gate[k]<=0){b.f=b.f.slice(0,k)+'o'+b.f.slice(k+1);blog(b,'ประตูเมืองพังแล้ว');for(const e of b.u)e.m=e.s?e.m-10:Math.min(100,e.m+8);
      const m=mid(k);b.u.filter(e=>e.s&&!UT[e.t].r).sort((p,q)=>Math.hypot(p.x-m[0],p.y-m[1])-Math.hypot(q.x-m[0],q.y-m[1])).slice(0,2).forEach(e=>{e.o='mv';e.tx=m[0];e.ty=33})}}}

// ---------- ผลของศึก ----------
function endBattle(b,how){ // how: win lose back
  const fl=b.fled||[0,0],m=clampN((bsum(b,0)+fl[0]*.85)/b.me0,0,1),f=clampN((bsum(b,1)+fl[1]*.5)/b.foe0,0,1),win=how==='win',no=b.phase==='ask'||b.phase==='plan';
  let loss=no?0:clampN(Math.round(b.n*(1-m)*(win?.6:.8)*(b.sea?.45:1)),0,b.n);const sunk=b.sea&&!no?Math.min(S.nav,Math.round(b.sh*(1-m)*(win?.65:.85))):0;if(b.sea&&b.kind==='raid')loss=0;
  b.res={how,loss,sunk,foe:Math.round((1-f)*100),fled:Math.round(fl[1]/b.foe0*100),left:Math.max(1,Math.round(b.foe0*f)),com:b.yielded?'':comResult(b,win,how==='back')};b.phase='end';BT.play=false;S.nav=Math.max(0,(S.nav||0)-sunk);
  if(b.gar)garEnd(b,win,loss,no);
  else if(b.mid)midEnd(b,win,loss,no,f);
  else if(b.sea&&b.kind==='op')seaEnd(b,win,loss,no);
  else if(b.kind==='op'){if(how==='back'&&!loss)note(`ทัพถอยจาก${PROV[b.to][0]}โดยไม่ได้รบ`);else{garLoss(b.src,b.n,loss);opEnd(b.to,win,loss)}}
  else{killPop(loss);garLoss(b.src,b.n,loss);S.exp=Math.min(.3,S.exp+.015);const R=S.walk.filter(w=>w.kind==='raid'),F=S.nat[b.nat];
    if(win){S.walk=S.walk.filter(w=>w.kind!=='raid');pow(1,4);S.stab=Math.min(100,S.stab+4);mood(2);if(F)F.pow*=.84;note(b.sea?`กองเรือของคุณสกัด${b.fn}ได้กลางทะเล เสียเรือ ${sunk} ลำ`:`คุณสกัด${b.fn}ได้นอกเมือง เสียทหาร ${loss} หมวด`,'good')}
    else{for(const w of R)if(w.str)w.str=Math.max(1,Math.round(w.str*f));if(!no){S.stab-=2;note(`${b.sea?`กองเรือแพ้ เสียเรือ ${sunk} ลำ`:`ทัพถอยกลับเข้าเมือง เสียทหาร ${loss} หมวด`} ผู้บุกรุกเหลือกำลัง ${b.res.left} และยังเดินหน้าต่อ`,'bad')}}}
  dirty=true;save()}
function raidBattle(p){ // เรียกตอนผู้บุกรุกโผล่ที่ขอบแผนที่
  const nat=Object.keys(S.nat).find(k=>NAT[k].n===p.n)||null;if(S.battle)return;
  if(!p.land&&seaRaid(p)&&S.nav>0&&!fleetOut()){if(autoBattle||S.autoB)return seaAutoRaid(p,nat);S.battle=mkBattle('raid',{sea:1,n:0,sh:S.nav,me:shipPow(S.nav),foe:p.str,nat,fn:p.n,land:S.home});return}
  const n=homeSol();if(autoBattle||S.autoB||n<3)return;
  S.battle=mkBattle('raid',{n,me:myPow()-fortDef(),foe:p.str,nat,fn:p.n,land:S.home,src:allSrc()})}
function opBattle(o,say){const p=o.to,n=S.own[p];S.battle=mkBattle('op',{n:o.n,src:o.src,me:atkPow(o.n)*spK(o.src),walls:fortified(p)&&!o.open,foe:o.foe||provDef(p)*(.9+R01()*.2),to:p,nat:S.nat[n]?n:null,fn:n==='free'?'ชาวเมือง':NAT[n].n,land:p});S.battle.sg=o.sg||0;S.battle.say=say||'';if(o.ci!==undefined)S.battle.ci=o.ci}
// เซฟเก่าที่ค้างกลางศึกแบบช่องตาราง: เริ่มศึกนั้นใหม่ด้วยกำลังเดิม
function fixBattle(){const b=S.battle;if(!b||b.v===2)return;if(b.phase==='end'){S.battle=null;return}const c=mkBattle(b.kind,{n:b.n,me:b.me0,foe:b.foe0,nat:b.nat,fn:b.fn,to:b.to,land:b.land,walls:b.walls,src:b.src});c.sg=b.sg||0;c.ci=b.ci;S.battle=c}

// ---------- หน้าจอศึก ----------
const bodds=b=>{const r=b.me0/Math.max(1,b.foe0)/(b.walls?1.3:1);return r>1.35?['g','ได้เปรียบมาก']:r>1.1?['g','ได้เปรียบ']:r>.9?['','สูสี']:r>.7?['r','เสียเปรียบ ต้องวางแผนดีมาก']:['r','เสียเปรียบมาก']};
const bPlace=b=>b.gar?`ป้องกัน${PROV[b.gar][0]}`:b.mid?`ปะทะ${b.fn}${b.sea?'กลางทะเล':`กลางทาง ใกล้${PROV[b.land][0]}`}`:b.sea?(b.kind==='op'?`ศึกทางเรือหน้า${PROV[b.to][0]}`:`สกัด${b.fn}กลางทะเล`):b.kind==='op'?`ศึกชิง${PROV[b.to][0]}`:`สกัด${b.fn}นอกเมือง`;
const scoutCost=()=>40*(1+S.era),windT=b=>S.era>=3?'':`ลมพัดไปทาง${{0:'ล่าง',1.571:'ซ้าย',3.142:'บน','-1.571':'ขวา'}[b.wind]} แล่นตามลมเร็วขึ้น 30%`;
function showBattle(){
  fixBattle();const b=S.battle,el=$('modal');if(!b)return;setTool(null);select(null);closePanel();el.hidden=false;clearTimeout(BT.timer);
  if(b.phase==='ask'){const[c,t]=bodds(b),op=b.kind==='op';
    el.innerHTML=`<div class="sheet"><div class="in"><h2>${bPlace(b)}</h2><p>${b.gar?`ทัพ${b.fn}มาถึงหน้าเมืองแล้ว คุณมีคนสู้ ${b.n} หมวด รวมชาวเมืองที่อาสา`:b.mid?(op?`${b.fn}ไม่รออยู่ในเมือง เขายกทัพออกมาดักทัพ ${b.n} หมวดของคุณกลางทาง ถ้าชนะ เมืองข้างหน้าจะเหลือคนเฝ้าน้อยลง`:b.sea?`กองเรือ ${b.sh} ลำของคุณเจอผู้บุกรุกกลางทะเลแล้ว`:`ทัพ ${b.n} หมวดของคุณเจอผู้บุกรุกกลางทาง ก่อนที่เขาจะถึงเมือง`):b.sea?(op?`ทัพ ${b.n} หมวดเดินทางมากับเรือรบ ${b.sh} ลำ กองเรือ${b.fn}ขวางอยู่ ต้องชนะก่อนจึงจะขึ้นฝั่งได้`:`ผู้บุกรุกมาทางเรือ คุณมีเรือรบ ${b.sh} ลำ ออกไปสกัดกลางทะเล หรือรอสู้บนบกก็ได้`):op?`ทัพ ${b.n} หมวดของคุณมาถึงแล้ว ฝ่าย${b.fn}ตั้งทัพรออยู่`:`ผู้บุกรุกยังอยู่นอกเมือง คุณมีทหาร ${b.n} หมวด จะยกออกไปสกัด หรือตั้งรับในเมืองก็ได้`}</p>
    <p>กำลังเรา <b>${Math.round(b.me0)}</b> · กำลังเขา <b>${Math.round(b.foe0)}</b> · <span class="${c}">${t}</span></p>
    ${b.sea&&!b.sh?'<p class="r">คุณไม่มีเรือรบ ทหารต้องสู้บนเรือสินค้า</p>':''}${b.say?`<p class="truth">${b.say}</p>`:''}${b.walls?`<p>เมืองนี้มีกำแพง บุกเลยต้องพังประตูใต้ลูกธนู${b.sg?` · ล้อมมาแล้ว ${b.sg} ช่วง`:''}</p>`:''}
    <h3>ใครนำทัพ</h3><div class="acts chips">${comsFor(b).map(c=>`<button data-b="com:${c.id}" class="${b.ci===c.id?'on':''}">${c.n}<small>${GT[c.tr][0]} ฝีมือ ${c.lv}${c.at?` · ประจำ${PROV[c.at][0]}`:''}</small></button>`).join('')}${rulerOK()&&!b.gar?`<button data-b="com:r" class="${b.ci==='r'?'on':''}">คุณไปเอง<small>ขวัญสูงมาก แต่อาจตาย</small></button>`:''}</div>
    <p class="d">${b.ci==='r'?'ถ้าแพ้ มีโอกาสตายราว 3 ใน 10 แล้วทายาทจะขึ้นแทน':comOf(b)?GT[comOf(b).tr][1]:'ไม่มีแม่ทัพ ทหารขวัญเสียเล็กน้อย'} · ขวัญทหารเรา ${morale0(b)} (มาจากความสุขและความมั่นคงของเมือง)</p>
    <div class="acts"><button class="go" data-b="plan">${b.walls?'บุกกำแพง':b.sea?'วางแผนรบทางเรือ':'วางแผนรบเอง'}</button>${b.walls?`<button data-b="siege" ${S.money<siegeCost(b)?'disabled':''}>ล้อมให้อดข้าว (${siegeCost(b)})</button><button data-b="yield" ${b.asked?'disabled':''}>เรียกให้ยอมแพ้ ${Math.round(yieldP(b)*100)}%</button>`:''}${op||b.sea||b.mid||b.gar?'<button data-b="auto">ให้แม่ทัพจัดการ</button>':''}${b.gar?'':op||b.mid?`<button data-b="back">${b.mid?'หลบ ไม่ปะทะ':'ยกทัพกลับ'}</button>`:`<button data-b="stay">${b.sea?'รอสู้บนบก':'ตั้งรับในเมือง'}</button>`}</div>
    ${srcT(srcOf(b))?`<p class="g">ทหารถิ่นในทัพ: ${srcT(srcOf(b))}</p>`:''}<p class="d">${b.gar?'ถ้าแพ้ เมืองนี้จะตกเป็นของเขา':b.mid?'รบกลางทุ่ง ไม่มีกำแพงให้ฝ่ายไหน':b.sea?'รบกันจนฝ่ายหนึ่งไม่เหลือเรือที่ยังสู้ ผลในทะเลตัดสินว่าทัพจะได้ขึ้นฝั่งหรือไม่':op?(b.walls?'ล้อมเมืองทำให้เขาอ่อนแรงลงทุก 40 วินาที แต่ทหารคุณอาจป่วย ทัพช่วยอาจมา และเมืองหลวงไม่มีคนเฝ้า':'ให้แม่ทัพจัดการ คือตัดสินจากกำลังสองฝ่ายกับโชคเล็กน้อย'):`ตั้งรับในเมืองจะได้กำแพงและป้อมช่วย กำลังป้องกันรวม ${Math.round(myPow())}`}</p>
    <label class="chk"><input type="checkbox" id="bAuto" ${S.autoB?'checked':''}> ครั้งต่อไปไม่ต้องถาม ให้แม่ทัพจัดการเลย (เปลี่ยนได้ในหน้าแผนที่)</label></div></div>`;
    $('bAuto').onchange=e=>{S.autoB=e.target.checked?1:0};el.onclick=null}
  else if(b.phase==='end'){const r=b.res,w=r.how==='win',op=b.kind==='op';
    el.innerHTML=`<div class="sheet"><div class="in"><h2>${b.yielded?'เขาเปิดประตูเมือง':w?'ชนะศึก':r.how==='back'?'ถอยทัพ':'พ่ายศึก'}</h2><p>${bPlace(b)}${b.yielded?' จบโดยไม่มีใครต้องตาย':w?` ศัตรูไม่เหลือกองที่ยังสู้ รบกัน ${b.turn} วินาที`:r.how==='back'?' คุณสั่งถอยก่อนรู้ผล':` กองสุดท้ายของเราแตก รบกัน ${b.turn} วินาที`}</p>${r.com?`<p class="truth">${r.com}</p>`:''}<p>${b.sea?`เสียเรือ <b>${r.sunk}</b> จาก ${b.sh} ลำ${op?` · เสียทหาร <b>${r.loss}</b> จาก ${b.n} หมวด`:''}`:`เสียทหาร <b>${r.loss}</b> จาก ${b.n} หมวด`} · ศัตรูเสียกำลัง ${r.foe}%${r.fled?` (หนีไป ${r.fled}%)`:''}</p>
    <p>${b.gar?(w?`${PROV[b.gar][0]}ยังเป็นของคุณ`:`${PROV[b.gar][0]}ถูก${b.fn}ยึดไปแล้ว`):b.mid?(op?(w?`ทัพเดินหน้าต่อไป${PROV[b.to][0]}`:'ทัพที่เหลือกำลังเดินทางกลับ'):w?'ผู้บุกรุกแตกก่อนถึงเมือง ทัพกำลังกลับบ้าน':`ผู้บุกรุกเหลือกำลัง ${r.left} และยังมุ่งหน้ามาที่เมือง`):b.sea&&op?(w?`ทะเลเปิดแล้ว ทัพกำลังขึ้นฝั่งที่${PROV[b.to][0]}`:'ทัพขึ้นฝั่งไม่ได้ เรือที่เหลือกำลังกลับบ้าน'):op?(w?`${PROV[b.to][0]}เป็นของคุณแล้ว`:'ทัพที่เหลือกำลังเดินทางกลับ'):w?'ผู้บุกรุกแตกพ่ายก่อนถึงเมือง':`ผู้บุกรุกเหลือกำลัง ${r.left} และยังมุ่งหน้าเข้าเมือง`}</p>${w||!r.loss&&!r.sunk?'':`<p class="d">${b.sea?'ลองใช้เรือไฟชนเรือพาย หรือแล่นตามลมเข้าหาเขา':b.form==='wedge'?'ลิ่มแพ้กองยิงที่ตั้งรับ ลองอ้อมปีก':'ลองส่งสายสืบก่อนรบ แล้วเลือกกองที่ชนะทางเขา'}</p>`}<div class="acts"><button class="go" data-b="done">${b.mid?'กลับไปที่แผนที่':b.sea&&op&&w?'ขึ้นฝั่ง':b.sea&&!op&&!w?'เตรียมสู้บนบก':'กลับเมือง'}</button></div></div></div>`}
  else{el.innerHTML=`<div class="sheet wide"><div class="in battle"><canvas id="bcv" width="${FVW*2}" height="${VH*2}" role="img" aria-label="สนามรบ ฝ่ายเราอยู่ซ้าย ศัตรูอยู่ขวา"></canvas><div class="bside"><h2>${bPlace(b)}</h2><p class="d">${b.sea?`ทะเล${windT(b)?' · '+windT(b):''}`:`${TKIND[LANDF[b.land][0]]} · ${LANDF[b.land][2]}`}</p><div id="bHead"></div><div id="bBody"></div></div></div></div>`;
    $('bcv').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();tapField(b,clampN(((e.clientY-r.top)/r.height*VH-VS)/VK,9,FW-9),clampN(FH-(e.clientX-r.left)/r.width*FH,5,FH-5))};
    if(!BT.raf)BT.raf=requestAnimationFrame(drawBattle);paintBattle()}
  el.querySelectorAll('.in')[0].onclick=e=>{const t=e.target.closest('[data-b]');if(t&&!t.disabled)BA[t.dataset.b.split(':')[0]](t.dataset.b.split(':')[1])}}
// แตะสนาม: เลือกกองเรา แล้วแตะศัตรูเพื่อตี หรือแตะพื้นเพื่อเดินไป
function tapField(b,x,y){
  const plan=b.phase==='plan',mine=unear(b,x,y,8.5,u=>!u.s&&!u.fl),foe=unear(b,x,y,10,u=>u.s&&!u.fl),SEL=b.u.filter(u=>u.s===0&&!u.fl&&(BT.sel==='all'||u.id===BT.sel));BT.tip='';
  if(mine&&!(SEL.length&&foe&&dist2(foe,{x,y})<dist2(mine,{x,y})))BT.sel=BT.sel===mine.id?null:mine.id;
  else if(plan){if(foe)BT.tip=foe.hid&&!b.scout?'ยังไม่รู้ว่ากองนี้คืออะไร ส่งสายสืบเพื่อดู':`กองนี้คือ${unm(foe)}${foe.sp?` ${abT(foe.sp)}`:''}`;else if(SEL.length===1){if(y>86&&!solid(b,x,y)){SEL[0].x=x;SEL[0].y=y;save()}else BT.tip='วางได้เฉพาะในเขตสว่างด้านซ้าย'}else BT.tip='แตะกองของเราก่อน'}
  else if(SEL.length){if(foe&&b.phase==='fight')for(const u of SEL){u.o='at';u.tg=foe.id}
    else{const cx=SEL.reduce((a,u)=>a+u.x,0)/SEL.length,cy=SEL.reduce((a,u)=>a+u.y,0)/SEL.length;for(const u of SEL){u.o='mv';u.tx=clampN(x+u.x-cx,6,FW-6);u.ty=clampN(y+u.y-cy,6,FH-6)}}save()}
  paintBattle()}
const fillH=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const mood3=u=>u.fl?'กำลังหนี':u.last?'สู้ตาย':u.m>55?'ขวัญดี':u.m>28?'เริ่มหวั่น':'ใกล้หนี';
function paintBattle(){
  const b=S.battle;if(!b||!$('bHead'))return;const bar=(s,c,t)=>{const v=bsum(b,s),m=s?b.foe0:b.me0;return`<div class="bbar"><span>${t} ${Math.round(v)}</span><i><u style="width:${clampN(v/m*100,0,100)}%;background:${c}"></u></i></div>`};
  const plan=b.phase==='plan',U=b.u.filter(u=>u.s===0),sel=U.find(u=>u.id===BT.sel),all=BT.sel==='all';
  fillH($('bHead'),bar(0,'#4f94dc','เรา')+bar(1,'#d9534a','เขา')+`<p class="d">${plan?'':`เรายังสู้ ${stand(b,0).length} กอง · เขายังสู้ ${stand(b,1).length} กอง${b.log.length?'<br>'+b.log[0]:''}`}</p>`);
  const none=!sel,ico={go:'⚔',left:'⤴',right:'⤵',hold:'🛡',wait:'⏳'};
  const ob=sel&&sel.fl?'':`<h3>${sel?`สั่งกอง ${sel.id} · ${unm(sel)}`:'สั่งทุกกองพร้อมกัน'}</h3>${sel&&sel.sp?`<p class="g">${abT(sel.sp)}</p>`:''}<div class="ords">${['go','left','right','hold','wait'].map(k=>{const v=ordT(b,k);return`<button data-b="ord:${k}" title="${v[1]}" class="${sel?(sel.o===k?'on':''):BT.lo===k?'on':''}"><i>${ico[k]}</i>${v[0]}</button>`}).join('')}</div>`;
  const cavN=U.filter(u=>u.t==='cav').length,gunN=U.filter(u=>u.t==='gun').length,fireN=U.filter(u=>u.t==='fire').length;
  const tb=plan&&sel&&!sel.sp?`<div class="ords">${Object.keys(UT).filter(t=>!!UT[t].sea===!!b.sea).map(t=>{const full=sel.t!==t&&(t==='cav'?cavN>=cavMax():t==='gun'?gunN>=gunMax():t==='fire'?fireN>=2:0);return`<button data-b="type:${t}" class="${sel.t===t?'on':''}" ${full?'disabled':''}>${uname(t)}<small>${full?(t==='gun'&&!gunMax()?'ต้องวิจัย':'เต็มแล้ว'):`ชนะ${BEAT[t]?uname(BEAT[t]):'กำแพง'}`}</small></button>`}).join('')}</div>`:'';
  const chips=`<div class="uchips">${U.map(u=>`<button data-b="sel:${u.id}" title="${unm(u)} ${mood3(u)}" class="${BT.sel===u.id?'on':''} ${u.sp?'sp':''} ${u.fl?'fl':''}"><b>${u.id}</b><small>${unm(u)}</small><u><s style="width:${Math.round(clampN(u.str/u.max,0,1)*100)}%"></s></u></button>`).join('')}</div>`;
  const help=BT.help?`<p class="rule">${b.sea?`${uname('gal')}ชนะ${uname('arc')} · ${uname('arc')}ชนะ${uname('fire')} · ${uname('fire')}ชนะ${uname('gal')}<br>ชนจากข้างหรือท้ายแรงกว่า · น้ำตื้นทำให้ช้า${S.era<3?' · ลูกศรบนจอคือทิศลม':''}`:'หอกชนะม้า · ม้าชนะธนู · ธนูชนะหอก<br>ตีข้างแรงขึ้น 40% ตีหลัง 80% · ม้าพุ่งชนแรง ยกเว้นชนหอกที่ตั้งรับ<br>เนินยิงไกลและทนขึ้น · ป่ากันลูกธนู'}<br>กองสุดท้ายจะไม่หนี รบจนรู้ผล</p>`:'';
  const c=comOf(b);
  fillH($('bBody'),(plan?`<div class="acts big"><button class="go" data-b="fight">เริ่มรบ</button><button data-b="smart">${c&&!c.r?`ให้${c.n}จัดทัพ`:'จัดทัพให้ฉัน'}</button>${b.scout?'':`<button data-b="scout" ${S.money<scoutCost()?'disabled':''}>ส่งสายสืบ (${scoutCost()})</button>`}</div>${BT.tip?`<p class="truth">${BT.tip}</p>`:''}${b.scout?`<p class="g">สายสืบ: ${(b.sea?{hold:'เขาจอดรอ เรือเร็วคอยสวน',mix:'ทัพหลักบุก เรือเร็วคอยสวน',hook:'เขาจะส่งเรืออ้อมสองข้าง',go:'เขาจะแล่นตรงเข้ามาทั้งกอง'}:{hold:'เขาตั้งรับ ม้ารอสวน',mix:'ทัพหลักบุก ม้ารอสวน',hook:'เขาจะส่งม้าอ้อมสองข้าง',go:'เขาจะบุกตรงทั้งทัพ'})[b.style]}</p>`:''}<h3>แผนการรบ</h3><div class="forms">${Object.entries(FORM).map(([k,v])=>`<button data-b="form:${k}" class="${b.form===k?'on':''}"><b>${v[0]}</b><small>${b.walls?{line:'พังสองประตู',horns:'พังสองประตู',wall:'รอนอกกำแพง',wedge:'รุมประตูเดียว'}[k]:v[1]}</small></button>`).join('')}</div>`
    :`<div class="acts big"><button class="go" data-b="play">${BT.play?'❚❚ หยุดสั่งการ':'▶ รบต่อ'}</button><button data-b="speed">${BT.sp}x</button>${b.rally?'<button data-b="rally">ปลุกใจ</button>':''}<button data-b="back" class="bad">ถอย</button></div>`)
   +(plan&&none?'':ob)+tb+chips+`<p class="d">${plan?(sel?'แตะเขตสว่างเพื่อย้ายกองนี้':'แตะกองของเราเพื่อย้าย เปลี่ยนชนิด หรือสั่งเฉพาะกอง'):sel?'<b>แตะศัตรูเพื่อตี หรือแตะพื้นเพื่อเดินไป</b>':'แตะกองของเราเพื่อสั่งเฉพาะกอง'}</p>`
   +`<div class="acts"><button data-b="help" class="${BT.help?'on':''}">วิธีรบ</button>${plan?`<button data-b="back">${b.gar?'ให้แม่ทัพรบแทน':b.mid?'หลบ ไม่ปะทะ':b.kind==='op'?'ยกทัพกลับ':b.sea?'รอสู้บนบก':'กลับไปตั้งรับในเมือง'}</button>`:''}</div>${help}`)}
const shutB=()=>{S.battle=null;clearTimeout(BT.timer);$('modal').hidden=true;$('modal').innerHTML=''};
const BA={
  plan:()=>{readyCom(S.battle);S.battle.phase='plan';BT={...BT,sel:null,play:false,fx:[],mark:[],tip:''};showBattle();save()},
  auto:()=>{const b=S.battle;shutB();if(b.gar)garAuto(b);else if(b.mid){midAuto(b);MT.back=true}else if(b.sea)seaAuto(b);else opAuto(b.to,b.n,b.foe0,b.ci,b.src);save()},
  stay:()=>{const b=S.battle;shutB();if(b.sea)raidBattle({n:b.fn,str:Math.round(b.foe0),land:1});save()},
  back:()=>{const b=S.battle;endBattle(b,'back');if(b.res.loss||b.res.sunk)showBattle();else BA.done()},
  done:()=>{const b=S.battle;shutB();if(b&&b.mid)MT.back=true;else if(b&&b.sea&&b.kind==='raid'&&b.res.how!=='win')raidBattle({n:b.fn,str:b.res.left,land:1});save();ui()},
  form:f=>{formation(S.battle,f);BT.tip='';paintBattle();save()},
  sel:i=>{const v=i==='all'?'all':+i;BT.sel=BT.sel===v?null:v;BT.tip='';paintBattle()},
  type:t=>{const b=S.battle,u=b.u.find(q=>q.id===BT.sel);if(u&&!u.sp){u.t=t;paintBattle();save()}},
  ord:o=>{const b=S.battle,U=b.u.filter(u=>u.s===0&&!u.fl&&(BT.sel===null||BT.sel==='all'||u.id===BT.sel));if(!U.length)return;BT.lo=BT.sel===null||BT.sel==='all'?o:null;if(b.phase==='plan')b.form=null;U.forEach(u=>{u.o=o;u.wp=0;u.th=0});paintBattle();save()},
  scout:()=>{const c=scoutCost();if(S.money<c||S.battle.scout)return;S.money-=c;S.battle.scout=true;paintBattle();save()},
  fight:()=>{const b=S.battle;b.phase='fight';BT.sel=null;BT.play=true;paintBattle();save()},
  play:()=>{BT.play=!BT.play;paintBattle()},
  help:()=>{BT.help=!BT.help;paintBattle()},
  // แม่ทัพจัดทัพให้ตามฝีมือ: เปลี่ยนชนิดกองได้เท่าระดับฝีมือ และเห็นเฉพาะศัตรูที่ไม่ได้ซ่อน
  smart:()=>{const b=S.battle,c=comOf(b),lv=c&&!c.r?c.lv:1,U=b.u.filter(u=>!u.s),E=b.u.filter(u=>u.s&&(b.scout||!u.hid)),W={};for(const t in BEAT)W[BEAT[t]]=t;const max=t=>t==='cav'?cavMax():t==='gun'?gunMax():t==='fire'?2:9;let n=0;
    for(const e of E){if(n>=lv)break;const w=W[e.t];if(!w||U.filter(u=>u.t===w).length>=Math.min(max(w),E.filter(q=>q.t===e.t).length))continue;const u=U.filter(u=>u.t!==w&&u.t!=='gun'&&!u.sp).sort((p,q)=>U.filter(z=>z.t===q.t).length-U.filter(z=>z.t===p.t).length)[0];if(u){u.t=w;n++}}
    const f=b.walls?'wedge':b.me0>b.foe0*1.2?'horns':'line';formation(b,f);BT.tip=`${c&&!c.r?c.n:'นายกอง'}จัด${FORM[f][0]}${n?` และเปลี่ยน ${n} กองให้ชนะทางเขา`:''} คุณยังปรับเองได้`;paintBattle();save()},
  speed:()=>{BT.sp=BT.sp===1?2:BT.sp===2?4:1;paintBattle()}};
