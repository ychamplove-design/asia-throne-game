// ย้ายเมืองหลวง และสายใยที่โยงทุกระบบเข้าหากัน
// ---------- เมืองหลวง ----------
const CAPB={r:[{food:.05},'ลุ่มแม่น้ำ: อาหาร +5%'],m:[{def:.12},'ภูเขา: ป้องกัน +12%'],c:[{trade:.12},'ชายฝั่ง: การค้า +12%'],p:[{speed:.1},'ที่ราบ: เดินทัพเร็วขึ้น 10%'],d:[{trade:.06,def:.04},'ทะเลทราย: การค้า +6% ป้องกัน +4%'],j:[{wood:.15,health:.05},'ป่าทึบ: ไม้ +15% โรคน้อยลง 5%']};
const capB2=p=>CAPB[(LANDF[p]||['r'])[0]],pDist=(a,b)=>Math.hypot(PROV[a][1]-PROV[b][1],PROV[a][2]-PROV[b][2]);
// ดินแดนไกลเมืองหลวงแยกตัวง่ายและส่งภาษีน้อย มีถนนถึงแล้วเหมือนใกล้ขึ้น
const distK=(p,h=S.home)=>p===h||mgOf(h).includes(p)&&h===S.home?p===h?1:.8:clampN(.8+(pDist(p,h)*(h===S.home&&roadNet().has(p)?.6:1)-5)*.022,.8,1.6),distTax=p=>clampN(1.1-(distK(p)-.8)*.38,.8,1.1);
const capFar=h=>{const L=provs(S.civ).filter(p=>p!==h);return L.length?L.reduce((a,p)=>a+pDist(p,h),0)/L.length*111|0:0};
const capCost=()=>({m:Math.round((500+popAll()*2)*(1+S.era*.5)*(1+S.infl)),w:120});
const capPop=p=>p===S.at?popNow():S.towns[p]?popT(S.towns[p]):0;
function capNo(p){if(!Object.hasOwn(PROV,p)||S.own[p]!==S.civ||!built(p))return'ต้องสร้างเมืองที่นั่นก่อน';if(p===S.home)return'เป็นเมืองหลวงอยู่แล้ว';const c=capCost();if(raiders()||raidOn())return'รอให้ผู้บุกรุกผ่านไปก่อน';if(S.capAt&&S.round-S.capAt<8)return`เพิ่งย้ายมา รออีก ${8-(S.round-S.capAt)} การประชุม`;if(capPop(p)<50)return`เมืองนั้นต้องมีคน 50 คน ตอนนี้มี ${capPop(p)}`;if(S.money<c.m||S.wood<c.w)return`ต้องมีเงิน ${c.m} ไม้ ${c.w}`;return''}
function moveCap(p){if(capNo(p))return false;const c=capCost(),o=S.home,a=cul(peoId(o)),b=cul(peoId(p));pay(c.m);S.wood-=c.w;S.capAt=S.round||1;S.home=p;S.pl=Math.max(1,palLv()-1);
  if(S.gar&&S.gar[p])S.gar[p].g=null;garOf(o);S.stab=Math.max(1,S.stab-12);pow(0,-6);pow(3,3);for(const k in S.min)loy(k,-5);if(peoId(o)!==peoId(p)){a.m=Math.max(0,a.m-12);b.m=Math.min(100,b.m+22)}
  if(o===S.at)S.mood-=6;else if(S.towns[o])S.towns[o].sm.hap=Math.max(0,S.towns[o].sm.hap-12);if(p===S.at)S.mood+=6;else if(S.towns[p])S.towns[p].sm.hap=Math.min(100,S.towns[p].sm.hap+12);
  S.mem.push({t:`วันที่ราชสำนักย้ายออกจาก${PROV[o][0]} ขบวนเกวียนยาวจนคนท้ายแถวยังไม่ออกจากประตู ตอนคนหน้าแถวหุงข้าวเย็น`,r:S.round});calcMods();civLook();dirty=true;news(`คุณย้ายเมืองหลวงจาก${PROV[o][0]}ไป${PROV[p][0]}`,'good');save();return true}
