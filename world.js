// แผนที่เอเชีย การทูต สงคราม และหน้าต่างระบบต่างๆ
const LAND=[
 [[28,56],[143,56],[140,54],[141,52],[140,48],[136,44.5],[132,43],[129.7,41],[127.5,39.7],[129.4,37],[129.2,35.3],[126.4,34.5],[126.8,37],[125,38],[124.5,39.8],[121.5,39],[121.8,40.8],[118,39.1],[119,37.3],[122.5,37.1],[119.3,35],[121.8,32],[121.9,30],[120,26.5],[117,23.6],[113.8,22.3],[110.4,21.2],[108,21.6],[105.8,19],[108.8,15.5],[109.3,12],[107,10.4],[105,8.7],[104.8,10.4],[102.5,12],[101,13.2],[100,13.3],[99.3,10],[100.5,7.2],[103,5.5],[103.6,1.4],[101.3,2.8],[100.3,6],[98.3,8.2],[98.7,11.5],[97.6,16.4],[94.5,16],[94.2,19],[92,21.5],[90.5,22.4],[87,21.4],[85,19.5],[82,16.6],[80.2,15],[80,11],[78.2,9],[77.5,8.1],[76,10.5],[74,15],[72.8,19],[72.8,21],[70.5,20.9],[69,22.3],[67,24.8],[61.5,25.1],[57.2,26.8],[54,26.6],[50.8,29.2],[48.8,30.3],[48,29.5],[50,26.7],[51.5,25.5],[54,24.2],[56.3,26],[56.8,24.2],[59.7,22.4],[57.5,19],[52,15.6],[45,12.8],[43.3,12.8],[42.5,16.5],[39,21.5],[35,28],[34.5,29.4],[33,28.5],[35.5,24],[37.3,21],[37,20],[28,20],[28,31],[32.3,31.2],[34.3,31.3],[35.8,35],[36,36.6],[32,36.2],[28,36.7]],
 [[130.9,34],[132.5,35.5],[136,36],[137,37.4],[139.5,38.5],[140.3,41.3],[141.5,41.3],[142,39.5],[140.8,35.7],[138,34.6],[135.7,33.5],[133,34.2]],[[129.7,33.3],[131,33.9],[132,33],[131,31],[130.2,31.3]],[[132.5,33.8],[134.5,34.3],[134.2,33.3],[132.8,32.8]],[[140,42],[141.5,45.3],[145.3,43.5],[143,42]],
 [[95.3,5.6],[98,4.2],[103.5,-.5],[106,-3.2],[105.8,-5.8],[102,-4],[99,0]],[[105.3,-6.5],[108.5,-6.7],[112.5,-6.8],[114.4,-7.8],[114.3,-8.6],[109,-7.8]],[[109,1.5],[112,2.5],[117,7],[119,5],[117.5,1],[116,-3.8],[113,-3.3],[110,-1.5]],[[119.5,.5],[124,1.2],[121,-1],[122.5,-4.5],[120.5,-5.5],[119.5,-3]],[[120.3,18.4],[122.2,18.4],[122,15],[124,12.8],[120.7,13.8]],[[122,7.5],[125.5,9.7],[126.4,7],[125.3,5.8]],[[80,9.5],[81.8,7.5],[80.5,6],[79.8,7.5]],[[121.5,25.2],[121,22.1],[120.2,23.2]],[[108.7,19.5],[110.8,20],[109.8,18.3]]];
const LAKE=[[[28,42],[31,41.2],[36,41.3],[41.5,41.7],[38,44.5],[33.5,44.5],[31,46.5],[28.5,44.5]],[[47.5,45.5],[52,46.8],[53,44.8],[51,43],[53.5,40],[54,37],[50,37.5],[49,40],[47.5,43]]];
const WX=28,WY=56,MW=240,MH=134,DEG=.5;
const inPoly=(x,y,p)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
let CELL=null,ADJ={};
function buildMap(){
  if(CELL)return;CELL=[];const ids=Object.keys(PROV);ids.forEach(i=>ADJ[i]=new Set());
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const x=WX+(i+.5)*DEG,y=WY-(j+.5)*DEG;let id=null;
    if(LAND.some(p=>inPoly(x,y,p))&&!LAKE.some(p=>inPoly(x,y,p))){let bd=1e9;for(const k of ids){const p=PROV[k],d=((p[1]-x)*Math.cos(y*Math.PI/180))**2+(p[2]-y)**2;if(d<bd){bd=d;id=k}}if(bd>190)id='-'}CELL.push(id)}
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const a=CELL[j*MW+i];if(!a||a==='-')continue;for(const[u,v]of[[1,0],[0,1]]){const b=i+u<MW&&j+v<MH&&CELL[(j+v)*MW+i+u];if(b&&b!=='-'&&b!==a){ADJ[a].add(b);ADJ[b].add(a)}}}
  SEA.forEach(([a,b])=>{ADJ[a].add(b);ADJ[b].add(a)})}
const provs=n=>Object.keys(S.own).filter(p=>S.own[p]===n);
const alive=n=>n===S.civ||(S.nat[n]&&!S.nat[n].dead&&provs(n).length>0);
const neighborsOf=n=>[...new Set(provs(n).flatMap(p=>[...ADJ[p]].map(q=>S.own[q])))].filter(m=>m!==n);
const trust=(n,v)=>{const o=S.nat[n];if(o)o.t=Math.max(0,Math.min(100,o.t+(v>0?v*(1-o.t/108):v)))};
const avgTrust=()=>{const a=Object.keys(S.nat).filter(n=>alive(n)&&!NAT[n].eu&&n!=='free');return a.length?a.reduce((s,n)=>s+S.nat[n].t,0)/a.length:100};
const EF=[1,1.25,1.7,2.5,4,6];
function targetPow(n){const k=provs(n).length,b=NAT[n].base*EF[S.era]*(.45+.55*Math.min(2.2,k/Math.max(1,S.nat[n].k0)));return n==='mongol'?b*[1.5,.6,.45,.35,.4,.45][S.era]:b}
function addNat(n,t){S.nat[n]={t:t??(25+R01()*20),pow:NAT[n].base*EF[S.era],k0:1,tr:0,ally:0,war:0,dead:0}}
function initWorld(){
  buildMap();S.own={};S.nat={};S.last={};S.news=[];S.wars=[];S.ops=[];S.pb={};
  for(const p in PROV)S.own[p]=PROV[p][3];
  for(const n of new Set(Object.values(S.own)))if(n!==S.civ)addNat(n);
  for(const n in S.nat){S.nat[n].k0=provs(n).length;S.nat[n].pow=targetPow(n)}
  if(S.nat.mongol)S.nat.mongol.t=12;
}
const news=(t,c)=>{S.news.unshift(`${Math.floor(year())}: ${t}`);S.news.length=Math.min(30,S.news.length);if(c)note(t,c)};
function transfer(p,to){const from=S.own[p];if(from===to)return;if(!NAT[from].eu)S.last[p]=from;S.own[p]=to;delete S.pb[p];
  if(to!==S.civ&&!S.nat[to])addNat(to);if(to!==S.civ)S.nat[to].dead=0;
  if(from!==S.civ&&!provs(from).length){S.nat[from].dead=1;S.nat[from].war=S.nat[from].tr=S.nat[from].ally=0;news(`${NAT[from].n}สิ้นชาติ`)}}
