// เมือง: แผนที่ การวางอาคาร แรงงาน การขนส่ง เวลา และการวาดภาพ
const $=id=>document.getElementById(id);
const N=48,ROUND=270,RAIN=135,KEY='nakhon-full-v1';
const I=(x,y)=>y*N+x,inMap=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const D4=[[0,-1],[1,0],[0,1],[-1,0]];
// ภูมิประเทศ 0 ที่ราบ 1 แม่น้ำ 2 ป่า 3 ที่ลุ่ม 4 เนิน / พื้น 1 ถนน 2 คลอง 3 กำแพง 4 ประตู 5 สะพาน 6 ประตูบนสะพาน 7 ประตูน้ำ
const B={
 road:{n:'ถนน',s:1,$:2,w:0,line:1,g:1,d:'ทุกอาคารต้องมีถนนเชื่อมถึงวัง ลากเพื่อวางเป็นแนว'},
 canal:{n:'คลอง',s:1,$:5,w:0,line:1,g:2,d:'ต้องต่อจากแม่น้ำหรือบาราย ให้น้ำแก่นาในระยะ 2 ช่อง ถ้ามีน้ำจะทำให้ผู้บุกรุกข้ามช้ามาก'},
 bridge:{n:'สะพาน',s:1,$:12,w:3,line:1,g:5,d:'ลากข้ามคลองหรือแม่น้ำ คนข้ามได้ ผู้บุกรุกก็ข้ามได้ วางกำแพงทับเพื่อทำประตู'},
 house:{n:'บ้าน',s:2,$:20,w:10,d:'อยู่ได้ 8 คนในยุคแรก และมากขึ้นทุกยุค ควรใกล้น้ำ ตลาด และที่ทำงาน'},
 farm:{n:'นา',s:3,$:25,w:0,need:6,d:'ต้องมีน้ำ ที่ลุ่มได้ข้าวเพิ่ม แต่ติดแม่น้ำเสี่ยงน้ำท่วม'},
 granary:{n:'ฉางข้าว',s:2,$:50,w:30,need:2,cap:300,d:'เก็บข้าว 300 ถัง ควรอยู่ในกำแพง'},
 market:{n:'ตลาด',s:2,$:70,w:20,need:3,cap:60,d:'แจกข้าวให้บ้านในระยะ 14 ช่อง เพิ่มภาษี และซื้อไม้ได้'},
 lumber:{n:'โรงไม้',s:2,$:35,w:0,need:4,d:'ต้องมีป่าใกล้ๆ ยิ่งมากยิ่งได้ไม้'},
 temple:{n:'ศาสนสถาน',s:3,$:180,w:40,need:5,d:'เพิ่มความสุขในระยะ 12 ช่อง สร้างบนเนินได้และไกลขึ้น'},
 hospital:{n:'โรงหมอ',s:2,$:110,w:30,need:3,d:'กันโรคในระยะ 12 ช่อง'},
 barracks:{n:'ค่ายทหาร',s:3,$:140,w:40,need:10,df:0,d:'คนงานเป็นทหาร บ้านที่ใกล้เกิน 4 ช่องจะกลัว'},
 baray:{n:'บาราย',s:4,$:150,w:0,d:'อ่างเก็บน้ำ ยังมีน้ำให้คลองในปีแล้ง'},
 wall:{n:'กำแพง',s:1,$:7,w:0,line:1,g:3,d:'ล้อมให้ครบรอบ ใช้แม่น้ำเป็นแนวได้ วางทับถนนหรือสะพานเป็นประตู ทับคลองเป็นประตูน้ำ'},
 palace:{n:'วัง',s:4,cap:250,d:'ศูนย์กลางเมือง เก็บและแจกข้าวได้เล็กน้อย'},
 estate:{n:'คฤหาสน์ขุนนาง',s:3,d:'ที่ดินของขุนนาง คุณรื้อไม่ได้'}
};
Object.assign(B,MORE,ZT);for(const t in CATOF)B[t].c=CATOF[t];
const TOOLS=['road','pave','zh','zt','zf','zx',...Object.keys(B).filter(t=>!['palace','estate','road'].includes(t)&&!ZT[t])];
const WORK=['granary','market','farm','herd','lumber','mine','hospital','barracks','workshop','power','reactorb','port','yard','inn','joy','arena','craft','craft2','school','temple','factory','fort','bank','university','lab','station','supply','armory','airfield','silo'];
const hcap=()=>HCAP[S.era],capOf=b=>B[b.type].cap*(1+S.era*(b.type==='market'?.8:.6));
// เมืองหนึ่งเมืองรับคนได้จำกัดตามความรู้ของยุค
const crowdB0=()=>Math.round([170,240,330,460,640,880][S.era]*(1+M('growth'))+provs(S.civ).length*12),crowdBase=()=>crowdB0()+mgCap(S.at||S.home),crowdCap=()=>crowdBase()+lvCap();
const price=t=>Math.round((B[t].$||0)*(1+S.infl)*landK());
const lock=t=>{const d=B[t];if(S.free[t]>0)return'';if(d.e&&S.era<d.e)return`เปิดในยุคที่ ${d.e+1}`;if(d.t&&!S.tech[d.t])return`ต้องมีเทคโนโลยี${TECH[d.t].n}`;if(t==='silo'&&S.noBomb)return'คุณสัญญาแล้วว่าจะไม่สร้าง';return''};
let S,dirty=true,tool=null,flip=false,sel=null,hover=null,drag=null,cam={x:0,y:0},Z=2,dist={},net={},sicks=0,camInit=false;

function newGame(civ='khmer',goal='free',hard=0){
  const c=NAT[civ];
  S={v:2,civ,goal,hard,rd:{},cul:{},home:HOME[civ],id:1,money:520,wood:170,iron:30,goods:0,clock:0,round:0,era:0,total:0,speed:1,mood:0,hap:60,taxL:1,stab:70,infl:0,debt:0,euro:0,exp:0,inc:0,
    ration:1,missing:0,corrupt:Math.random()<.4,leak:.06,nextDry:false,free:{},flags:{},done:{},plan:{},pow:[20,20,20,20,20],reg:c.reg,regAt:0,trans:null,council:null,over:false,log:[],
    ruler:null,heirs:[],heirSel:-1,past:[],gens:0,falls:0,vassal:null,mem:[],queue:[],evq:[],evt:null,evd:{},used:{},rise:{},tech:{},rp:0,res:null,bombD:0,nukes:0,cnt:{},mods:{},ppl:[],gl:{},env:2,min:{}};
  fixS();for(const k in MIN)S.min[k]=newMin(k);S.leak=S.corrupt?.2:.06;
  S.ruler=newRuler(c.ruler,26+Math.random()*14);const h=newKid();h.age=4+Math.random()*8;S.heirs.push(h);
  S.ppl=Object.keys(LINE).map(r=>newPerson(r));
  initWorld();calcMods();newMapFor();civLook();startRound();
  note(`ยินดีต้อนรับสู่${c.n} เริ่มจากรายการทางซ้ายได้เลย`);
}
// ชื่ออาคารและภาพปุ่มเปลี่ยนตามวัฒนธรรม
function civLook(){B.temple.n={khmer:'ปราสาท',east:'วัด',sea:'เจดีย์',india:'เทวสถาน',islam:'มัสยิด',steppe:'อาราม'}[styleNow()];mineLook();wareLook();arLook();B.palace.n=!atHome()?'จวนเจ้าเมือง':styleNow()==='steppe'?'กระโจมข่าน':'วัง';buildTools()}
function put(type,x,y,fl){const b={id:S.id++,type,x,y,f:fl?1:0,stock:0,pop:0,wk:0,eff:0,from:[],hunger:0,hap:60,on:false,flood:0,lvl:type==='baray'?.3:0};S.b.push(b);
  for(let i=0;i<B[type].s;i++)for(let j=0;j<B[type].s;j++){const k=I(x+i,y+j);if(S.T[k]===2){S.T[k]=0;S.wood+=1}}dirty=true;return b}
const cells=b=>{const r=[],s=B[b.type].s;for(let i=0;i<s;i++)for(let j=0;j<s;j++)r.push(I(b.x+i,b.y+j));return r};
const popNow=()=>S.b.reduce((a,b)=>a+b.pop,0)+S.homeless;
const store=b=>b.type==='granary'||b.type==='palace';const drop=b=>{S.b=S.b.filter(q=>q!==b);dirty=true};
const realFood=()=>S.b.reduce((a,b)=>a+(store(b)?b.stock:0),0);
const addFood=n=>addTo(S.b,n);function addTo(l,n){let left=Math.abs(n);for(const b of l)if(store(b)&&left>0){const k=n>0?Math.min(left,Math.max(0,capOf(b)-b.stock)):Math.min(left,b.stock);b.stock+=n>0?k:-k;left-=k}return Math.abs(n)-left}
function killPop(n){const L=[S.b,...parked().map(t=>t.b)].filter(l=>popL(l)),W=L.map(popL),A=W.reduce((a,b)=>a+b,0);n=Math.min(Math.round(n),A);let left=n;L.forEach((l,i)=>{const k=i===L.length-1?left:Math.min(left,Math.round(n*W[i]/A));killIn(l,k);left-=k})}
function killIn(l,n){const hs=l.filter(b=>b.pop>0).sort((a,b)=>a.hap-b.hap);for(const h of hs){const k=Math.min(n,h.pop);h.pop-=k;n-=k;if(!n)break}}
const cdist=(a,b)=>{const sa=B[a.type].s/2,sb=B[b.type].s/2;return Math.max(Math.abs(a.x+sa-b.x-sb)-sa-sb,Math.abs(a.y+sa-b.y-sb)-sa-sb)};
const soldiers=()=>homeSol();
function grant(type,min,max){
  const s=B[type].s;let best=null,bd=1e9;
  for(let x=1;x<N-s;x++)for(let y=1;y<N-s;y++){const d=Math.hypot(x+s/2-26,y+s/2-23);if(d<min||d>max||d>=bd)continue;
    if(!canPlace(type,x,y,true).ok)continue;
    if(!adj(x,y,s).some(isRoad)&&min<10)continue;best=[x,y];bd=d}
  if(best){put(type,...best);note(`${B[type].n}ขึ้นใหม่ในเมืองแล้ว`)}else note(`ไม่มีที่ว่างพอสำหรับ${B[type].n}`,'bad');
}
function adj(x,y,s){const r=[];for(let i=0;i<s;i++)for(const[a,b]of[[x+i,y-1],[x+i,y+s],[x-1,y+i],[x+s,y+i]])if(inMap(a,b))r.push(I(a,b));return r}
const isRoad=k=>S.G[k]===1||(S.G[k]>=4&&S.G[k]<7);
const wetG=k=>S.G[k]===2||(S.G[k]>=5&&S.T[k]!==1); // คลอง รวมคลองที่ไหลใต้สะพาน
const under=(v,k)=>v===7?2:v===4?1:v===6?5:v===5?(S.T[k]===1?0:2):0; // รื้อชั้นบนแล้วเหลืออะไร
// ถนนที่ลากลงน้ำเป็นสะพาน สะพานที่ลากบนบกเป็นถนน คลองที่ขุดผ่านถนนทำให้ถนนตรงนั้นเป็นสะพาน
function eff(type,x,y){if(!inMap(x,y))return type;const k=I(x,y);
  if(type==='road'||type==='bridge')return S.T[k]===1||wetG(k)?'bridge':'road';
  return type==='canal'&&S.G[k]===1?'bridge':type}
// คันนา: ช่องริมของนาเดินได้ แต่ใช้ไปนาและกลับจากนาเท่านั้น ไม่ใช่ทางลัดของคนอื่น
const fld=k=>net.fld&&net.fld[k];
// fm: 0 เฉพาะถนน 1 ปลายทางรับของจากนา 2 ปลายทางคือนา (d คือระยะจากปลายทางออกไป)
const canStep=(k,m,fm)=>isRoad(m)?isRoad(k)||fm===2:fm>0&&!!fld(m)&&(!!fld(k)||fm===1);
function bfs(starts,fm=0){const d=new Int16Array(N*N).fill(-1),q=[];for(const k of starts)if((isRoad(k)||fm&&fld(k))&&d[k]<0){d[k]=0;q.push(k)}
  for(let h=0;h<q.length;h++){const k=q[h],x=k%N,y=k/N|0;for(const[a,b]of D4)if(inMap(x+a,y+b)){const m=I(x+a,y+b);if(d[m]<0&&canStep(k,m,fm)){d[m]=d[k]+1;q.push(m)}}}return d}
// แนวที่ผู้บุกรุกผ่านไม่ได้: แม่น้ำ กำแพง และประตู
const barrier=k=>S.G[k]!==5&&(S.T[k]===1||S.G[k]>=3);
// คลองที่มีน้ำข้ามได้ แต่ช้ากว่าเดินบนบก 10 เท่า
const WADE=10,wade=k=>S.G[k]===2&&(net.bar[k]||(net.river[k]&&!S.dryNow))?WADE:1;
const secs=w=>{let n=Math.max(0,-w.p);for(let i=Math.max(0,Math.floor(w.p));i<w.path.length-1;i++)n+=wade(w.path[i]);return n/w.sp};
const delay=w=>w.path.slice(Math.max(0,Math.floor(w.p)),-1).reduce((n,k)=>n+wade(k)-1,0)/w.sp;
// คำนวณเครือข่ายใหม่ทุกครั้งที่ผังเมืองเปลี่ยน
function recalc(){
  netV++;net={occ:new Int32Array(N*N),river:new Uint8Array(N*N),bar:new Uint8Array(N*N),n2:new Uint8Array(N*N),b2:new Uint8Array(N*N),r1:new Uint8Array(N*N),n5:new Uint8Array(N*N),out:new Uint8Array(N*N)};
  net.fld=new Uint8Array(N*N);for(const b of S.b)cells(b).forEach(k=>{net.occ[k]=b.id;if(b.type==='farm'){const i=k%N-b.x,j=(k/N|0)-b.y;if(i!==1||j!==1)net.fld[k]=1+i+j*3}});
  const flow=(arr,st)=>{const q=[...st];for(let h=0;h<q.length;h++){const k=q[h],x=k%N,y=k/N|0;for(const[a,b]of D4)if(inMap(x+a,y+b)){const m=I(x+a,y+b);if(wetG(m)&&!arr[m]){arr[m]=1;q.push(m)}}}};
  const riv=[],bar=[];S.T.forEach((t,k)=>{if(t===1)riv.push(k)});
  for(const b of S.b)if(b.type==='baray')bar.push(...cells(b));
  flow(net.river,riv);flow(net.bar,bar);
  const paint=(arr,k,r)=>{const x=k%N,y=k/N|0;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(inMap(x+i,y+j))arr[I(x+i,y+j)]=1};
  for(const k of riv){paint(net.r1,k,1);paint(net.n2,k,2);paint(net.n5,k,5)}
  for(const k of bar){paint(net.b2,k,2);paint(net.n5,k,5)}
  for(let k=0;k<N*N;k++){if(net.river[k]){paint(net.n2,k,2);paint(net.n5,k,5)}if(net.bar[k]){paint(net.b2,k,2);paint(net.n5,k,5)}}
  const q=[];for(let i=0;i<N;i++)for(const k of[I(i,0),I(i,N-1),I(0,i),I(N-1,i)])if(!net.out[k]&&!barrier(k)){net.out[k]=1;q.push(k)}
  for(let h=0;h<q.length;h++){const x=q[h]%N,y=q[h]/N|0;for(const[a,b]of D4)if(inMap(x+a,y+b)){const m=I(x+a,y+b);if(!net.out[m]&&!barrier(m)){net.out[m]=1;q.push(m)}}}
  dist={};const pal=S.b.find(b=>b.type==='palace');const reach=net.pal=bfs(adj(pal.x,pal.y,4)),rf=net.rf=new Int16Array(N*N).fill(-1);{const q=[];reach.forEach((v,k)=>{if(v>=0)q.push(k)});bfs(q,1).forEach((v,k)=>{if(v>=0)rf[k]=v})}
  for(const b of S.b){b.on=b===pal||adj(b.x,b.y,B[b.type].s).some(k=>(b.type==='farm'?rf:reach)[k]>=0);if(b.on&&b.type!=='house'&&!B[b.type].deco)dist[b.id]=bfs(adj(b.x,b.y,B[b.type].s),b.type==='farm'?2:1)}
  for(const h of S.b)if(h.type==='house')h.sup=S.b.filter(m=>(m.type==='market'||m===pal)&&h.on&&m.on).map(m=>[m.id,dTo(h,m),cdist(h,m)]).filter(a=>a[1]>=0&&(a[1]<=24||a[2]<=14)).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
  assign();traffic();reroute();if(!auQ)drawGround();viewT=0;dirty=false;
}
const byId=id=>S.b.find(b=>b.id===id);
function dTo(a,to){const d=dist[to.id];if(!d)return-1;let m=-1;for(const k of adj(a.x,a.y,B[a.type].s))if(d[k]>=0&&(a.type==='farm'||isRoad(k))&&(m<0||d[k]<m))m=d[k];return m}
function path(a,to){const d=dist[to.id];if(!d)return null;let c=-1;const fm=to.type==='farm'?2:1;for(const k of adj(a.x,a.y,B[a.type].s))if(d[k]>=0&&(a.type==='farm'||isRoad(k))&&(c<0||d[k]<d[c]))c=k;if(c<0)return null;
  const p=[c];while(d[c]>0){const x=c%N,y=c/N|0;let nx=-1;for(const[i,j]of D4)if(inMap(x+i,y+j)&&d[I(x+i,y+j)]===d[c]-1&&canStep(I(x+i,y+j),c,fm)){nx=I(x+i,y+j);break}if(nx<0)break;c=nx;p.push(c)}return p}
