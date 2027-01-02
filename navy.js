// กองเรือ: ต่อเรือรบ ข้ามทะเลไปบุก และสกัดผู้บุกรุกกลางทะเล
const NAVY={song:1.2,goryeo:1.2,joseon:1.4,japan:1.1,java:1.2,maja:1.4,champa:1.1,viet:1.1,ming:1.3,malay:1.2,sunda:1,lanka:.9,mongol:.7,free:.5};
let COAST=null,LADJ={};
function seaInit(){ // ดินแดนที่ติดทะเล และดินแดนที่เดินบกถึงกัน
  buildMap();if(COAST)return;COAST=new Set();const land=(i,j)=>i>=0&&j>=0&&i<MW&&j<MH&&CELL[j*MW+i];for(const p in PROV)LADJ[p]=new Set();
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const a=CELL[j*MW+i];if(!a||a==='-')continue;for(const[u,v]of[[1,0],[0,1],[-1,0],[0,-1]]){const I=i+u,J=j+v;if(I<0||J<0||I>=MW||J>=MH)continue;const c=land(I,J);if(c&&c!=='-'&&c!==a)LADJ[a].add(c);if(!c){const x=WX+(I+.5)*DEG,y=WY-(J+.5)*DEG;if(!LAKE.some(p=>inPoly(x,y,p)))COAST.add(a)}}}}
const coastal=p=>{seaInit();return COAST.has(p)};
// เดินบกถึงได้จากดินแดนของเราหรือไม่ ถ้าไม่ได้ต้องไปทางเรือ
const bySea=p=>{seaInit();return COAST.has(p)&&!provs(S.civ).some(q=>LADJ[q].has(p))&&provs(S.civ).some(q=>COAST.has(q))};
const portsN=()=>S.b.filter(b=>b.type==='port'&&b.wk).length+tcnt('port'),shipCap=()=>portsN()*6+yardN()*6+(portsN()?Math.min(8,provs(S.civ).filter(p=>p!==S.home&&coastal(p)).length*2):0);
const shipCost=()=>({m:Math.round(60*(1+S.era*.6)*(1+S.infl)*(yardN()?.75:1)),w:S.era>=3?10:20,i:S.era>=3?12:0});
const shipPow=n=>n*3*(1+M('atk')*.6+S.exp)*(1+S.era*.2);
const seaMe=n=>shipPow(S.nav||0)+atkPow(n)*(S.nav?.2:.35);
const navFoe=p=>{const n=S.own[p],o=NAT[n]||{};return Math.max(4,Math.round(provDef(p)*.75*(NAVY[n]||(o.eu?1.6:o.biome==='steppe'?.4:.7))))};
const fleetOut=()=>S.ops.some(o=>o.sea);
function seaRaid(p){if(!portsN()||!coastal(S.home))return false;if(/เรือ|สลัด/.test(p.n))return true;const n=Object.keys(S.nat).find(k=>NAT[k].n===p.n);return!!n&&(!!NAT[n].eu||!provs(n).some(q=>LADJ[S.home].has(q)||provs(S.civ).some(m=>LADJ[m].has(q)))&&provs(n).some(coastal))}
// ทัพที่ไปทางเรือมาถึงน่านน้ำ: ต้องชนะกองเรือก่อนจึงขึ้นฝั่ง
function seaArrive(o,manual){
  if(S.own[o.to]===S.civ){o.end=1;return}const n=S.own[o.to];
  const b=mkBattle('op',{sea:1,n:o.n,src:o.src,sh:S.nav||0,me:seaMe(o.n),foe:navFoe(o.to)*(.9+R01()*.2),to:o.to,nat:S.nat[n]?n:null,fn:n==='free'?'ชาวเกาะ':NAT[n].n,land:o.to});if(o.ci!==undefined)b.ci=o.ci;
  o.end=1;if(manual)S.battle=b;else seaAuto(b)}