function declareWar(n,mine){const o=S.nat[n];if(!o||o.dead||o.war)return;o.war=1;o.tr=0;o.ally=0;o.t=Math.min(o.t,8);if(mine)for(const m in S.nat)if(m!==n)trust(m,S.nat[m].war?0:-5);news(mine?`คุณเปิดศึกกับ${NAT[n].n}`:`${NAT[n].n}ประกาศสงครามกับคุณ`,'bad')}
function makePeace(n){const o=S.nat[n];if(!o)return;o.war=0;o.t=Math.max(o.t,25);o.calm=S.round+8;news(`สงบศึกกับ${NAT[n].n}แล้ว`,'good')}
function worldTick(){
  const y=year();
  for(const n in S.nat){const o=S.nat[n];if(o.dead)continue;if(!provs(n).length&&!NAT[n].eu){o.dead=1;continue}o.pow+=(targetPow(n)-o.pow)*.25;if(!o.war){const base=(o.ally?58:o.tr?46:33)-NAT[n].agg*(S.flags.bandung?8:22);o.t+=(base-o.t)*.04}if(S.nukes)trust(n,-1.5)}
  // ชาติใหม่เกิดเมื่อเงื่อนไขครบ
  RISE.forEach((r,i)=>{if(y<r[0]||S.rise[i])return;S.rise[i]=1;if(y-r[0]>30)return;const free=r[2].filter(p=>S.own[p]!==S.civ&&!NAT[S.own[p]].eu&&(!r[3]||r[3].includes(S.own[p])));if(!free.length||(S.nat[r[1]]&&S.nat[r[1]].dead))return;
    free.forEach(p=>transfer(p,r[1]));S.nat[r[1]].k0=provs(r[1]).length;S.nat[r[1]].pow=targetPow(r[1]);news(r[4],'info')});
  // สงครามระหว่างชาติอื่น
  const live=Object.keys(S.nat).filter(n=>alive(n)&&!NAT[n].eu&&n!=='free');
  for(const n of live){const a=NAT[n].agg*(n==='mongol'&&S.era>0?.3:1)*(S.flags.bandung?.35:1)*(S.era>=5?.45:1);if(R01()>a*.42||S.wars.some(w=>w.a===n)||S.wars.length>5)continue;
    const c=neighborsOf(n).filter(m=>m!==S.civ&&!NAT[m].eu&&alive(m));if(!c.length)continue;const b=c.sort((p,q)=>S.nat[p].pow-S.nat[q].pow)[R01()<.7?0:c.length-1];S.wars.push({a:n,b,left:2+(R01()*3|0)});news(`${NAT[n].n}ยกทัพตี${NAT[b].n}`)}
  for(const w of S.wars){w.left--;if(!alive(w.a)||!alive(w.b)){w.left=0;continue}
    const front=provs(w.b).filter(p=>[...ADJ[p]].some(q=>S.own[q]===w.a));if(front.length&&R01()<.75*S.nat[w.a].pow/(S.nat[w.a].pow+S.nat[w.b].pow*.9)){const p=rnd(front);transfer(p,w.a);news(`${NAT[w.a].n}ยึด${PROV[p][0]}จาก${NAT[w.b].n}`)}
    S.nat[w.a].pow*=.95;S.nat[w.b].pow*=.93}
  S.wars=S.wars.filter(w=>w.left>0);
  // เพื่อนบ้านที่ไม่ไว้ใจคุณ
  if(S.round>4)for(const n of neighborsOf(S.civ)){const o=S.nat[n];if(!o||o.war||o.ally||o.dead||NAT[n].eu||n==='free'||(o.calm||0)>S.round)continue;if(o.t<24&&R01()<Math.max(.08,NAT[n].agg)*(S.nukes?.05:.35)&&!S.evq.some(e=>e.act==='demand'))S.evq.push({k:'dyn',t:`คำขู่จาก${NAT[n].n}`,s:`ทูตของ${NAT[n].n}วางดาบลงบนพื้นห้องโถง เขาขอบรรณาการ และให้เวลาคุณตอบก่อนพระอาทิตย์ตก`,o:[['จ่าย',{m:-140,nt:14,h:-3}],['ชวนเขานั่งกินข้าวก่อน',{f:-20,nt:7}],['ปฏิเสธ',null]],act:'demand',n,pic:'mongolenvoy'})}
  // สงครามที่ติดกับคุณค่อยๆ ล้า
  for(const n in S.nat)if(S.nat[n].war&&alive(n)&&R01()<.12&&S.nat[n].pow<myPow()*3){S.evq.push({k:'dyn',t:'ขอสงบศึก',s:`${NAT[n].n}เหนื่อยล้าแล้ว ทหารสองฝ่ายเริ่มแลกเกลือกันตอนกลางคืน เขาเสนอให้หยุด`,o:[['ตกลงหยุดยิง',{peace:1,h:5}],['เรียกค่าเสียหาย',{m:150,peace:1,nt:-10}],['รบต่อ',{P:[[1,3]]}]],n,pic:'peace'})}
  // ยุโรป
  const eu=(id,ch)=>{if(R01()>ch)return;const c=Object.keys(S.own).filter(p=>S.own[p]!==S.civ&&!NAT[S.own[p]].eu&&!['kaif','zhong','linan','hugu','kara','lhasa','kama','kyo'].includes(p)&&(id==='russia'?['kip','volga','sama','urge','kash','baik','manch'].includes(p):!['kip','volga','kash','baik','altai','xing','gansu'].includes(p)));if(!c.length)return;
    const p=c.sort((a,b)=>S.nat[S.own[a]].pow-S.nat[S.own[b]].pow)[R01()*Math.min(5,c.length)|0];transfer(p,id);news(`${NAT[id].n}ยึด${PROV[p][0]}`)};
  if(S.era===2){eu(y<1600?'port':'dutch',.1);S.euro+=.4}
  if(S.era===3){eu('brit',.42);eu('france',.25);eu('russia',.28);eu('dutch',.08);S.euro+=1.1-Math.min(1,techCount(3)*.12)}
  if(S.era>=4){S.euro=Math.max(0,S.euro-2);if(y>1945&&R01()<.6)freeColonies(3)}
  if(S.era===3&&S.euro>=70&&!S.flags.gun70){S.flags.gun70=1;gunboat()}
  if(S.debt>0){S.debt*=1.03;if(S.debt>3000*(1+S.era)&&R01()<.3){S.euro+=8;S.stab-=5;note('เจ้าหนี้ต่างชาติส่งคนมานั่งในกรมศุลกากรของคุณ','bad')}}
  // ดินแดนของคุณ
  for(const p of provs(S.civ)){if(p===S.home)continue;const far=S.reg==='emperor'||S.reg==='unitary'?1.6:1;const risk=(.05+(55-S.hap)*.003)*far*occRisk(p)*(S.pb[p]&&S.pb[p].fort?.4:1)*(S.last[p]&&S.last[p]!==S.civ?1.5:.7);
    if(R01()<risk&&provs(S.civ).length>1){const to=S.last[p]&&S.last[p]!==S.civ?S.last[p]:PROV[p][3]!==S.civ?PROV[p][3]:'free';if(provs(S.civ).length>2||S.stab<50){transfer(p,to);S.stab-=6;news(`${PROV[p][0]}แยกตัวออกจากคุณ`,'bad')}}}
  if(S.flags.bomb&&S.era===5&&!S.aiNuke&&R01()<.25){const n=live.filter(m=>S.nat[m].t<45).sort((a,b)=>S.nat[b].pow-S.nat[a].pow)[0];if(n){S.aiNuke=n;news(`${NAT[n].n}ทดลองระเบิดนิวเคลียร์สำเร็จ`,'bad')}}
}
function freeColonies(max=99){let n=0;for(const p in S.own)if(NAT[S.own[p]].eu&&n<max){let to=S.last[p]||PROV[p][3];if(to===S.civ||NAT[to].eu)to=PROV[p][3]===S.civ?'free':PROV[p][3];transfer(p,to);S.nat[to].t=Math.max(S.nat[to].t,45);news(`${PROV[p][0]}ได้เอกราช`);n++}}
function gunboat(){S.evq.push({k:'dyn',t:'กระสุนนัดแรก',s:'เรือรบต่างชาติเปิดฉากยิงท่าเรือ เขาอ้างว่าเรือสินค้าของเขาถูกหมิ่นเกียรติ',o:[['สู้ด้วยทุกอย่างที่มี',{exp:.03}],['ยกดินแดนให้หนึ่งแห่ง',{h:-10,eu:-25}],['จ่ายค่าปรับ',{debt:900,eu:-15,h:-5}]],act:'gun',pic:'gunboat'})}
function warRaid(str,who){S.plan.raid={str:Math.round(str),n:who||'กองทัพผู้รุกราน'};S.done.warn=S.done.raid=0;if(S.clock>110)S.clock=80}
const ACT={demand:(i,q)=>{if(i===2){if(R01()<.7)declareWar(q.n);else{trust(q.n,-5);note(`${NAT[q.n].n}ถอยกลับไป คราวนี้เขาแค่ลองใจ`,'good')}}else S.nat[q.n].calm=S.round+7},
 gun:i=>{if(i===0)warRaid(45+R01()*25,'เรือรบต่างชาติ');if(i===1){const c=provs(S.civ).filter(p=>p!==S.home);if(c.length){const p=rnd(c);transfer(p,'brit');news(`คุณยก${PROV[p][0]}ให้อังกฤษ`,'bad')}else{S.stab-=15;S.debt+=600}}},
 fall:i=>collapse(i),era:()=>{}};

