// สนามรบแบบต่อเนื่อง: กองทหารเดิน ปะทะ แตกหนี และรวมแถวได้  b = สถานะศึก (เซฟได้)  BT = สถานะหน้าจอ (ไม่เซฟ)
// สนามกว้าง 98 สูง 126 หน่วย ภูมิประเทศเป็นช่องละ 14 หน่วย (7 x 9 ช่อง)  ฝ่ายเรา s=0 อยู่ล่าง ศัตรู s=1 อยู่บน
const BW=7,BH=9,CS=14,FW=98,FH=126;
// sp ความเร็วต่อวินาที  r ระยะยิง  k แรงตีหลัก  mk แรงตอนถูกประชิด (เฉพาะกองยิง)
const UT={inf:{sp:6.5,r:0,k:.05},cav:{sp:12,r:0,k:.05},bow:{sp:6.5,r:36,k:.05,mk:.02},gun:{sp:3.6,r:54,k:.055,mk:.01},
 gal:{sp:9,r:0,k:.055,sea:1},arc:{sp:6.5,r:38,k:.05,mk:.022,sea:1},fire:{sp:11,r:0,k:.01,sea:1}};
const UN={inf:['พลหอก','พลหอก','พลหอก','ทหารราบ','ทหารราบ','ทหารราบ'],cav:['ทหารม้า','ทหารม้า','ทหารม้า','ทหารม้า','รถถัง','รถถัง'],bow:['พลธนู','พลปืนไฟ','พลปืนไฟ','พลปืนยาว','พลปืนกล','พลปืนกล'],gun:['เครื่องยิงหิน','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่','ปืนใหญ่'],
 gal:['เรือพายรบ','เรือพายรบ','เรือเร็วบุก','เรือกลไฟ','เรือพิฆาต','เรือพิฆาต'],arc:['เรือธนู','เรือปืนไฟ','เรือปืนใหญ่','เรือหุ้มเกราะ','เรือประจัญบาน','เรือลาดตระเวน'],fire:['เรือไฟ','เรือไฟ','เรือไฟ','เรือตอร์ปิโด','เรือตอร์ปิโด','เรือตอร์ปิโด']};
const BEAT={inf:'cav',cav:'bow',bow:'inf',gal:'arc',arc:'fire',fire:'gal'};
const ORD={go:['บุก','เข้าตีกองที่ใกล้และได้เปรียบที่สุด'],left:['อ้อมซ้าย','เลาะขอบซ้ายไปตีด้านข้างหรือด้านหลัง'],right:['อ้อมขวา','เลาะขอบขวาไปตีด้านข้างหรือด้านหลัง'],hold:['ตั้งรับ','หันหน้ารับ เสียหายน้อยลง และหยุดม้าได้ดี'],wait:['รอแล้วสวน','อยู่กับที่จนศัตรูเข้ามาใกล้ แล้วจึงบุก'],mv:['เดินไปจุดที่สั่ง','ถึงแล้วจะตั้งรับ'],at:['ตีเป้าที่สั่ง','ไล่ตีกองนั้นจนแตก']};
const FORM={line:['แนวหน้ากระดาน','บุกพร้อมกันทั้งแนว'],horns:['ปีกคู่โอบล้อม','ตรงกลางบุก ปีกสองข้างอ้อมไปตีด้านข้าง'],wall:['ตั้งรับแล้วสวน','ให้เขาเดินเข้ามาหากองยิงก่อน'],wedge:['ลิ่มทะลวง','รวมกำลังเจาะกลาง']};
const TER={h:'เนิน',t:'ป่า',w:'แม่น้ำ',f:'ทางข้ามน้ำ',W:'กำแพง',G:'ประตูเมือง',o:'ประตูที่พังแล้ว',s:'น้ำตื้น',i:'เกาะ'};
const WORD={go:['ประตูใกล้สุด','พังประตูที่ใกล้ที่สุดแล้วบุกเข้าไป'],left:['ประตูซ้าย','รวมกันพังประตูซ้าย'],right:['ประตูขวา','รวมกันพังประตูขวา']},ordT=(b,o)=>b.walls&&WORD[o]||ORD[o];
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
    b.u=mkUnits(d.me,k,0,mine).concat(mkUnits(d.foe,fk,1,foe));b.style=rnd(['hold','mix','hook','go'])}
  else{
    const mine=['inf','bow','inf','cav','bow','inf','cav','bow'].slice(0,k),cm=cavMax();let c=0;mine.forEach((t,i)=>{if(t==='cav'&&++c>cm)mine[i]='inf'});
    const mix=steppe?['cav','cav','bow','inf','cav','bow','cav','inf']:['inf','bow','inf','cav','inf','bow','cav','bow'];
    const foe=mix.slice(0,fk).map(t=>R01()<.25?rnd(['inf','cav','bow']):t);if(S.era>=1&&fk>4)foe[fk-1]='gun';
    b.u=mkUnits(d.me,k,0,mine).concat(mkUnits(d.foe,fk,1,foe));
    if(d.walls){b.walls=1;b.f=wallField();b.gate={};for(let k=3*BW;k<4*BW;k++)if(b.f[k]==='G')b.gate[k]=gateHP(d.foe)}
    b.style=d.walls?'hold':kind==='op'?rnd(['hold','hold','mix','hook']):rnd(['go','mix','hook'])}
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
const urange=(b,u)=>UT[u.t].r?UT[u.t].r+(ter(b,u.x,u.y)==='h'||(b.walls&&u.s&&u.y<42)?8:0):0;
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
  const T=ter(b,t.x,t.y),sd=far?0:side(a,t);let m=[1,1.4,1.8][sd];
  if(BEAT[a.t]===t.t||(a.t==='cav'&&t.t==='gun'))m*=1.5;if(!far&&ter(b,a.x,a.y)==='h')m*=1.15;
  if(far&&T==='t')m*=.6;if(T==='f'||T==='o')m*=1.25;if(T==='h'&&a.t!=='gun')m*=.82;
  if(b.walls&&t.s&&t.y<42)m*=far&&a.t!=='gun'?.58:.84;if(!sd&&!t.mo&&(t.o==='hold'||t.o==='wait'))m*=.8;
  if(far&&b.u.some(q=>q.s===a.s&&!q.fl&&touch(b,q,t)))m*=.75;if(t.fl)m*=2.2;if(a.last)m*=1.15;
  return m*(a.s?comDef(b):comAtk(b))}