const ONE=['granary','market','hospital','temple']; // มีคน 1 คนก็เปิดให้บริการเต็มที่
// ทำไมคนไม่เพิ่ม ทั้งที่บ้านยังว่าง
const empties=()=>S.b.reduce((a,b)=>a+(b.type==='house'&&b.on?Math.max(0,hc(b)-b.pop):0),0);
function popWhy(){const e=empties(),n=popNow();if(e<8)return{why:'บ้านเต็มแล้ว คนใหม่ไม่มีที่อยู่',fix:'สร้างบ้านเพิ่ม หรือพักงานอาคารที่ไม่จำเป็น'};
  const a=`บ้านยังว่าง ${e} ที่ `;
  if(realFood()<=n*.5)return{why:a+'แต่คนไม่ย้ายมาเพราะข้าวไม่พอ',fix:foodFix()};
  if(S.hap<=45)return{why:a+'แต่คนไม่ย้ายมาเพราะความสุขต่ำ',fix:'เพิ่มความสุขให้เกิน 45 ก่อน'};
  if(n>crowdCap()*.85)return{why:a+`แต่ยุคนี้เมืองรับคนได้ราว ${crowdCap()} คน`,fix:provs(S.civ).length>1?'ขยายไปสร้างเมืองใหม่ในดินแดนอื่น (ปุ่มเมือง) หรือพักงานที่ไม่จำเป็น':'ไม่ต้องสร้างบ้านเพิ่ม ให้พักงานที่ไม่จำเป็น หรือยึดดินแดนเพิ่มแล้วไปสร้างเมืองที่นั่น'};
  return{why:a+'คนกำลังทยอยย้ายเข้ามา',fix:'ไม่ต้องสร้างบ้านเพิ่ม รอสักพัก หรือพักงานที่ไม่จำเป็น'}}
function foodFix(){const f=S.b.filter(b=>b.type==='farm'&&!b.off);
  if(S.dryNow)return'สร้างบารายต่อกับคลองที่ผ่านนา';
  if(f.some(b=>waterOf(b)<.8))return'ลากคลองให้นาเดิมก่อน นาที่มีน้ำได้ข้าวมากกว่าหลายเท่า';
  if(f.some(b=>b.wk<B.farm.need))return'นามีคนไม่ครบ พักงานที่ไม่จำเป็น ไม่ต้องสร้างนาเพิ่ม';return'สร้างนาเพิ่มในที่ที่มีน้ำ'}
function assign(){
  // ทบเศษข้ามบ้าน ไม่อย่างนั้นบ้านที่คนน้อยจะเสียแรงงานไปเปล่าๆ
  const hs=S.b.filter(b=>b.type==='house'&&b.on);let carry=0;hs.forEach(h=>{carry+=h.pop*wfrac(h);h.fr=Math.min(h.pop,Math.floor(carry+1e-9));carry-=h.fr});
  const rail=S.b.some(b=>b.type==='station'&&b.on),J=S.b.filter(b=>B[b.type].need);for(const w of J){w.wk=0;w.from=[];w.eff=0}
  const fill=(w,goal)=>{if(!w.on||w.off||w.wk>=goal)return;const need=B[w.type].need;
    const c=hs.filter(h=>h.fr>0).map(h=>[h,dTo(h,w)]).filter(a=>a[1]>=0).sort((a,b)=>a[1]-b[1]);
    for(const[h,d]of c){const k=Math.min(h.fr,goal-w.wk);if(k<=0)break;h.fr-=k;w.wk+=k;w.eff+=k*(d<=12||rail?1:Math.max(.4,1-(d-12)*.03))/need;if(!w.from.includes(h.id))w.from.push(h.id)}};
  const go=(types,one)=>{for(const t of types)for(const w of J)if(w.type===t)fill(w,one?1:B[t].need)};
  // ลำดับ: ที่ผู้เล่นเลือก > ฉาง ตลาด หมอ แห่งละ 1 คน > นา > งานอื่น > เติมที่เหลือให้ครบ
  for(const w of J)if(w.pri)fill(w,B[w.type].need);
  go(['granary','market','hospital'],1);go(['farm','herd']);go(['temple'],1);go(WORK.filter(t=>!ONE.includes(t)));go(ONE);
  for(const w of J)if(w.jam)w.eff*=1-w.jam;
  S.idle=hs.reduce((a,h)=>a+h.fr,0);S.cnt={};for(const b of S.b)if(b.on&&(!B[b.type].need||b.wk))S.cnt[b.type]=(S.cnt[b.type]||0)+1;for(const t of parked())for(const k in t.sm.cnt)if(t.sm.cnt[k])S.cnt[k]=(S.cnt[k]||0)+t.sm.cnt[k];S.nukes=cnt('silo');
}
function waterOf(b){const c=cells(b),any=a=>c.some(k=>a[k]),rain=S.clock<RAIN,dry=S.dryNow;
  const bar=any(net.b2)&&S.b.some(q=>q.type==='baray'&&q.lvl>.05);
  if(dry)return bar?.9:any(net.r1)?.45:.05;
  if(any(net.n2)||bar)return 1;return rain?.45:.05}
const fert=b=>({steppe:.7,desert:.75}[bioNow()]||1)+.3*cells(b).filter(k=>S.T[k]===3).length/9;
const pasture=b=>{let n=0;for(let x=b.x-2;x<b.x+5;x++)for(let y=b.y-2;y<b.y+5;y++)if(inMap(x,y)){const k=I(x,y);if(S.T[k]!==1&&S.T[k]!==2&&!S.G[k]&&(!net.occ[k]||net.occ[k]===b.id))n++}return Math.min(1,n/38)};
const nearT=(b,t,r)=>{const s=B[b.type].s;for(let x=b.x-r;x<b.x+s+r;x++)for(let y=b.y-r;y<b.y+s+r;y++)if(inMap(x,y)&&S.T[I(x,y)]===t)return true;return false};
const DIRTY=['mine','factory','power'];
const smog=h=>!S.tech.clean&&S.b.some(q=>DIRTY.includes(q.type)&&q.wk&&(cdist(h,q)<=5||(q.type==='factory'&&h.wet&&q.y<h.y&&cells(q).some(k=>net.n5[k]))));
const near=(b,t,r)=>S.b.some(q=>q.type===t&&q.on&&(t==='baray'||q.wk>0)&&cdist(b,q)<=(t==='temple'&&cells(q).some(k=>S.T[k]===4)?r+6:r));
const forest=b=>{let n=0;for(let x=b.x-4;x<b.x+6;x++)for(let y=b.y-4;y<b.y+6;y++)if(inMap(x,y)&&S.T[I(x,y)]===2)n++;return n};

// โรค: บ้านป่วยก่อน มีเวลาให้รักษา ถ้าไม่ทันจึงมีคนตาย
const ILL=45,ILLWHY={rare:['โรคหายากที่มากับแขกโรงเตี๊ยม','โรงหมอธรรมดารักษาไม่หาย ต้องปิดโรงเตี๊ยมทุกแห่งหรือจ้างหมอจากแดนไกล'],smog:['ควันและฝุ่นจากโรงงาน เหมือง หรือโรงไฟฟ้า','สร้างโรงหมอในระยะ 12 ช่อง หรือย้ายบ้านให้พ้นควัน'],far:['บ้านไกลน้ำสะอาด','สร้างโรงหมอในระยะ 12 ช่อง ลากคลองมาใกล้บ้าน หรือย้ายบ้านไปใกล้น้ำ'],fever:['ไข้ระบาดในย่านบ้านเรือน','สร้างโรงหมอในระยะ 12 ช่อง']};
function zone(b){const p=S.b.find(q=>q.type==='palace');if(!p)return'ในเมือง';const c=q=>B[q.type].s/2,dx=b.x+c(b)-p.x-c(p),dy=b.y+c(b)-p.y-c(p),h=dx-dy,v=(dx+dy)/2;return Math.abs(h)>Math.abs(v)*2?(h>0?'ด้านขวาของวัง':'ด้านซ้ายของวัง'):v>0?'ด้านล่างของวัง':'ด้านบนของวัง'}
function fallIll(h){h.ill=ILL;h.illC=h.smog?'smog':h.wet?'fever':'far';h.illN=Math.min(h.pop,2+(Math.random()*3|0));once('sick'+(S.clock/60|0)+zone(h),`บ้าน${zone(h)}มีคนป่วย เพราะ${ILLWHY[h.illC][0]}`,'bad')}
const curing=h=>h.illC==='rare'?!!S.rmed||!S.rare:h.doc||(h.illC==='smog'&&!h.smog)||(h.illC==='far'&&h.wet);
function illTick(h,dt){const c=curing(h);h.ill-=dt*(c?4:1);if(!h.pop){h.ill=0;return}if(h.ill>0)return;h.ill=0;if(c)once('well'+(S.clock/20|0),`คนป่วย${zone(h)}หายดีแล้ว`,'good');else{const d=Math.min(2,h.pop);h.pop-=d;note(`คนในบ้าน${zone(h)}ตายเพราะโรค ${d} คน`,'bad')}}

let acc=0,spawnT=0,saveT=0;
const income=()=>incParts().reduce((a,x)=>a+x[1],0);
function step(dt){
  S.clock+=dt;S.total+=dt;const rain=S.clock<RAIN&&!S.dryNow,dn=!!S.plan.drought&&!S.over,E=1+S.era;if(dn!==!!S.dryNow){S.dryNow=dn;dirty=true}
  if(dirty)recalc();
  acc+=dt;if(acc>1){slow(acc);acc=0}
  const pw=S.cnt.reactorb?1.6:S.cnt.power?1.3:1,fm=Math.max(.2,1+M('food'));
  for(const b of S.b){
    if(b.flood>0)b.flood-=dt;
    if((b.type==='farm'||b.type==='herd')&&b.on&&b.flood<=0){b.stock=Math.min(40*E,b.stock+farmRate(b,rain)*fm*dt);
      if(b.stock>=12*(1+S.era*.5)){const g=S.b.filter(q=>store(q)&&q.on&&(q.type==='palace'||q.wk>0)&&q.stock<capOf(q)-5).map(q=>[q,dTo(b,q)]).filter(a=>a[1]>=0).sort((a,c)=>a[1]-c[1])[0];
        if(g){send(b,g[0],'carry',b.stock,'in');b.stock=0}}}
    if(b.type==='lumber'&&b.on)S.wood+=.42*resB('lumber')*b.eff*Math.min(1,forest(b)/14)*(1+M('wood'))*dt;
    if(b.type==='mine'&&b.on)S.iron+=.14*resB('mine')*b.eff*(1+M('iron'))*dt;
    if(b.type==='workshop'&&b.on)S.goods+=.12*b.eff*(1+M('goods'))*dt;
    if(b.type==='factory'&&b.on)S.goods+=.6*b.eff*(1+M('goods'))*pw*coalK()*dt;
    if(b.type==='market'&&b.on&&b.wk&&b.stock<30*E&&!S.walk.some(w=>w.to===b.id&&w.job==='mk')){const g=S.b.filter(q=>store(q)&&q.on&&q.stock>8).map(q=>[q,dTo(q,b)]).filter(a=>a[1]>=0).sort((a,c)=>a[1]-c[1])[0];
      if(g){const k=Math.min(25*E,g[0].stock);if(send(g[0],b,'carry',k,'mk'))g[0].stock-=k}}
    if(b.type==='baray'){const linked=adj(b.x,b.y,4).some(k=>net.river[k]||S.T[k]===1);b.lvl=Math.max(0,Math.min(1,b.lvl+dt*(S.dryNow?-.0025:rain?(linked?.02:.008):-.001)))}
    if(b.type==='house'&&b.pop){const need=b.pop*.02*dt*S.ration*hm('food');let ok=false;for(const id of b.sup||[]){const m=byId(id);if(m&&m.stock>=need){m.stock-=need;ok=true;break}}b.hunger=ok?Math.max(0,b.hunger-dt*3):b.hunger+dt}
  }
  const pop=popAll();S.goods=Math.max(0,S.goods-(pop*.0012+luxTax()*.25)*dt);
  if(S.goods>150&&S.cnt.market){const k=S.goods-150;S.goods=150;S.money+=exportPay(k,dt)}
  S.money=Math.max(0,S.money+S.inc*dt);
  spawnT+=dt;if(spawnT>.55){spawnT=0;commuter()}
  for(const w of S.walk){w.p+=dt*w.sp/(w.kind==='raid'&&w.p>=0?wade(w.path[Math.floor(w.p)]):1);if(w.p>=w.path.length-1){w.end=1;arrive(w)}}
  S.walk=S.walk.filter(w=>!w.end);
  if(!S.over){events();opsTick(dt)}sciTick(dt);
  if(S.clock>=ROUND){if(!S.over)openCouncil();else S.clock=0}
}
function send(a,b,kind,goods,job){const p=path(a,b);if(!p)return false;S.walk.push(pickRide({path:p,p:0,sp:1.5,kind,goods,to:b.id,job,own:a.own&&a.type==='farm'?1:0,c:'#b98d52'}));return true}
function arrive(w){const b=byId(w.to);if(w.kind==='raid')return raidHit(w);if(!w.goods||!b)return;
  if(w.job==='in'){const lost=w.goods*Math.max(0,S.leak*[1.8,1,.6][bd(2)]);if(w.own)w.goods*=.85;S.missing+=lost;b.stock=Math.min(capOf(b),b.stock+w.goods-lost)}else b.stock=Math.min(capOf(b),b.stock+w.goods)}
const CL=['#d96f58','#5f9fb0','#e0b050','#8b6ca0','#e8e0c8','#6f9f5f','#d8829c'];
const ROLE={farm:'ชาวนา',herd:'ชาวนา',market:'แม่ค้า',workshop:'ช่าง',lumber:'ช่าง',factory:'ช่าง',mine:'ช่าง',barracks:'ทหาร',school:'นักเรียน',university:'นักเรียน',lab:'นักเรียน'};
function commuter(){if(S.walk.length>150)return;const ws=S.b.filter(b=>b.from&&b.from.length);if(!ws.length)return;
  for(let i=0;i<1+popNow()/45;i++){const w=ws[Math.random()*ws.length|0],h=byId(w.from[Math.random()*w.from.length|0]);if(!h)continue;const p=path(h,w);if(!p||p.length<2)continue;if(Math.random()<.5)p.reverse();
    const rl=ROLE[w.type],nm=rl&&!S.walk.some(q=>q.nm===rl)?rl:undefined;
    S.walk.push(pickRide({path:p,p:0,sp:nm?.8:1+Math.random()*.6,kind:w.type==='barracks'?'soldier':'walk',c:w.type==='barracks'?'#b6403c':nm?'#f0c35a':CL[Math.random()*CL.length|0],nm}))}}