function seaAuto(b){const a=b.me0*(.8+R01()*.4)*comAtk(b),d=b.foe0*(.8+R01()*.4),win=a>d,k=win?Math.min(.5,d/a*.45):.7,sunk=Math.min(S.nav||0,Math.round(b.sh*k));S.nav=(S.nav||0)-sunk;const t=comResult({...b,turn:1},win);if(t)note(t);
  if(b.kind==='op')return seaEnd(b,win,Math.round(b.n*k*(win?.25:.45)),false,sunk);
  if(win){S.walk=S.walk.filter(w=>w.kind!=='raid');pow(1,4);S.stab=Math.min(100,S.stab+3);const F=S.nat[b.nat];if(F)F.pow*=.86;note(`กองเรือสกัด${b.fn}ได้กลางทะเล เสียเรือ ${sunk} ลำ`,'good')}
  else{const left=Math.max(1,Math.round(b.foe0*(1-Math.min(.5,a/d*.4))));for(const w of S.walk)if(w.kind==='raid'&&w.str)w.str=left;note(`กองเรือแพ้ เสียเรือ ${sunk} ลำ ผู้บุกรุกเหลือกำลัง ${left} และขึ้นฝั่งแล้ว`,'bad');raidBattle({n:b.fn,str:left,land:1})}}
function seaAutoRaid(p,nat){seaAuto({kind:'raid',sh:S.nav,me0:shipPow(S.nav),foe0:p.str,nat,fn:p.n,n:0,ci:S.com[0]&&S.com[0].id})}
function seaEnd(b,win,loss,no,sunk){
  if(no)return note('กองเรือหันหัวกลับโดยไม่ได้รบ');killPop(loss);garLoss(b.src,b.n,loss);S.exp=Math.min(.3,S.exp+.01);const F=S.nat[b.nat],k=sunk??(b.res?b.res.sunk:0);if(F)F.pow*=win?.93:.97;
  if(win){const n=b.n-loss;if(n>0)S.ops.push({to:b.to,n,src:b.src,t:0,dur:6,ci:b.ci,ld:1});news(`กองเรือของคุณชนะหน้า${PROV[b.to][0]} เสียเรือ ${k} ลำ ทัพกำลังขึ้นฝั่ง`,'good');mood(1)}
  else{mood(-3);S.stab-=2;news(`กองเรือแพ้หน้า${PROV[b.to][0]} เสียเรือ ${k} ลำ ทัพต้องหันกลับ`,'bad')}}
function pNavy(){const c=shipCost(),cap=shipCap(),n=S.nav||0,poor=S.money<c.m||S.wood<c.w||S.iron<c.i;
  return`<h3>กองเรือ</h3><p>เรือรบ <b>${n}</b> จาก ${cap} ลำ · กำลัง ${Math.round(shipPow(n))}${fleetOut()?' · <b class="r">ออกทะเลอยู่ เมืองไม่มีเรือเฝ้า</b>':''}</p><div class="acts">${btn('ship:1',`ต่อเรือรบ 1 ลำ (${c.m} ไม้${c.w}${c.i?` เหล็ก${c.i}`:''})`,poor||n>=cap)}${btn('ship:-1','ปลดเรือ 1 ลำ',!n||fleetOut())}</div><p class="d">${cap?'ท่าเรือและอู่ต่อเรือที่มีคนทำงานรับเรือได้แห่งละ 6 ลำ เรือสกัดผู้บุกรุกทางทะเลและคุ้มกันทัพที่ข้ามทะเล ถ้าเรือออกไปรบ เมืองจะไม่มีเรือเฝ้า':'ต้องมีท่าเรือที่มีคนทำงานก่อน'}</p>`}
const seaInfo=(p,n)=>bySea(p)?`<p class="d">ต้องไปทางเรือ กองเรือเขาราว ${navFoe(p)} กองเรือเรา ${Math.round(seaMe(n))}${S.nav?'':' <b class="r">คุณยังไม่มีเรือรบ</b>'}</p>`:'';
PA.ship=k=>{if(k==='-1'){if(S.nav>0&&!fleetOut())S.nav--}else{const c=shipCost();if(S.nav>=shipCap()||S.money<c.m||S.wood<c.w||S.iron<c.i)return;S.money-=c.m;S.wood-=c.w;S.iron-=c.i;S.nav=(S.nav||0)+1}S.inc=income();save()};