const hurt=(b,t,d,sd)=>{d=Math.min(d,t.str);t.str-=d;t.hit=b.t;if(!t.fl)t.m-=d/t.max*92*[1,1.35,1.7][sd||0]};
const blog=(b,t)=>{b.log.unshift(t);b.log.length=Math.min(b.log.length,4)},who=u=>`${uname(u.t)}ของ${u.s?'เขา':'เรา'}`;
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
      if(L>.4){want=Math.atan2(dy,dx);let v=T.sp*fast*dt*({t:T.sea?1:u.t==='cav'?.55:.8,f:.6,o:.6,h:.85,s:.55}[t0]||1)*(foe?.55:1);if(b.sea&&S.era<3)v*=1+.3*Math.cos(want-b.wind);v=Math.min(v,L);
        const nx=u.x+dx/L*v,ny=u.y+dy/L*v,ok=(x,y)=>u.fl&&(y<0||y>FH)||!solid(b,x,y);if(ok(nx,ny)){u.x=nx;u.y=ny}else if(ok(nx,u.y))u.x=nx;else if(ok(u.x,ny))u.y=ny;u.mo=(u.mo||0)+dt}else u.mo=0}
    else if(!foe||foe&&!(u.mo>0))u.mo=0;
    // หันหน้าหาศัตรูที่ประชิด หรือทิศที่เดิน
    if(foe&&!u.fl&&u.o!=='mv')want=Math.atan2(foe.y-u.y,foe.x-u.x);
    if(want!==null){let d=(want-u.a)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;u.a+=clampN(d,-1,1)*Math.min(Math.abs(d),(foe?1.1:4)*dt)}
    if(u.fl)continue;
    if(foe){
      if(u.t==='fire'){const bang=u.str*2.1*(b.sea&&S.era<3?1+.3*Math.cos(Math.atan2(foe.y-u.y,foe.x-u.x)-b.wind):1);for(const f of F){const d=dist2(u,f);if(d<17){hurt(b,f,bang*(f===foe?1:.4)*hitK(b,u,f,0),0);f.m-=f===foe?26:10}}ev.shots.push([u.x,u.y,foe.x,foe.y,2,u.s]);u.str=0;blog(b,`${who(u)}พุ่งชน${who(foe)}`);continue}
      if(!T.r&&u.mo>.9&&u.o!=='mv'){const sd=side(u,foe),brace=!sd&&foe.t==='inf'&&!foe.m0,k=u.t==='cav'||u.t==='gal'?.2:.05;hurt(b,foe,u.str*k*hitK(b,u,foe,0)*(brace?.3:1),sd);foe.m-=u.t==='cav'&&!brace?9:3;if(brace&&u.t==='cav')hurt(b,u,foe.str*.12,0);ev.shots.push([u.x,u.y,foe.x,foe.y,3,u.s])}
      if(u.o!=='mv')hurt(b,foe,(T.r?T.mk:T.k)*u.str*hitK(b,u,foe,0)*(.6+R01()*.8)*dt,side(u,foe));u.mo=0}
    else if(T.r&&!g){u.cd=(u.cd??R01())-dt;if(u.cd<=0){const R=urange(b,u),C=F.filter(f=>dist2(u,f)<R);const t=C.find(f=>f.id===u.tg)||pickT(b,u,C);
        if(t){u.cd=u.t==='gun'?2.6:1.5;want=Math.atan2(t.y-u.y,t.x-u.x);u.a=want;hurt(b,t,T.k*u.str*(u.t==='gun'?2.6:1.5)*hitK(b,u,t,1)*(.6+R01()*.8),0);ev.shots.push([u.x,u.y,t.x,t.y,u.t==='gun'||u.t==='arc'&&S.era>1?1:0,u.s]);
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
    b.gate[k]-=u.str*(gun?.055:.042)*sg*dt;u.gc=(u.gc||0)-dt;if(u.gc<=0){u.gc=gun?2.4:.8;ev.shots.push([u.x,u.y,...mid(k),gun?1:3,0])}
    if(b.gate[k]<=0){b.f=b.f.slice(0,k)+'o'+b.f.slice(k+1);blog(b,'ประตูเมืองพังแล้ว');for(const e of b.u)e.m=e.s?e.m-10:Math.min(100,e.m+8);
      const m=mid(k);b.u.filter(e=>e.s&&!UT[e.t].r).sort((p,q)=>Math.hypot(p.x-m[0],p.y-m[1])-Math.hypot(q.x-m[0],q.y-m[1])).slice(0,2).forEach(e=>{e.o='mv';e.tx=m[0];e.ty=33})}}}

// ---------- ผลของศึก ----------
function endBattle(b,how){ // how: win lose back
  const fl=b.fled||[0,0],m=clampN((bsum(b,0)+fl[0]*.85)/b.me0,0,1),f=clampN((bsum(b,1)+fl[1]*.5)/b.foe0,0,1),win=how==='win',no=b.phase==='ask'||b.phase==='plan';
  let loss=no?0:clampN(Math.round(b.n*(1-m)*(win?.6:.8)*(b.sea?.45:1)),0,b.n);const sunk=b.sea&&!no?Math.min(S.nav,Math.round(b.sh*(1-m)*(win?.65:.85))):0;if(b.sea&&b.kind==='raid')loss=0;
  b.res={how,loss,sunk,foe:Math.round((1-f)*100),fled:Math.round(fl[1]/b.foe0*100),left:Math.max(1,Math.round(b.foe0*f)),com:b.yielded?'':comResult(b,win,how==='back')};b.phase='end';BT.play=false;S.nav=Math.max(0,(S.nav||0)-sunk);
  if(b.sea&&b.kind==='op')seaEnd(b,win,loss,no);
  else if(b.kind==='op'){if(how==='back'&&!loss)note(`ทัพถอยจาก${PROV[b.to][0]}โดยไม่ได้รบ`);else opEnd(b.to,win,loss)}
  else{killPop(loss);S.exp=Math.min(.3,S.exp+.015);const R=S.walk.filter(w=>w.kind==='raid'),F=S.nat[b.nat];
    if(win){S.walk=S.walk.filter(w=>w.kind!=='raid');pow(1,4);S.stab=Math.min(100,S.stab+4);mood(2);if(F)F.pow*=.84;note(b.sea?`กองเรือของคุณสกัด${b.fn}ได้กลางทะเล เสียเรือ ${sunk} ลำ`:`คุณสกัด${b.fn}ได้นอกเมือง เสียทหาร ${loss} หมวด`,'good')}
    else{for(const w of R)if(w.str)w.str=Math.max(1,Math.round(w.str*f));if(!no){S.stab-=2;note(`${b.sea?`กองเรือแพ้ เสียเรือ ${sunk} ลำ`:`ทัพถอยกลับเข้าเมือง เสียทหาร ${loss} หมวด`} ผู้บุกรุกเหลือกำลัง ${b.res.left} และยังเดินหน้าต่อ`,'bad')}}}
  dirty=true;save()}
function raidBattle(p){ // เรียกตอนผู้บุกรุกโผล่ที่ขอบแผนที่
  const nat=Object.keys(S.nat).find(k=>NAT[k].n===p.n)||null;if(S.battle)return;
  if(!p.land&&seaRaid(p)&&S.nav>0&&!fleetOut()){if(autoBattle||S.autoB)return seaAutoRaid(p,nat);S.battle=mkBattle('raid',{sea:1,n:0,sh:S.nav,me:shipPow(S.nav),foe:p.str,nat,fn:p.n,land:S.home});return}
  const n=homeSol();if(autoBattle||S.autoB||n<3)return;
  S.battle=mkBattle('raid',{n,me:myPow()-fortDef(),foe:p.str,nat,fn:p.n,land:S.home})}
function opBattle(o,say){const p=o.to,n=S.own[p];S.battle=mkBattle('op',{n:o.n,me:atkPow(o.n),walls:fortified(p)&&!o.open,foe:o.foe||provDef(p)*(.9+R01()*.2),to:p,nat:S.nat[n]?n:null,fn:n==='free'?'ชาวเมือง':NAT[n].n,land:p});S.battle.sg=o.sg||0;S.battle.say=say||'';if(o.ci!==undefined)S.battle.ci=o.ci}
// เซฟเก่าที่ค้างกลางศึกแบบช่องตาราง: เริ่มศึกนั้นใหม่ด้วยกำลังเดิม
function fixBattle(){const b=S.battle;if(!b||b.v===2)return;if(b.phase==='end'){S.battle=null;return}const c=mkBattle(b.kind,{n:b.n,me:b.me0,foe:b.foe0,nat:b.nat,fn:b.fn,to:b.to,land:b.land,walls:b.walls});c.sg=b.sg||0;c.ci=b.ci;S.battle=c}

// ---------- ภาพ ----------
const TCOL={tropic:['#7fa552','#86ad58'],temperate:['#8ca25f','#94aa66'],steppe:['#aea861','#b5af68'],desert:['#d2b87e','#d9c087']},KX=32/CS;
const SLOT=[[0,0],[-7,0],[7,0],[0,7],[-7,7],[7,7],[-14,0],[14,0],[-14,7],[14,7],[0,-7],[-7,-7],[7,-7]];
function horse(g,X,Y,col,L,st){const d=L?-1:1;PX(g,X-5,Y,'#00000030',11,1);PX(g,X-5,Y-6,'#5a3a24',10,4);PX(g,X+(L?-6:4),Y-10,'#5a3a24',3,5);PX(g,X-4+(st?1:0),Y-2,'#3f2818',2,3);PX(g,X+2-(st?1:0),Y-2,'#3f2818',2,3);PX(g,X-1,Y-10,col,3,5);PX(g,X-1,Y-13,'#a96b45',3,3);PX(g,X-1,Y-13,'#21140f',3,1);PX(g,X+3*d,Y-15,'#d9d9cf',1,9)}
function ship(g,x,y,t,col,L,now){const e=S.era,b=Math.sin(now/420+x)*1|0;y+=b;const M=(o,w)=>L?x-o-w:x+o;PX(g,x-9,y+2,'#ffffff40',18,1);PX(g,M(-13,5),y+3,'#ffffff30',5,1);
  if(e>=3){const h=t==='fire'?'#5b6a6e':'#6d7f86',w=t==='fire'?12:18;PX(g,x-w/2,y-3,h,w,4);PX(g,M(w/2,2),y-3,h,2,2);PX(g,x-w/2,y,'#39474c',w,1);if(t!=='fire'){PX(g,x-3,y-7,'#8fa0a6',7,4);PX(g,x-1,y-11,'#39474c',3,4);PX(g,x-1-((now/200|0)%4),y-14,'#d9d9d955',4,2);PX(g,x+(t==='arc'?-7:4),y-5,'#39474c',4,2);if(t==='arc')PX(g,x+4,y-5,'#39474c',5,2)}PX(g,x+4,y-9,col,4,3);return}
  const w=t==='arc'?18:t==='gal'?16:11;PX(g,x-w/2,y-3,'#6b4429',w,4);PX(g,x-w/2-1,y-5,'#6b4429',2,3);PX(g,x+w/2-1,y-5,'#6b4429',2,3);PX(g,x-w/2,y,'#3f2818',w,1);
  if(t==='gal'){for(let i=0;i<4;i++)PX(g,x-6+i*4+((now/220|0)%2),y+1,'#c9a26a',1,3);PX(g,x,y-12,'#4a2f1d',1,9);PX(g,x-4,y-11,'#efe4c8',8,5);PX(g,x-4,y-9,col,8,2)}
  else if(t==='arc'){PX(g,x-4,y-17,'#4a2f1d',1,14);PX(g,x+4,y-14,'#4a2f1d',1,11);PX(g,x-8,y-16,'#d8c39a',8,10);PX(g,x+1,y-13,'#d8c39a',7,8);for(let i=0;i<3;i++)PX(g,x-8,y-14+i*3,col,8,1);for(let i=0;i<2;i++)PX(g,x+1,y-11+i*3,col,7,1)}
  else for(let i=0;i<5;i++)PX(g,x-4+i*2,y-6-((now/90+i*7|0)%5),['#ffd24a','#ff8b3b','#e0452b'][i%3],2,4)}
function drawTroop(g,b,u,now,hid){
  const X=u.x*KX,Y=u.y*KX+5,col=u.s?'#c23b35':'#2f6fb5',q=clampN(u.str/u.max,0,1),fight=u.eng&&!u.fl,mv=u.mo>0||u.fl,L=Math.cos(u.a)<-.05,ca=Math.cos(u.a),sa=Math.sin(u.a),sp=u.fl?1.5:1;
  const N=b.sea?Math.ceil(q*3):u.t==='gun'?Math.ceil(q*3):Math.max(1,Math.ceil(q*(u.t==='cav'?7:11))),P=[];
  if(hid){PX(g,X-1,Y-18,'#3a2a1c',2,20);PX(g,X+1,Y-18,col,11,8);g.fillStyle='#fff';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('?',X+6.5,Y-11);return}
  for(let i=0;i<N;i++){const s=b.sea?[[0,3],[-11,-6],[11,-7]][i]:u.t==='cav'?[SLOT[i][0]*1.35,SLOT[i][1]*1.3]:SLOT[i];let ox=s[0]*sp,oy=s[1]*sp;if(!b.sea){const jx=((u.id*7+i*13)%5-2)*.5;const f=fight?Math.sin(now/110+i*2.1)*1.8:0;const lat=ox+jx,dep=-oy+f;ox=-sa*lat+ca*dep;oy=(ca*lat+sa*dep)*.8}P.push([X+ox,Y+oy,i])}
  P.sort((a,c)=>a[1]-c[1]);const st=(now/170|0)%2;
  for(const[x,y,i]of P){
    if(b.sea)ship(g,x|0,y|0,u.t,col,L,now+i*300);
    else if(u.t==='cav'&&S.era>=4){if(i>2)continue;PX(g,x-9,y-7,'#4d5a3e',18,7);PX(g,x-10,y-2,'#2c3226',20,4);PX(g,x-5,y-11,'#5d6b4a',9,5);PX(g,L?x-13:x+4,y-9,'#2c3226',9,2);PX(g,x-2,y-10,col,3,3)}
    else if(u.t==='cav')horse(g,x|0,y|0,col,L,mv&&(st+i)%2);
    else if(u.t==='gun'){if(i===0){if(S.era<1){PX(g,x-8,y-4,'#6b4429',16,3);PX(g,x-1,y-16,'#8a5a35',2,13);PX(g,x-4,y-18,'#77736a',7,4)}else{PX(g,x-3,y-12,'#3b3b40',5,11);PX(g,x-7,y-5,'#4a2f1d',4,6);PX(g,x+4,y-5,'#4a2f1d',4,6)}}else person(g,x,y,'',col,mv&&st)}
    else{person(g,x,y,u.t==='inf'&&S.era<3?'soldier':'',col,mv&&(st+i)%2);if(u.t==='bow'||S.era>=3){if(S.era<1){PX(g,x+(L?-3:3),y-9,'#e8c66a',1,7)}else PX(g,L?x-5:x+2,y-6,'#2b2b2e',4,1)}}}
  const ty=Y-(b.sea?24:22);PX(g,X-1,ty,'#2a1c12',1,9);PX(g,X,ty,u.fl?'#f4f1e6':col,11,8);g.fillStyle=u.fl?'#444':'#fff';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText(u.fl?'!':u.s?(u.last?'★':''):u.last?'★':u.id,X+5.5,ty+6.5);
  const W=24;PX(g,X-12,Y+10,'#1a1210',W,2);PX(g,X-12,Y+10,q>.5?'#8fd694':'#ff8b6b',Math.round(W*q),2);PX(g,X-12,Y+12,'#1a1210',W,1);PX(g,X-12,Y+12,u.m>30?'#7cc4ff':'#ffd24a',Math.round(W*clampN(u.m/100,0,1)),1)}
function drawBattle(now){
  const b=S.battle,cv=$('bcv');if(!b||!cv){BT.raf=0;return}const raw=Math.min(.18,(now-(BT.last||now))/1000),cut3=Math.ceil(raw/.06)||1,dt0=raw/cut3;BT.last=now;
  if(b.phase==='fight'&&BT.play){for(let i=0;i<BT.sp*cut3;i++){const r=stepFight(b,dt0);for(const s of r.shots)BT.fx.push({s,t:now+R01()*180,d:s[4]===3?260:s[4]===2?800:s[4]?620:480});for(const u of r.dead)for(let k=0;k<(b.sea?2:5);k++)BT.mark.push([u.x+(R01()-.5)*13,u.y+(R01()-.5)*10,u.s]);
      if(!(b.t%1.1>dt0)&&!b.sea)for(const u of b.u)if(u.eng&&R01()<.5)BT.mark.push([u.x+(R01()-.5)*13,u.y+(R01()-.5)*10,u.s]);
      if(r.over){BT.play=false;const over=r.over;BT.timer=setTimeout(()=>{if(S.battle===b&&b.phase==='fight'){endBattle(b,over===1?'win':'lose');showBattle()}},900);break}}
    if(BT.mark.length>160)BT.mark.splice(0,BT.mark.length-160);if(now-(BT.pt||0)>350){BT.pt=now;if(BT.sel!=='all'&&!b.u.some(u=>u.id===BT.sel))BT.sel=null;paintBattle()}if(now-(BT.sv||0)>4000){BT.sv=now;save()}}
  const g=cv.getContext('2d');g.setTransform(3,0,0,3,0,0);
  const LD=LANDF[b.land],C=TCOL[LD[1]]||TCOL.temperate,dry=LD[1]==='desert';
  for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const X=x*32,Y=y*32,t=b.f[y*BW+x],sea=b.sea,wt=t==='w'||t==='f';PX(g,X,Y,sea?'#2f7d98':wt?'#3d8aa3':C[0],32,32);
    if(sea){for(let i=0;i<3;i++)PX(g,X+(x*37+y*17+i*41+(now/260|0))%30,Y+(x*13+y*29+i*23)%31,'#5fa9bf',4,1)}
    else for(let i=0;i<6;i++)PX(g,X+(x*37+y*17+i*41)%31,Y+(x*13+y*29+i*23)%31,wt?'#6fb0c2':i%2?C[1]:'#00000016',wt?5:i%2?4:2,i%2?2:1);
    if(t==='s'){g.fillStyle='#8fd0c855';g.beginPath();g.ellipse(X+16,Y+16,15,12,0,0,7);g.fill();for(let i=0;i<3;i++)PX(g,X+6+i*8,Y+12+i*3,'#d9f0ea',5,1)}
    if(t==='i'){g.fillStyle='#9ad2cc';g.beginPath();g.ellipse(X+16,Y+17,16,14,0,0,7);g.fill();g.fillStyle='#dcc68c';g.beginPath();g.ellipse(X+16,Y+16,13,11,0,0,7);g.fill();g.fillStyle='#6d9a4c';g.beginPath();g.ellipse(X+16,Y+15,9,7,0,0,7);g.fill();for(const[a,c]of[[11,6],[17,9]]){PX(g,X+a+2,Y+c+5,'#4b301f',2,6);PX(g,X+a-1,Y+c+1,'#2f5a35',8,5)}}
    if(t==='f'){PX(g,X+5,Y,'#b08a55',22,32);for(let i=0;i<8;i++)PX(g,X+5,Y+i*4,'#8a683c',22,1)}
    if(t==='W'||t==='G'||t==='o'){const s='#9a8f7a',d='#6f6656';if(t!=='o'){PX(g,X,Y+4,s,32,24);PX(g,X,Y+26,d,32,4);for(let i=0;i<4;i++)PX(g,X+i*8,Y,s,5,5);for(let j=0;j<4;j++)for(let i=0;i<4;i++)PX(g,X+i*8+(j%2)*4,Y+7+j*5,d,1,4)}
      if(t==='G'){const hp=clampN((b.gate&&b.gate[y*BW+x]||0)/gateHP(b.foe0),0,1);PX(g,X+7,Y+8,'#4a2f1d',18,22);for(let i=0;i<3;i++)PX(g,X+9+i*6,Y+9,'#6b4429',3,20);PX(g,X+4,Y+1,'#1a1210',24,3);PX(g,X+4,Y+1,'#f0c35a',Math.round(24*hp),3)}
      if(t==='o'){PX(g,X,Y+4,s,5,26);PX(g,X+27,Y+4,s,5,26);PX(g,X+8,Y+22,'#4a2f1d',7,3);PX(g,X+16,Y+12,'#4a2f1d',8,3)}}
    if(t==='h'){g.fillStyle=dry?'#b8985f':'#8a7f52';g.beginPath();g.ellipse(X+16,Y+19,16,12,0,0,7);g.fill();g.fillStyle=dry?'#d9bd84':'#b5a76f';g.beginPath();g.ellipse(X+16,Y+14,13,9,0,0,7);g.fill()}
    if(t==='t')for(const[a,c]of[[3,4],[19,2],[11,14],[24,18],[1,20]]){PX(g,X+a+2,Y+c+8,'#4b301f',2,3);PX(g,X+a,Y+c+2,'#2f5a35',7,6);PX(g,X+a+1,Y+c,'#437a45',5,4)}}
  if(b.phase==='plan'){g.fillStyle='#ffffff1c';g.fillRect(0,192,224,96);PX(g,0,192,'#fff4d088',224,1)}
  for(const[x,y,s]of BT.mark){const X=x*KX,Y=y*KX+5;if(b.sea){PX(g,X-3,Y,'#6b4429',6,1);PX(g,X+1,Y-2,'#4a2f1d',2,2)}else{PX(g,X-3,Y,s?'#8f2f2a':'#2a5688',5,2);PX(g,X+2,Y,'#a96b45',2,2)}}
  // เส้นทางของกองที่เลือก
  const SEL=b.phase==='end'?[]:b.u.filter(u=>u.s===0&&(BT.sel==='all'||BT.sel===u.id));
  for(const u of SEL){const X=u.x*KX,Y=u.y*KX;g.strokeStyle='#fff8d0';g.lineWidth=1.2;g.beginPath();g.ellipse(X,Y+6,19,11,0,0,7);g.stroke();const t=u.o==='mv'?{x:u.tx,y:u.ty}:u.o==='at'?b.u.find(q=>q.id===u.tg):null;if(t){g.setLineDash([4,3]);g.strokeStyle=u.o==='at'?'#ff9a7a':'#fff8d0';g.beginPath();g.moveTo(X,Y);g.lineTo(t.x*KX,t.y*KX);g.stroke();g.setLineDash([])}}
  for(const u of b.u.slice().sort((a,c)=>a.y-c.y))drawTroop(g,b,u,now,b.phase==='plan'&&u.hid&&!b.scout);
  if(b.phase==='plan')for(const u of b.u)if(u.s===0){const X=u.x*KX,Y=u.y*KX-24;g.fillStyle='#fff8e6';g.strokeStyle='#2b0f18';g.lineWidth=1;const q=u.o;if(q==='hold'){PX(g,X-3,Y+1,'#fff8e6',6,4)}else if(q==='wait')for(let i=0;i<3;i++)PX(g,X-4+i*3,Y+2,'#fff8e6',2,2);else{const d=q==='left'?-4:q==='right'?4:0;g.beginPath();g.moveTo(X+d,Y-6);g.lineTo(X+d-4,Y);g.lineTo(X+d+4,Y);g.closePath();g.fill();if(d)PX(g,Math.min(X,X+d),Y,'#fff8e6',Math.abs(d)+1,2)}}
  BT.fx=BT.fx.filter(f=>now<f.t+f.d);for(const f of BT.fx){if(now<f.t)continue;const[x,y,X,Y,k,s]=f.s,z=(now-f.t)/f.d,ax=x*KX,ay=y*KX,ex=X*KX,ey=Y*KX;
    if(k===3){if(z<.8)for(let i=0;i<4;i++)PX(g,(ax+ex)/2+Math.cos(i*1.6+ax)*8*z,(ay+ey)/2+Math.sin(i*1.6)*6*z,'#fff4d0',2,2)}
    else if(k===2){g.fillStyle=z<.4?'#ffd24acc':'#ff7a3b88';g.beginPath();g.arc(ex,ey,6+26*z,0,7);g.fill()}
    else for(let i=0;i<(k?2:6);i++){const w=clampN(z*1.15-i*.02,0,1),j=(i-2.5)*3;PX(g,ax+(ex-ax)*w+j,ay+(ey-ay)*w-Math.sin(w*3.14)*(k?20:15)+(i%2)*3,s?'#ffb199':'#fff4d0',k?3:2,k?3:1)}
    if(k===1&&z>.88)PX(g,ex-5,ey-5,'#fff4d0aa',10,8)}
  if(b.sea&&S.era<3){g.save();g.translate(206,18);g.fillStyle='#14231fcc';g.beginPath();g.arc(0,0,14,0,7);g.fill();g.rotate(b.wind);g.fillStyle='#fff4d0';g.beginPath();g.moveTo(10,0);g.lineTo(-2,-6);g.lineTo(-2,6);g.closePath();g.fill();g.fillRect(-9,-1.5,8,3);g.restore()}
  if(b.phase==='fight'&&!BT.play&&!BT.end){g.fillStyle='#14231fcc';g.fillRect(4,4,58,14);g.fillStyle='#f0c35a';g.font='bold 9px sans-serif';g.textAlign='left';g.fillText('หยุดสั่งการ',9,14)}
  BT.raf=requestAnimationFrame(drawBattle)}