// ---------- กองทัพ ----------
const totalSol=()=>S.b.reduce((a,b)=>a+(b.type==='barracks'&&b.on?b.wk:0),0);
const homeSol=()=>Math.max(0,totalSol()-S.ops.reduce((a,o)=>a+o.n,0));
const fortDef=()=>Math.min(60,S.b.reduce((a,b)=>a+(B[b.type].df&&b.on&&(!B[b.type].need||b.wk)?B[b.type].df:0),0))*(1+S.era*.25);
const myPow=()=>homeSol()*(1+M('def')+M('atk')*.5+S.exp)*(1+S.era*.2)+fortDef();
const atkPow=n=>n*(1+M('atk')+S.exp)*(1+S.era*.2)*(S.b.some(b=>b.type==='supply'&&b.wk)?1:.85);
const provDef=p=>{const n=S.own[p],o=S.nat[n];return Math.round((o?o.pow:8)/Math.sqrt(Math.max(1,provs(n).length))*.75+4)};
function reach(p){if(provs(S.civ).some(q=>ADJ[q].has(p)))return true;if(!S.b.some(b=>b.type==='port'&&b.wk))return false;const r=10+6*['junk','compass','treasure','galleon','iron','diesel','carrier'].filter(t=>S.tech[t]).length;return provs(S.civ).some(q=>Math.hypot(PROV[q][1]-PROV[p][1],PROV[q][2]-PROV[p][2])<r)}
function sendOp(p,n){const h=S.home,d=Math.hypot(PROV[h][1]-PROV[p][1],PROV[h][2]-PROV[p][2]);if(!S.nat[S.own[p]].war)declareWar(S.own[p],true);pay(n*6*(1+S.era*.5)*(1-Math.min(.6,M('cheap'))));S.ops.push({to:p,n,t:0,sea:bySea(p)?1:0,dur:Math.max(25,(30+d*3)/(1+M('speed')))});note(`ทัพ ${n} หมวดออกเดินทางไป${PROV[p][0]}`)}
function opsTick(dt){for(const o of S.ops){o.t+=dt;if(o.t<o.dur)continue;const manual=!autoBattle&&!S.autoB;if(manual&&S.battle)continue;if(o.sea){seaArrive(o,manual);continue}o.end=1;if(S.own[o.to]===S.civ)continue;const t=o.sg?siegeStep(o):'';if(t)news(t,'info');if(manual)opBattle(o,t);else opAuto(o.to,o.n,o.foe,o.ci)}
  S.ops=S.ops.filter(o=>!o.end)}
function opAuto(p,k,foe,ci){const b={ci:ci||(S.com[0]&&S.com[0].id)},a=atkPow(k)*(.8+R01()*.4)*comAtk(b),d=(foe||provDef(p))*(fortified(p)?1.12:1)*(.8+R01()*.4),win=a>d,t=comResult({...b,turn:1},win);if(t)note(t);opEnd(p,win,Math.round(k*(win?Math.min(.5,d/a*.45):.65)))}
function opEnd(p,win,loss){const n=S.own[p];
    killPop(loss);S.exp=Math.min(.3,S.exp+.015);const w=S.nat[n];if(w)w.pow*=win?.82:.92;
    if(win){transfer(p,S.civ);askOcc(p);pow(1,4);mood(2);for(const m in S.nat)if(m!==n)trust(m,-4);news(`คุณยึด${PROV[p][0]}ได้ เสียทหาร ${loss} หมวด`,'good');S.mem.push({t:`ลูกชายไปรบที่${PROV[p][0]} เขาบอกว่าชนะ แต่ไม่ยอมเล่าว่าชนะอย่างไร`,r:S.round})}
    else{mood(-5);S.stab-=4;news(`ทัพแพ้ที่${PROV[p][0]} เสียทหาร ${loss} หมวด`,'bad')}}
function useNuke(n){
  S.nukes--;const si=S.b.find(b=>b.type==='silo');if(si){S.b=S.b.filter(b=>b!==si);dirty=true}
  S.flags.nuked=S.round;for(const p of provs(n)){S.own[p]='free';S.pb[p]={dead:1}}if(!S.nat.free)addNat('free');S.nat[n].dead=1;S.nat[n].war=0;for(const m in S.nat)S.nat[m].t=0;mood(-20);S.stab-=20;
  S.mem.push({t:`มีเด็กคนหนึ่งจาก${NAT[n].n}มาถึงที่นี่ เขาถามว่าทำไม เราไม่มีคำตอบ`,r:S.round});news(`${NAT[n].n}หายไปในเช้าวันเดียว`,'bad');
  if(S.aiNuke&&S.aiNuke!==n&&R01()<.6)return ending('nuke');
  S.evq.push({k:'info',t:'เช้าวันนั้น',s:`ที่${NAT[n].n}มีตลาดเปิดเวลาหกโมงเช้า มีเด็กเดินไปโรงเรียน มีคนรดน้ำต้นไม้ เวลาหกโมงสี่สิบไม่มีอะไรเหลืออยู่ โลกจะไม่ไว้ใจคุณอีก`,pic:'atom'})}
function disarm(){const had=S.nukes;S.b=S.b.filter(b=>b.type!=='silo');S.nukes=0;S.noBomb=1;dirty=true;if(had){for(const n in S.nat)trust(n,35);S.flags.disarmed=S.round;news('คุณปลดอาวุธนิวเคลียร์ต่อหน้าทุกชาติ','good')}if(S.aiNuke&&avgTrust()>55){news(`${NAT[S.aiNuke].n}ปลดอาวุธตามคุณ`,'good');S.aiNuke=null}}

// ---------- วิจัย ----------
const techCount=e=>Object.keys(S.tech).filter(t=>TECH[t].e===e).length;
const techOK=id=>{const t=TECH[id];if(S.tech[id]||t.e>S.era)return false;if(id==='bomb')return!!S.tech.atom&&!S.noBomb&&S.b.some(b=>b.type==='lab'&&b.wk);if(id==='reactor')return!!S.tech.atom;const prev=Object.values(TECH).filter(x=>x.b===t.b&&x.e<t.e);return!prev.length||prev.some(x=>S.tech[x.id]&&x.e===Math.max(...prev.map(q=>q.e)))||prev.filter(x=>S.tech[x.id]).length>=2};
function sciRate(){const pw=S.b.some(b=>(b.type==='power'||b.type==='reactorb')&&b.wk)?1.3:1;return(1.5+S.b.reduce((a,b)=>a+(B[b.type].sci&&b.on?B[b.type].sci*b.eff*(b.type==='lab'?pw:1):0),0))*(1+M('sci'))}
function learn(id,how){S.tech[id]=1;if(S.res===id)S.res=null;calcMods();dirty=true;note(`ได้เทคโนโลยี${TECH[id].n}${how||''}`,'good');if(id==='bomb'){S.flags.bomb=S.round;S.evq.push({k:'info',t:'ห้องที่ไม่มีใครพูด',s:'การทดลองสำเร็จ นักวิจัยคนหนึ่งปรบมือ แล้วก็หยุด ตอนนี้คุณสร้างฐานปล่อยได้ หรือจะไม่สร้างเลยก็ได้',pic:'atom'})}}
function sciTick(dt){S.rp+=sciRate()*dt/(ROUND/2);if(!S.res)return;
  if(S.res==='bomb'){S.bombD+=dt/ROUND*(ERAS[S.era].y1-ERAS[S.era].y0)/ERAS[S.era].r*365;if(S.bombD>=500)learn('bomb');return}
  const c=TCOST[TECH[S.res].e];if(S.rp>=c){S.rp-=c;learn(S.res)}}

