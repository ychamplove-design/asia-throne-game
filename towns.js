// หลายเมือง: เมืองที่ยึดได้เข้าไปสร้างเองได้ เมืองที่ไม่ได้เปิดดูทำงานต่อในอัตราเท่าตอนที่ออกมา
const TBON={food:[{farm:1.5},'นาได้ข้าวเพิ่มครึ่งหนึ่ง'],trade:[{},'ภาษีของเมืองนี้มากขึ้น 40%'],iron:[{mine:1.8},'เหมืองได้เหล็กเพิ่ม 80%'],wood:[{lumber:1.8},'โรงไม้ได้ไม้เพิ่ม 80%'],gold:[{},'สร้างเหมืองทองใกล้เนิน ขุดได้เงินเข้าคลัง'],horse:[{herd:1.8},'ทุ่งเลี้ยงสัตว์ได้อาหารเพิ่ม 80%']};
const atHome=()=>!S.at||S.at===S.home,resOf=p=>p===S.home?'':PROV[p][4];
const styleNow=()=>atHome()?NAT[S.civ].style:(NAT[PROV[S.at][3]]||{}).style||NAT[S.civ].style;
const bioNow=()=>atHome()?NAT[S.civ].biome:LANDF[S.at][1];
const resB=t=>{const r=resOf(S.at||S.home);return(r&&TBON[r][0][t]||1)*lordK(S.at||S.home,t)};
const built=p=>p===(S.at||S.home)||!!(S.towns&&S.towns[p]);
const parkedP=()=>Object.keys(S.towns||{}).filter(p=>p!==S.at&&S.own[p]===S.civ),parked=()=>parkedP().map(p=>S.towns[p]);
const tsum=k=>parked().reduce((a,t)=>a+(t.sm[k]||0),0),tcnt=k=>parked().reduce((a,t)=>a+(t.sm.cnt[k]||0),0);
const popL=l=>l.reduce((a,b)=>a+b.pop,0),popT=t=>popL(t.b)+t.homeless,popAll=()=>popNow()+parked().reduce((a,t)=>a+popT(t),0);
const capB=()=>atHome()||!S.towns[S.home]?S.b:S.towns[S.home].b; // อาคารของเมืองหลวง
const foodL=l=>l.reduce((a,b)=>a+(store(b)?b.stock:0),0),foodCap=l=>l.reduce((a,b)=>a+(store(b)?capOf(b):0),0);
const townName=p=>p===S.home?`เมืองหลวง ${PROV[p][0]}`:PROV[p][0];
const townsN=()=>provs(S.civ).filter(p=>p!==S.home&&built(p)).length;
const townCost=()=>Math.round((350+250*townsN())*(1+S.era*.6)),townWood=80;
const taxOf=(p,n)=>(Math.min(n,100)*.022+Math.max(0,n-100)*.008)*(p===S.home?1:.8*(resOf(p)==='trade'?1.4:1)*occInc(p)*(roadNet().has(p)?1.1:1))*(p===S.home?1:distTax(p))*lordK(p,'tax');
const taxAll=()=>taxOf(S.at||S.home,popNow())+parkedP().reduce((a,p)=>a+taxOf(p,popT(S.towns[p])),0);
const goldHere=()=>resOf(S.at||S.home)==='gold'?S.b.reduce((a,b)=>a+(b.type==='mine'&&b.on?b.eff*.35:0),0):0;
const upkeep=()=>S.b.reduce((a,b)=>a+(b.type==='house'||b.own?0:B[b.type].deco?.003:Math.max(.012,(B[b.type].$||0)*.0002)),0);
const farmRate=(b,rain)=>(b.type==='farm'?.85*waterOf(b)*fert(b)*(rain?1.15:.85):(bioNow()==='steppe'?.85:.5)*pasture(b))*b.eff*resB(b.type);