// ---------- หน้าจอศึก ----------
const bodds=b=>{const r=b.me0/Math.max(1,b.foe0)/(b.walls?1.3:1);return r>1.35?['g','ได้เปรียบมาก']:r>1.1?['g','ได้เปรียบ']:r>.9?['','สูสี']:r>.7?['r','เสียเปรียบ ต้องวางแผนดีมาก']:['r','เสียเปรียบมาก']};
const bPlace=b=>b.sea?(b.kind==='op'?`ศึกทางเรือหน้า${PROV[b.to][0]}`:`สกัด${b.fn}กลางทะเล`):b.kind==='op'?`ศึกชิง${PROV[b.to][0]}`:`สกัด${b.fn}นอกเมือง`;
const scoutCost=()=>40*(1+S.era),windT=b=>S.era>=3?'':`ลมพัดไปทาง${{0:'ขวา',1.571:'ล่าง',3.142:'ซ้าย','-1.571':'บน'}[b.wind]} แล่นตามลมเร็วขึ้น 30%`;
function showBattle(){
  fixBattle();const b=S.battle,el=$('modal');if(!b)return;setTool(null);select(null);closePanel();el.hidden=false;clearTimeout(BT.timer);
  if(b.phase==='ask'){const[c,t]=bodds(b),op=b.kind==='op';
    el.innerHTML=`<div class="sheet"><div class="in"><h2>${bPlace(b)}</h2><p>${b.sea?(op?`ทัพ ${b.n} หมวดเดินทางมากับเรือรบ ${b.sh} ลำ กองเรือ${b.fn}ขวางอยู่ ต้องชนะก่อนจึงจะขึ้นฝั่งได้`:`ผู้บุกรุกมาทางเรือ คุณมีเรือรบ ${b.sh} ลำ ออกไปสกัดกลางทะเล หรือรอสู้บนบกก็ได้`):op?`ทัพ ${b.n} หมวดของคุณมาถึงแล้ว ฝ่าย${b.fn}ตั้งทัพรออยู่`:`ผู้บุกรุกยังอยู่นอกเมือง คุณมีทหาร ${b.n} หมวด จะยกออกไปสกัด หรือตั้งรับในเมืองก็ได้`}</p>
    <p>กำลังเรา <b>${Math.round(b.me0)}</b> · กำลังเขา <b>${Math.round(b.foe0)}</b> · <span class="${c}">${t}</span></p>
    ${b.sea&&!b.sh?'<p class="r">คุณไม่มีเรือรบ ทหารต้องสู้บนเรือสินค้า</p>':''}${b.say?`<p class="truth">${b.say}</p>`:''}${b.walls?`<p>เมืองนี้มีกำแพง บุกเลยต้องพังประตูใต้ลูกธนู${b.sg?` · ล้อมมาแล้ว ${b.sg} ช่วง`:''}</p>`:''}
    <h3>ใครนำทัพ</h3><div class="acts chips">${S.com.map(c=>`<button data-b="com:${c.id}" class="${b.ci===c.id?'on':''}">${c.n}<small>${GT[c.tr][0]} ฝีมือ ${c.lv}</small></button>`).join('')}${rulerOK()?`<button data-b="com:r" class="${b.ci==='r'?'on':''}">คุณไปเอง<small>ขวัญสูงมาก แต่อาจตาย</small></button>`:''}</div>
    <p class="d">${b.ci==='r'?'ถ้าแพ้ มีโอกาสตายราว 3 ใน 10 แล้วทายาทจะขึ้นแทน':comOf(b)?GT[comOf(b).tr][1]:'ไม่มีแม่ทัพ ทหารขวัญเสียเล็กน้อย'} · ขวัญทหารเรา ${morale0(b)} (มาจากความสุขและความมั่นคงของเมือง)</p>
    <div class="acts"><button class="go" data-b="plan">${b.walls?'บุกกำแพง':b.sea?'วางแผนรบทางเรือ':'วางแผนรบเอง'}</button>${b.walls?`<button data-b="siege" ${S.money<siegeCost(b)?'disabled':''}>ล้อมให้อดข้าว (${siegeCost(b)})</button><button data-b="yield" ${b.asked?'disabled':''}>เรียกให้ยอมแพ้ ${Math.round(yieldP(b)*100)}%</button>`:''}${op||b.sea?'<button data-b="auto">ให้แม่ทัพจัดการ</button>':''}${op?`<button data-b="back">ยกทัพกลับ</button>`:`<button data-b="stay">${b.sea?'รอสู้บนบก':'ตั้งรับในเมือง'}</button>`}</div>
    <p class="d">${b.sea?'รบกันจนฝ่ายหนึ่งไม่เหลือเรือที่ยังสู้ ผลในทะเลตัดสินว่าทัพจะได้ขึ้นฝั่งหรือไม่':op?(b.walls?'ล้อมเมืองทำให้เขาอ่อนแรงลงทุก 40 วินาที แต่ทหารคุณอาจป่วย ทัพช่วยอาจมา และเมืองหลวงไม่มีคนเฝ้า':'ให้แม่ทัพจัดการ คือตัดสินจากกำลังสองฝ่ายกับโชคเล็กน้อย'):`ตั้งรับในเมืองจะได้กำแพงและป้อมช่วย กำลังป้องกันรวม ${Math.round(myPow())}`}</p>
    <label class="chk"><input type="checkbox" id="bAuto" ${S.autoB?'checked':''}> ครั้งต่อไปไม่ต้องถาม ให้แม่ทัพจัดการเลย (เปลี่ยนได้ในหน้าแผนที่)</label></div></div>`;
    $('bAuto').onchange=e=>{S.autoB=e.target.checked?1:0};el.onclick=null}
  else if(b.phase==='end'){const r=b.res,w=r.how==='win',op=b.kind==='op';
    el.innerHTML=`<div class="sheet"><div class="in"><h2>${b.yielded?'เขาเปิดประตูเมือง':w?'ชนะศึก':r.how==='back'?'ถอยทัพ':'พ่ายศึก'}</h2><p>${bPlace(b)}${b.yielded?' จบโดยไม่มีใครต้องตาย':w?` ศัตรูไม่เหลือกองที่ยังสู้ รบกัน ${b.turn} วินาที`:r.how==='back'?' คุณสั่งถอยก่อนรู้ผล':` กองสุดท้ายของเราแตก รบกัน ${b.turn} วินาที`}</p>${r.com?`<p class="truth">${r.com}</p>`:''}<p>${b.sea?`เสียเรือ <b>${r.sunk}</b> จาก ${b.sh} ลำ${op?` · เสียทหาร <b>${r.loss}</b> จาก ${b.n} หมวด`:''}`:`เสียทหาร <b>${r.loss}</b> จาก ${b.n} หมวด`} · ศัตรูเสียกำลัง ${r.foe}%${r.fled?` (หนีไป ${r.fled}%)`:''}</p>
    <p>${b.sea&&op?(w?`ทะเลเปิดแล้ว ทัพกำลังขึ้นฝั่งที่${PROV[b.to][0]}`:'ทัพขึ้นฝั่งไม่ได้ เรือที่เหลือกำลังกลับบ้าน'):op?(w?`${PROV[b.to][0]}เป็นของคุณแล้ว`:'ทัพที่เหลือกำลังเดินทางกลับ'):w?'ผู้บุกรุกแตกพ่ายก่อนถึงเมือง':`ผู้บุกรุกเหลือกำลัง ${r.left} และยังมุ่งหน้าเข้าเมือง`}</p>${w||!r.loss&&!r.sunk?'':`<p class="d">${b.sea?'ลองใช้เรือไฟชนเรือพาย หรือแล่นตามลมเข้าหาเขา':b.form==='wedge'?'ลิ่มแพ้กองยิงที่ตั้งรับ ลองอ้อมปีก':'ลองส่งสายสืบก่อนรบ แล้วเลือกกองที่ชนะทางเขา'}</p>`}<div class="acts"><button class="go" data-b="done">${b.sea&&op&&w?'ขึ้นฝั่ง':b.sea&&!op&&!w?'เตรียมสู้บนบก':'กลับเมือง'}</button></div></div></div>`}
  else{el.innerHTML=`<div class="sheet wide"><div class="in battle"><canvas id="bcv" width="672" height="864" role="img" aria-label="สนามรบ ฝ่ายเราอยู่ล่าง ศัตรูอยู่บน"></canvas><div class="bside"><h2>${bPlace(b)}</h2><p class="d">${b.sea?`ทะเล${windT(b)?' · '+windT(b):''}`:`${TKIND[LANDF[b.land][0]]} · ${LANDF[b.land][2]}`}</p><div id="bHead"></div><div id="bBody"></div></div></div></div>`;
    $('bcv').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();tapField(b,clampN((e.clientX-r.left)/r.width*FW,9,FW-9),clampN((e.clientY-r.top)/r.height*FH,5,FH-5))};
    if(!BT.raf)BT.raf=requestAnimationFrame(drawBattle);paintBattle()}
  el.querySelectorAll('.in')[0].onclick=e=>{const t=e.target.closest('[data-b]');if(t&&!t.disabled)BA[t.dataset.b.split(':')[0]](t.dataset.b.split(':')[1])}}