// ---------- หน้าต่าง ----------
let panel=null,wsel=null;
function openPanel(p){panel=p;$('panel').hidden=false;renderPanel()}
function closePanel(){panel=null;$('panel').hidden=true;$('panel').innerHTML=''}
const btn=(a,t,dis,cls='')=>`<button data-a="${a}" class="${cls}" ${dis?'disabled':''}>${t}</button>`;
function renderPanel(){
  if(!panel)return;const el=$('panel'),sc=el.scrollTop,sx=$('wsc')?$('wsc').scrollLeft:null,F={map:pMap,tech:pTech,gov:pGov,fam:pFam,bank:pBank}[panel];
  el.innerHTML=`<div class="sheet wide"><div class="in"><button class="x" data-a="close">ปิด</button>${F()}</div></div>`;el.scrollTop=sc;
  if(panel==='map'){drawWorld();const W=$('wsc');W.scrollLeft=sx??((PROV[S.home][1]-WX)/(MW*DEG)*W.scrollWidth-W.clientWidth/2)}
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const[a,x,y]=b.dataset.a.split(':');PA[a](x,y);if(panel)renderPanel()});
}
const tier=t=>t<15?'เป็นศัตรู':t<30?'ไม่ไว้ใจ':t<50?'เฉยๆ':t<70?'เป็นมิตร':'ไว้ใจมาก';
function pMap(){
  let side='<p class="d">คลิกดินแดนบนแผนที่เพื่อดูรายละเอียด</p>';
  if(wsel){const lf=LANDF[wsel],land=`<p class="d">ภูมิประเทศ: ${TKIND[lf[0]]} · ${lf[2]}</p>`;const p=PROV[wsel],n=S.own[wsel],o=S.nat[n],dead=S.pb[wsel]&&S.pb[wsel].dead;
    if(n===S.civ){const b=S.pb[wsel]||{},c=300*(1+S.era);side=`<h3>${p[0]}</h3><p>เป็นของคุณ ของดี: ${RESN[p[4]]}${b.occ?` · ${OCC[b.occ][0]}`:''}${b.gov?' · มีเจ้าเมืองดูแล':''}</p>${land}${wsel===S.home?'<p class="d">เมืองหลวงที่คุณสร้างเอง</p>':`<div class="acts">${btn('pb:fort',b.fort?'มีป้อมแล้ว':`สร้างป้อม (${c})`,b.fort||S.money<c)}${btn('pb:dev',b.dev?'พัฒนาแล้ว':`พัฒนาเมือง (${c})`,b.dev||S.money<c)}${btn('free','คืนเอกราช',S.env<1)}</div><p class="d">ป้อมลดโอกาสแยกตัว การพัฒนาเพิ่มรายได้สองเท่า คืนเอกราชทำให้ทุกชาติไว้ใจคุณมากขึ้น</p>`}`}
    else{const ws=S.wars.find(w=>w.a===n||w.b===n),g=80*(1+S.era),can=reach(wsel),hs=homeSol(),canTech=Object.keys(TECH).filter(t=>techOK(t)&&t!=='bomb'&&t!=='atom');
      side=`<h3>${p[0]}</h3><p>${dead?'ดินแดนร้างจากระเบิดนิวเคลียร์':`ของ <b>${NAT[n].n}</b> ของดี: ${RESN[p[4]]}`}</p>${land}${n==='free'||dead?'':`<p>${o.war?'<b class="r">กำลังรบกับคุณ</b>':tier(o.t)} · ไว้ใจ ${Math.round(o.t)} · กำลัง ${Math.round(o.pow)}${o.tr?' · มีสนธิสัญญาการค้า':''}${o.ally?' · พันธมิตร':''}</p>${ws?`<p class="d">กำลังรบกับ${NAT[ws.a===n?ws.b:ws.a].n}</p>`:''}
      <div class="acts">${o.war?btn('peace',`ขอสงบศึก (${g*2})`,S.env<1||S.money<g*2):btn('gift',`ส่งของขวัญ (${g})`,S.env<1||S.money<g)+btn('trade',o.tr?'เลิกการค้า':'ทำสนธิสัญญาการค้า',!o.tr&&(S.env<1||o.t<30))+btn('ally',o.ally?'เลิกเป็นพันธมิตร':'เป็นพันธมิตร',!o.ally&&(S.env<1||o.t<60))}${ws?btn('mediate',`ไกล่เกลี่ยสงคราม (${g})`,S.env<1||S.money<g||o.t<30):''}</div>
      <div class="acts">${btn('swap',`แลกเทคโนโลยี (${g*2})`,S.env<1||S.money<g*2||o.t<50||!canTech.length||NAT[n].eu)}${btn('steal','ส่งสายลับขโมยเทคโนโลยี',S.env<1||!canTech.length)}${NAT[n].eu?btn('buy',`ซื้อเทคโนโลยี เป็นหนี้ ${TCOST[S.era]*4}`,S.env<1||!canTech.length):''}</div>`}
      ${dead?'':`<h4>ส่งทัพ</h4><p class="d">${can?`กำลังป้องกันราว ${provDef(wsel)}${fortified(wsel)?' และมีกำแพงเมือง':''} ทัพของคุณทั้งหมดมีกำลัง ${Math.round(atkPow(hs))}`:'ไกลเกินไป ต้องมีดินแดนติดกัน หรือมีท่าเรือและเทคโนโลยีเรือ'}</p>${can?seaInfo(wsel,hs):''}<div class="acts">${[.5,1].map(f=>btn('atk:'+f,`ส่ง ${Math.floor(hs*f)} หมวด (${Math.round(Math.floor(hs*f)*6*(1+S.era*.5)*(1-Math.min(.6,M('cheap'))))})`,!can||hs*f<1||S.money<Math.floor(hs*f)*6*(1+S.era*.5),'bad')).join('')}${S.nukes>0&&n!=='free'?btn('nuke',S.nukeAsk===n?'ยืนยัน: ลบเมืองทั้งหมดของเขา':'ใช้อาวุธนิวเคลียร์',0,'bad'):''}</div>`}`}}
  return`<h2>แผนที่เอเชีย ปี ${Math.floor(year())}</h2><p>คณะทูตเหลือ ${S.env} คณะถึงการประชุมหน้า · ความไว้ใจเฉลี่ย ${Math.round(avgTrust())} · ดินแดนของคุณ ${provs(S.civ).length}${S.nukes?` · อาวุธนิวเคลียร์ ${S.nukes}`:''}</p>
  <div class="world"><div class="wscroll" id="wsc"><canvas id="wmap" width="${MW*4}" height="${MH*4}"></canvas></div><div class="side">${side}</div></div>
  <p>${btn('autoB',`เมื่อถึงสนามรบ: ${S.autoB?'ให้แม่ทัพจัดการ':'ถามฉันก่อน'}`)}</p>${S.ops.length?`<p>${S.ops.map(o=>`ทัพ ${o.n} หมวดกำลัง${o.sg?'ล้อม':'ไป'}${PROV[o.to][0]} อีก ${Math.ceil(o.dur-o.t)} วินาที${o.sea?' (ทางเรือ)':''}`).join(' · ')}</p>`:''}${pCom()}${pNavy()}<h3>ข่าวจากทั่วเอเชีย</h3><p class="d">${S.news.slice(0,8).join('<br>')||'ยังเงียบสงบ'}</p>${S.nukes?`<div class="acts">${btn('disarm','ปลดอาวุธนิวเคลียร์ทั้งหมด')}</div>`:''}`}