let capAsk='';
function capUI(p){if(p===S.home)return`<p class="g">เมืองหลวง · ${capB2(p)[1]}</p>${btn('pal',`วังระดับ ${palLv()}${palOK()?' อัปเกรดได้':''}`,0,palOK()?'go':'')}`;const w=capNo(p),c=capCost();
  return capAsk===p&&!w?`<div class="capq"><p>ย้ายราชสำนักมาที่${PROV[p][0]} ใช้เงิน ${c.m} ไม้ ${c.w}</p><p class="g">${capB2(p)[1]} แทน${capB2(S.home)[1]}<br>คนถิ่นนี้ผูกพันขึ้น</p><p class="${capFar(p)>capFar(S.home)?'r':'g'}">ดินแดนอื่นอยู่ห่างเฉลี่ย ${capFar(p)} กม. เดิม ${capFar(S.home)} กม. ยิ่งใกล้ยิ่งแยกตัวยากและส่งภาษีมาก</p><p class="r">ความมั่นคง −12 ขุนนางเก่าไม่พอใจ คนเมืองหลวงเดิมเสียใจ วังใหม่เริ่มที่ระดับ ${Math.max(1,palLv()-1)} ป้อมและกำแพงของที่นี่จะใช้ป้องกันแทน</p><div class="acts">${btn('cap:'+p,'ยืนยันย้ายเมืองหลวง',0,'go')}${btn('cap:x','ยังไม่ย้าย')}</div></div>`:btn('cap:'+p,w?`ย้ายเมืองหลวงมาที่นี่ (${w})`:'ย้ายเมืองหลวงมาที่นี่',!!w)}
PA.cap=p=>{if(p==='x')capAsk='';else if(capAsk===p){capAsk='';moveCap(p)}else capAsk=p};