// แตะสนาม: เลือกกองเรา แล้วแตะศัตรูเพื่อตี หรือแตะพื้นเพื่อเดินไป
function tapField(b,x,y){
  const plan=b.phase==='plan',mine=unear(b,x,y,8.5,u=>!u.s&&!u.fl),foe=unear(b,x,y,10,u=>u.s&&!u.fl),SEL=b.u.filter(u=>u.s===0&&!u.fl&&(BT.sel==='all'||u.id===BT.sel));BT.tip='';
  if(mine&&!(SEL.length&&foe&&dist2(foe,{x,y})<dist2(mine,{x,y})))BT.sel=BT.sel===mine.id?null:mine.id;
  else if(plan){if(foe)BT.tip=foe.hid&&!b.scout?'ยังไม่รู้ว่ากองนี้คืออะไร ส่งสายสืบเพื่อดู':`กองนี้คือ${uname(foe.t)}`;else if(SEL.length===1){if(y>86&&!solid(b,x,y)){SEL[0].x=x;SEL[0].y=y;save()}else BT.tip='วางได้เฉพาะในเขตสว่างด้านล่าง'}else BT.tip='แตะกองของเราก่อน'}
  else if(SEL.length){if(foe&&b.phase==='fight')for(const u of SEL){u.o='at';u.tg=foe.id}
    else{const cx=SEL.reduce((a,u)=>a+u.x,0)/SEL.length,cy=SEL.reduce((a,u)=>a+u.y,0)/SEL.length;for(const u of SEL){u.o='mv';u.tx=clampN(x+u.x-cx,6,FW-6);u.ty=clampN(y+u.y-cy,6,FH-6)}}save()}
  paintBattle()}