function slow(dt){
  assign();S.trT=(S.trT||0)+dt;if(S.trT>6){S.trT=0;traffic()}zoneTick(dt);S.mood=Math.max(-40,Math.min(40,S.mood*Math.pow(.994,dt)));S.inc=income();if(!S.over)brokeTick(dt);let sum=0,n=0;
  const hs=S.b.filter(b=>b.type==='house'),sick=Math.max(.15,1-Math.min(.85,M('health')))*[1.6,1,.7][bd(1)],war=Object.values(S.nat).some(o=>o.war&&!o.dead);
  const all=M('happy')+[-6,0,4][bd(1)]+[5,0,-8][S.taxL]+(S.goods>1?6:0)-S.infl*35-(war?3:0)-S.era*2+S.mood-(S.homeless>0?4:0)+lordHap(S.at)+hm('hap');
  const inns=S.b.filter(b=>b.type==='inn'),ars=S.b.filter(b=>b.type==='arena');const deco=S.b.filter(b=>B[b.type].deco);for(const h of hs){h.nice=decoAt(h,deco);const wet=cells(h).some(k=>net.n5[k]);h.wet=wet;h.fear=S.b.some(q=>q.type==='barracks'&&cdist(h,q)<4);h.god=near(h,'temple',12);h.doc=near(h,'hospital',12);h.shop=near(h,'market',12);h.edu=EDU.some(t=>near(h,t,14));h.smog=smog(h);
    const t=45+(h.hunger>8?-35:14)+(wet?7:-10)+(h.god?12:0)+(h.shop?6:0)+(h.doc?5:0)+h.nice+innAt(h,inns)+arAt(h,ars)-(h.fear?12:0)-(h.smog?10:0)-(h.ill>0?6:0)+all;
    h.hap+=(Math.max(0,Math.min(100,t))-h.hap)*Math.min(1,dt*.08);sum+=h.hap*h.pop;n+=h.pop;
    if(h.hunger>25&&Math.random()<dt/14&&h.pop){h.pop--;once('starve','มีคนอดตาย ดูว่าบ้านไหนอยู่ไกลตลาดหรือฉางหมดข้าว','bad')}
    if(h.hap<24&&Math.random()<dt/8&&h.pop){h.pop--;once('leave','ชาวเมืองเริ่มเก็บของย้ายออก','bad')}
    lvTick(h,dt);
    if(h.ill>0)illTick(h,dt);else if(!h.doc&&h.pop>5&&Math.random()<dt*sick*((wet?.0004:.004)+(h.smog?.004:0)))fallIll(h)}
  {let a=sum,k=n;for(const t of parked()){const q=popT(t);a+=t.sm.hap*q;k+=q}S.hap=k?a/k:0}townTick(dt);folkTick();wareTick(dt);garTick(dt);auTick(dt);
  const room=hs.filter(h=>h.on&&h.pop<hc(h)),k0=1+Math.floor(n/300),crowd=Math.max(0,1-n/crowdCap());
  if(room.length){const h=room[Math.random()*room.length|0];if(S.homeless>0){const k=Math.min(3*k0,S.homeless,hc(h)-h.pop);h.pop+=k;S.homeless-=k}
    else if(S.hap>45&&realFood()>popNow()*.5&&Math.random()<dt*(S.hap/170)*(1+M('growth'))*Math.min(1,crowd*2))h.pop=Math.min(hc(h),h.pop+k0)}
  else if(S.homeless>0&&Math.random()<dt/12){S.homeless--;once('gone','คนไร้บ้านบางส่วนเดินทางต่อไปเมืองอื่น','bad')}
  for(const p of provs(S.civ))if(!built(p)){const r=PROV[p][4];if(r==='food')addFood(.12*dt*(1+S.era*.5));if(r==='iron')S.iron+=.03*dt*(1+S.era*.3);if(r==='wood')S.wood+=.06*dt}
  if(S.vassal&&(!alive(S.vassal)||S.nat[S.vassal].war||S.nat[S.vassal].pow<myPow()*.8)){S.vassal=null;note('คุณเลิกส่งบรรณาการแล้ว บ้านเมืองเป็นอิสระอีกครั้ง','good')}
  if(!S.over){if(popAll()<=0)ending('empty');else if(S.stab<=0&&!S.evt)fall()}
}
const once=(k,t,c)=>{if(!S.done[k]){S.done[k]=1;note(t,c)}};
function events(){
  const c=S.clock,P=S.plan,early=S.cnt.tower?25:0;
  if(P.flood&&c>55&&!S.done.flood){S.done.flood=1;let n=0;for(const b of S.b)if((b.type==='farm'||b.type==='house')&&cells(b).some(k=>net.r1[k])){n++;b.flood=45;b.stock=0;if(b.type==='house')b.pop=Math.max(0,b.pop-2)}
    note(n?`แม่น้ำเอ่อ ท่วมนาและบ้านริมน้ำ ${n} แห่ง`:'แม่น้ำเอ่อล้นตลิ่ง แต่ไม่มีอะไรของคุณติดริมน้ำ',n?'bad':'good')}
  if(P.drought&&c>3&&!S.done.dry){S.done.dry=1;note('ฝนไม่มา คลองจากแม่น้ำแห้ง มีแต่นาที่ต่อกับบารายที่ยังเขียว','bad')}
  if(P.inc&&c>P.inc){P.inc=0;if(!raiders()&&!raidOn()&&!S.over)pickInc()}
  if(P.raid&&c>85-early&&!S.done.warn){S.done.warn=1;note(`หน่วยสอดแนมเห็น${P.raid.n} กำลังราว ${P.raid.str} มุ่งหน้ามาทางตะวันออก`,'bad')}
  if(P.raid&&c>116&&!S.done.raid&&!atHome())homeAgain('ผู้บุกรุกมาถึงเมืองหลวงแล้ว คุณรีบกลับมา');
  if(P.raid&&c>120&&!S.done.raid){S.done.raid=1;raid(P.raid)}
}
const walled=b=>!cells(b).some(k=>net.out[k]);
// หาทางเดินจริงไปหาเป้าหมาย ถ้าไม่มีทางเข้า จะได้ทางไปจุดนอกแนวป้องกันที่ใกล้ที่สุดแทน
function route(from,t){
  // เลือกทางที่ใช้เวลาน้อยที่สุด: อ้อมไปสะพานหรือลุยคลอง
  const prev=new Int32Array(N*N).fill(-2),cost=new Float64Array(N*N).fill(1e9),done=new Uint8Array(N*N),Q=[[]],goal=new Set(cells(t)),tx=t.x+B[t.type].s/2,ty=t.y+B[t.type].s/2;
  for(const k of from){prev[k]=-1;cost[k]=0;Q[0].push(k)}
  let end=-1,best=-1,bd=1e9;
  for(let c=0;c<Q.length&&end<0;c++)for(const k of Q[c]||[]){if(done[k])continue;done[k]=1;const x=k%N,y=k/N|0;if(goal.has(k)){end=k;break}
    const d=Math.hypot(x+.5-tx,y+.5-ty);if(d<bd){bd=d;best=k}
    for(const[a,b]of D4)if(inMap(x+a,y+b)){const m=I(x+a,y+b),v=c+wade(k);if(v<cost[m]&&!barrier(m)&&(!net.occ[m]||goal.has(m))){cost[m]=v;prev[m]=k;(Q[v]||(Q[v]=[])).push(m)}}}
  const siege=end<0;let k=siege?best:end;const path=[];while(k>=0){path.unshift(k);k=prev[k]}
  return path.length?{path,siege}:null}
function edgeStart(){const e=[];for(let y=0;y<N;y++){const k=I(N-1,y);if(!barrier(k)&&!net.occ[k])e.push(k)}
  if(!e.length)for(let i=0;i<N;i++)for(const k of[I(i,0),I(i,N-1),I(0,i)])if(!barrier(k)&&!net.occ[k])e.push(k);return e}
function raidTarget(){
  const c=S.b.filter(b=>!['palace','estate','baray','fort','tower','barracks'].includes(b.type));
  const score=b=>(walled(b)?100:0)+({granary:0,market:12,house:20,farm:24}[b.type]??22)-b.x*.3;return c.sort((a,b)=>score(a)-score(b))[0]}
// ผังเมืองเปลี่ยนระหว่างถูกบุก: ทุกคนหาทางใหม่จากจุดที่ยืนอยู่
function reroute(){
  const R=S.walk.filter(w=>w.kind==='raid');if(!R.length)return;
  let t=byId(R[0].to);if(!t||(walled(t)&&!R.some(w=>w.r2&&!w.siege)))t=raidTarget()||S.b.find(b=>b.type==='palace');if(!t){S.walk=S.walk.filter(w=>w.kind!=='raid');return}
  const old=!R[0].r2,start=old||R.some(w=>w.p<=0)?route(edgeStart(),t):null;
  R.forEach((w,i)=>{const fresh=old||w.p<=0,a=fresh?start:route([w.path[Math.min(w.path.length-1,Math.round(w.p))]],t);
    w.to=t.id;w.r2=1;if(!a)return;w.path=a.path;w.siege=a.siege;w.p=old?-i*.35:fresh?w.p:0})}
function raid(p){
  const t=raidTarget()||S.b.find(b=>b.type==='palace'),a=t&&route(edgeStart(),t);if(!a)return;
  for(let i=0;i<Math.min(18,p.str);i++)S.walk.push({path:a.path,siege:a.siege,r2:1,p:-i*.35,sp:1.6,kind:'raid',c:'#2f3a66',to:t.id,str:i===0?p.str:0,ox:(i%3-1)*3});
  note(`${p.n} กำลัง ${p.str} มุ่งหน้าไปที่${B[t.type].n} ${NET.on?'วางแผนรับมือได้เลย':'หยุดเวลาให้คุณเตรียมตัวแล้ว'}`,'bad');if(!NET.on)S.speed=0;raidBattle(p);
}
function raidHit(w){if(!w.str)return;const t=byId(w.to),my=myPow(),inw=w.siege;let str=w.str;if(inw)str*=.4;
  S.walk.forEach(q=>{if(q.kind==='raid')q.end=1});if(!t)return;
  const foe=Object.keys(S.nat).find(n=>S.plan.raid&&NAT[n].n===S.plan.raid.n),F=foe&&S.nat[foe];
  if(my>=str){note(inw?'แนวป้องกันและทหารไล่ผู้บุกรุกกลับไปได้':'ทหารของคุณขับไล่ผู้บุกรุกได้','good');pow(1,4);S.exp=Math.min(.3,S.exp+.015);S.stab=Math.min(100,S.stab+3);if(F)F.pow*=.86;return}
  if(inw){note('ผู้บุกรุกหาทางเข้าเมืองไม่ได้และถอยกลับไป แต่ชาวเมืองขวัญเสีย','good');mood(-4);S.stab-=2;if(F)F.pow*=.94;return}
  if(S.netR)S.netR.lost=1;const heavy=str>my*2.5+20,n=Math.min(6,Math.ceil(str/22)),hit=S.b.filter(b=>!['palace','estate','baray','silo'].includes(b.type)&&!walled(b)).sort((a,b)=>cdist(a,t)-cdist(b,t)).slice(0,n);
  let rice=0,dead=0;for(const b of hit){rice+=b.type==='market'||store(b)?b.stock:0;dead+=b.pop;drop(b)}if(sel&&hit.includes(sel))select(null);S.undo=null;
  S.stab-=heavy?16:7;mood(-10);if(heavy)S.money*=.75;flash={x:t.x,y:t.y,s:B[t.type].s,until:Date.now()+5000};
  note(`เมืองถูกเผา ${hit.length} แห่ง${rice>1?` ข้าวหาย ${Math.round(rice)} ถัง`:''}${dead?` คนตาย ${dead} คน`:''}${heavy?' และคลังถูกปล้น':''}`,'bad')}

// ---------- วางและรื้อ ----------
function canPlace(type0,x,y,gift){
  if(type0==='pave'){const k=inMap(x,y)?I(x,y):-1,w=k<0||!isRoad(k)?'วางได้บนถนนเดิมเท่านั้น':S.P[k]?'มีอยู่แล้ว':S.money<price('pave')?'เงินไม่พอ':'';return{ok:!w,why:w,tips:[]}}
  const type=eff(type0,x,y),d=B[type],r={ok:true,why:'',tips:[]};const no=w=>{if(r.ok){r.ok=false;r.why=w}};if(!gift&&lock(type))no(lock(type));
  for(let i=0;i<d.s;i++)for(let j=0;j<d.s;j++){
    if(!inMap(x+i,y+j)){no('นอกเขตเมือง');continue}const k=I(x+i,y+j),t=S.T[k],g=S.G[k];
    if(t===1&&type!=='bridge'&&!(type==='wall'&&g===5))no('วางบนแม่น้ำไม่ได้');
    if(t===4&&!['temple','wall','road','bridge','tower','fort'].includes(type))no('บนเนินสร้างได้แค่ศาสนสถาน ป้อม หอ กำแพง และถนน');
    if(net.occ&&net.occ[k])no('มีอาคารอยู่แล้ว');
    if(type0==='canal'?g>=5||g===2:type==='bridge'?g>=5:type==='road'?g===1||g===4:d.g===g||(type==='wall'&&(g===4||g>=6)))no('มีอยู่แล้ว');
    else if(g&&!(type==='wall'&&(g===1||g===2||g===5))&&!(type==='bridge'&&g<=2))no(type==='road'&&g===3?'รื้อกำแพงก่อน หรือวางกำแพงทับถนนเพื่อทำประตู':'มีถนน คลอง หรือกำแพงขวาง');
  }
  if(!gift&&!S.free[type]){if(S.money<price(type))no(`เงินไม่พอ ต้องใช้ ${price(type)}`);if(S.wood<(d.w||0))no(`ไม้ไม่พอ ต้องใช้ ${d.w}`);if(S.iron<(d.i||0))no(`เหล็กไม่พอ ต้องใช้ ${d.i}`)}
  if(r.ok&&type==='mine'&&!nearT({type,x,y},4,3))no('ต้องอยู่ห่างเนินไม่เกิน 3 ช่อง');
  if(r.ok&&(type==='port'||type==='yard')&&!nearT({type,x,y},1,1))no('ต้องติดน้ำ');
  if(r.ok&&!d.line&&(!gift||gift==='mv')){const f={type,x,y},c=cells(f),a=adj(x,y,d.s),any=q=>c.some(k=>q[k]);
    if(!d.deco)r.tips.push(a.some(isRoad)?['g','ติดถนน']:type==='farm'&&a.some(k=>net.rf[k]>=0)?['g','ติดคันนา เดินถึงได้']:['r','ยังไม่ติดถนน']);
    if(type==='farm'){r.tips.push(any(net.n2)||any(net.b2)?['g','มีน้ำ']:['r','ไม่มีน้ำ']);if(any(net.r1))r.tips.push(['r','เสี่ยงน้ำท่วม']);const p=Math.round((fert(f)-1)*100);if(p)r.tips.push(['g',`ที่ลุ่ม +${p}%`])}
    if(type==='port'||type==='yard'){const q=dockOf(f);r.tips.push(q&&q.n>2?['g','น้ำลึกพอให้เรือใหญ่จอด']:['r','น้ำแคบ เรือจอดได้น้อย'])}
    if(type==='inn'){const n=S.b.filter(b=>b.type==='inn').length+1,m=innMax();r.tips.push(n>m?['r',`เกินที่เมืองรับได้ (${m} แห่ง) เสี่ยงโรคหายาก`]:['g',`เมืองรับได้ ${m} แห่ง`])}
    if(type==='craft'||type==='craft2'){const w=craftW(type);r.tips.push(['g',`ได้${WARE[w][0]}ราว 19 ต่อรอบ`])}
    if(type==='house'){r.tips.push(any(net.n5)?['g','ใกล้น้ำสะอาด']:['r','ไกลน้ำ']);if(any(net.r1))r.tips.push(['r','เสี่ยงน้ำท่วม']);if(S.b.some(q=>q.type==='barracks'&&cdist(f,q)<4))r.tips.push(['r','ใกล้ค่ายทหารเกินไป'])}
    if(type==='mine'){if(goldTown())r.tips.push(['g',`คนงานครบ ได้เงิน ${Math.round(mineGold())} ต่อการประชุม`]);r.tips.push(['g',`เหล็ก ${Math.round(mineIron())}`])}
    if(type==='lumber'){const n=Math.min(100,Math.round(forest(f)/14*100));r.tips.push([n>50?'g':'r',`ป่าใกล้ๆ ${n}%`])}
    if(type==='granary'||type==='market')r.tips.push(walled(f)?['g','อยู่ในแนวป้องกัน']:['r','อยู่นอกแนวป้องกัน']);
    if(type==='herd'){const n=Math.round(pasture(f)*100);r.tips.push([n>60?'g':'r',`ทุ่งหญ้า ${n}%`])}
    if(type==='house'&&S.b.some(q=>DIRTY.includes(q.type)&&cdist(f,q)<=5))r.tips.push(['r','ใกล้ควันและฝุ่น']);if(DIRTY.includes(type)&&S.b.some(q=>q.type==='house'&&cdist(f,q)<=5))r.tips.push(['r','บ้านใกล้ๆ จะป่วย']);
    if(type==='barracks'){if(S.b.some(q=>q.type==='house'&&cdist(f,q)<4))r.tips.push(['r','บ้านใกล้ๆ จะกลัว'])}
    if(type==='house'){const n=empties();if(n>=16)r.tips.push(['r',`บ้านเดิมยังว่าง ${n} ที่`])}
    if(type==='hospital'){const n=S.b.filter(q=>q.ill>0&&q.pop&&cdist(f,q)<=12).length;if(n)r.tips.push(['g',`รักษาบ้านที่ป่วยได้ ${n} หลัง`])}
    if(type==='temple'&&c.some(k=>S.T[k]===4))r.tips.push(['g','บนเนิน เห็นได้ไกลขึ้น']);
    if(type==='baray')r.tips.push(a.some(k=>net.river[k]||S.T[k]===1)?['g','ต่อกับแม่น้ำ เต็มเร็ว']:['r','รอน้ำฝนอย่างเดียว เต็มช้า']);
  }
  return r}
// pd = [เวลาที่วาง, เงิน, ไม้, เหล็ก] รื้อภายใน 1 วันได้คืนครึ่งหนึ่ง หลังจากนั้นไม่ได้คืน
const DAY=60,young=q=>!!q&&S.total-q[0]<DAY,pdKey=k=>S.at+':'+k,getPd=k=>S.pd&&S.pd[pdKey(k)],setPd=(k,q)=>{S.pd=S.pd||{};if(q)S.pd[pdKey(k)]=q;else delete S.pd[pdKey(k)]};
const dayLeft=q=>Math.max(1,Math.ceil((DAY-(S.total-q[0]))/10)*10),backTx=(m,w,i)=>[m?`เงิน ${m}`:'',w?`ไม้ ${w}`:'',i?`เหล็ก ${i}`:''].filter(Boolean).join(' ');
function charge(type){if(S.free[type]>0){S.free[type]--;return[S.total,0,0,0]}const q=[S.total,price(type),B[type].w||0,B[type].i||0];S.money-=q[1];S.wood-=q[2];S.iron-=q[3];return q}
function build(type0,x,y){const c=canPlace(type0,x,y);if(!c.ok)return c.why;const type=eff(type0,x,y),d=B[type],paid=charge(type);
  sfx(type==='canal'?'splash':d.g||type==='pave'?'road':'build');if(type==='pave'){const k=I(x,y),o=getPd(k);S.P[k]=1;setPd(k,young(o)?[o[0],o[1]+paid[1],o[2],o[3]]:paid);dirty=true;recalc();return''}if(type==='road')S.P[I(x,y)]=0;
  if(d.g){const k=I(x,y);if(S.T[k]===2){S.T[k]=0;S.wood+=1}S.G[k]=type==='wall'&&S.G[k]===1?4:type==='wall'&&S.G[k]===5?6:type==='wall'&&S.G[k]===2?7:d.g;setPd(k,paid);dirty=true}else put(type,x,y,flip).pd=paid;if(dirty)recalc();return ''}
// ย้ายอาคาร: คนและของตามไปด้วย แลกกับเงิน 30% และไม้ 25% ของค่าสร้าง
let mv=null;
const mvCost=b=>({m:Math.max(5,Math.round(price(b.type)*.3)),w:Math.ceil((B[b.type].w||0)*.25)});
const fixed=b=>b.type==='palace'?'วังย้ายไม่ได้':b.type==='estate'?'ที่ดินผืนนี้ยกให้ขุนนางไปแล้ว':b.type==='baray'?'บารายขุดลงดิน ย้ายไม่ได้':'';
function mvWhy(b){const c=mvCost(b);return fixed(b)||(S.walk.some(w=>w.kind==='raid')?'กำลังถูกบุก ย้ายอาคารไม่ได้':S.money<c.m?`เงินไม่พอ ค่าย้าย ${c.m}`:S.wood<c.w?`ไม้ไม่พอ ค่าย้ายใช้ไม้ ${c.w}`:'')}
function canMove(b,x,y){const w=mvWhy(b);if(w)return{ok:false,why:w,tips:[]};if(x===b.x&&y===b.y&&!!b.f===flip)return{ok:false,why:'ยังอยู่ที่เดิม เลือกที่ใหม่',tips:[]};
  const own=cells(b);own.forEach(k=>{net.occ[k]=0});const r=canPlace(b.type,x,y,'mv');own.forEach(k=>{net.occ[k]=b.id});return r}