// สรุปอัตราของเมืองที่กำลังเปิดอยู่ ใช้ตอนออกไปเมืองอื่น
function townSum(){
  const c=S.clock,d=S.dryNow,F=()=>S.b.reduce((a,b)=>a+((b.type==='farm'||b.type==='herd')&&b.on?farmRate(b,S.clock<RAIN&&!S.dryNow):0),0),k=RAIN/ROUND;
  S.dryNow=false;S.clock=0;let food=F()*k;S.clock=RAIN+1;food+=F()*(1-k);S.dryNow=true;const fd=F();S.clock=c;S.dryNow=d;
  const m={food,fd,wood:0,iron:0,goods:0,ind:0,gold:goldHere(),sol:0,sci:0,up:upkeep(),lux:0,hap:0,cnt:{}};let n=0;
  for(const b of S.b){m.cnt[b.type]=(m.cnt[b.type]||0)+(b.on&&(!B[b.type].need||b.wk)?1:0);
    if(b.type==='house'){m.lux+=b.pop*(b.hl||0);m.hap+=b.hap*b.pop;n+=b.pop}if(!b.on)continue;
    if(b.type==='lumber')m.wood+=.42*b.eff*Math.min(1,forest(b)/14)*resB('lumber');if(b.type==='mine')m.iron+=.14*b.eff*resB('mine');
    if(b.type==='arena'&&b.on&&b.wk)m.ar=1;if(b.type==='joy'&&b.on&&b.wk&&!b.off)m.jy=1;if(b.type==='inn')m.inn=(m.inn||0)+(b.wk?1:0);if(b.type==='workshop')m.goods+=.12*b.eff;if(b.type==='factory')m.ind+=.6*b.eff;if(b.type==='barracks')m.sol+=b.wk;if(B[b.type].sci)m.sci+=B[b.type].sci*b.eff}
  m.wr=townWares();m.h0=m.hap=n?m.hap/n:50;return m}
function packTown(){
  if(dirty||!net.occ)recalc();else assign();const sm=townSum();
  for(const w of S.walk)if(w.goods&&w.kind==='carry')addTo(S.b,w.goods);
  const b=S.b.map(q=>{const o={...q,from:[]};delete o.sup;return o});
  return{lv:S.lv?1:0,T:S.T.join(''),G:S.G.join(''),Z:S.Z.join(''),P:S.P.join(''),b,homeless:S.homeless,missing:S.missing,sm,hun:0}}
const grid=s=>Array.from(s,Number),TOWNK=['T','G','Z','P'];
function townReady(p){S.at=p;net={};sel=null;civLook();dirty=true;recalc();center(26,25);save()}
const raiders=()=>S.walk.some(w=>w.kind==='raid');
// ย้ายไปดูแลอีกเมือง เวลาและคลังเป็นของทั้งประเทศเหมือนเดิม
function enterTown(p,force){
  if(p===S.at)return true;const t=S.towns[p];if(!t||(S.own[p]!==S.civ&&!force))return false;
  if(raiders()&&!force){note('ผู้บุกรุกอยู่ที่นี่ ออกไปตอนนี้ไม่ได้','bad');return false}
  setTool(null);select(null);S.towns[S.at]=packTown();delete S.towns[p];
  Object.assign(S,{b:t.b,homeless:t.homeless,missing:t.missing||0,lv:t.lv?1:0,walk:[],undo:null});for(const k of TOWNK)S[k]=grid(t[k]);
  townReady(p);return true}
function foundTown(p){
  const c=townCost();if(built(p)||S.own[p]!==S.civ||S.money<c||S.wood<townWood||(S.pb[p]&&S.pb[p].dead))return false;
  if(raiders()){note('ผู้บุกรุกอยู่ในเมือง จัดการก่อนแล้วค่อยออกไป','bad');return false}
  pay(c);S.wood-=townWood;setTool(null);select(null);S.towns[S.at]=packTown();S.at=p;S.missing=0;newMapFor();
  const f=S.era+(S.pb[p]&&S.pb[p].dev?2:0);if(f)S.free.house=(S.free.house||0)+f;
  townReady(p);buildTools();sfx('build');note(`เริ่มสร้าง${PROV[p][0]}แล้ว ที่นี่เป็น${landTxt(p)[0]} ${TBON[resOf(p)][1]}`,'good');return true}