function drawWorld(){
  const c=$('wmap'),q=c.getContext('2d');q.scale(2,2);PX(q,0,0,'#2b6076',MW*2,MH*2);for(let i=0;i<260;i++)PX(q,(i*97)%(MW*2),(i*61)%(MH*2),'#3a7189',5,1);
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const p=CELL[j*MW+i];if(!p)continue;const w=p==='-'?null:S.own[p],R=i+1<MW&&CELL[j*MW+i+1],D=j+1<MH&&CELL[(j+1)*MW+i],ow=x=>x&&x!=='-'?S.own[x]:x;
    PX(q,i*2,j*2,!w?'#7d8371':S.pb[p]&&S.pb[p].dead?'#38332f':NAT[w].col,2,2);if((R&&ow(R)!==ow(p))||(D&&ow(D)!==ow(p)))PX(q,i*2,j*2,'#1a2420',2,2);else if((R&&R!==p)||(D&&D!==p))PX(q,i*2,j*2,'#00000038',2,2);else if(p===wsel&&(i+j)%3===0)PX(q,i*2,j*2,'#ffffff',2,2);else if(w===S.civ&&(i+j)%4===0)PX(q,i*2,j*2,'#ffffff55',2,2)}
  const at=([a,c])=>[(a-WX)*4,(WY-c)*4];q.lineJoin=q.lineCap='round';q.lineWidth=1.4;q.strokeStyle='#8fd4ec';for(const r of RIVERS){q.beginPath();r.forEach((p,i)=>q[i?'lineTo':'moveTo'](...at(p)));q.stroke()}
  for(const p of PEAKS){const[x,y]=at(p);for(let i=0;i<4;i++){PX(q,x-i,y+i,'#5b5346',i,1);PX(q,x,y+i,'#3d382f',i+1,1)}PX(q,x-1,y,'#f3efe4',2,1)}
  q.textAlign='center';q.font='bold 10px "Leelawadee UI",Tahoma,sans-serif';q.lineJoin='round';
  for(const p in PROV){const x=(PROV[p][1]-WX)*4,y=(WY-PROV[p][2])*4;PX(q,x-2,y-2,'#1a2420',5,5);PX(q,x-1,y-1,p===S.home?'#ffd977':'#fff',3,3)}
  const seen=new Set(),box=[];for(const p of[S.home,...Object.keys(PROV)]){const n=S.own[p];if(seen.has(n)||n==='free')continue;seen.add(n);const a=provs(n),cx=a.reduce((s,k)=>s+PROV[k][1],0)/a.length,cy=a.reduce((s,k)=>s+PROV[k][2],0)/a.length,b=a.sort((u,v)=>Math.hypot(PROV[u][1]-cx,PROV[u][2]-cy)-Math.hypot(PROV[v][1]-cx,PROV[v][2]-cy))[0],x=(PROV[b][1]-WX)*4,y0=(WY-PROV[b][2])*4-5,w=q.measureText(NAT[n].n).width/2+1,free=y=>!box.some(o=>Math.abs(o[0]-x)<o[2]+w&&Math.abs(o[1]-y)<11),y=[0,16,-9,25,-18,34].map(d=>y0+d).find(free)??y0;box.push([x,y,w]);q.strokeStyle='#14201c';q.lineWidth=3;q.strokeText(NAT[n].n,x,y);q.fillStyle=n===S.civ?'#ffd977':S.nat[n].war?'#ff9b85':'#fff';q.fillText(NAT[n].n,x,y)}
  c.onclick=e=>{const r=c.getBoundingClientRect(),x=WX+(e.clientX-r.left)/r.width*MW*DEG,y=WY-(e.clientY-r.top)/r.height*MH*DEG,k=CELL[Math.floor((WY-y)/DEG)*MW+Math.floor((x-WX)/DEG)];S.nukeAsk=null;
    if(k&&k!=='-')wsel=k;else{let b=null,bd=9;for(const p in PROV){const d=(PROV[p][1]-x)**2+(PROV[p][2]-y)**2;if(d<bd){bd=d;b=p}}wsel=b}renderPanel()}}
function pTech(){
  const rate=sciRate();return`<h2>เทคโนโลยี</h2><p>แต้มสะสม <b>${Math.floor(S.rp)}</b> · ได้ ${rate.toFixed(1)} ต่อตา · รู้แล้ว ${Object.keys(S.tech).length} จาก ${Object.keys(TECH).length} อย่าง ${S.res?`· กำลังวิจัย <b class="truth">${TECH[S.res].n}</b>${S.res==='bomb'?` วันที่ ${Math.floor(S.bombD)} จาก 500`:` (${Math.min(100,Math.floor(S.rp/TCOST[TECH[S.res].e]*100))}%)`}`:'· <b class="r">ยังไม่ได้เลือกหัวข้อวิจัย</b>'}</p>
  <div class="tree"><div class="hd"></div>${ERAS.map((e,i)=>`<div class="hd ${i===S.era?'now':''}">ยุค ${i+1}<small>${e.y0}</small></div>`).join('')}
  ${Object.keys(BR).map(b=>`<div class="br">${BR[b]}</div>${ERAS.map((_,i)=>`<div>${Object.values(TECH).filter(t=>t.b===b&&t.e===i).map(t=>`<button data-a="res:${t.id}" class="${S.tech[t.id]?'have':S.res===t.id?'on':''}" ${S.tech[t.id]||!techOK(t.id)?'disabled':''}><b>${t.n}</b><small>${S.tech[t.id]?'รู้แล้ว':t.id==='bomb'?'วิจัยเองเท่านั้น 500 วัน ต้องมีศูนย์วิจัย':`${TCOST[t.e]} แต้ม`}</small><small>${modText(t.eff)}</small></button>`).join('')}</div>`).join('')}`).join('')}</div>`}
function pGov(){
  const r=REG[S.reg];return`${pEd()}<h2>การปกครอง</h2><p>ตอนนี้คือ <b>${r.n}</b> ${modText(r.eff)} · ความเสี่ยง: ${r.bad}</p>
  <div class="pow">${FAC.map((f,i)=>`<div>${f} ${Math.round(S.pow[i])}<div class="bar"><i style="width:${Math.min(100,S.pow[i]*2)}%"></i></div></div>`).join('')}</div>
  ${S.trans?`<p>กำลังเปลี่ยนเป็น <b>${REG[S.trans.id].n}</b> อีก ${S.trans.left} การประชุม โอกาสกบฏ <b class="r">${revolt(S.trans.id)}%</b></p><div class="acts">${btn('ease',`เจรจากับผู้เสียอำนาจ (${250*(1+S.era)})`,S.money<250*(1+S.era)||S.trans.ease>=40)}</div>`:`<p class="d">${S.council?'การประกาศเปลี่ยนใช้ 2 แรง และใช้เวลา 2 การประชุม ระหว่างนั้นรายได้ลดและอาจเกิดกบฏ':'ประกาศเปลี่ยนได้ระหว่างการประชุมเท่านั้น'}</p>`}
  <div class="regs">${Object.entries(REG).map(([id,x])=>{const w=regOK(id);return`<div class="${id===S.reg?'cur':''}"><h3>${x.n}</h3><p class="g">${modText(x.eff)}</p><p class="d">${x.bad}</p><p>หนุน: ${x.pro.map(f=>FAC[f]).join(' ')} · ค้าน: ${x.con.map(f=>FAC[f]).join(' ')}</p>${id===S.reg?'':btn('reg:'+id,w||`ประกาศเปลี่ยน เสี่ยงกบฏ ${revolt(id)}%`,w||!S.council||S.council.force<2)}</div>`}).join('')}</div>`}