function moveTo(b,x,y){const c=canMove(b,x,y);if(!c.ok)return c.why;const p=mvCost(b);sfx('build');S.money-=p.m;S.wood-=p.w;if(b.own&&!S.ed.includes('seize'))mood(-1.5);b.x=x;b.y=y;b.f=flip?1:0;b.flood=0;
  for(const k of cells(b))if(S.T[k]===2){S.T[k]=0;S.wood+=1}
  dirty=true;recalc();setTool(null);flip=false;select(b);note(`ย้าย${B[b.type].n}แล้ว จ่าย ${p.m}${p.w?` ไม้ ${p.w}`:''}`,'good');return ''}
function startMove(b){const w=mvWhy(b);if(w)return note(w,'bad');setTool(null);setTool(b.type);mv=b;flip=!!b.f;hint('');ui()}
const tryAt=(x,y)=>mv?canMove(mv,x,y):canPlace(tool,x,y),doAt=(x,y)=>mv?moveTo(mv,x,y):build(tool,x,y);
// เลือกสิ่งที่จะรื้อในกรอบ: เริ่มลากจากอะไร จะรื้อเฉพาะประเภทนั้น เริ่มจากที่ว่างจะรื้อทุกอย่าง
function targets(a,b){
  const k0=I(a.x,a.y),b0=byId(net.occ[k0]),g0=S.G[k0],one=a.x===b.x&&a.y===b.y;
  const only=b0?'b':g0?(g0===4||g0>=6?3:g0):0,R={b:[],g:[],keep:0,only},seen=new Set();
  for(let x=Math.min(a.x,b.x);x<=Math.max(a.x,b.x);x++)for(let y=Math.min(a.y,b.y);y<=Math.max(a.y,b.y);y++){
    const k=I(x,y),id=net.occ[k],G=S.G[k];
    if(id&&!seen.has(id)&&(!only||only==='b')){seen.add(id);const q=byId(id);if(q.type==='palace'||q.type==='estate')R.keep=one?q.type:R.keep||1;else R.b.push(q)}
    if(G&&(!only||only===G||(only===3&&(G===4||G>=6))))R.g.push(k)}
  R.pop=R.b.reduce((n,q)=>n+q.pop,0);{const P=[...R.b.map(q=>q.pd),...R.g.map(getPd)],Y=P.filter(young),h=i=>Math.floor(Y.reduce((n,q)=>n+q[i],0)/2);R.back=h(1);R.bw=h(2);R.bi=h(3);R.old=P.length-Y.length}R.own=S.ed.includes('seize')?0:R.b.filter(q=>q.own).length;return R}
function targetText(R){
  if(!R.b.length&&!R.g.length)return R.keep==='palace'?'รื้อวังไม่ได้':R.keep==='estate'?'ที่ดินผืนนี้ยกให้ขุนนางไปแล้ว':'คลิกหรือลากกรอบคลุมสิ่งที่จะรื้อ';
  const rice=Math.round(R.b.reduce((n,q)=>n+q.stock,0));
  const c={};R.b.forEach(q=>{const n=B[q.type].n;c[n]=(c[n]||0)+1});R.g.forEach(k=>{const n=['','ถนน','คลอง','กำแพง','ประตู','สะพาน','ประตูสะพาน','ประตูน้ำ'][S.G[k]];c[n]=(c[n]||0)+1});
  return'<b>รื้อ</b> '+Object.entries(c).map(([n,v])=>v>1?`${n} ${v}`:n).join(', ')+(R.back||R.bw||R.bi?` · <span class="g">ได้คืน ${backTx(R.back,R.bw,R.bi)}</span>${R.old?' เฉพาะที่วางไม่ถึง 1 วัน':''}`:' · ไม่ได้ของคืน')+(rice>0?` · <span class="r">ข้าวหาย ${rice} ถัง</span>`:'')+(R.own?` · <span class="r">ชาวเมืองสร้างเอง ${R.own} แห่ง ความสุขจะลด</span>`:'')+(R.pop?` · <span class="r">ย้ายคนออก ${R.pop} คน</span>`:'')}
function demolish(R){
  if(!R.b.length&&!R.g.length){if(R.keep)note(targetText(R),'bad');return}
  auForbid(R.b.flatMap(cells).concat(R.g));sfx('crumble');const u={b:R.b,g:R.g.map(k=>[k,S.G[k]]),pops:R.b.map(q=>q.pop),back:R.back,bw:R.bw||0,bi:R.bi||0,pd:R.g.map(k=>[k,getPd(k)]),moved:[],home:0,mood:0};
  S.b=S.b.filter(q=>!R.b.includes(q));for(const[k,v]of u.g)S.G[k]=under(v,k),setPd(k);
  // คนย้ายเข้าบ้านว่างก่อน ที่เหลือจึงไร้บ้าน
  let left=R.pop;for(const h of S.b)if(h.type==='house'&&h.on&&left>0){const n=Math.min(left,hc(h)-h.pop);if(n>0){h.pop+=n;left-=n;u.moved.push([h.id,n])}}
  S.homeless+=left;u.home=left;if(left){u.mood=4;note(`คน ${left} คนไม่มีบ้านอยู่`,'bad')}if(R.own)u.mood+=Math.min(9,R.own*1.5);if(u.mood)mood(-u.mood);
  S.money+=R.back;S.wood+=u.bw;S.iron+=u.bi;S.undo=u;if(sel&&R.b.includes(sel))select(null);dirty=true;recalc();save()}
function undo(){
  const u=S.undo;if(!u||S.council)return;
  const blocked=u.b.some(b=>cells(b).some(k=>net.occ[k]||S.G[k]))||u.g.some(([k,v])=>net.occ[k]||S.G[k]!==under(v,k));
  if(blocked)return note('ย้อนไม่ได้ เพราะมีของใหม่สร้างทับที่เดิมแล้ว','bad');
  const bw=u.bw||0,bi=u.bi||0;if(S.money<u.back||S.wood<bw||S.iron<bi)return note(`ต้องมี${backTx(u.back,bw,bi)} เพื่อคืนของที่ได้จากการรื้อ`,'bad');
  // ดึงกลับเฉพาะคนที่ยังอยู่จริง
  let got=0,k=Math.min(u.home,S.homeless);S.homeless-=k;got+=k;
  for(const[id,n]of u.moved){const h=byId(id);if(h){k=Math.min(n,h.pop);h.pop-=k;got+=k}}
  u.b.forEach((b,i)=>{b.pop=Math.min(u.pops[i],got);got-=b.pop;S.b.push(b)});S.homeless+=got;
  for(const[c,v]of u.g)S.G[c]=v;for(const[c,q]of u.pd||[])if(q)setPd(c,q);
  S.money-=u.back;S.wood-=bw;S.iron-=bi;mood(u.mood);S.undo=null;note('ย้อนการรื้อแล้ว','good');dirty=true;recalc();save()}

// ---------- ภาพ ----------
let g=$('view').getContext('2d');const cv=$('view'),ground=mkCanvas(N*64+16,N*32+16),gg=ground.getContext('2d'),OX=N*16+4;let CW=0,CH=0,RK=2;
const h2=(x,y)=>((x*73856093^y*19349663)>>>0)%97;
const RIV=['#3d8aa3','#4090a9','#3d8aa3'];
const LANDC={tropic:{0:['#86a856','#8cae5b','#80a251'],3:['#6f9f58','#75a55d','#699853'],2:['#628a48','#5c8344','#678f4c'],4:['#9a9a72','#a0a078','#92926b'],5:['#dcc793','#e2ce9b','#d6c08a'],1:RIV},
 temperate:{0:['#93a866','#9aae6b','#8ca25f'],3:['#7a9f62','#80a567','#74985c'],2:['#6b8a52','#64834c','#719058'],4:['#9a9a84','#a0a08a','#92927d'],5:['#dcc793','#e2ce9b','#d6c08a'],1:RIV},
 steppe:{0:['#b3ad66','#b9b36c','#aca65f'],3:['#96a75e','#9cad63','#8fa058'],2:['#8a9250','#848c4b','#909856'],4:['#a29a7c','#a8a082','#9a9275'],5:['#dcc793','#e2ce9b','#d6c08a'],1:RIV},
 desert:{0:['#d6bd84','#dbc28a','#d0b67c'],3:['#9aab62','#a0b168','#93a45b'],2:['#b3a866','#ada260','#b9ae6c'],4:['#b59a72','#bba078','#ad926b'],5:['#dcc793','#e2ce9b','#d6c08a'],1:RIV}};
function drawGround(){
  dress();findPeaks();  const stage=Math.min(3,(S.clock%RAIN)/RAIN*4|0),bio=bioNow(),base=CART.ground(S.T,bio,S.at);gg.setTransform(1,0,0,1,0,0);gg.clearRect(0,0,ground.width,ground.height);gg.drawImage(base,0,0);gg.setTransform(2,0,0,2,0,0);gg.imageSmoothingEnabled=false;
  const water=(x,y)=>!inMap(x,y)||S.T[I(x,y)]===1||wetG(I(x,y)),put=(c,px,py)=>gg.drawImage(c,px-16,py-6,32,23),
    mask=(x,y,same)=>{let m=0;for(let s=0;s<4;s++){const[a,b]=D4[s];if(!same(x+a,y+b))m|=1<<s}return m};
  const isR=(x,y)=>inMap(x,y)&&isRoad(I(x,y)),L=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=I(x,y),px=OX+(x-y)*16,py=(x+y)*8,t=S.T[k],r=h2(x,y),G=S.G[k],bd=net.occ[k]&&byId(net.occ[k]);
    if(bd){const same=(a,b)=>inMap(a,b)&&net.occ[I(a,b)]===bd.id,m=mask(x,y,same);
      if(bd.type==='farm'){const w=waterOf(bd);let pm=0;for(let s=0;s<4;s++){const[a,b]=D4[s];if(m>>s&1&&inMap(x+a,y+b)&&byId(net.occ[I(x+a,y+b)])?.type==='farm')pm|=1<<s}put(CART.farm(m,bd.flood>0?'flood':w<.3?'dry':!bd.wk||!bd.on?'idle':stage,r,pm),px,py)}
      else if(bd.type==='baray')put(CART.pond(m,bd.lvl>.6?2:bd.lvl>.2?1:0,r),px,py);
      else if(t!==4)put(CART.yard(m,bio,r),px,py)}
    if(S.Z[k]&&!bd&&!G)for(let s=0;s<4;s++){const[a,b]=D4[s];if(!inMap(x+a,y+b)||S.Z[I(x+a,y+b)]!==S.Z[k])edge(gg,px,py,s,ZC[S.Z[k]]);if(!s)PX(gg,px-1,py+7,ZC[S.Z[k]],2,1)}
    if(G===1||G===4)put(roadEra(CART.road(mask(x,y,isR),S.P[k]?1:0,r),S.P[k]),px,py);
    if(wetG(k))put(CART.canal(mask(x,y,(a,b)=>water(a,b)||inMap(a,b)&&net.occ[I(a,b)]&&byId(net.occ[I(a,b)]).type==='baray'),(net.river[k]&&!S.dryNow)||net.bar[k]?1:0,r),px,py);
    if(G===5||G===6){const xw=[1,-1].filter(a=>isR(x+a,y)).length,yw=[1,-1].filter(b=>isR(x,y+b)).length,q=SPR['bridge'+(xw>=yw?1:0)];gg.drawImage(q.c,px-q.ax,py-q.ay,q.w,q.h)}
  }}
const scr=(x,y)=>[(x-y)*16-cam.x,(x+y)*8-cam.y];
function resize(){{const[a,b]=OM();Z=Math.max(Z,innerWidth/(HX+a)/2,innerHeight/(N*16+b*2))}CW=Math.ceil(innerWidth/Z);CH=Math.ceil(innerHeight/Z);RK=Math.min(2,Z*(devicePixelRatio||1));cv.width=Math.ceil(CW*RK);cv.height=Math.ceil(CH*RK);cv.style.width=CW*Z+'px';cv.style.height=CH*Z+'px';cv.style.imageRendering=Z*(devicePixelRatio||1)/RK%1?'auto':'pixelated'}
function center(x,y){cam.x=(x-y)*16-innerWidth/Z/2;cam.y=(x+y)*8-innerHeight/Z/2}
function blit(n,x,y,fl,a,dz=0){const s=SP(n,styleNow(),S.era),[px,py0]=scr(x,y),py=py0-dz;if(px<-150||py<-90||px>CW+150||py>CH+150)return;g.globalAlpha=a||1;
  if(fl){g.save();g.translate(Math.round(px),0);g.scale(-1,1);g.drawImage(s.c,-s.ax,Math.round(py)-s.ay,s.w,s.h);g.restore()}else g.drawImage(s.c,Math.round(px)-s.ax,Math.round(py)-s.ay,s.w,s.h);g.globalAlpha=1}
function wpos(w){const p=Math.max(0,Math.min(w.path.length-1,w.p)),i=Math.floor(p),f=p-i,a=w.path[i],b=w.path[Math.min(i+1,w.path.length-1)],o=(k,y)=>{const v=w.kind!=='raid'&&fld(k);return(y?k/N|0:k%N)+.5+(v?((y?(v-1)/3|0:(v-1)%3)-1)*.48:0)},x=o(a),y=o(a,1);return[x+(o(b)-x)*f,y+(o(b,1)-y)*f]}
let frame=0;
const TREES={tropic:['palm','oak','oak','oak','palm'],temperate:['oak','pine','oak','birch','pine'],steppe:['birch','pine','birch','oak','birch'],desert:['palm','palm','oak','palm','birch']};
const treeOf=(x,y)=>{const r=h2(x,y);return TREES[bioNow()][r%5]+(r/5|0)%3};
// ควันจากครัวและปล่อง นก และเงาเมฆ ทำให้เมืองมีชีวิต
const SMOKE={house:[.6,.5,18,1],workshop:[1.4,.4,24,2],factory:[.5,.2,44,3],mine:[1.4,1.2,20,1],power:[2.2,.8,40,3],armory:[1,1,20,1],palace:[1,3,22,1]};
function puffs(b,now){const q=SMOKE[b.type];if(!q||b.off||(b.type==='house'?!b.pop||b.id%3:!b.wk&&b.type!=='palace'))return;const[px,py]=scr(b.x+q[0],b.y+q[1]);if(px<-40||py<-20||px>CW+40||py>CH+80)return;const n=q[3]*2+1;for(let i=0;i<n;i++){const t=(now/(q[3]>2?3800:3000)+i/n+b.id*.17)%1;g.fillStyle=`rgba(${q[3]>2?'120,116,112':'226,222,212'},${.34*(1-t)*Math.min(1,t*6)})`;g.beginPath();g.arc(px+Math.sin(t*4+b.id)*2+t*9,py-q[2]-t*(q[3]>2?30:17),1+t*(q[3]>2?6:3.4),0,7);g.fill()}}
function sky(now){
  for(let i=0;i<5;i++){const w=90+i%3*40,x=((i*347+now/70)%(N*32+400))-N*16-200-cam.x,y=(i*173)%(N*16)-cam.y;if(x<-w||y<-w||x>CW+w||y>CH+w)continue;const q=g.createRadialGradient(x,y,0,x,y,w);q.addColorStop(0,'#0a182420');q.addColorStop(1,'#0a182400');g.save();g.translate(0,y*.5);g.scale(1,.5);g.fillStyle=q;g.fillRect(x-w,y-w,w*2,w*2);g.restore()}
  if(S.clock<RAIN&&!S.dryNow)return;for(let f=0;f<2;f++){const X=((now/(28+f*9)+f*700)%(CW+500))-200,Y=CH*(.25+f*.33)+Math.sin(now/2600+f)*24;for(let i=0;i<5;i++){const x=X-Math.abs(i-2)*9,y=Y+(i-2)*6,w=Math.sin(now/110+i*1.3)*1.6;g.fillStyle='#0003';g.fillRect(x+4,y+34,3,1);g.fillStyle='#f6f3ea';g.fillRect(x-.5,y,2,1);g.fillRect(x-2.5,y-w,2,.8);g.fillRect(x+1.5,y-w,2,.8)}}}