const fillH=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const mood3=u=>u.fl?'กำลังหนี':u.last?'สู้ตาย':u.m>55?'ขวัญดี':u.m>28?'เริ่มหวั่น':'ใกล้หนี';
function paintBattle(){
  const b=S.battle;if(!b||!$('bHead'))return;const bar=(s,c,t)=>{const v=bsum(b,s),m=s?b.foe0:b.me0;return`<div class="bbar"><span>${t} ${Math.round(v)}</span><i><u style="width:${clampN(v/m*100,0,100)}%;background:${c}"></u></i></div>`};
  const plan=b.phase==='plan',U=b.u.filter(u=>u.s===0),sel=U.find(u=>u.id===BT.sel),all=BT.sel==='all';
  fillH($('bHead'),bar(0,'#4f94dc','เรา')+bar(1,'#d9534a','เขา')+`<p class="d">${plan?'รบกันจนฝ่ายหนึ่งไม่เหลือกองที่ยังสู้ กองสุดท้ายจะไม่หนี':`เรายังสู้ ${stand(b,0).length} กอง · เขายังสู้ ${stand(b,1).length} กอง${b.log.length?'<br>'+b.log[0]:''}`}</p>`);
  const ob=(sel&&!sel.fl||all)?`<div class="acts">${['go','left','right','hold','wait'].map(k=>[k,ordT(b,k)]).map(([k,v])=>`<button data-b="ord:${k}" title="${v[1]}" class="${sel&&sel.o===k?'on':''}">${v[0]}</button>`).join('')}</div>`:'';
  const cavN=U.filter(u=>u.t==='cav').length,gunN=U.filter(u=>u.t==='gun').length,fireN=U.filter(u=>u.t==='fire').length;
  const tb=plan&&sel?`<div class="acts">${Object.keys(UT).filter(t=>!!UT[t].sea===!!b.sea).map(t=>{const full=sel.t!==t&&(t==='cav'?cavN>=cavMax():t==='gun'?gunN>=gunMax():t==='fire'?fireN>=2:0);return`<button data-b="type:${t}" class="${sel.t===t?'on':''}" ${full?'disabled':''}>${uname(t)}</button>`}).join('')}</div><p class="d">${b.sea?`${uname('fire')}ได้ไม่เกิน 2 กอง ใช้ได้ครั้งเดียวแล้วหมดไป`:`ม้าได้สูงสุด ${cavMax()} กอง (ทุ่งเลี้ยงสัตว์เพิ่มได้) · ${gunMax()?`${uname('gun')}ได้ ${gunMax()} กอง`:'เครื่องยิงหินต้องวิจัยก่อน'}`}</p>`:'';
  const chips=`<div class="acts chips"><button data-b="sel:all" class="${all?'on':''}">ทุกกอง</button>${U.map(u=>`<button data-b="sel:${u.id}" class="${BT.sel===u.id?'on':''}">${u.id}. ${uname(u.t)}<small>${ordT(b,u.o)[0]} · ${mood3(u)}</small></button>`).join('')}</div>`;
  const T=sel&&TER[ter(b,sel.x,sel.y)],ground=T?` · อยู่บน${T}`:'';
  fillH($('bBody'),(plan?`<h3>1. เลือกรูปขบวน</h3><div class="acts">${Object.entries(FORM).map(([k,v])=>`<button data-b="form:${k}" title="${v[1]}" class="${b.form===k?'on':''}">${v[0]}</button>`).join('')}</div><p class="d">${b.walls?{line:'แบ่งพังสองประตูพร้อมกัน',horns:'แบ่งพังสองประตูพร้อมกัน',wall:'รออยู่นอกกำแพง ไม่พังประตูจนกว่าจะบุก',wedge:'ทุกกองรุมประตูที่ใกล้ที่สุด'}[b.form]||'จัดเอง':b.form?FORM[b.form][1]:'จัดเอง'}</p><h3>2. ปรับทีละกอง</h3>`:`<div class="acts"><button class="go" data-b="play">${BT.play?'หยุดสั่งการ':'รบต่อ'}</button><button data-b="speed">ความเร็ว ${BT.sp}x</button>${b.rally?'<button data-b="rally">ปลุกใจทหาร (ครั้งเดียว)</button>':''}<button data-b="back" class="bad">ถอยทัพ</button></div>`)
   +(plan?'':ob)+chips+(sel||all?`<p class="d">${plan?`${all?'สั่งพร้อมกันทุกกอง':ordT(b,sel.o)[1]+ground+' · แตะเขตสว่างเพื่อย้าย'}`:'<b>แตะศัตรูเพื่อสั่งตี หรือแตะพื้นเพื่อสั่งเดิน</b>'}</p>`:`<p class="d">แตะกองของเราบนสนามหรือในรายการเพื่อ${plan?'ย้าย เปลี่ยนชนิด หรือให้คำสั่ง':'สั่งการ สั่งได้ไม่จำกัดครั้ง หยุดเวลาก่อนก็ได้'}</p>`)+(plan?ob:'')+tb+(BT.tip&&plan?`<p class="truth">${BT.tip}</p>`:'')
   +`<p class="rule">${b.sea?`${uname('gal')}ชนะ${uname('arc')} · ${uname('arc')}ชนะ${uname('fire')} · ${uname('fire')}ชนะ${uname('gal')}<br>ชนจากด้านข้างหรือท้ายแรงกว่า · น้ำตื้นทำให้ช้า${S.era<3?' · ลูกศรมุมบนคือทิศลม':''}`:'หอกชนะม้า · ม้าชนะธนู · ธนูชนะหอก<br>ตีข้างแรงขึ้น 40% ตีหลัง 80% · ม้าพุ่งชนแรงมาก ยกเว้นชนหอกที่ตั้งรับ · เนินยิงไกลและทนขึ้น · ป่ากันลูกธนู'}</p>`
   +(plan?`${b.scout?`<p class="g">สายสืบรายงาน: ${(b.sea?{hold:'เขาจอดรอ เรือเร็วคอยสวน',mix:'ทัพหลักบุก เรือเร็วคอยสวน',hook:'เขาจะส่งเรืออ้อมสองข้าง',go:'เขาจะแล่นตรงเข้ามาทั้งกอง'}:{hold:'เขาตั้งรับ ม้ารอสวน',mix:'ทัพหลักบุก ม้ารอสวน',hook:'เขาจะส่งม้าอ้อมสองข้าง',go:'เขาจะบุกตรงทั้งทัพ'})[b.style]}</p>`:''}<div class="acts"><button class="go" data-b="fight">เริ่มรบ</button>${b.scout?'':`<button data-b="scout" ${S.money<scoutCost()?'disabled':''}>ส่งสายสืบ (${scoutCost()})</button>`}<button data-b="back">${b.kind==='op'?'ยกทัพกลับ':b.sea?'รอสู้บนบก':'กลับไปตั้งรับในเมือง'}</button></div>`:''))}