function pFam(){
  const r=S.ruler,rep=REG[S.reg].rep,g=S.heirs.filter(h=>h.age>=14);return`<h2>${rep?'ผู้นำ':'ราชวงศ์'}</h2><p><b>${rep?'':NAT[S.civ].ti+' '}${r.n}</b> อายุ ${Math.floor(r.age)} · ${r.tr.map(t=>`${TRAIT[t][0]} (${modText(TRAIT[t][1])})`).join(' · ')} · ${FEAR[r.fear]}${r.sick?' · <span class="r">ป่วย</span>':''}</p>
  ${rep?'<p class="d">เมื่อผู้นำหมดวาระ คุณจะเล่นต่อเป็นผู้นำคนใหม่จากกลุ่มการเมืองเดิม</p>':`<p class="d">ตั้งทายาทให้ชัด ถ้ามีลูกโตหลายคนแต่ไม่ได้เลือก พี่น้องจะรบกันเอง ลูกที่ถูกละเลยอาจโตมาเกลียดคุณ</p><div class="regs">${S.heirs.map(h=>{const i=g.indexOf(h);return`<div class="${i>=0&&i===S.heirSel?'cur':''}"><h3>${h.n}</h3><p>อายุ ${Math.floor(h.age)} · ${TRAIT[h.tr][0]}</p><p class="d">${h.love<35?'ไม่ค่อยสบตาคุณ':h.love<60?'สุภาพกับคุณ':'ตามคุณไปทุกที่'}</p>${i<0?'<p class="d">ยังเด็กเกินไป</p>':btn('heir:'+i,i===S.heirSel?'เป็นทายาทแล้ว':'ตั้งเป็นทายาท',i===S.heirSel)}</div>`}).join('')||'<p>ยังไม่มีลูก</p>'}</div>`}
  <h3>ผู้คนที่คุณรู้จัก</h3><p>${S.ppl.map(p=>`${p.n} ${p.role} อายุ ${Math.floor(p.age)}`).join(' · ')}</p>${S.past.length?`<h3>รุ่นก่อน</h3><p class="d">${S.past.map(p=>`${p.n} (ถึงปี ${p.y})`).join(' · ')}</p>`:''}`}
function pBank(){
  const c=1+S.era,pr=v=>Math.round(v*(1+S.infl));return`<h2>คลัง</h2><p>เงิน ${Math.floor(S.money)} · หนี้ ${Math.round(S.debt)} · เงินเฟ้อ <b class="${S.infl>.2?'r':''}">${Math.round(S.infl*100)}%</b> (ราคาก่อสร้างแพงขึ้นเท่านี้) · อิทธิพลยุโรป ${Math.round(S.euro)}</p>
  ${pBudget()}
  <h3>ภาษี</h3><div class="acts">${['ต่ำ','ปกติ','สูง'].map((t,i)=>btn('tax:'+i,t+['  ความสุข +5',' ','  ความสุข −8'][i],S.taxL===i,S.taxL===i?'on':'')).join('')}</div>
  <h3>ซื้อขาย</h3><div class="acts">${btn('buyr:wood',`ซื้อไม้ 40 (${pr(110)})`,S.money<pr(110))}${btn('buyr:iron',`ซื้อเหล็ก 30 (${pr(150)})`,S.money<pr(150))}${btn('buyr:food',`ซื้อข้าว 60 (${pr(140)})`,S.money<pr(140))}${btn('selli',`ขายเหล็ก 50 (ได้ ${Math.round(70*(1+M('trade')))})`,S.iron<50)}${btn('sell',`ขายสินค้า 20 (ได้ ${Math.round(100*(1+M('trade')))})`,S.goods<20)}</div>
  <h3>เงินและหนี้</h3><div class="acts">${btn('print',S.tech.paper?`พิมพ์เงิน ${300*c} (เงินเฟ้อ +8%)`:'พิมพ์เงิน (ต้องมีเงินกระดาษ)',!S.tech.paper)}${btn('loan',S.era>=2?`กู้ต่างชาติ ${600*c}`:'กู้ต่างชาติ (ตั้งแต่ยุค 3)',S.era<2||S.debt>4000*c)}${btn('repay',`คืนหนี้ ${Math.round(Math.min(S.debt,500*c))}`,S.debt<1||S.money<Math.min(S.debt,500*c))}</div>
  ${S.euro>10?`<h3>อิทธิพลยุโรป</h3><p class="d">${S.euro>50?`ต่างชาติคุมศุลกากรบางส่วน รายได้หายไป ${Math.round((S.euro-50)*.8)}%`:'ถ้าเกิน 50 รายได้จะเริ่มรั่วออกนอกประเทศ และเกิน 70 อาจเจอเรือปืน'}</p><div class="acts">${btn('kick',`แก้สัญญาที่เสียเปรียบ (${300*c}) อิทธิพล −15`,S.money<300*c||S.env<1)}</div>`:''}`}
const PA={close:closePanel,res:id=>{if(techOK(id)){S.res=id;save()}},reg:startReg,ease:()=>{const c=250*(1+S.era);if(S.trans&&S.money>=c){pay(c);S.trans.ease+=20}},heir:i=>{S.heirSel=+i;save()},
 tax:i=>{S.taxL=+i},buyr:k=>{const p=Math.round({wood:110,iron:150,food:140}[k]*(1+S.infl));if(S.money<p)return;pay(p);k==='wood'?S.wood+=40:k==='iron'?S.iron+=30:addFood(60)},sell:()=>{if(S.goods>=20){S.goods-=20;S.money+=100*(1+M('trade'))}},
 selli:()=>{if(S.iron>=50){S.iron-=50;S.money+=70*(1+M('trade'))}},kick:()=>{const c=300*(1+S.era);if(S.money<c||S.env<1)return;S.env--;pay(c);S.euro=Math.max(0,S.euro-15);for(const n in S.nat)if(NAT[n].eu)trust(n,-10)},
 print:()=>{S.money+=300*(1+S.era);S.infl+=.08},loan:()=>{S.money+=600*(1+S.era);S.debt+=660*(1+S.era);S.euro+=6},repay:()=>{const k=Math.min(S.debt,500*(1+S.era));if(S.money>=k){pay(k);S.debt-=k;S.euro=Math.max(0,S.euro-3)}},
 pb:k=>{const c=300*(1+S.era);if(S.money<c)return;pay(c);(S.pb[wsel]||(S.pb[wsel]={}))[k]=1},
 free:()=>{if(S.env<1)return;S.env--;const to=S.last[wsel]&&S.last[wsel]!==S.civ?S.last[wsel]:PROV[wsel][3]!==S.civ?PROV[wsel][3]:'free';const p=wsel;transfer(p,to);for(const n in S.nat)trust(n,8);trust(to,35);news(`คุณคืนเอกราชให้${PROV[p][0]}`,'good')},
 gift:()=>{const c=80*(1+S.era);if(S.env<1||S.money<c)return;S.env--;pay(c);trust(S.own[wsel],13)},trade:()=>{const o=S.nat[S.own[wsel]];if(o.tr)o.tr=0;else if(S.env>0){S.env--;o.tr=1;trust(S.own[wsel],8)}},ally:()=>{const o=S.nat[S.own[wsel]];if(o.ally){o.ally=0;trust(S.own[wsel],-20)}else if(S.env>0){S.env--;o.ally=1;trust(S.own[wsel],10)}},
 peace:()=>{const n=S.own[wsel],c=160*(1+S.era);if(S.env<1||S.money<c)return;S.env--;pay(c);if(R01()<.35+.3*Math.min(1,myPow()/S.nat[n].pow*3))makePeace(n);else note(`${NAT[n].n}ฉีกจดหมายของคุณ`,'bad')},
 mediate:()=>{const n=S.own[wsel],w=S.wars.find(x=>x.a===n||x.b===n),c=80*(1+S.era);if(!w||S.env<1)return;S.env--;pay(c);if(R01()<.4+avgTrust()/200){S.wars=S.wars.filter(x=>x!==w);trust(w.a,14);trust(w.b,18);S.med=(S.med||0)+1;news(`คุณทำให้${NAT[w.a].n}กับ${NAT[w.b].n}วางอาวุธ`,'good')}else note('ทั้งสองฝ่ายยังไม่พร้อมจะคุย','bad')},
 swap:()=>{const n=S.own[wsel],c=160*(1+S.era),t=Object.keys(TECH).filter(x=>techOK(x)&&x!=='bomb'&&x!=='atom');if(S.env<1||!t.length)return;S.env--;pay(c);trust(n,12);S.nat[n].pow*=1.08;learn(rnd(t),` จาก${NAT[n].n}`)},
 steal:()=>{const n=S.own[wsel],t=Object.keys(TECH).filter(x=>techOK(x)&&x!=='bomb'&&x!=='atom');if(S.env<1||!t.length)return;S.env--;if(R01()<.4+M('truth'))learn(rnd(t),' จากสายลับ');else{trust(n,-25);note('สายลับถูกจับ ทุกคนรู้ว่าใครส่งไป','bad');if(S.nat[n]&&S.nat[n].t<8&&!NAT[n].eu&&R01()<.4)declareWar(n)}},
 buy:()=>{const t=Object.keys(TECH).filter(x=>techOK(x)&&x!=='bomb'&&x!=='atom');if(S.env<1||!t.length)return;S.env--;S.debt+=TCOST[S.era]*4;S.euro+=7;learn(rnd(t),' จากยุโรป')},
 autoB:()=>{S.autoB=S.autoB?0:1;save()},atk:f=>{const n=Math.floor(homeSol()*f);if(n>0&&reach(wsel)&&S.own[wsel]!==S.civ)sendOp(wsel,n)},
 nuke:()=>{const n=S.own[wsel];if(S.nukeAsk!==n){S.nukeAsk=n;return}S.nukeAsk=null;closePanel();useNuke(n)},disarm};