// วาดของหนึ่งชิ้นในเมือง still = ภาพนิ่งที่เก็บไว้ใช้ตอนซูมออกไกล
function drawOne(n,x,y,o,now,still){if(n==='#'){o(...scr(x,y));return}if(n==='@'){const[px,py]=scr(x,y),bk=inMap(x|0,y|0)&&isRoad(I(x|0,y|0))&&S.G[I(x|0,y|0)]>=5?4:0;o.v??=(o.c.charCodeAt(3)*7+(o.sp||n.length)*97)%12|0;mover(g,px+(o.ox||0),py-bk,o,o.st?0:((frame>>3)+(o.c.charCodeAt(2)))&1)}else{const va=view&&o?.28:1,l=n==='house'&&o.hl||0;blit(n,x,y,o&&o.f,va);if(!o&&!still&&goldTown()&&ROCKY.test(n))glint(n,x,y,now);if(l){if(lookOf(S.at||S.home)!=='ger'||S.era>=3)for(let i=1;i<=Math.min(l,2);i++)blit(n,x,y,o.f,va,i*(S.era>=5?10:7));const[a,b]=scr(x+1,y+1),z=S.era>=5?58:S.era>=3?42:32;if(l>1||lookOf(S.at||S.home)==='ger'){PX(g,a,b-z-8,'#3a2a1c',1,9);PX(g,a+1,b-z-8,l>2?'#ffd977':'#c5483f',5,3)}}if(o&&!view&&!still)puffs(o,now)}}
function draw(){
  frame++;{const[a,b]=OM();cam.x=clampN(cam.x,-HX-a,HX+a-CW);cam.y=clampN(cam.y,-b,N*16+b-CH)}
  g.setTransform(RK,0,0,RK,0,0);g.imageSmoothingEnabled=RK<2;g.imageSmoothingQuality='high';g.fillStyle='#14231f';g.fillRect(0,0,CW,CH);const now=performance.now(),far=isFar(),L=[];
  const statics=()=>{const L=[];
  for(let k=0;k<N*N;k++){const x=k%N,y=k/N|0;if(net.occ[k])continue;const G=S.G[k];if(G>=3&&G!==5)L.push([x+y+1,G===3?'wall':'gate',x,y]);else if(!G&&S.T[k]===2)L.push([x+y+1,treeOf(x,y),x,y]);else if(!G&&S.T[k]===4&&!MTU[k]&&h2(x,y)%3===0)L.push([x+y+1,'hill'+(h2(x,y)/3%3|0),x,y])}
  for(const[x,y,n,nm]of MTN)L.push([x+y+n,nm,x,y]);
  for(const b of S.b)if(!['farm','baray'].includes(b.type))L.push([b.x+b.y+B[b.type].s,b.type,b.x,b.y,b]);
  dockL(L);return L.sort((a,b)=>a[0]-b[0])};
  if(far)farBase(statics,now);else{drawRegion(now);g.drawImage(ground,Math.round(-cam.x)-OX,Math.round(-cam.y),N*32+8,N*16+8)}
  drawEdge();drawView();if(isZ(tool)){for(let k=0;k<N*N;k++)if(S.Z[k]&&!net.occ[k]&&!S.G[k])tint(k%N,k/N|0,ZC[S.Z[k]])}
  for(let k=0;k<N*N;k++)if(S.T[k]===1||S.G[k]===2){if(far&&k%5)continue;const[px,py]=scr(k%N,k/N|0);if(px<-20||py<-20||px>CW+20||py>CH+20)continue;const q=(now/1500+k*.377)%1,z=Math.floor(now/1500+k*.377),a=((k*13+z*29)%17)-8;g.fillStyle=`rgba(232,250,252,${.5*Math.sin(q*Math.PI)})`;g.fillRect(px+a-2+q*3,py+5+((k*5+z*11)%7),4+z%3,.5);if((k+z)%3===0)g.fillRect(px-a+q*3,py+8+((k+z)%4),2,.5)}
  const lead=S.walk.find(w=>w.kind==='raid'&&w.str);
  if(lead){g.fillStyle=lead.siege?'#ffd977':'#ff3b2b';const f=(frame>>3)%4;for(let i=Math.max(0,Math.floor(lead.p));i<lead.path.length;i++){if(i%4===f)continue;const k=lead.path[i],[px,py]=scr(k%N,k/N|0);g.fillRect(Math.round(px)-3,Math.round(py)+7,6,3)}}
  if(!far)L.push(...statics());for(const w of S.walk){if(w.p<0||far&&w.kind!=='raid')continue;const[x,y]=wpos(w);L.push([x+y,'@',x,y,w])}
  // คนหิวมายืนรอหน้าตลาดหรือวัง: ภาพเมืองบอกความจริงแม้รายงานจะบอกอย่างอื่น
  const hungry=S.b.filter(b=>b.hunger>8).length;if(hungry){const m=S.b.find(b=>b.type==='market')||S.b.find(b=>b.type==='palace'),s=B[m.type].s;for(let i=0;i<Math.min(12,hungry*2);i++)L.push([m.x+m.y+s+.5+i*.4,'@',m.x+i*.42,m.y+s+.45,{c:CL[i%7],kind:'walk',st:1}])}
  for(let i=0;i<Math.min(14,S.homeless);i++)L.push([49+i*.3,'@',23.3+(i%2)*.4,25.6+i*.35,{c:CL[i%7],kind:'walk',st:1}]);
  shipsL(L,now);if(!view&&!far){festL(L,now);arL(L,now)}else if(!view)festL(L,now);L.sort((a,b)=>a[0]-b[0]);
  for(const[,n,x,y,o]of L)drawOne(n,x,y,o,now);
  for(const b of S.b){const q=probs.get(b.id);if(!q)continue;const n=B[b.type].s/2,[px,py]=scr(b.x+n,b.y+n);g.drawImage(ICON[q.k],Math.round(px)-8,Math.round(py)-(['farm','baray'].includes(b.type)?22:42)-((frame>>4)&1))}
  if(flash&&flash.until>Date.now()){if((frame>>3)&1){const{x,y,s:n}=flash;for(let i=0;i<n;i++){out(x+i,y,0,'#fff');out(x+n-1,y+i,1,'#fff');out(x+i,y+n-1,2,'#fff');out(x,y+i,3,'#fff')}}}
  if(sel){const s=B[sel.type].s;for(let i=0;i<s;i++){out(sel.x+i,sel.y,0,'#fff');out(sel.x+s-1,sel.y+i,1,'#fff');out(sel.x+i,sel.y+s-1,2,'#fff');out(sel.x,sel.y+i,3,'#fff')}}
  if(tool&&(hover||pend))ghost();
  if(!view){festOver(now);sky(now)}
  if(S.clock<RAIN&&!S.dryNow){g.fillStyle='#20344a1c';g.fillRect(0,0,CW,CH);g.fillStyle='#d4ecf466';for(let i=0;i<CW*CH/3600;i++){const x=(i*97+frame*2)%CW,y=(i*53+frame*7)%CH;g.fillRect(x,y,.5,6)}g.fillStyle='#e8f6fa88';for(let i=0;i<CW*CH/9000;i++){const z=frame/9+i*.37|0;g.fillRect((i*131+z*57)%CW,(i*71+z*43)%CH,2,.5)}}
  if(S.dryNow){g.fillStyle='#e8a03c18';g.fillRect(0,0,CW,CH)}
  names();nearLabels();
}
function out(x,y,s,c){const[px,py]=scr(x,y);edge(g,Math.round(px),Math.round(py),s,c)}
function tint(x,y,c){const[px,py]=scr(x,y);g.globalAlpha=.45;diamond(g,Math.round(px),Math.round(py),c);g.globalAlpha=1}
// แนวหรือกรอบที่ลากไว้ จะวางจริงเมื่อกด ✓ หรือดับเบิลคลิก
let pend=null;const dblTx=()=>pend&&!drag&&!matchMedia('(pointer:coarse)').matches?' · ดับเบิลคลิกเพื่อยืนยัน':'';
function lineInfo(t,C){const R={ok:[],bad:[],m:0,w:0,i:0,br:0,short:false},fr={...S.free};for(const[x,y]of C){if(!canPlace(t,x,y).ok){R.bad.push([x,y]);continue}const e=eff(t,x,y),f=fr[e]>0,m=f?0:price(e),w=f?0:B[e].w||0,i=f?0:B[e].i||0;if(R.m+m>S.money||R.w+w>S.wood||R.i+i>S.iron){R.short=true;R.bad.push([x,y]);continue}if(f)fr[e]--;R.m+=m;R.w+=w;R.i+=i;if(e==='bridge')R.br++;R.ok.push([x,y])}return R}
function confirmPend(){const p=pend;if(!p||!tool)return;if(isZ(tool)){const n=zoneRect(tool,p.a,p.b).length;if(!n)return;paintZone(tool,p.a,p.b);sfx('road')}
  else{const C=lineInfo(tool,lineCells(p.a,p.b)).ok;if(!C.length)return;let w='';for(const[x,y]of C){const m=build(tool,x,y);if(m&&m!=='มีอยู่แล้ว')w=m}if(w)note(w,'bad');for(const k in S.pd)if(!young(S.pd[k]))delete S.pd[k]}
  pend=null;hover=null;save();ui()}
function dropPend(){pend=null;aim=null;hover=null;ui()}
function lineCells(A=drag&&drag.line,E=hover){if(!A)return E?[[E.x,E.y]]:[];const r=[],{x:a,y:b}=A,{x:c,y:d}=E;const sx=Math.sign(c-a),sy=Math.sign(d-b);let x=a,y=b;r.push([x,y]);if(Math.abs(c-a)>=Math.abs(d-b)){while(x!==c){x+=sx;r.push([x,y])}while(y!==d){y+=sy;r.push([x,y])}}else{while(y!==d){y+=sy;r.push([x,y])}while(x!==c){x+=sx;r.push([x,y])}}return r}
function ghost(){
  if(isZ(tool)){const live=drag&&drag.rect,a=live||pend&&pend.a||hover,e=!live&&pend?pend.b:hover,r=zoneRect(tool,a,e);if(tool==='zx'){for(let x=Math.min(a.x,e.x);x<=Math.max(a.x,e.x);x++)for(let y=Math.min(a.y,e.y);y<=Math.max(a.y,e.y);y++)tint(x,y,'#fff4d0')}for(const k of r)tint(k%N,k/N|0,B[tool].col);if(tool==='zx'){hint(r.length?`<b>ลบย่าน</b> ${r.length} ช่อง · อาคารเดิมยังอยู่${dblTx()}`:'ลากกรอบคลุมย่านที่ไม่ต้องการ');return}const w=CIT.w&&!CIT[tool]&&CIT.w[tool];hint(`<b>${B[tool].n}</b> ${r.length} ช่อง · ${CIT[tool]===undefined?'ลากกรอบติดถนน':'เมือง'+DEM[CIT[tool]]+(CIT[tool+'n']?' · '+CIT[tool+'n']:'')+(w?' · '+w:'')}${dblTx()}`);return}
  if(tool==='x'){
    const a=drag&&drag.rect||aim||hover,R=targets(a,hover);
    if(drag&&drag.rect||aim)for(let x=Math.min(a.x,hover.x);x<=Math.max(a.x,hover.x);x++)for(let y=Math.min(a.y,hover.y);y<=Math.max(a.y,hover.y);y++)tint(x,y,'#fff4d0');
    for(const k of R.g)tint(k%N,k/N|0,'#ff4b3b');
    for(const b of R.b){for(const k of cells(b))tint(k%N,k/N|0,'#ff4b3b');const n=B[b.type].s;for(let i=0;i<n;i++){out(b.x+i,b.y,0,'#ff4b3b');out(b.x+n-1,b.y+i,1,'#ff4b3b');out(b.x+i,b.y+n-1,2,'#ff4b3b');out(b.x,b.y+i,3,'#ff4b3b')}
      if(!['farm','baray'].includes(b.type)){const[px,py]=scr(b.x+n/2,b.y+n/2);for(let i=-5;i<=5;i++){PX(g,px+i-1,py-12+i,'#ff4b3b',3,2);PX(g,px-i-1,py-12+i,'#ff4b3b',3,2)}}}
    hint(targetText(R));return}
  const d=B[tool];if(d.line){const live=drag&&drag.line,C=!live&&pend?lineCells(pend.a,pend.b):lineCells(),R=lineInfo(tool,C);for(const[x,y]of R.ok)tint(x,y,'#b7ff9e');for(const[x,y]of R.bad)tint(x,y,'#ff8b6b');if(live||pend)hint(`<b>${d.n}</b> ${R.ok.length} ช่อง · ${backTx(R.m,R.w,R.i)?'ใช้'+backTx(R.m,R.w,R.i):'ไม่เสียเงิน'}${R.br&&tool!=='bridge'?` · เป็นสะพาน ${R.br} ช่อง`:''}${R.bad.length?` · <span class="r">ช่องแดง ${R.bad.length} ช่อง ${R.short?'เงินหรือของไม่พอ':C.length===1?': '+canPlace(tool,...C[0]).why:'วางไม่ได้'}</span>`:''}${dblTx()}`);return}
  const x=hover.x-(d.s>>1),y=hover.y-(d.s>>1),c=tryAt(x,y);if(mv)for(const k of cells(mv))tint(k%N,k/N|0,'#8fb3c9');for(let i=0;i<d.s;i++)for(let j=0;j<d.s;j++)if(inMap(x+i,y+j))tint(x+i,y+j,c.ok?'#b7ff9e':'#ff8b6b');
  if(!['farm','baray'].includes(tool))blit(tool,x,y,flip,.75);
  hint(c.ok?`<b>${mv?'ย้าย':''}${d.n}</b> `+(mv?mvTx(mv)+' · ':'')+c.tips.map(([k,t])=>`<span class="${k}">${t}</span>`).join(' · '):`<span class="r">${c.why}</span>`)}
const mvTx=b=>{const p=mvCost(b);return`จ่าย ${p.m}${p.w?` ไม้ ${p.w}`:''}`};
function hint(h){const e=$('hint');if(e._h!==h){e._h=h;e.hidden=!h;e.innerHTML=h||''}}
const nameEl={};for(const n in LINE){const b=document.createElement('button');b.onclick=()=>{const p=S.ppl.find(q=>q.role===n);note(`${p.n} (${n}${p.from?` ลูกของ${p.from}`:''}): ${LINE[n]()}`)};$('names').append(b);nameEl[n]=b}
function names(){for(const n in nameEl){const w=S.walk.find(q=>q.nm===n),e=nameEl[n];if(!w||S.council||panel){e.hidden=true;continue}const pn=S.ppl.find(q=>q.role===n).n;if(e.textContent!==pn)e.textContent=pn;const[x,y]=wpos(w),[a,b]=scr(x,y);e.hidden=a<0||b<20||a>CW||b>CH-50;e.style.left=a*Z+'px';e.style.top=(b-13)*Z+'px'}}

// ---------- ระบบเตือน ----------
let probs=new Map(),flash=null,alertAt={};
const ICON={};
[['road','#ff7a5c'],['worker','#f0c35a'],['food','#ff7a5c'],['water','#f0c35a'],['flood','#ff7a5c'],['forest','#f0c35a'],['raid','#ff7a5c'],['home','#f0c35a'],['sad','#f0c35a'],['sun','#ff7a5c'],['pause','#8fb3c9'],['ill','#5fae5a']].forEach(([k,c])=>{
  const e=mkCanvas(17,20),q=e.getContext('2d'),R=(x,y,w,h,col)=>PX(q,x,y,col,w,h);
  R(1,0,15,17,'#1a1210');R(0,1,17,15,'#1a1210');R(6,17,5,1,'#1a1210');R(7,18,3,1,'#1a1210');R(8,19,1,1,'#1a1210');R(1,1,15,15,c);R(2,2,13,13,'#fff8e6');
  if(k==='road'){R(2,6,4,5,'#b07a4a');R(11,6,4,5,'#b07a4a');R(3,8,2,1,'#fff8e6');R(12,8,2,1,'#fff8e6');R(8,3,1,2,'#d23a28');R(8,6,1,2,'#d23a28');R(8,9,1,2,'#d23a28');R(8,12,1,2,'#d23a28')}
  if(k==='worker'){R(7,3,3,3,'#8a5636');R(6,7,5,4,'#3f7f8f');R(6,11,2,3,'#3d271b');R(9,11,2,3,'#3d271b')}
  if(k==='food'){R(5,5,7,3,'#e8c66a');R(6,4,5,1,'#e8c66a');R(3,8,11,2,'#b6403c');R(4,10,9,2,'#b6403c');R(6,12,5,1,'#852b2f')}
  if(k==='water'){R(8,3,1,2,'#2f86ad');R(7,5,3,2,'#2f86ad');R(6,7,5,2,'#2f86ad');R(5,9,7,3,'#2f86ad');R(6,12,5,1,'#2f86ad')}
  if(k==='flood')for(const y of[4,8,12]){R(3,y,3,1,'#2f86ad');R(6,y-1,3,1,'#2f86ad');R(9,y,3,1,'#2f86ad');R(12,y-1,2,1,'#2f86ad')}
  if(k==='forest'){R(6,3,5,3,'#44703f');R(4,6,9,4,'#44703f');R(8,10,1,4,'#5b3b28')}
  if(k==='raid'){for(let i=0;i<9;i++){R(4+i,4+i,2,1,'#852b2f');R(12-i,4+i,2,1,'#852b2f')}}
  if(k==='home'){R(8,3,1,1,'#a88341');R(7,4,3,1,'#a88341');R(5,5,7,1,'#a88341');R(4,6,9,2,'#a88341');R(5,8,7,5,'#7d5130');R(8,10,2,3,'#2e1c14')}
  if(k==='sad'){R(5,5,2,2,'#1a1210');R(10,5,2,2,'#1a1210');R(6,10,5,1,'#1a1210');R(5,11,1,1,'#1a1210');R(11,11,1,1,'#1a1210')}
  if(k==='ill'){R(7,4,3,9,'#d23a28');R(4,7,9,3,'#d23a28')}
  if(k==='pause'){R(5,4,3,9,'#3a5a70');R(10,4,3,9,'#3a5a70')}
  if(k==='sun'){R(6,6,5,5,'#e08a2c');for(const[x,y]of[[8,3],[8,13],[3,8],[13,8],[4,4],[12,4],[4,12],[12,12]])R(x,y,1,1,'#e08a2c')}
  ICON[k]=e});