// เสียดินแดน: ถ้ากำลังอยู่ที่นั่นต้องกลับเมืองหลวงก่อน เมืองที่สร้างไว้ยังอยู่ เผื่อยึดคืน
function loseTown(p){if(!S.towns||p===S.home)return;garLost(p);if(S.at===p){enterTown(S.home,true);note(`คุณถอยจาก${PROV[p][0]}กลับเมืองหลวง`,'bad')}}
function regainTown(p){const t=S.towns&&S.towns[p];if(!t)return;for(const b of t.b)b.pop=Math.floor(b.pop*.6);t.homeless=0;note(`เมืองที่คุณเคยสร้างไว้ที่${PROV[p][0]}ยังอยู่ แต่คนหายไปเกือบครึ่ง`)}
function homeAgain(why){if(atHome())return;if(enterTown(S.home,true)&&why)note(why,'bad')}
const foodNet=t=>(S.dryNow?t.sm.fd:t.sm.food)*Math.max(.2,1+M('food'))*(1-S.leak)-popT(t)*.02*S.ration*hm('food');
const pickHouse=(t,f)=>{const h=t.b.filter(b=>b.type==='house'&&f(b));return h[Math.random()*h.length|0]};
const townCap=t=>crowdB0()+(S.mg&&S.mg.length?mgCap(Object.keys(S.towns).find(k=>S.towns[k]===t)):0)+t.b.reduce((a,b)=>a+(b.type==='house'?(b.hl||0)*2:0),0);
function townTick(dt){
  const L=parkedP(),pw=S.cnt.reactorb?1.6:S.cnt.power?1.3:1;if(!L.length)return;
  for(const p of L){const t=S.towns[p],m=t.sm,n=popT(t),f=foodNet(t);
    S.wood+=m.wood*(1+M('wood'))*dt;S.iron+=m.iron*(1+M('iron'))*dt;S.goods+=(m.goods+m.ind*pw*coalK())*(1+M('goods'))*dt;
    const left=addTo(t.b,f*dt),has=foodL(t.b);
    if(f>0&&left>0){const o=[S.b,...L.filter(q=>q!==p).map(q=>S.towns[q].b)].filter(l=>foodL(l)<foodCap(l)*.7).sort((a,b)=>foodL(a)/(popL(a)+1)-foodL(b)/(popL(b)+1))[0];if(o)addTo(o,left*.7)}
    if(f<0&&has<=0){t.hun=(t.hun||0)+dt;m.hap+=(20-m.hap)*Math.min(1,dt*.03);
      if(t.hun>30&&Math.random()<dt/14){const h=pickHouse(t,b=>b.pop);if(h)h.pop--;once('ts'+p,`ข้าวหมดที่${townName(p)} คนกำลังอดตาย`,'bad')}}
    else{t.hun=0;m.hap+=(m.h0-m.hap)*Math.min(1,dt*.03);
      if(m.hap>45&&has>n*.5&&n<townCap(t)&&Math.random()<dt*(m.hap/170)*Math.min(1,(1-n/townCap(t))*2)){const h=pickHouse(t,b=>b.on&&!b.flood&&b.pop<hc(b));if(h){h.pop++;if(t.homeless>0)t.homeless--}}}}}
function townAlerts(A){
  for(const p of parkedP()){const t=S.towns[p],f=foodNet(t),h=foodL(t.b);if(f<0&&h/-f<100)A.push({k:'food',sev:h<=0?5:3,t:h<=0?`${townName(p)}ไม่มีข้าว`:`${townName(p)}ข้าวใกล้หมด`,why:'คนที่นั่นกินมากกว่าที่ปลูกได้',fix:'แตะเพื่อเปิดหน้าเมืองของคุณ แล้วส่งข้าวหรือเข้าไปแก้',at:[],go:'city'})}
  if(S.era<5||popNow()>200)if(popNow()>crowdCap()*.88){const p=provs(S.civ).find(q=>!built(q)&&!(S.pb[q]&&S.pb[q].dead));if(p)A.push({k:'home',sev:1,t:'เมืองนี้ใกล้เต็มแล้ว',why:`รับคนได้ราว ${crowdCap()} คน`,fix:`แตะเพื่อขยายไปสร้างเมืองใหม่ เช่น ${PROV[p][0]}`,at:[],go:'city'})}}