// ---------- สายใยระหว่างระบบ ----------
const coalK=()=>S.era>=3&&!(S.wr.coal>0&&S.wu.coal)?.8:1; // โรงงานไม่มีถ่านหินเดินได้ 80%
const plagueK=()=>S.rare&&!S.rmed?.7:1;                   // โรคระบาด เรือและคาราวานไม่แวะ
const innPay=()=>1+Math.min(6,tradeN())*.12+(S.cnt.port?.25:0)+(festNow()?.6:0);
const bondAll=()=>{const L=folkIds();return L.reduce((a,id)=>a+cul(id).m,0)/Math.max(1,L.length)};
// เรือค้าขายขนของดีของคู่ค้ามาให้เองเล็กน้อย เมื่อมีท่าเรือ
function portWares(dt){if(!S.cnt.port&&!tcnt('port'))return;for(const n in S.nat){const o=S.nat[n];if(!o.tr||o.dead)continue;const p=provs(n)[0];if(!p)continue;const w=waresAt(p)[0];if(wOn(w))S.wr[w]=Math.min(wCap(),S.wr[w]+.006*plagueK()*dt)}}
function linkMods(m){heartMods(m);metroMods(m);for(const k of arKinds()){const e=ARK[k][2];for(const q in e)m[q]=(m[q]||0)+e[q]}{const e=palGain(palLv());for(const q in e)m[q]=(m[q]||0)+e[q]}const e=capB2(S.home)[0];for(const k in e)m[k]=(m[k]||0)+e[k]}
function linkRound(){const b=bondAll();S.stab=clampN(S.stab+(b-50)*.05,1,100);if(S.wr.silk>0&&S.wu.silk)for(const k in S.min)loy(k,1)}
// หน้าบอกว่าตอนนี้อะไรกำลังส่งผลถึงอะไร ตัวเลขจริงจากเกม
function pLink(){const pc=v=>`${v>=0?'+':'−'}${Math.abs(Math.round(v*100))}%`,n=tradeN(),b=Math.round(bondAll()),far=provs(S.civ).filter(p=>p!==S.home).sort((a,c)=>distK(c)-distK(a))[0],R=[
  ['คู่ค้า','ทรัพยากรและท่าเรือ',n?`มีคู่ค้า ${n} ชาติ ${S.cnt.port||tcnt('port')?'เรือขนของดีของเขามาให้เองทุกรอบ':'ถ้ามีท่าเรือ เขาจะขนของดีมาให้เอง'}`:'ยังไม่มีคู่ค้า จึงขายของไม่ได้',n>0,'map'],
  ['ท่าเรือ คู่ค้า และงานประเพณี','โรงเตี๊ยม',innsN()?`คนเดินทางทำให้รายได้โรงเตี๊ยม ${pc(innPay()-1)}`:'ยังไม่มีโรงเตี๊ยม คนเดินทางไม่แวะพัก',innsN()>0,''],
  ['โรงเตี๊ยม','โรคหายาก',S.rare&&!S.rmed?'โรคกำลังระบาด การค้าและเรือลดลง 30%':`โอกาสเกิดโรค ${Math.round(innRisk()*100)}% ต่อรอบ คู่ค้ายิ่งมากยิ่งเสี่ยง เครื่องเทศและโรงหมอช่วยลด`,!(S.rare&&!S.rmed)&&!innOver(),'ware'],
  ['ทรัพยากร','เมืองและกองทัพ',(WN.filter(w=>wOn(w)&&S.wu[w]&&S.wr[w]>0).map(w=>WARE[w][0]).join(' ')||'ไม่มีอะไร')+' กำลังให้ผลอยู่',WN.some(w=>wOn(w)&&S.wu[w]&&S.wr[w]>0),'ware'],
  ...(S.era>=3?[['ถ่านหิน','โรงงาน',coalK()<1?'ไม่มีถ่านหิน โรงงานเดินได้แค่ 80%':'โรงงานเดินเต็มกำลัง',coalK()===1,'ware']]:[]),
  ['นิสัยของเผ่า','ผลทั้งอาณาจักร',`${folkIds().filter(trOn).length} จาก ${folkIds().length} เผ่ายังผูกพันพอที่จะช่วยเรา`,folkIds().every(trOn),'folk'],
  ['ความผูกพันของเผ่า','ความมั่นคง',`ผูกพันเฉลี่ย ${b} ความมั่นคง ${b>=50?'+':'−'}${Math.abs((b-50)*.05).toFixed(1)} ต่อรอบ`,b>=50,'folk'],
  ['ภาษี สงคราม และสิ่งที่สร้าง','ความผูกพันของเผ่า',(()=>{const L=folkIds().filter(id=>trOf(id).some(k=>TRIB[k][4][1]()));return L.length?`คน${L.slice(0,3).map(id=>PEO[id].n).join(' ')}กำลังไม่พอใจบางอย่าง`:'ตอนนี้ไม่มีเผ่าไหนไม่พอใจ'})(),!folkIds().some(id=>trOf(id).some(k=>TRIB[k][4][1]())),'folk'],
  ['ที่ตั้งเมืองหลวง','ภาษีและการแยกตัว',far?`${PROV[far][0]}ไกลที่สุด ภาษี ${pc(distTax(far)-1)} โอกาสแยกตัว ${pc(distK(far)-1)} ตัดถนนหรือย้ายเมืองหลวงช่วยได้`:'ยังมีดินแดนเดียว',!far||distK(far)<1.1,'city'],
  ['ภูมิประเทศเมืองหลวง','ผลทั้งอาณาจักร',capB2(S.home)[1],true,'city'],
  ['ลานกิจกรรม','ความผูกพันของเผ่า',arPs().length?`มี ${arPs().length} เมืองที่มีลานของตัวเอง ผูกพันขึ้นรอบละ 2`:'ยังไม่มีลานกิจกรรม แต่ละถิ่นได้ลานไม่เหมือนกัน',arPs().length>0,''],
  ['ทรัพยากรและยุค','ระดับวัง',`${PLN[palLv()-1]} ${palGT(palLv())}`,S.era+1-palLv()<2,'pal'],
  ['จำนวนคน','ขุนนางและภาษี',(o=>o[1]||o[2]?(o[0]>0?`ขุนนางน้อยไป ภาษี ${pc(o[1])}`:`ขุนนางมากไป ภาษี ${pc(o[1])} ความสุข ${o[2]}`):'พอดีกัน')(nobBal()),!nobBal()[1],'metro'],
  ['คู่ครอง','ความผูกพันและผลทั้งอาณาจักร',hMates().length?`${hMates().map(p=>`${p.n} ${HNT[p.nt][5]}`).join(' · ')}`:'ยังไม่มีคู่ครอง',hMates().length>0,'heart'],
  ['ย่านเริงรมย์','ข่าวลับและรายได้',joyN()?`ได้ ${joyPay()} ต่อรอบ และฟังข่าวขุนนางกับเพื่อนบ้านได้`:'ยังไม่มีย่านเริงรมย์ ไม่มีที่ฟังข่าวลับ',joyN()>0,''],
  ['ความสุข','คนย้ายเข้าและความมั่นคง',S.hap>45?'คนยังอยากย้ายมาอยู่':'ความสุขต่ำ คนไม่ย้ายมา',S.hap>45,'']];
  return`<h2>สายใยของเมือง</h2><p>ทุกระบบส่งผลถึงกัน หน้านี้บอกว่าตอนนี้อะไรกำลังดึงอะไรอยู่</p><div class="links">${R.map(r=>`<div class="${r[3]?'':'bad'}"><b>${r[0]}</b><svg viewBox="0 0 24 12" aria-label="ส่งผลถึง"><path d="M1 6h20M16 1l5 5-5 5"/></svg><b>${r[1]}</b><p>${r[2]}</p>${r[4]?btn('goto:'+r[4],'ไปดู'):''}</div>`).join('')}</div>`}
PA.goto=p=>{if(['map','ware','folk','city','pal','heart','metro'].includes(p))panel=p};