// ปัญหาหลักของอาคารหนึ่งหลัง: sev ยิ่งมากยิ่งด่วน
function problem(b){
  const n=B[b.type].n;
  if(b.type==='palace'||b.type==='estate'||b.type==='baray'||B[b.type].deco)return null;
  if(b.off)return null;
  if(b.ill>0&&b.pop){const w=ILLWHY[b.illC],c=curing(b);return{k:'ill',sev:c?2:4,t:`มีคนป่วยย่าน${zone(b)}`,why:c?'กำลังรักษาอยู่ อีกไม่นานจะหาย':`สาเหตุ: ${w[0]} ถ้าไม่รักษาจะมีคนตาย`,fix:c?'รอให้หายได้เลย':w[1]}}
  if(!b.on)return{k:'road',sev:3,t:`${n}ไม่มีถนนถึงวัง`,why:'คนและข้าวเดินทางไปไม่ถึง อาคารจึงไม่ทำงาน',fix:b.type==='farm'?'ลากถนนมาที่นา หรือย้ายนาไปติดกับนาที่มีทางอยู่แล้ว':'ลากถนนจากอาคารไปต่อกับถนนของวัง'};
  if(b.flood>0)return{k:'flood',sev:2,t:`น้ำท่วม${n}`,why:'อยู่ติดแม่น้ำ น้ำเอ่อถึงในฤดูฝน',fix:'รอน้ำลด ครั้งหน้าวางให้ห่างแม่น้ำอย่างน้อย 2 ช่อง'};
  if(b.type==='house'&&b.pop&&b.hunger>8){
    if(!b.sup||!b.sup.length)return{k:'food',sev:4,t:'บ้านอยู่ไกลตลาด คนกำลังหิว',why:'ไม่มีตลาดหรือวังในระยะ 14 ช่อง',fix:'สร้างตลาดติดถนนใกล้บ้านกลุ่มนี้'};
    if(realFood()<popNow()*.15)return{k:'food',sev:5,t:'ข้าวหมดเมือง คนกำลังหิว',why:'นาผลิตไม่ทันคนกิน',fix:foodFix()};
    return{k:'food',sev:4,t:'ตลาดไม่มีข้าว คนกำลังหิว',why:'ข้าวยังมีในฉาง แต่ส่งมาตลาดไม่ทัน',fix:'ดูว่าตลาดมีคนงาน และมีถนนเชื่อมจากฉาง'}}
  if(B[b.type].need&&!b.wk)return S.idle>0?{k:'worker',sev:2,t:`${n}ไม่มีคนงาน`,why:'มีแรงงานว่าง แต่ไม่มีถนนเชื่อมจากบ้านมาถึง',fix:'ต่อถนนจากย่านบ้านมาที่อาคารนี้'}:{k:'worker',sev:2,t:'คนงานไม่พอ',...popWhy()};
  if(b.type==='farm'&&waterOf(b)<.3)return{k:'water',sev:3,t:'นาไม่มีน้ำ',why:S.dryNow?'ปีนี้แล้ง คลองจากแม่น้ำแห้ง':'ไม่มีแม่น้ำหรือคลองในระยะ 2 ช่อง',fix:S.dryNow?'สร้างบารายต่อกับคลองที่ผ่านนา':'ลากคลองจากแม่น้ำมาให้ถึงนา'};
  if(b.type==='herd'&&pasture(b)<.35)return{k:'forest',sev:1,t:'ทุ่งเลี้ยงสัตว์แคบเกินไป',why:'รอบทุ่งมีถนนและอาคารหนาแน่น',fix:'ย้ายไปที่โล่งกว่านี้'};
  if(b.type==='house'&&b.smog&&b.pop&&!b.doc)return{k:'sad',sev:2,t:'บ้านอยู่ในควันและฝุ่น',why:'โรงงาน เหมือง หรือโรงไฟฟ้าอยู่ใกล้หรืออยู่ต้นน้ำ',fix:'สร้างโรงหมอใกล้ๆ หรือย้ายบ้านไปต้นน้ำ'};
  if(b.type==='lumber'&&forest(b)<4)return{k:'forest',sev:1,t:'โรงไม้ไม่มีป่า',why:'ป่ารอบโรงไม้เหลือน้อยเกินไป',fix:'ย้ายโรงไม้ไปใกล้ป่า หรือซื้อไม้ที่ตลาด'};
  return null}
function findAlerts(){
  probs=new Map();const by={},A=[];
  for(const b of S.b){if(b.off){probs.set(b.id,{k:'pause'});continue}const q=problem(b);if(!q)continue;probs.set(b.id,q);const K=q.k==='ill'?q.t+q.why:q.t,e=by[K]||(by[K]={...q,at:[]});e.at.push([b.x,b.y,B[b.type].s])}
  for(const e of Object.values(by))if(e.k==='ill')e.t+=` ${e.at.length} หลัง`;
  A.push(...Object.values(by));
  const lead=S.walk.find(w=>w.kind==='raid'&&w.str),t=lead&&byId(lead.to);
  if(t){const inw=lead.siege,my=Math.round(myPow()),sec=Math.max(1,Math.ceil(secs(lead))),slow=Math.round(delay(lead)),safe=inw||my>=lead.str;
    A.push({k:'raid',sev:safe?6:9,t:`ผู้บุกรุก กำลัง ${lead.str} อีก ${sec} วินาทีถึง${inw?'แนวป้องกัน':B[t.type].n}`,why:safe?(inw?'กำแพงและแม่น้ำปิดครบ ผู้บุกรุกไม่มีทางเข้า':'ทหารของคุณพอจะสู้ได้'):`กำลังป้องกันของคุณคือ ${my} และแนวกำแพงยังมีช่องโหว่${slow?` คลองช่วยถ่วงเวลาไว้ ${slow} วินาที`:''}`,fix:safe?'รอดูผลได้เลย':`เส้นแดงคือทางที่เขาจะเข้า วางกำแพงขวางเส้นนั้น (ทับถนน สะพาน หรือคลองได้) หรือเพิ่มกำลังป้องกันให้ถึง ${lead.str}`,at:[[t.x,t.y,B[t.type].s]]})}
  {const j=jamAlert();if(j)A.push(j)}
  townAlerts(A);
  if(S.homeless>0)A.push({k:'home',sev:3,t:`คน ${S.homeless} คนไม่มีบ้าน`,why:'บ้านเต็มทุกหลัง หรือบ้านว่างไม่มีถนน',fix:`สร้างบ้านเพิ่ม ${Math.ceil(S.homeless/hcap())} หลังติดถนน`,at:[[24,26,1]]});
  if(S.dryNow)A.push({k:'sun',sev:2,t:'ปีนี้แล้ง',why:'ฝนไม่ตก และคลองจากแม่น้ำแห้ง',fix:'ใช้น้ำจากบาราย และอย่าเพิ่งเพิ่มคน',at:[]});
  if(S.stab<30)A.push({k:'sad',sev:5,t:`บ้านเมืองใกล้ล่มสลาย (มั่นคง ${Math.round(S.stab)})`,why:'ถ้าความมั่นคงถึง 0 คุณจะเสียอำนาจ',fix:'ทำให้คนมีความสุข ชนะศึก หรือสงบศึก',at:[]});
  if(S.euro>50)A.push({k:'raid',sev:3,t:`อิทธิพลยุโรปสูง (${Math.round(S.euro)})`,why:'รายได้ส่วนหนึ่งรั่วออกนอกประเทศ และอาจมีเรือปืนมา',fix:'แก้สัญญาหรือคืนหนี้ในหน้าคลัง และวิจัยเทคโนโลยียุค 4',at:[]});
  if(S.infl>.25)A.push({k:'sad',sev:3,t:`เงินเฟ้อ ${Math.round(S.infl*100)}%`,why:'พิมพ์เงินมากเกินไป ของทุกอย่างแพงขึ้น',fix:'หยุดพิมพ์เงิน รอให้ลดเอง หรือสร้างธนาคาร',at:[]});
  if(S.inc<-.3&&S.money<200)A.push({k:'sad',sev:3,t:'รายจ่ายมากกว่ารายรับ',why:`คลังลดลงราว ${Math.round(-S.inc*60)} ต่อนาที`,fix:'กดปุ่มคลังดูว่าเงินไปไหน แล้วลดงบ ขึ้นภาษี หรือทำการค้าเพิ่ม',at:[]});
  if(!S.res&&S.rp>40&&!S.over&&Object.keys(TECH).some(techOK))A.push({k:'worker',sev:1,t:'ยังไม่ได้เลือกหัวข้อวิจัย',why:'แต้มวิจัยสะสมไว้เฉยๆ',fix:'กดปุ่มเทคโนโลยีด้านบน',at:[]});
  if(S.stab<70&&S.heirs.filter(h=>h.age>=14).length>1&&S.heirSel<0&&S.ruler.age>45&&!REG[S.reg].rep)A.push({k:'home',sev:2,t:'ยังไม่ได้ตั้งทายาท',why:'ถ้าคุณตายตอนนี้ พี่น้องจะรบกันเอง',fix:'กดปุ่มราชวงศ์ แล้วเลือกทายาท',at:[]});
  if(S.hap<45&&popNow()){const hs=S.b.filter(b=>b.type==='house'&&b.pop),c=[[hs.filter(h=>h.hunger>8),'หลายบ้านไม่มีข้าวกิน','แก้เรื่องข้าวก่อนอย่างอื่น'],[hs.filter(h=>h.smog),'บ้านอยู่ในควันและฝุ่น','ย้ายบ้านให้ห่างโรงงานเกิน 5 ช่อง'],[S.taxL===2?hs:[],'ภาษีสูงเกินไป','ลดภาษีในหน้าคลัง'],[hs.filter(h=>h.fear),'บ้านอยู่ใกล้ค่ายทหารเกินไป','ย้ายค่ายให้ห่างบ้านอย่างน้อย 4 ช่อง'],[hs.filter(h=>!h.wet),'บ้านอยู่ไกลน้ำสะอาด','ลากคลองผ่านย่านบ้านในระยะ 5 ช่อง'],[hs.filter(h=>!h.god),'ไม่มีศาสนสถานที่เปิดใช้ใกล้บ้าน','สร้างศาสนสถานใกล้ย่านบ้าน']].sort((a,b)=>b[0].length-a[0].length)[0];
    if(c[0].length)A.push({k:'sad',sev:3,t:'ชาวเมืองไม่มีความสุข',why:c[1],fix:c[2],at:c[0].map(h=>[h.x,h.y,2])})}
  return A.sort((a,b)=>b.sev-a.sev)}
let shown=[];
function raidAlert(){const r=raidOn();if(!r||guarding())return[];return[{k:'raid',go:1,sev:8,t:`${r.n}กำลังมา อีก ${Math.ceil(120-S.clock)} วินาที`,why:`กำลัง ${r.str} ต่อกำลังป้องกันของคุณ ${Math.round(myPow())}`,fix:'แตะที่นี่เพื่อเปิดแผนที่ ส่งทัพไปสกัดกลางทางได้',at:[]}]}
// รายการอาคารที่ปิดอยู่: ที่คุณสั่งพัก และที่หยุดเองเพราะไม่มีคนหรือไม่มีถนน
const stopped=b=>{if(b.off)return'คุณสั่งพักงาน';if(!B[b.type].need)return'';if(!b.on)return'ไม่มีถนนถึงวัง';if(b.flood>0)return'น้ำท่วม';return b.wk?'':'ไม่มีคนงาน'};
function closedUI(){
  const by={};let n=0;for(const b of S.b){const w=stopped(b);if(!w)continue;n++;const k=b.type+'|'+w;(by[k]||(by[k]={n:B[b.type].n,w,off:b.off,ids:[]})).ids.push(b.id)}
  const L=Object.values(by).sort((a,b)=>!!b.off-!!a.off),h=n?`<h3>ปิดอยู่ ${n} แห่ง</h3>`+L.map(r=>`<div><button data-go="${r.ids}"><b>${r.n}${r.ids.length>1?' '+r.ids.length:''}</b> <span class="${r.off?'d':'r'}">${r.w}</span></button>${r.off?`<button data-on="${r.ids}">เปิดงาน</button>`:''}</div>`).join(''):'';
  const e=$('closed');if(e._h!==h){e._h=h;e.innerHTML=h}e.hidden=!n;return n}
$('closed').onclick=e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.on){for(const id of t.dataset.on.split(',')){const b=byId(+id);if(b)b.off=false}assign();save();ui()}
  else goAlert({k:'c'+t.dataset.go,at:t.dataset.go.split(',').map(id=>byId(+id)).filter(Boolean).map(b=>[b.x,b.y,B[b.type].s])})};
function goAlert(q){if(q&&q.go==='city')return openPanel('city');if(q&&q.go){MT.z=0;return openPanel('map')}if(!q||!q.at.length)return;const i=(alertAt[q.k]=(alertAt[q.k]??-1)+1)%q.at.length,[x,y,n]=q.at[i];center(x+n/2,y+n/2);flash={x,y,s:n,until:Date.now()+3000}}
function alertsUI(){
  const A=raidAlert().concat(findAlerts()),e=$('alerts');shown=A.slice(0,4);
  const h=shown.map((q,i)=>`<button data-i="${i}" class="${q.sev>=4?'hot':''}"><canvas width="17" height="20" data-k="${q.k}"></canvas><span><b>${q.t}${q.at.length>1?` (${q.at.length} แห่ง)`:''}</b><span class="why">${q.why}</span><span class="fix">วิธีแก้: ${q.fix}</span></span></button>`).join('')+(A.length>4?`<p class="d">และอีก ${A.length-4} เรื่อง</p>`:'');
  if(e._h!==h){e._h=h;const f=document.activeElement&&document.activeElement.dataset.i,had=e.contains(document.activeElement);e.innerHTML=h;e.querySelectorAll('canvas').forEach(c=>c.getContext('2d').drawImage(ICON[c.dataset.k],0,0));if(had&&e.querySelector(`[data-i="${f}"]`))e.querySelector(`[data-i="${f}"]`).focus()}
  e.hidden=!A.length;const T=$('alertTab'),nc=closedUI(),ni=S.b.filter(h=>h.ill>0&&h.pop).length,tx=[ni?`ป่วย ${ni} หลัง`:'',A.length?`เตือน ${A.length}`:'',nc?`ปิดอยู่ ${nc}`:''].filter(Boolean).join(' · ')+($('right').classList.contains('open')?' (ซ่อน)':'');if(T.textContent!==tx)T.textContent=tx;T.hidden=!A.length&&!nc;T.classList.toggle('hot',!!A.length&&A[0].sev>=4)}
// ใช้ pointerdown เพราะรายการอาจวาดใหม่ระหว่างกดกับปล่อย
$('alerts').onpointerdown=e=>{const b=e.target.closest('[data-i]');if(b)goAlert(shown[b.dataset.i])};
$('alerts').onkeydown=e=>{if(e.key==='Enter'){const b=e.target.closest('[data-i]');if(b)goAlert(shown[b.dataset.i])}};

// ---------- หน้าจอ ----------
function note(t,c=''){if(c)sfx(c);S.log.push({t,c,at:Date.now()});S.log=S.log.slice(-5);renderLog()}
function renderLog(){const now=Date.now();const h=S.log.filter(l=>now-l.at<(l.c==='bad'?20000:11000)).map(l=>`<div class="${l.c}">${l.t}</div>`).join('');const e=$('log');if(e._h!==h){e._h=h;e.innerHTML=h}}
const cnt=t=>S.b.concat(...parked().map(q=>q.b)).filter(b=>b.type===t).length;
const has=t=>S.b.some(b=>b.type===t&&(b.wk||!B[t].need))||tcnt(t)>0,deals=()=>Object.values(S.nat).filter(o=>o.tr&&!o.dead).length;
const GOALSET=[
 [['มีบ้าน 6 หลัง',()=>cnt('house')>=6],['สร้างโรงไม้ใกล้ป่า',()=>has('lumber')],['เลือกหัวข้อวิจัย (ปุ่มเทคโนโลยี)',()=>S.res||Object.keys(S.tech).length],
  ['มีนาที่ได้น้ำ หรือทุ่งเลี้ยงสัตว์ รวม 3 แห่ง',()=>S.b.filter(b=>b.type==='farm'&&waterOf(b)>=.9||b.type==='herd').length>=3],['สร้างฉางข้าวและตลาด',()=>has('granary')&&has('market')],
  ['ทำสนธิสัญญาการค้า (ปุ่มแผนที่เอเชีย)',()=>deals()>0],['เมืองมีคน 80 คน',()=>popAll()>=80],['สร้างสำนักศึกษา',()=>has('school')],['สร้างค่ายทหาร',()=>has('barracks')],
  ['ปิดแนวป้องกันรอบฉาง (กำแพงหรือแม่น้ำ)',()=>S.b.some(b=>b.type==='granary'&&walled(b))],['ขุดบารายไว้รับปีแล้ง',()=>cnt('baray')>0],['ระบายย่านบ้าน ให้ชาวเมืองสร้างเอง',()=>S.Z.includes(1)],['มีบ้านระดับ 2 ขึ้นไป 3 หลัง',()=>S.b.filter(b=>b.hl>0).length>=3]],
 [['เมืองมีคน 150 คน',()=>popAll()>=150],['สร้างท่าเรือ',()=>has('port')],['มีสนธิสัญญาการค้า 3 ฉบับ',()=>deals()>=3],['สร้างป้อมปราการ',()=>has('fort')],['สร้างเวิร์กช็อป 2 แห่ง',()=>cnt('workshop')>=2]],
 [['สร้างมหาวิทยาลัย',()=>has('university')],['สร้างธนาคาร',()=>has('bank')],['มีเทคโนโลยี 20 อย่าง',()=>Object.keys(S.tech).length>=20],['เมืองมีคน 250 คน',()=>popNow()>=250]],
 [['สร้างโรงงานห่างจากบ้าน',()=>has('factory')],['สร้างสถานีรถไฟ',()=>has('station')],['คุมอิทธิพลยุโรปไม่ให้เกิน 40',()=>S.euro<40],['บ้านทุกหลังมีหมอดูแล',()=>S.b.filter(b=>b.type==='house').every(h=>h.doc)]],
 [['สร้างศูนย์วิจัย',()=>has('lab')],['สร้างโรงไฟฟ้า',()=>has('power')||has('reactorb')],['ไม่มีหนี้ต่างชาติ',()=>S.debt<1],['เมืองมีคน 400 คน',()=>popNow()>=400]],
 [['มีเทคโนโลยี 48 อย่าง',()=>Object.keys(S.tech).length>=48],['ความสุข 70',()=>S.hap>=70],['ความไว้ใจเฉลี่ย 50',()=>avgTrust()>=50]]];