// ---------- รอบใหม่ ----------
function calcMods(){const m={},add=e=>{for(const k in e||{})m[k]=(m[k]||0)+e[k]};add(NAT[S.civ].eff);add(REG[S.reg].eff);(S.ed||[]).forEach(k=>add(ED[k]&&ED[k].eff));S.ruler.tr.forEach(t=>add(TRAIT[t][1]));for(const t in S.tech)add(TECH[t].eff);
  let g=0;for(let e=0;e<6;e++){const r=Object.values(TECH).filter(t=>t.b==='res'&&t.e===e);if(r.every(t=>S.tech[t.id]))g+=.04}m.growth=(m.growth||0)+Math.min(.2,g);S.mods=m}
const M=k=>{let v=(S.mods&&S.mods[k])||0;const n=(t,c)=>Math.min(c,S.cnt&&S.cnt[t]||0);if(k==='atk')v+=n('armory',3)*.05+n('airfield',2)*.1+n('herd',4)*.02;if(k==='def')v+=n('armory',3)*.04;if(k==='tax')v+=n('bank',3)*.06;if(k==='cheap')v+=n('supply',1)*.1+n('station',1)*.1+Math.min(3,n('barracks',3))*.05;if(k==='speed')v+=n('station',1)*.15;return v};
const year=()=>yearOf(S.round+Math.min(1,S.clock/ROUND));
const LINE={
 'ชาวนา':()=>S.dryNow?'“นาแตกระแหงหมดแล้ว ถ้าไม่มีบาราย ข้าก็ไม่รู้จะปลูกให้ใครกิน”':S.corrupt&&S.missing>10?'“ส่งข้าวเข้าฉางเต็มเกวียน แต่กลางคืนเห็นเกวียนออกจากฉางอีกทาง”':S.taxL===2?'“ภาษีปีนี้เอาข้าวไปครึ่งยุ้ง อีกครึ่งข้ายังไม่กล้ากิน”':S.hap<45?'“บ้านนี้ได้กินวันละมื้อ อย่าบอกใครว่าข้าพูด”':'“น้ำดี ดินดี ปีนี้จะซื้อควายอีกตัว”',
 'แม่ค้า':()=>S.homeless>0?'“มีคนนอนข้างถนนหน้าวัง ท่านเห็นหรือยัง?”':S.infl>.2?'“เมื่อเช้าไข่ฟองละสอง ตอนเย็นฟองละสาม แล้วพรุ่งนี้ล่ะ?”':S.min.gen.loy<35?'“ทหารซื้อเหล้าเยอะผิดปกติ แล้วก็เงียบทุกครั้งที่ข้าเดินผ่าน”':'“วันนี้ขายดี อยากได้มะม่วงไหม?”',
 'ช่าง':()=>S.b.some(b=>b.type==='factory')?'“เมื่อก่อนข้าทำเก้าอี้หนึ่งตัวสามวัน ตอนนี้เครื่องจักรทำสามสิบตัวก่อนข้าวเที่ยง”':S.goods>40?'“ของทำเสร็จแล้วกองเต็มร้าน ไม่มีใครมาขนไปขาย”':'“ไม้ดีๆ หายากขึ้นทุกปี”',
 'ทหาร':()=>S.ops.length?'“เพื่อนข้าออกไปกับทัพนั้น เขาฝากรองเท้าคู่ใหม่ไว้”':Object.values(S.nat).some(o=>o.war)?'“กลางคืนบนกำแพงเงียบเกินไป ข้าชอบตอนมีหมาเห่ามากกว่า”':'“ข้ามาเป็นทหารเพราะข้าวสามมื้อ อย่าบอกแม่ทัพนะ”',
 'นักเรียน':()=>Object.keys(S.tech).length>30?'“ครูบอกว่าโลกกลม แล้วทำไมคนข้างล่างไม่ตก?”':'“ข้าเขียนชื่อตัวเองได้แล้ว อยากดูไหม?”'};
const newPerson=(role,age,not)=>({n:newName(not),role,age:age??18+R01()*20,mem:[]});
function pplTick(dy){S.ppl.forEach((p,i)=>{p.age+=dy;if(p.age>58+R01()*25){const c=newPerson(p.role,16+R01()*10,p.n);c.from=p.n;S.ppl[i]=c;note(`${p.n} ${p.role} จากไปแล้ว ${c.n} ลูกของเขาทำงานแทน`)}})}
function startRound(){
  const G=S.round<3;S.clock=0;S.done={};S.ration=1;S.env=S.reg==='constit'||S.reg==='parl'||S.reg==='federal'?3:2;
  S.plan={flood:!G&&R01()<.3,drought:!G&&S.nextDry,raid:null};S.nextDry=S.round>1&&R01()<.14;
  const E=Object.keys(S.nat).filter(n=>S.nat[n].war&&alive(n));
  if(!G&&E.length&&R01()<(S.nukes?.2:.7)){const n=rnd(E);S.plan.raid={str:Math.max(5,Math.round(S.nat[n].pow*(.22+R01()*.2))),n:NAT[n].n}}
  else if(!G&&R01()<.13)S.plan.raid={str:Math.round((5+R01()*5)*(1+S.era*.8)),n:portsN()&&coastal(S.home)&&R01()<.5?'โจรสลัด':'โจรชายแดน'};
}
function nextRound(){
  const dy=yearOf(S.round+1)-yearOf(S.round),e0=S.era;S.round++;S.clock=0;S.era=eraOf(S.round)[0];
  if(S.round>=ROUNDS){S.era=5;return ending()}
  S.infl=Math.max(0,S.infl*(.93-Math.min(3,S.cnt.bank||0)*.03));S.stab=Math.min(100,S.stab+2+(S.hap-50)*.08);
  if(!S.corrupt&&S.min.tre.amb-S.min.tre.loy>18&&R01()<.2){S.corrupt=true;S.leak=.2}
  for(const k in S.min)if(R01()<.05){note(`${MIN[k].t} ${S.min[k].n} ลาออกจากตำแหน่ง`);S.min[k]=newMin(k);if(k==='tre')S.corrupt=false}
  const keep=2500*(1+S.era);if(S.money>keep){const k=(S.money-keep)*.15;S.money-=k;if(k>100)note(`เงินกองในคลังนานเกินไป มีคนเบิกไป ${Math.round(k)} โดยไม่มีใครรู้ว่าใคร`,'bad')}
  worldTick();rulerTick(dy);pplTick(dy);regimeTick();
  S.queue=S.queue.filter(q=>{if(q.r>S.round)return true;S.evq.push({k:'info',t:'เงาจากอดีต',s:q.t,n:q.n,pic:'shadow',e:0});applyE(q.e,q);return false});
  dueEvents();
  if(S.era!==e0){S.evq.unshift({k:'info',t:`ยุคที่ ${S.era+1}: ${ERAS[S.era].n}`,s:`${ERAS[S.era].d} บ้านเมืองเปลี่ยนไป อาคารและเทคโนโลยีใหม่เปิดให้ใช้แล้ว`,pic:'era'+S.era});S.gl={}}
  startRound();dirty=true;if(S.stab<=0)fall();save();
}
function fall(){if(S.evq.some(e=>e.act==='fall')||S.over)return;const E=Object.keys(S.nat).filter(n=>S.nat[n].war&&alive(n))[0];
  S.evq=[{k:'dyn',t:'วันที่ประตูเปิดออก',s:`บ้านเมืองล่มสลาย ${E?`ทัพ${NAT[E].n}เดินอยู่ในห้องโถงของคุณ`:'ฝูงชนเดินอยู่ในห้องโถงของคุณ'} ใครบางคนยื่นเสื้อคลุมชาวบ้านให้ และถามว่าจะไปทางไหน`,o:[['จบเรื่องราวไว้ตรงนี้',null],['ยอมเป็นเมืองขึ้น',null],['ลี้ภัยไปตั้งเมืองใหม่',null],['ลงใต้ดิน นำกบฏ',null]],act:'fall',n:E,pic:'fall'}]}