const shutB=()=>{S.battle=null;clearTimeout(BT.timer);$('modal').hidden=true;$('modal').innerHTML=''};
const BA={
  plan:()=>{readyCom(S.battle);S.battle.phase='plan';BT={...BT,sel:null,play:false,fx:[],mark:[],tip:''};showBattle();save()},
  auto:()=>{const b=S.battle;shutB();if(b.sea)seaAuto(b);else opAuto(b.to,b.n,b.foe0,b.ci);save()},
  stay:()=>{const b=S.battle;shutB();if(b.sea)raidBattle({n:b.fn,str:Math.round(b.foe0),land:1});save()},
  back:()=>{const b=S.battle;endBattle(b,'back');if(b.res.loss||b.res.sunk)showBattle();else BA.done()},
  done:()=>{const b=S.battle;shutB();if(b&&b.sea&&b.kind==='raid'&&b.res.how!=='win')raidBattle({n:b.fn,str:b.res.left,land:1});save();ui()},
  form:f=>{formation(S.battle,f);BT.tip='';paintBattle();save()},
  sel:i=>{const v=i==='all'?'all':+i;BT.sel=BT.sel===v?null:v;BT.tip='';paintBattle()},
  type:t=>{const b=S.battle,u=b.u.find(q=>q.id===BT.sel);if(u){u.t=t;paintBattle();save()}},
  ord:o=>{const b=S.battle,U=b.u.filter(u=>u.s===0&&!u.fl&&(BT.sel==='all'||u.id===BT.sel));if(!U.length)return;if(b.phase==='plan')b.form=null;U.forEach(u=>{u.o=o;u.wp=0;u.th=0});paintBattle();save()},
  scout:()=>{const c=scoutCost();if(S.money<c||S.battle.scout)return;S.money-=c;S.battle.scout=true;paintBattle();save()},
  fight:()=>{const b=S.battle;b.phase='fight';BT.sel=null;BT.play=true;paintBattle();save()},
  play:()=>{BT.play=!BT.play;paintBattle()},
  speed:()=>{BT.sp=BT.sp===1?2:BT.sp===2?4:1;paintBattle()}};