const set=(id,v,low)=>{const e=$(id);if(e.textContent!==v)e.textContent=v;e.classList.toggle('low',!!low)};
function ui(){
  townUI();auUI();festUI();const pop=popNow(),food=realFood();
  set('sMoney',''+Math.floor(S.money),S.money<30);set('sInc',` ${S.inc<0?'−':'+'}${Math.abs(Math.round(S.inc*ROUND))}/รอบ`,S.inc<0);set('sWood',''+Math.floor(S.wood),S.wood<10);set('sFood',''+Math.round(food+S.missing),food+S.missing<pop*.6);
  set('sIron',''+Math.floor(S.iron));set('sGoods',''+Math.floor(S.goods));set('sStab',''+Math.round(S.stab),S.stab<35);set('sPop',`${pop} / ${S.b.reduce((a,b)=>a+(b.type==='house'?hc(b):0),0)}`,S.homeless>0);set('sIdle',''+(S.idle||0));set('sHap',''+Math.round(S.hap),S.hap<45);set('sArmy',`${soldiers()} (${Math.round(myPow())})`);
  set('cYear',`ปี ${Math.floor(year())}`);set('cEra',`ยุคที่ ${S.era+1} ${ERAS[S.era].n}`);set('cSeason',S.dryNow?'ภัยแล้ง':S.clock<RAIN?'ฤดูฝน':'ฤดูแล้ง');
  $('cBar').style.width=S.clock/ROUND*100+'%';const left=Math.max(0,Math.ceil(ROUND-S.clock));set('cNext',S.over?'เล่นอิสระ':`ประชุมในอีก ${left/60|0}:${String(left%60).padStart(2,'0')}`);
  set('cRun',S.speed?`เวลาเดินอยู่ ${S.speed}x`:'หยุดเวลาอยู่');$('clock').classList.toggle('paused',!S.speed);$('callNow').hidden=$('mCall').hidden=S.over;set('play',S.speed?'หยุด':'เล่น');$('play').classList.toggle('on',!S.speed);set('spd',`${S.speed||last||1}x`);$('undo').hidden=!S.undo;document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',+b.dataset.speed===S.speed));
  const GO=GOALSET[S.era];GO.forEach(([,f],i)=>{if(!S.gl[i]&&f())S.gl[i]=1});const left3=GO.filter((_,i)=>!S.gl[i]).slice(0,3),dn=GO.length-GO.filter((_,i)=>!S.gl[i]).length;
  const gh=`<h3>สิ่งที่ควรทำ ${dn}/${GO.length}</h3><ul>`+(left3.map(([t],i)=>`<li class="${i?'':'now'}">${t}</li>`).join('')||'<li class="done">ทำครบทุกอย่างของยุคนี้แล้ว</li>')+'</ul>'+(S.res?`<p class="d">วิจัย ${TECH[S.res].n} ${S.res==='bomb'?`วันที่ ${Math.floor(S.bombD)}/500`:`${Math.min(100,Math.floor(S.rp/TCOST[TECH[S.res].e]*100))}%`}</p>`:'');
  const e=$('goals');if(e._h!==gh){e._h=gh;e.innerHTML=gh}
  document.querySelectorAll('#tools [data-t]').forEach(b=>{const t=b.dataset.t;b.classList.toggle('on',tool===t);b.setAttribute('aria-pressed',tool===t);if(t==='x'){b.lastChild.textContent=tool==='x'?'กำลังรื้อ':'ปุ่ม X';return}b.hidden=B[t].c!==cat||(B[t].e||0)>S.era+1;if(b.hidden)return;const fr=S.free[t]||0,lk=lock(t),l=b.querySelector('small'),v=t==='zx'?'ลากคลุม':isZ(t)?(CIT[t+'n']||DEM[CIT[t]||0]):tool===t?mv?'กำลังย้าย':'กำลังวาง':fr?`ฟรี ${fr}`:lk?((B[t].e||0)>S.era?`ล็อก ยุค ${B[t].e+1}`:'ล็อก ต้องวิจัย'):price(t)+(B[t].w?` ไม้${B[t].w}`:'')+(B[t].i?` เหล็ก${B[t].i}`:'');if(l.textContent!==v)l.textContent=v;b.classList.toggle('locked',!!lk);b.classList.toggle('dem',isZ(t)&&CIT[t]===2);b.classList.toggle('poor',!lk&&!fr&&!(S.money>=price(t)&&S.wood>=(B[t].w||0)&&S.iron>=(B[t].i||0)))});actUI();
  document.querySelectorAll('#cats button').forEach((b,i)=>b.classList.toggle('on',i===cat));
  alertsUI();info();renderLog();if(!tool)hint('');
}
function info(){
  const e=$('info');if(!sel||!S.b.includes(sel)){sel=null;e.hidden=true;return}const b=sel,d=B[b.type],r=[],P=(c,t)=>r.push(`<p class="${c}">${t}</p>`);
  if(d.need){const q=problem(b);r.push(b.off?'<p class="tag wait">พักงานอยู่</p>':q&&(q.k==='road'||q.k==='worker'||q.k==='flood')?'<p class="tag stop">หยุดทำงาน</p>':b.wk<d.need&&!ONE.includes(b.type)?'<p class="tag part">ทำงานไม่เต็มที่</p>':'<p class="tag run">กำลังทำงาน</p>')}
  if(b.type!=='palace')b.on?P('g','ถนนเชื่อมถึงวัง'):P('r','ไม่มีถนนเชื่อมถึงวัง');
  if(b.off)P('d','พักงานอยู่ คนงานไปทำที่อื่น');else if(d.need)P(b.wk<(ONE.includes(b.type)?1:d.need)?'r':'g',`คนงาน ${b.wk}/${d.need}${ONE.includes(b.type)&&b.wk&&b.wk<d.need?' (1 คนก็พอ)':''}${b.wk&&b.eff<b.wk/d.need*.9?' (เดินไกล งานช้า)':''}`);
  if(b.type==='farm'){const w=waterOf(b);P(w>.8?'g':'r',b.flood>0?'น้ำท่วม':`น้ำ ${Math.round(w*100)}%`);P('d',`รอเก็บเกี่ยว ${Math.floor(b.stock)} ถัง`)}
  if(b.type==='herd')P('',`ทุ่งหญ้า ${Math.round(pasture(b)*100)}% รอส่ง ${Math.floor(b.stock)} ถัง`);if(d.sci)P('g',`เทคโนโลยี +${Math.round(d.sci*b.eff)} ต่อตา`);if(d.df)P('g',`กำลังป้องกัน +${Math.round(d.df*(1+S.era*.25))}`);
  if(store(b)){P('',`นับได้จริง ${Math.round(b.stock)} / ${Math.round(capOf(b))} ถัง`);P('d',`ข้าวจริงทั้งเมือง ${Math.round(realFood())} คลังรายงาน ${Math.round(realFood()+S.missing)}`)}
  if(b.type==='market')P('',`ข้าวพร้อมแจก ${Math.round(b.stock)} ถัง`);
  if(['granary','market','house'].includes(b.type))walled(b)?P('g','อยู่ในแนวป้องกัน'):P('d','อยู่นอกแนวป้องกัน');
  if(b.type==='house'){if(b.ill>0&&b.pop){const c=curing(b);r.push(`<p class="tag ${c?'part':'stop'}">${c?'กำลังรักษา':'มีคนป่วย'} ${Math.min(b.illN,b.pop)} คน</p>`);P(c?'g':'r',c?'ใกล้หายแล้ว':`${ILLWHY[b.illC][0]} · เหลือเวลารักษา ${Math.ceil(b.ill)} วินาที`);if(!c)P('d','วิธีแก้: '+ILLWHY[b.illC][1])}P('g',`${HLN[b.hl||0]} ระดับ ${(b.hl||0)+1}/4`);{const nx=(b.hl||0)<3&&lvNeed(b).slice(0,(b.hl||0)+1).flat().filter(q=>!q[1]).map(q=>q[0]);if(b.keep)P('d','คุณสั่งให้คงระดับนี้ไว้');else if(nx)P(nx.length?'d':'g',nx.length?`จะยกระดับเมื่อ: ${nx.join(' ')}`:b.pop<hc(b)*.6?'จะยกระดับเมื่อมีคนอยู่มากกว่านี้':'กำลังยกระดับ')}P('',`อยู่ ${b.pop}/${hc(b)} คน ความสุข ${Math.round(b.hap)}`);if(popNow()>crowdCap()*.8)P('d',`ยุคนี้เมืองรับคนได้ราว ${crowdCap()} คน`);b.sup&&b.sup.length?P(b.hunger>8?'r':'g',b.hunger>8?'ตลาดหรือวังใกล้บ้านนี้ไม่มีข้าวเหลือ':'ได้กินข้าว'):P('r','ไกลจากตลาดและวังเกินไป');P(b.wet?'g':'r',b.wet?'ใกล้น้ำสะอาด':'ไกลน้ำ เสี่ยงโรค');if(b.smog)P('r','อยู่ในควันและฝุ่น');if(b.god)P('g','ใกล้ศาสนสถาน');if(b.doc)P('g','มีหมอดูแล');if(b.fear)P('r','กลัวทหารที่อยู่ใกล้')}
  if(b.jam>.04)P('r',`ถนนแออัด งานช้าลง ${Math.round(b.jam*100)}%`);if(b.own)P('d','ชาวเมืองสร้างเอง รื้อหรือย้ายแล้วคนจะไม่พอใจ');if(young(b.pd)&&(b.pd[1]||b.pd[2]||b.pd[3]))P('g',`รื้อใน ${dayLeft(b.pd)} วินาทีนี้ ได้คืน ${backTx(b.pd[1]>>1,b.pd[2]>>1,b.pd[3]>>1)}`);
  if(b.type==='barracks'){const g=garOf(S.at);P('',`แม่ทัพประจำการ ${g.c.n}`);P(g.v?'g':'d',`${spName(S.at)} ${Math.min(g.v,solIn(S.at))} จาก ${solIn(S.at)} หมวด${g.t?` · กำลังฝึก ${g.t}`:''}`)}
  if(b.type==='inn'){const o=innOver(),p=Math.round(innRisk()*100);P('g',`บ้านในระยะ 10 ช่องสุขขึ้น ขุนนางภักดีขึ้น`);P(o?'r':'d',`มี ${innsN()} แห่ง เมืองนี้รับได้ ${innMax()} แห่ง`);P(o||S.rare?'r':'d',S.rare?S.rmed?'โรคหายากกำลังหมดไป':'โรคหายากกำลังระบาด':`โอกาสเกิดโรคหายาก ${p}% ต่อรอบ`);if(S.rare&&!S.rmed)P('d','ปิดโรงเตี๊ยมทุกแห่ง หรือจ้างหมอจากแดนไกลในหน้าทรัพยากร')}
  if(b.type==='craft'||b.type==='craft2'){const w=craftW(b.type),q=WARE[w];P(b.on&&b.wk?'g':'r',`ได้${q[0]} ${(b.on&&b.wk&&!b.off?wRate(b)*ROUND:0).toFixed(0)} ต่อรอบ · ในคลัง ${Math.floor(S.wr[w])}`);P('d',`เมืองใช้แล้ว${q[4]}`)}
  if(b.type==='mine'){const e=b.on&&!b.off?b.eff:0;if(goldTown())P(e?'g':'r',`<b>ขุดทองได้เงิน ${Math.round(mineGold(e))} ต่อการประชุม</b>`);P('',`ขุดเหล็กได้ ${Math.round(mineIron(e))} ต่อการประชุม`)}
  if(b.type==='lumber')P('',`ป่ารอบๆ ${Math.min(100,Math.round(forest(b)/14*100))}%`);
  if(b.type==='baray')P('',`น้ำในอ่าง ${Math.round(b.lvl*100)}%`);
  const xb=b.type==='arena'?arInfo(b,P):b.type==='joy'?joyInfo(b,P):b.type==='palace'&&atHome()?(P('g',`${PLN[palLv()-1]} ระดับ ${palLv()} · ${palGT(palLv())}`),`<button id="palB" class="${palOK()?'on':''}">${palLv()>=6?'ดูวัง':palOK()?'อัปเกรดวังได้แล้ว':'อัปเกรดวัง'}</button>`):'';
  const h=`<h3>${d.n}</h3><p class="d">${d.d}</p>${r.join('')}<div class="row">${xb}${b.type==='palace'||b.type==='estate'?'':`${fixed(b)?'':`<button id="mvB">ย้าย (${mvTx(b)})</button>`}<button id="rm">รื้อ</button>`}${d.need?`<button id="off">${b.off?'เปิดงาน':'พักงาน'}</button>${b.off?'':`<button id="pri" aria-pressed="${!!b.pri}" class="${b.pri?'on':''}">${b.pri?'ได้คนก่อนอยู่':'ให้คนที่นี่ก่อน'}</button>`}`:''}${b.type==='house'?`<button id="kp" class="${b.keep?'on':''}">${b.keep?'ให้ยกระดับได้':'คงระดับนี้'}</button>`:''}${b.type==='market'&&b.wk?`<button id="bw" ${S.money<60?'disabled':''}>ซื้อไม้ 20 (จ่าย 60)</button>`:''}${b.type==='barracks'?'<button id="grb">ฝึกทหารถิ่น</button>':''}<button id="cl">ปิด</button></div>`;
  if(e._h!==h||e.hidden){e._h=h;e.hidden=false;e.innerHTML=h;$('cl').onclick=()=>select(null);joyBind();if($('arB'))$('arB').onclick=()=>{arShow(b);info()};if($('palB'))$('palB').onclick=()=>{select(null);openPanel('pal')};if($('grb'))$('grb').onclick=()=>{select(null);PA.garr(S.at)};if($('kp'))$('kp').onclick=()=>{b.keep=b.keep?0:1;b.lt=0;info();save()};if($('off'))$('off').onclick=()=>{b.off=!b.off;assign();info();save()};if($('pri'))$('pri').onclick=()=>{b.pri=!b.pri;assign();ui();save()};if($('mvB'))$('mvB').onclick=()=>startMove(b);if($('rm'))$('rm').onclick=()=>demolish(targets(b,b));if($('bw'))$('bw').onclick=()=>{if(S.money>=60){S.money-=60;S.wood+=20;save()}}}
}
function select(b){sel=b;if(S)info()}
// บนจอสัมผัส: แตะเพื่อเล็งก่อน แล้วกดยืนยันหรือแตะซ้ำที่เดิม
let aim=null;
function actUI(){if(mv&&!S.b.includes(mv))return setTool(null);const a=$('act');a.hidden=!tool;if(!tool)return;const nm=tool==='x'?'กำลังรื้อ':tool==='zx'?'กำลังลบย่าน':mv?`กำลังย้าย: ${B[tool].n}`:`กำลังวาง: ${B[tool].n}`;if($('actName').textContent!==nm)$('actName').textContent=nm;
  $('actFlip').hidden=tool==='x'||isZ(tool)||!!B[tool].line||['farm','baray'].includes(tool);const ok=$('actOk'),tx=pend?tool==='zx'?'ลบเลย':'วางเลย':tool==='x'?'รื้อเลย':mv?'ย้ายมานี่':'วางตรงนี้';ok.hidden=!aim&&!pend;$('actNo').hidden=ok.hidden;$('actEnd').hidden=!ok.hidden;if(pend)ok.disabled=!(isZ(tool)?zoneRect(tool,pend.a,pend.b):lineInfo(tool,lineCells(pend.a,pend.b)).ok).length;if(ok.title!==tx){ok.title=tx;ok.setAttribute('aria-label',tx)}
  if(aim){if(tool==='x'){const R=targets(aim,hover);ok.disabled=!R.b.length&&!R.g.length}else{const s=B[tool].s>>1;ok.disabled=!tryAt(aim.x-s,aim.y-s).ok}}
  if(!hover&&mv)hint(`<b>ย้าย${B[tool].n}</b> ${mvTx(mv)} · เลือกที่ใหม่บนแผนที่`);
  else if(!hover&&!pend&&matchMedia('(pointer:coarse)').matches)hint(tool==='x'?'แตะหรือลากกรอบคลุมสิ่งที่จะรื้อ ใช้สองนิ้วเลื่อนแผนที่':tool==='zx'?'ลากนิ้วเป็นกรอบคลุมย่านที่จะลบ แล้วกด ✓ หรือแตะสองครั้ง':isZ(tool)?'ลากนิ้วเป็นกรอบเพื่อกำหนดย่าน แล้วกด ✓ หรือแตะสองครั้ง':B[tool].line?'ลากนิ้วเป็นแนว แล้วกด ✓ หรือแตะสองครั้ง ใช้สองนิ้วเลื่อนแผนที่':'แตะแผนที่เพื่อเลือกที่วาง ใช้สองนิ้วเลื่อนแผนที่')}