// ส่งข้าวระหว่างเมือง หายระหว่างทาง 1 ใน 10
function moveRice(a,b){const k=Math.min(100,foodL(a),(foodCap(b)-foodL(b))/.9);if(k<1)return note('ไม่มีข้าวเหลือ หรือฉางปลายทางเต็ม');addTo(a,-k);addTo(b,k*.9);note(`ส่งข้าว ${Math.round(k)} ถังแล้ว ถึงปลายทาง ${Math.round(k*.9)} ถัง`,'good')}
Object.assign(PA,{reland:()=>{if(reAsk){reAsk=0;reland();closePanel()}else reAsk=1},town:p=>{const ok=built(p)?enterTown(p):foundTown(p);if(ok)closePanel()},riceTo:p=>S.towns[p]&&moveRice(S.b,S.towns[p].b),riceFrom:p=>S.towns[p]&&moveRice(S.towns[p].b,S.b)});
const landLv=p=>p===S.at?S.lv:S.towns[p]?S.towns[p].lv:1;
const townInfo=p=>(landLv(p)?`${landTxt(p)[0]} · ${landTxt(p)[1]}`:'ผังที่ดินแบบเก่า')+(p===S.home?'':` · ของดี: ${RESN[PROV[p][4]]} · ${wareTx(p)} · ${TBON[resOf(p)][1]}`);
const poorTown=()=>S.money<townCost()||S.wood<townWood,priceTown=()=>`${townCost()} เงิน ${townWood} ไม้`;
function pCity(){
  const P=provs(S.civ).sort((a,b)=>(b===S.home)-(a===S.home)),on=P.filter(built),off=P.filter(p=>!built(p)&&!(S.pb[p]&&S.pb[p].dead));
  const row=p=>{const cur=p===S.at,t=S.towns[p],l=cur?S.b:t.b,n=cur?popNow():popT(t),f=cur?null:foodNet(t),cap=cur?crowdCap():townCap(t);
    return`<div class="${cur?'cur':''}">${miniImg(p)}<h3>${townName(p)}</h3><p>คน ${n} จากที่รับได้ ${cap} · ข้าว ${Math.round(foodL(l))}${f===null?'':` <span class="${f<0?'r':'g'}">(${f<0?'ลดลง':'เพิ่มขึ้น'} ${Math.abs(Math.round(f*60))} ต่อนาที)</span>`}</p><p class="d">${townInfo(p)}</p>${garLine(p)}${capUI(p)}${btn('garr:'+p,p===S.home?'แม่ทัพและทหารถิ่น':'เจ้าเมืองและทหาร')}${cur?'<p class="g">คุณอยู่ที่นี่</p>'+(S.lv?'':`<p class="d">${reAsk?`อาคารทั้งหมดในเมืองนี้จะถูกรื้อ แล้วเริ่มวางใหม่ คืนเงิน ${relandCost().m} ไม้ ${relandCost().w} เหล็ก ${relandCost().i} คนอยู่ครบ ย้อนกลับไม่ได้`:`ที่นี่เปลี่ยนเป็น${landTxt(p)[0]}ได้ โดยเริ่มวางเมืองใหม่`}</p><div class="acts">${btn('reland',reAsk?'ยืนยัน รื้อแล้วเริ่มใหม่':'เปลี่ยนเป็นภูมิประเทศจริง')}</div>`):`<div class="acts">${btn('town:'+p,'เข้าเมืองนี้',0,'go')}${btn('riceTo:'+p,'ส่งข้าวไป 100')}${btn('riceFrom:'+p,'ขอข้าวมา 100')}</div>`}</div>`};
  return`<h2>เมืองของคุณ</h2><p>เงิน ไม้ เหล็ก และสินค้าใช้คลังเดียวกันทุกเมือง ส่วนข้าวเก็บแยกเมือง เมืองที่คุณไม่ได้อยู่จะทำงานต่อเอง ถ้าฉางเต็มจะส่งข้าวที่เหลือไปเมืองที่ขาด</p><div class="acts">${btn('twin',S.tw?(twOK()?'เมืองแฝด พร้อมรวมแล้ว':'เมืองแฝด กำลังสร้างคู่กัน'):'เมืองแฝดและขุนนาง',0,twOK()?'go':'')}</div><div class="regs">${on.map(row).join('')}</div>
  <h3>ดินแดนที่ยังไม่ได้สร้าง</h3>${off.length?`<p class="d">ค่าเริ่มสร้าง ${priceTown()} ยิ่งมีหลายเมืองยิ่งแพง</p><div class="regs">${off.map(p=>`<div>${miniImg(p)}<h3>${PROV[p][0]}</h3><p class="d">${townInfo(p)}</p><div class="acts">${btn('town:'+p,'เข้าไปสร้างเมือง',poorTown())}</div></div>`).join('')}</div>`:'<p class="d">ยังไม่มี ยึดเมืองบนแผนที่เอเชียก่อน แล้วเข้าไปสร้างได้ที่นี่</p>'}`}
function townUI(){const e=$('town'),n=provs(S.civ).length;e.hidden=n<2&&!S.cnt.barracks;if(e.hidden)return;const t=`เมือง: ${PROV[S.at][0]}`;if(e.textContent!==t)e.textContent=t}
// เซฟเก่ามีเมืองเดียว และรหัสเซฟจากคนอื่นอาจผิดรูป
function fixTowns(){
  if(!S.towns||typeof S.towns!=='object'||Array.isArray(S.towns))S.towns={};
  for(const p in S.towns){const t=S.towns[p],ok=Object.hasOwn(PROV,p)&&t&&TOWNK.every(k=>typeof t[k]==='string'&&t[k].length===N*N&&/^\d+$/.test(t[k]))&&Array.isArray(t.b)&&t.b.every(b=>b&&Object.hasOwn(B,b.type))&&t.b.some(b=>b.type==='palace')&&t.sm&&t.sm.cnt;if(!ok)delete S.towns[p];else t.homeless=+t.homeless||0}
  if(!S.at||!Object.hasOwn(PROV,S.at)||(S.at!==S.home&&!S.towns[S.home]))S.at=S.home;delete S.towns[S.at]}
