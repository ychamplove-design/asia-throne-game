// ระดับความยาก และหน้าเซฟเกม
// tax รายรับ adm ค่าดูแลเมืองใหญ่ cost ราคาสร้าง food คนกิน raid กำลังผู้บุกรุก rob โอกาสโจร hit โอกาสถูกบุกตอนมีศึก foe กำลังชาติอื่น agg ความดุ hap ความสุข keep เงินที่เก็บได้ rot เงินหายต่อรอบ
const HARD=[
 {n:'สบาย',d:'แบบเดิมของเกม เหมาะกับคนที่อยากสร้างเมืองสวยๆ',tax:1,adm:0,cost:1,food:1,raid:1,rob:.13,hit:.7,foe:1,agg:1,hap:0,keep:1,rot:.15,dry:.14,wet:.3},
 {n:'ปกติ',d:'เงินตึงขึ้น ศัตรูกล้าขึ้น ต้องเลือกว่าจะสร้างอะไรก่อน',tax:.8,adm:.12,cost:1.12,food:1.08,raid:1.25,rob:.2,hit:.78,foe:1.15,agg:1.5,hap:-5,keep:.7,rot:.22,dry:.17,wet:.34},
 {n:'ยาก',d:'เมืองยิ่งใหญ่ยิ่งเปลือง เพื่อนบ้านพร้อมเปิดศึก พลาดแล้วแก้ยาก',tax:.68,adm:.22,cost:1.28,food:1.16,raid:1.6,rob:.28,hit:.86,foe:1.35,agg:2.1,hap:-9,keep:.5,rot:.3,dry:.21,wet:.38},
 {n:'โหด',d:'ทุกอย่างขาดแคลน ศัตรูแรงเป็นสองเท่า อยู่รอดได้ก็เก่งแล้ว',tax:.6,adm:.3,cost:1.4,food:1.18,raid:2.1,rob:.38,hit:.95,foe:1.65,agg:3,hap:-11,keep:.35,rot:.38,dry:.26,wet:.42}];
const hardN=()=>HARD[S&&S.hard]?S.hard:0,hm=k=>{const a=HARD[0][k];return a+(HARD[hardN()][k]-a)*Math.min(1,.25+((S&&S.round)||0)/20)}; // ต้นเกมเบากว่า แล้วค่อยๆ ยากเต็มที่ในรอบที่ 15
const admK=()=>Math.min(1,popAll()/1000)*hm('adm');
const hardTx=i=>{const h=HARD[i],p=v=>Math.round(Math.abs(v)*100);return i?`รายรับ −${p(1-h.tax)}% และลดอีกเมื่อคนเยอะ · ค่าสร้าง +${p(h.cost-1)}% · คนกินข้าว +${p(h.food-1)}% · ผู้บุกรุกแรง ×${h.raid} · ความสุข −${-h.hap} · เต็มที่เมื่อผ่าน 15 การประชุม`:'ตัวเลขทุกอย่างแบบเดิม'};
// ---------- เซฟ ----------
const SLOT=i=>'nakhon-slot-'+i;let svMsg='',svAsk='',svTx='';
function slotInfo(i){try{const o=JSON.parse(kept(SLOT(i)));return o&&o.s&&o.s.v===2&&Object.hasOwn(HOME,o.s.civ)?o:null}catch(e){return null}}
function pSave(){
  const H=hardN(),row=i=>{const o=slotInfo(i),t=o?`${NAT[o.s.civ].n} ปี ${Math.floor(yearOf(+o.s.round||0))} · เก็บเมื่อ ${new Date(+o.t||0).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})}`:'ว่าง';
    return`<div><h3>ช่อง ${i}</h3><p class="d">${t}</p><div class="acts">${btn('svput:'+i,svAsk==='p'+i?'ยืนยันทับช่องนี้':'เก็บเกมตอนนี้',0,svAsk==='p'+i?'bad':'')}${o?btn('svget:'+i,svAsk==='g'+i?'ยืนยัน เปิดแทนเกมนี้':'เปิดเกมนี้',0,svAsk==='g'+i?'bad':''):''}</div></div>`};
  return`<h2>เซฟเกม</h2><p>เกมเซฟเองตลอดในเบราว์เซอร์นี้ ถ้าจะย้ายเครื่องหรือกันหาย ให้เก็บรหัสเซฟไว้</p>
  <div class="codeb"><h3>รหัสเซฟ</h3><div class="acts">${btn('svcopy','คัดลอกรหัสเซฟ',0,'go big')}${btn('svopen','เปิดจากรหัสที่วาง',0)}</div><textarea id="svCode" rows="3" aria-label="รหัสเซฟ" placeholder="กดคัดลอกเพื่อสร้างรหัส หรือวางรหัสจากเครื่องอื่นที่นี่">${svTx}</textarea><p id="svMsg" class="g" aria-live="polite">${svMsg}</p></div>
  <h3>ช่องเก็บเกมในเครื่องนี้</h3><div class="regs">${[1,2,3].map(row).join('')}</div>
  <h3>ระดับความยาก: ${HARD[H].n}</h3><div class="acts">${HARD.map((h,i)=>btn('hard:'+i,h.n,0,i===H?'on':'')).join('')}</div><p>${HARD[H].d}</p><p class="d">${hardTx(H)} · เปลี่ยนได้ตลอด มีผลทันที</p>`}
const saySv=(t,tx)=>{svMsg=t;if(tx!==undefined)svTx=tx;if(panel==='save')renderPanel()};
Object.assign(PA,{hard:i=>{S.hard=+i;S.inc=income();svAsk='';save()},
 svcopy:()=>{svAsk='';packSave().then(async c=>{let ok=0;try{await navigator.clipboard.writeText(c);ok=1}catch(e){}saySv(ok?'คัดลอกแล้ว เอาไปวางเก็บในโน้ตหรือแชตได้เลย':'เลือกข้อความให้แล้ว กดคัดลอกได้เลย',c);const e=$('svCode');if(e&&!ok){e.focus();e.select()}}).catch(()=>saySv('เบราว์เซอร์นี้สร้างรหัสไม่ได้ ใช้ช่องเก็บเกมด้านล่างแทน'))},
 svopen:()=>{const c=svTx.trim();if(!c)return void(svMsg='วางรหัสในช่องก่อน');if(svAsk!=='c'){svAsk='c';svMsg='เกมที่เล่นอยู่จะถูกแทนที่ กดเปิดจากรหัสอีกครั้งเพื่อยืนยัน';return}svAsk='';openSave(c).then(o=>{closePanel();resume(o);save();svTx=svMsg='';note('เปิดเกมจากรหัสแล้ว','good')}).catch(()=>saySv('รหัสไม่ถูกต้องหรือไม่ครบ'))},
 svput:i=>{if(slotInfo(i)&&svAsk!=='p'+i){svAsk='p'+i;return}svAsk='';try{localStorage.setItem(SLOT(i),JSON.stringify({t:Date.now(),s:S}));svMsg=`เก็บเกมลงช่อง ${i} แล้ว`}catch(e){svMsg='ที่เก็บในเบราว์เซอร์เต็ม ใช้รหัสเซฟแทน'}},
 svget:i=>{const o=slotInfo(i);if(!o)return;if(svAsk!=='g'+i){svAsk='g'+i;return}svAsk='';svMsg='';closePanel();resume(o.s);save();note(`เปิดเกมจากช่อง ${i} แล้ว`,'good')}});
document.addEventListener('input',e=>{if(e.target.id==='svCode'){svTx=e.target.value.replace(/[<>&]/g,'');svAsk=''}});