function confirmAim(){if(!aim||!tool||!hover)return;if(tool==='x')demolish(targets(aim,hover));else{const s=B[tool].s>>1,m=doAt(aim.x-s,aim.y-s);if(m){note(m,'bad');return}}aim=null;hover=null;save();ui()}
$('actOk').onclick=()=>pend?confirmPend():confirmAim();$('actNo').onclick=dropPend;$('actFlip').onclick=()=>{flip=!flip};$('actEnd').onclick=()=>setTool(null);
$('alertTab').onclick=()=>{$('right').classList.toggle('open');$('goals').classList.remove('open');alertsUI()};
$('goals').onclick=()=>{$('goals').classList.toggle('open');$('right').classList.remove('open');alertsUI()};
{const[a,b]=$('zoomer').children;a.onclick=()=>zoom(1);b.onclick=()=>zoom(-1);
 const R=document.documentElement.style,m=()=>{for(const[v,id]of[['--top','top'],['--clk','clock'],['--tools','tools'],['--cats','cats']])R.setProperty(v,$(id).offsetHeight+'px')},ro=new ResizeObserver(m);['top','clock','tools','cats'].forEach(i=>ro.observe($(i)))}
let toolX=0;
function setTool(t){if(!tool)toolX=$('tools').scrollLeft;tool=tool===t&&!mv?null:t;mv=null;$('act').hidden=!tool;if(!tool)$('tools').scrollLeft=toolX;drag=null;aim=null;pend=null;if(matchMedia('(pointer:coarse)').matches)hover=null;$('right').classList.remove('open');cv.classList.toggle('tool',!!tool);if(tool)select(null);hint(tool&&tool!=='x'?`<b>${B[tool].n}</b> ${B[tool].d}`:tool?'คลิกเพื่อรื้อทีละอย่าง หรือลากกรอบเพื่อรื้อหลายอย่าง':'')}
let cat=0;
function buildTools(){const T0=$('tools');T0.innerHTML='';TOOLS.concat('x').forEach(t=>{const b=document.createElement('button');b.dataset.t=t;if(t!=='x'){b.title=B[t].d;const s=SP(t,styleNow(),S.era).c,c=mkCanvas(s.width,s.height);c.getContext('2d').drawImage(s,0,0);b.append(c)}
  const n=document.createElement('span');n.textContent=t==='x'?'รื้อ':B[t].n;b.append(n,document.createElement('small'));if(t==='x')b.lastChild.textContent='ปุ่ม X';b.onclick=()=>{const k=t!=='x'&&lock(t);if(k)return note(`${B[t].n}: ${k}`,'bad');setTool(t)};T0.append(b)})}
CATS.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{const T=document.body.classList;T.toggle('tray',!(T.contains('tray')&&cat===i));cat=i;$('tools').scrollLeft=0;if(tool&&tool!=='x')setTool(null);ui()};$('cats').append(b)});
document.querySelectorAll('#menu [data-p]').forEach(b=>b.onclick=()=>{setTool(null);openPanel(b.dataset.p)});$('fest').onclick=()=>{setTool(null);openPanel('folk')};$('mNew').onclick=()=>intro();
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{S.speed=+b.dataset.speed});
$('callNow').onclick=()=>openCouncil();$('undo').onclick=undo;

const pick=e=>{const wx=e.clientX/Z+cam.x,wy=e.clientY/Z+cam.y,x=Math.floor((wx/16+wy/8)/2),y=Math.floor((wy/8-wx/16)/2);return inMap(x,y)?{x,y}:null};
const ptr=new Map();
let pinch=0;const span=()=>{const[a,b]=[...ptr.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptr.size===2)pinch=span();if(ptr.size<2)hover=pick(e);const pan=e.button||!tool||ptr.size>1;drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,pan,mv:0,id:e.pointerId};if(!pan&&hover){if(tool==='x'||isZ(tool))drag.rect={...hover};else if(B[tool].line)drag.line={...hover}}};
cv.onpointermove=e=>{const h=pick(e);if(ptr.has(e.pointerId))ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptr.size===2){const d=span(),k=d/(pinch||d);if(k>1.22||k<.82){const[a,b]=[...ptr.values()];zoom(k>1?1:-1,(a.x+b.x)/2,(a.y+b.y)/2);pinch=d;if(drag){const p=ptr.get(drag.id);if(p){drag.x=p.x;drag.y=p.y;drag.cx=cam.x;drag.cy=cam.y;drag.mv=9}}}}
  else if(h&&!(e.pointerType==='touch'&&drag&&drag.pan))hover=h;if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.mv=Math.max(drag.mv,Math.hypot(dx,dy));if(drag.pan&&drag.mv>4){cam.x=drag.cx-dx/Z;cam.y=drag.cy-dy/Z}};
// แตะหรือคลิกสองครั้งเร็วๆ ที่เดิม
let tapL=null;const dblTap=(e,d)=>{if(d.mv>=8){tapL=null;return false}const t=performance.now(),o=tapL,y=!!o&&o.tool===tool&&t-o.t<400&&Math.hypot(e.clientX-o.x,e.clientY-o.y)<24;tapL=y?null:{t,x:e.clientX,y:e.clientY,tool};return y};
const up=e=>{ptr.delete(e.pointerId);const d=drag;if(!d||d.id!==e.pointerId)return;const h=pick(e);
  if(e.type==='pointercancel'){drag=null;return}
  if(d.pan){drag=null;if(d.mv<=4&&!h&&!tool&&e.button!==2)return nearTap(e);if(d.mv<=4&&h){if(e.button===2)pend?dropPend():setTool(null);else if(!tool){const k=net.occ[I(h.x,h.y)];select(k?byId(k):null)}}return}
  if(!h){drag=null;return}const dbl=dblTap(e,d);
  if(isZ(tool)||tool!=='x'&&B[tool].line){const a=d.rect||d.line||h,t=e.pointerType==='touch',one=q=>q.a.x===q.b.x&&q.a.y===q.b.y,n={a,b:h};drag=null;if(t)hover=null;if(dbl&&pend){confirmPend();return ui()}if(!(pend&&one(n)&&!one(pend)))pend=n;return ui()} // มือไปโดนจุดเดียว ไม่ทับแนวที่ลากไว้
  if(e.pointerType==='touch'){drag=null;hover=h;
    if(tool==='x')aim=d.rect||h;else{const n=B[tool].s,s=n>>1,same=aim&&d.mv<8&&h.x>=aim.x-s&&h.x<aim.x-s+n&&h.y>=aim.y-s&&h.y<aim.y-s+n;if(same){hover=aim;confirmAim()}else aim=h}
    return ui()}
  if(tool==='x'){if(d.rect)demolish(targets(d.rect,h))}
  else{const s=B[tool].s>>1,m=doAt(h.x-s,h.y-s);if(m&&!dbl)note(m,'bad')}
  drag=null;save()};
cv.onpointerup=up;cv.onpointercancel=up;cv.oncontextmenu=e=>e.preventDefault();
function zoom(d,mx=innerWidth/2,my=innerHeight/2){const o=Z,L=[1,1.5,2,3,4,5];let i=L.findIndex(v=>v>=o-.01);if(i<0)i=5;Z=L[Math.max(0,Math.min(5,i+Math.sign(d)))];if(o===Z)return;cam.x+=mx/o-mx/Z;cam.y+=my/o-my/Z;resize()}
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1:-1,e.clientX,e.clientY)},{passive:false});
const keys={};let last=1,wideP=innerWidth>innerHeight;
addEventListener('keydown',e=>{if(panel){if(e.code==='Escape')closePanel();return}if(!$('modal').hidden)return;keys[e.code]=1;if(e.code==='Space'){e.preventDefault();if(document.activeElement)document.activeElement.blur();if(S.speed){last=S.speed;S.speed=0}else S.speed=last}
  if(e.key==='Enter'&&pend){e.preventDefault();confirmPend();return}if(e.code==='Escape'){if(pend)return dropPend();setTool(null);select(null)}if(e.code==='KeyR')flip=!flip;if(e.code==='KeyX')setTool('x');if(e.code==='KeyM'&&sel)startMove(sel);if(e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){e.preventDefault();undo()}if(e.code==='Delete'&&sel)demolish(targets(sel,sel));if(e.key==='+'||e.key==='=')zoom(1);if(e.key==='-')zoom(-1);if(['1','2','3'].includes(e.key))S.speed=[1,2,4][e.key-1]});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
addEventListener('resize',()=>{const x=cam.x+CW/2,y=cam.y+CH/2,o=innerWidth>innerHeight;if(phone()&&o!==wideP){wideP=o;Z=o?1:1.5}resize();cam.x=x-CW/2;cam.y=y-CH/2});

// เซฟช่องเดียว ไม่มีการย้อน
const kept=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let playing=false; // เซฟเฉพาะเกมที่ผู้เล่นเริ่มแล้ว
function save(){if(playing)try{localStorage.setItem(netSave(),JSON.stringify(S))}catch(e){}}
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
$('auto').onclick=()=>openPanel('auto');$('town').onclick=()=>{reAsk=0;openPanel('city')};
const phone=()=>matchMedia('(max-width:760px),(max-height:500px)').matches;
if(phone()){Z=wideP?1:1.5;resize()}
function menuOpen(o){if(o)document.body.classList.remove('tray');$('top').classList.toggle('more',o);$('mMore').textContent=o?'ปิด':'เมนู';$('mMore').setAttribute('aria-expanded',o)}
$('mMore').onclick=()=>menuOpen(!$('top').classList.contains('more'));$('menu').addEventListener('click',()=>menuOpen(false));$('mMap').onclick=()=>{menuOpen(false);openPanel('map')};
$('play').onclick=()=>{if(S.speed){last=S.speed;S.speed=0}else S.speed=last||1;ui()};$('spd').onclick=()=>{const v=S.speed||last||1;last=v>=4?1:v*2;if(S.speed)S.speed=last;ui()};$('mCall').onclick=()=>openCouncil();
$('mFull').onclick=()=>{const d=document,e=d.documentElement;if(d.fullscreenElement)return d.exitFullscreen();if(e.requestFullscreen)e.requestFullscreen().catch(()=>note('เบราว์เซอร์นี้เปิดเต็มจอไม่ได้'));else note('บน iPhone ให้กดปุ่มแชร์ แล้วเลือก "เพิ่มไปยังหน้าจอโฮม" แถบเบราว์เซอร์จะหายไป แต่ต้องคัดลอกรหัสเซฟไปเปิดต่อเอง')};
// รหัสเซฟ: ข้อความที่คัดลอกไปเก็บหรือเปิดต่อเครื่องอื่นได้
async function packSave(){const z=new Blob([JSON.stringify(S)]).stream().pipeThrough(new CompressionStream('gzip')),u=new Uint8Array(await new Response(z).arrayBuffer());let t='';for(const c of u)t+=String.fromCharCode(c);return btoa(t)}
async function openSave(code){const u=Uint8Array.from(atob(code.replace(/\s/g,'')),c=>c.charCodeAt(0)),o=JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  // รหัสอาจมาจากคนอื่น จึงไม่รับข้อความที่มีโค้ดหน้าเว็บปน
  if(!o||o.v!==2||!Object.hasOwn(HOME,o.civ)||!Array.isArray(o.b)||!Array.isArray(o.T)||o.T.length!==N*N||/[<>]/.test(JSON.stringify(o)))throw 0;return o}
function resume(o){S=o;const old0=S.hard===undefined;fixS();playing=true;sel=null;$('modal').hidden=true;$('modal').innerHTML='';buildMap();calcMods();civLook();recalc();if(S.council)renderCouncil();else if(S.evt)openEvent(S.evt);else if(S.over&&!S.free4)ending(S.endk);center(26,25);if(old0)note('ใหม่: เลือกระดับความยากได้ที่ปุ่มเซฟเกม')}
let pickC='khmer',pickG='free',pickH=1;
const GN={land:['ดินแดน','ครอง 10 ดินแดน'],rich:['ความมั่งคั่ง','เงิน 15,000 และหนี้น้อยกว่า 1,000'],people:['ประชาชนมีสุข','ความสุข 75 และคน 400'],know:['ความรู้','เทคโนโลยี 48 อย่าง'],free:['ใช้ชีวิตไปเรื่อยๆ','ไม่มีเป้าหมายบังคับ']};
function intro(){
  const el=$('modal'),run=playing&&!S.over,old1=kept('nakhon-v1');el.hidden=false;closePanel();setTool(null);
  const c=NAT[pickC],t=el.scrollTop;el.innerHTML=`<div class="sheet wide"><canvas id="pic"></canvas><div class="in"><h2>บัลลังก์แห่งเอเชีย</h2>
  <p>ปี 1206 มองโกลเพิ่งรวมเผ่า คุณจะสร้างเมืองหลวงและนำผู้คนของคุณไปจนถึงปี 2000 เลือกเองว่าจะวางอะไรไว้ตรงไหน จะไว้ใจใคร และจะเป็นผู้นำแบบไหน</p>
  <h3>คุณจะเป็นใคร</h3><div class="civs">${Object.keys(HOME).map(k=>`<button data-c="${k}" class="${k===pickC?'on':''}"><i style="background:${NAT[k].col}"></i>${NAT[k].n}</button>`).join('')}</div>
  <div class="civ"><b>${c.n}</b> นำโดย${c.ti} ${c.ruler} · ${REG[c.reg].n} · กำลังเริ่มต้น ${c.base}<br>${c.d}<br><span class="g">${modText(c.eff)}</span><br>♪ เพลงประจำเผ่า ${songLine(pickC)}<br>${folkLine(HOME[pickC])}</div>
  <h3>เป้าหมายของคุณ</h3><div class="civs">${Object.entries(GN).map(([k,v])=>`<button data-g="${k}" class="${k===pickG?'on':''}">${v[0]}</button>`).join('')}</div><p class="d">${GN[pickG][1]}</p>
  <h3>ระดับความยาก</h3><div class="civs">${HARD.map((h,i)=>`<button data-h="${i}" class="${i===pickH?'on':''}">${h.n}</button>`).join('')}</div><p class="d">${HARD[pickH].d}<br>${hardTx(pickH)}</p>
  <p class="d">ลากเพื่อเลื่อนแผนที่ หมุนล้อเพื่อซูม ปุ่ม R หมุนอาคาร เว้นวรรคหยุดเวลา และวางผังตอนหยุดได้ สิ่งที่ตัดสินไปแล้วย้อนไม่ได้</p>
  <div class="acts"><button class="go" id="start">เริ่มครองเมือง</button><button id="withF">เล่นกับเพื่อน</button>${run?'<button id="back">กลับไปเกมเดิม</button>':''}${old1?'<a href="prototype/index.html">เปิดเมืองต้นแบบเดิมของคุณ</a>':''}</div>${run?'<p class="r">เริ่มเกมใหม่จะลบเกมที่เล่นอยู่</p>':''}
  <h3>รหัสเซฟ</h3><p class="d">เกมเซฟเองในเบราว์เซอร์นี้ ถ้าล้างข้อมูลเบราว์เซอร์เซฟจะหาย คัดลอกรหัสเก็บไว้ หรือใช้เปิดต่อที่เครื่องอื่น</p>
  <textarea id="code" rows="2" aria-label="รหัสเซฟ" placeholder="วางรหัสเซฟที่นี่"></textarea><div class="acts">${run?'<button id="cOut">คัดลอกรหัสเซฟ</button>':''}<button id="cIn">เปิดจากรหัส</button><span id="cMsg" class="d" aria-live="polite"></span></div></div></div>`;
  const msg=t=>{$('cMsg').textContent=t};
  if($('cOut'))$('cOut').onclick=async()=>{let c;try{c=await packSave()}catch(e){return msg('เบราว์เซอร์นี้สร้างรหัสไม่ได้')}if(!$('code'))return;$('code').value=c;try{await navigator.clipboard.writeText(c);msg('คัดลอกแล้ว')}catch(e){$('code').select();msg('เลือกข้อความให้แล้ว กดคัดลอกได้เลย')}};
  $('cIn').onclick=async()=>{let o;try{o=await openSave($('code').value)}catch(e){return msg('รหัสไม่ถูกต้องหรือไม่ครบ')}resume(o);save()};
  el.scrollTop=t;drawPic($('pic'),{steppe:'era0',desert:'era0',tropic:'treasure',temperate:'info'}[c.biome]);
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{pickC=b.dataset.c;SND.hear(pickC);intro()});el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{pickG=b.dataset.g;intro()});el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{pickH=+b.dataset.h;intro()});
  $('withF').onclick=()=>{el.hidden=true;el.innerHTML='';NF.civ=pickC;openPanel('net')};$('start').onclick=()=>{playing=true;newGame(pickC,pickG,pickH);recalc();el.hidden=true;el.innerHTML='';center(26,25);save()};if($('back'))$('back').onclick=()=>{el.hidden=true;el.innerHTML=''}}
let prev=0,uiT=0;
function loop(t){
  const dt=Math.min(.1,(t-prev)/1000||0);prev=t;const live=atlasLive(dt),open=!$('modal').hidden||!!panel&&!live;
  if(!open){if(!live){const v=dt*360/Z*1.5;if(keys.KeyA||keys.ArrowLeft)cam.x-=v;if(keys.KeyD||keys.ArrowRight)cam.x+=v;if(keys.KeyW||keys.ArrowUp)cam.y-=v;if(keys.KeyS||keys.ArrowDown)cam.y+=v}
    if(S.battle&&!S.over)showBattle();else if(S.evq.length&&!S.evt&&!S.over)openEvent(S.evq.shift());
    if(!NET.on)for(let i=0;i<S.speed&&!S.council&&$('modal').hidden&&!S.evq.length&&!S.battle;i++)step(dt);
    saveT+=dt;if(saveT>8){saveT=0;save()}}
  if(NET.on)netLoop(1);if(dirty)recalc();else if((frame%240)===0)drawGround();
  SND.tick(dt);draw();uiT+=dt;if(uiT>.15){uiT=0;ui()}
  requestAnimationFrame(loop)}
resize();
let old=null;try{old=JSON.parse(kept(KEY))}catch(e){}
if(old&&old.v===2){resume(old)}else{newGame();recalc();intro()}
center(26,25);demand();viewUI();ui();netBoot();requestAnimationFrame(loop);