function collapse(i){const E=Object.keys(S.nat).filter(n=>S.nat[n].war&&alive(n));
  if(i===0)return ending('fall');S.falls++;
  if(i===1){S.stab=45;S.vassal=E[0]||null;E.forEach(makePeace);if(S.vassal)S.nat[S.vassal].t=60;S.money*=.3;note('คุณยังครองเมือง แต่ต้องส่งบรรณาการทุกปี','bad')}
  if(i===2){newMapFor();S.stab=60;S.money=500+600*S.era;S.wood=200+120*S.era;S.iron=60+40*S.era;S.homeless=8*S.era;S.free.house=1+S.era*2;E.forEach(makePeace);note('คนไม่กี่ครอบครัวเดินตามคุณมา คุณเริ่มสร้างเมืองใหม่','good')}
  if(i===3){S.stab=35;const k=S.b.filter(b=>!['palace','house'].includes(b.type));k.sort(()=>R01()-.5).slice(0,Math.floor(k.length*.4)).forEach(b=>{S.b=S.b.filter(x=>x!==b)});S.exp=Math.min(.3,S.exp+.12);pow(1,8);pow(4,8);mood(12);S.vassal=null;note('เมืองไหม้ไปครึ่งหนึ่ง แต่คนที่เหลือเลือกอยู่กับคุณ','good')}
  calcMods();dirty=true}
const friends=()=>Object.keys(S.nat).filter(n=>alive(n)&&n!=='free'&&!NAT[n].eu),coldest=()=>friends().sort((a,b)=>S.nat[a].t-S.nat[b].t)[0];
const peaceOK=()=>!S.flags.nuked&&!S.nukes&&!S.aiNuke&&!Object.values(S.nat).some(o=>o.war&&!o.dead)&&!S.wars.length&&avgTrust()>=68&&(!coldest()||S.nat[coldest()].t>=45)&&(S.med||0)>=3&&Object.keys(S.nat).filter(n=>alive(n)&&n!=='free'&&!NAT[n].eu).length>=8;
function ending(k){
  S.over=true;S.endk=k||'';S.council=null;S.evt=null;S.evq=[];save();const mine=provs(S.civ).length,pop=popNow(),peace=!k&&peaceOK();
  const G={land:['ดินแดน',mine>=10],rich:['ความมั่งคั่ง',S.money>=15000&&S.debt<1000],people:['ประชาชนมีสุข',S.hap>=75&&pop>=400],know:['ความรู้',Object.keys(S.tech).length>=48],free:['ใช้ชีวิตไปเรื่อยๆ',true]}[S.goal];
  const t=k==='nuke'?'วันที่ไม่มีวันถัดไป':k==='fall'||k==='empty'?'สิ้นสุดราชวงศ์':peace?'สันติภาพแห่งเอเชีย':'ปี 2000: วันสุดท้าย';
  const s=k==='nuke'?'ขีปนาวุธลูกที่สองออกจากฐานก่อนลูกแรกจะถึงพื้น ไม่มีใครเหลือพอจะเขียนประวัติศาสตร์บทนี้':k==='empty'?'ไม่มีใครเหลืออยู่ในเมือง คลองที่คุณขุดยังมีน้ำไหล':k==='fall'?'คุณเดินออกจากวังเป็นครั้งสุดท้าย เมืองยังอยู่ แค่ไม่ใช่ของคุณแล้ว':peace?'เช้าวันแรกของศตวรรษใหม่ ไม่มีชาติไหนในเอเชียกำลังรบกัน ไม่มีใครชนะ และไม่มีใครต้องหายไปจากแผนที่ พวกเขาเลือกอยู่ร่วมกันเอง':'พลุของศตวรรษใหม่สว่างเหนือเมืองที่คุณเริ่มไว้ตั้งแต่ปี 1206';
  const mem=[...S.mem].filter((m,i,a)=>a.findIndex(x=>x.t===m.t)===i),pick=mem.length>5?[0,1,2,3,4].map(i=>mem[Math.floor(i*(mem.length-1)/4)]):mem;
  const el=$('modal');el.hidden=false;closePanel();el.innerHTML=`<div class="sheet"><canvas id="pic"></canvas><div class="in"><h2>${t}</h2><p>${s}</p>
  <p>${NAT[S.civ].n} · ${REG[S.reg].n} · คน ${pop} · ดินแดน ${mine} · เทคโนโลยี ${Object.keys(S.tech).length} · ความสุข ${Math.round(S.hap)} · ความไว้ใจ ${Math.round(avgTrust())} · ผู้นำ ${S.gens+1} รุ่น · ไกล่เกลี่ยสงครามสำเร็จ ${S.med||0} ครั้ง</p>
  <p>เป้าหมายที่คุณตั้งไว้ “${G[0]}”: ${k?'<span class="r">ไปไม่ถึง</span>':G[1]?'<span class="g">สำเร็จ</span>':'<span class="r">ยังไม่ถึง</span>'}</p>
  ${k||peace?'':`<p class="d">${S.wars.length?`คืนนั้นที่ชายแดน${NAT[S.wars[0].b].n}ยังมีเสียงปืน`:coldest()&&S.nat[coldest()].t<45?`ทูตของ${NAT[coldest()].n}ไม่ได้มาร่วมงาน เขายังไม่ไว้ใจคุณ`:S.nukes||S.aiNuke?'ใต้ดินที่ไหนสักแห่ง ยังมีคนนั่งเฝ้าปุ่มสีแดง':'หลายชาติส่งคำอวยพรมา แต่ยังไม่มีใครวางอาวุธ'}</p>`}
  <h3>สิ่งที่ผู้คนจำได้</h3>${pick.map(m=>`<section class="matter"><p class="d">เล่าถึงปี ${Math.floor(yearOf(m.r))}</p><blockquote>“${m.t}”</blockquote></section>`).join('')||'<p>พวกเขาจำได้ว่าตลาดเปิดทุกเช้า และแค่นั้นก็พอแล้ว</p>'}
  <div class="acts">${k?'':'<button class="go" id="stay">เล่นต่ออิสระ</button>'}<button id="again">เริ่มเกมใหม่</button></div></div></div>`;
  drawPic($('pic'),k==='nuke'?'atom':k?'fall':peace?'peace':'era5');
  if($('stay'))$('stay').onclick=()=>{el.hidden=true;S.free4=1;save()};$('again').onclick=()=>{S.over=true;intro()}}
