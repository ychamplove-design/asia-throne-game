// เมืองสร้างเอง: เมื่อเมืองสมดุลแล้วเปิดให้คนคุมงานเติมเมืองต่อ เพิ่มอย่างเดียว ไม่รื้อ ไม่ย้าย ไม่แก้ของที่ผู้เล่นวาง
Object.assign(MORE,{garden:{n:'สวนหย่อม',s:1,$:14,w:0,c:0,deco:2,d:'บ้านในระยะ 4 ช่องน่าอยู่ขึ้น ไม่ใช้คนงาน ไม่ต้องติดถนน'},plaza:{n:'ลานเมือง',s:2,$:60,w:10,c:0,deco:4,d:'ที่นั่งเล่นใต้ร่มไม้ บ้านในระยะ 4 ช่องน่าอยู่ขึ้นมาก ไม่ใช้คนงาน'}});
sprite('garden',1,20,({P,leaf})=>{P(.06,.06,0,.88,.88,2,'green');P(.12,.58,2,.76,.26,1,'late');leaf(.42,.38,13,6,'#5d9a4c',3);leaf(.62,.42,9,5,'#78b35a',5);P(.46,.42,2,.08,.08,6,'dark');for(const[x,y,c]of[[.2,.7,'#f07f9f'],[.5,.75,'#f0c35a'],[.78,.66,'#f3f1e4']])leaf(x,y,4,2,c,1)});
sprite('plaza',2,24,({P,leaf,at})=>{P(.05,.05,0,1.9,1.9,2,'stone');P(.62,.62,2,.76,.76,3,'white');P(.72,.72,5,.56,.56,1,'blue');for(const[x,y]of[[.32,.32],[1.65,.32],[.32,1.65]]){P(x-.04,y-.04,2,.08,.08,7,'dark');leaf(x,y,13,6,'#5d9a4c',x*9);leaf(x+.1,y+.06,10,4,'#78b35a',y*7)}P(1.35,1.55,2,.45,.14,3,'wood')});

const AUL=[['ประหยัด',700,9],['พอดี',350,6],['เต็มที่',120,4]];
const AUK={house:['บ้านและถนน','เพิ่มบ้านเมื่อบ้านใกล้เต็ม และตัดถนนซอยเมื่อที่ริมถนนหมด'],food:['อาหาร','เพิ่มนา ทุ่งเลี้ยงสัตว์ ฉาง และตลาดให้ทันคน'],care:['บริการ','โรงหมอ ศาสนสถาน และสำนักศึกษาให้บ้านที่ยังไปไม่ถึง'],work:['งาน','เปิดที่ทำงานเมื่อมีคนว่าง'],deco:['ความน่าอยู่','สวน ลานเมือง และปูถนนที่แออัด']};
let auQ=false;
function fixAu(){const o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};for(const k of['au','auOK','auNo','auW','auN'])S[k]=o(S[k]);S.auL=[0,1,2].includes(S.auL)?S.auL:1;if(!Array.isArray(S.auG))S.auG=[];S.auG=S.auG.slice(-12)}
const auKeep=()=>Math.round(AUL[S.auL][1]*(1+S.era*.6)),auOn=()=>!!S.au[S.at],auWant=k=>!S.auW[k];
const decoAt=(h,L)=>Math.min(6,L.reduce((a,q)=>a+(cdist(h,q)<=4?B[q.type].deco:0),0));
const auBad=()=>S.b.some(h=>h.type==='house'&&h.pop&&h.hunger>8);
function auChecks(){const p=popNow();return[['เมืองนี้มีคนอย่างน้อย 60 คน',p>=60,`${p}/60`],['ข้าวพอกิน ไม่มีบ้านไหนหิว',realFood()>=p*.5&&!auBad()],['ความสุข 50 ขึ้นไป',S.hap>=50,`${Math.round(S.hap)}/50`],['รายรับไม่น้อยกว่ารายจ่าย',S.inc>=0],['ฉางและตลาดมีคนทำงาน',['granary','market'].every(t=>S.b.some(b=>b.type===t&&b.wk))]]}
function auPause(){if(raiders())return'รอให้ผู้บุกรุกผ่านไปก่อน';if(S.money<=auKeep())return`เงินเหลือไม่เกินที่กันไว้ (${auKeep()})`;if(S.inc<-.15)return'รายจ่ายมากกว่ารายรับ';return''}

// ความต้องการเรียงตามความเร่งด่วน [ชนิด, หมวด, เหตุผล, บ้านที่ยังขาด]
function auNeeds(){
  const r=[],p=popNow(),hs=S.b.filter(b=>b.type==='house'&&b.on),live=hs.filter(h=>h.pop),e=empties(),hot=auBad(),food=bioNow()==='steppe'?'herd':'farm',cap=crowdCap()*.93;
  const add=(t,k,w,L)=>{if(!auWant(k)||lock(t))return;const n=B[t].need||0;if(n&&S.idle<Math.max(2,Math.ceil(n*.6)))return;if(k!=='house'&&!B[t].deco&&t!==food&&S.inc-Math.max(.012,(B[t].$||0)*.0002)<0)return;r.push([t,k,w,L])};
  const eat=p*.02,prod=S.b.reduce((a,b)=>a+(b.on&&(b.type==='farm'||b.type==='herd')?farmRate(b,false):0),0)*Math.max(.2,1+M('food'));
  const lack=(t,d)=>live.filter(h=>!(t==='school'?EDU:[t]).some(q=>S.b.some(b=>b.type===q&&cdist(h,b)<=d)));
  const far=lack('market',12);if(far.length>=3)add('market','food',`บ้าน ${far.length} หลังอยู่ไกลตลาด`,far);
  if(prod<eat*1.12||realFood()<p*.5){add(food,'food','ข้าวที่ปลูกได้เริ่มไม่ทันคนกิน');if(food==='farm')add('herd','food','ไม่มีที่ทำนาที่มีน้ำ จึงเลี้ยงสัตว์แทน')}
  const st=S.b.filter(b=>b.type==='granary'&&b.on);if(st.length&&st.every(b=>b.stock>capOf(b)*.8))add('granary','food','ฉางใกล้เต็ม');
  if(!hot&&!S.dryNow&&(S.homeless>0||(p<cap&&S.hap>45&&realFood()>p*.5&&e<6)))add('house','house',S.homeless>0?'มีคนยังไม่มีบ้าน':'บ้านใกล้เต็มแล้ว');
  for(const[t,d,w]of[['hospital',12,'ไกลหมอ'],['temple',12,'ไกลศาสนสถาน'],['school',14,'ไกลสำนักศึกษา']]){const L=lack(t,d);if(L.length>=4)add(t,'care',`บ้าน ${L.length} หลังอยู่${w}`,L)}
  if(S.idle>=6){const few=t=>S.b.filter(b=>b.type===t).length<1+p/45;if(S.wood<160&&few('lumber'))add('lumber','work','มีคนว่างงาน และไม้เหลือน้อย');if(S.goods<110&&few('workshop'))add('workshop','work','มีคนว่างงาน และสินค้าขาด');if(S.iron<120&&few('mine'))add('mine','work','มีคนว่างงาน และเหล็กเหลือน้อย')}
  const jam=net.load?net.load.reduce((a,v,k)=>v>roadCap(k)*.9&&S.G[k]===1&&!S.P[k]?a.concat(k):a,[]):[];if(jam.length&&auWant('deco'))r.push(['pave','deco','ถนนช่วงนี้เริ่มแออัด',jam]);
  const D=S.b.filter(b=>B[b.type].deco),dull=live.filter(h=>decoAt(h,D)<4);if(dull.length&&D.length<hs.length*.9+4){if(D.filter(b=>b.type==='plaza').length<hs.length/12)add('plaza','deco','เพิ่มที่นั่งเล่นให้ย่านบ้าน',dull);add('garden','deco','เติมสวนในช่องว่างระหว่างบ้าน',dull)}
  if(live.length&&D.length<hs.length*1.6+10)add('garden','deco','ปลูกไม้ริมถนนที่ยังโล่ง')
  return r}
const auSkip=(k,no)=>S.Z[k]||no[k]||net.r1[k];
function auSpot(t,L){
  const s=B[t].s,no=S.auNo[S.at]||{},pal=S.b.find(b=>b.type==='palace'),dec=!!B[t].deco,herds=S.b.filter(b=>b.type==='herd'),H=S.b.filter(b=>b.type==='house'),near2=S.b.filter(b=>b.type==='barracks'),dirt=S.b.filter(b=>DIRTY.includes(b.type));let best=null,bd=1e9;
  for(let x=1;x+s<N;x++)for(let y=1;y+s<N;y++){
    const k0=I(x,y);if(net.occ[k0]||S.G[k0]||S.T[k0]===1)continue;const f={type:t,x,y},c=cells(f);
    if(c.some(k=>auSkip(k,no))||(!dec&&!adj(x,y,s).some(k=>net.pal[k]>=0))||!canPlace(t,x,y,true).ok)continue;
    if(t!=='herd'&&herds.some(q=>cdist(f,q)<2.5))continue;
    let v=Math.hypot(x+s/2-pal.x-2,y+s/2-pal.y-2)+c.filter(k=>S.T[k]===2).length*(t==='lumber'?3:.8)+(t==='farm'?-8*c.filter(k=>S.T[k]===3).length/9:c.filter(k=>S.T[k]===3).length*1.5);
    if(t==='farm'){if(!c.some(k=>net.n2[k]||net.b2[k]))continue}else if(t==='herd'){if(pasture(f)<.6)continue}
    else if(t==='lumber'){if(forest(f)<9)continue}
    else if(t==='house'){if(near2.some(q=>cdist(f,q)<4)||dirt.some(q=>cdist(f,q)<=5))continue;v+=(c.some(k=>net.n5[k])?0:9)-Math.min(4,H.filter(q=>cdist(f,q)<=1).length)*1.6}
    else if(dec&&!L){if(!adj(x,y,1).some(k=>net.pal[k]>=0)||S.b.some(q=>B[q.type].deco&&cdist(f,q)<2)||!H.some(q=>cdist(f,q)<=6))continue}
    else if(dec){if(t==='garden'){let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=x+i,b=y+j;if(!inMap(a,b)||net.occ[I(a,b)]||S.G[I(a,b)])n++}if(n<4)continue}v=v*.15-L.filter(h=>cdist(f,h)<=4).length*2;if(v>-1)continue}
    if(DIRTY.includes(t)&&H.some(q=>cdist(f,q)<=6))continue;
    if(!dec&&L){const n=L.filter(h=>cdist(f,h)<=(t==='school'?14:12)).length;if(!n)continue;v=v*.4-n*2}
    if(v<bd){bd=v;best=[x,y]}}
  return best}
// ตัดซอยใหม่ เลือกแนวที่เปิดที่ริมถนนได้มากที่สุด
function auRoad(){
  const no=S.auNo[S.at]||{},pal=S.b.find(b=>b.type==='palace'),herds=S.b.filter(b=>b.type==='herd');let best=null,bs=4;
  const free=k=>S.T[k]!==1&&S.T[k]!==4&&!net.occ[k]&&!S.G[k]&&!auSkip(k,no);
  for(let k=0;k<N*N;k++){if(!(net.pal[k]>=0))continue;const x=k%N,y=k/N|0;
    for(const[dx,dy]of D4){const run=[];let open=0,bad=false;
      for(let i=1;i<=7;i++){const a=x+dx*i,b=y+dy*i;if(a<1||b<1||a>N-2||b>N-2)break;const q=I(a,b);if(!free(q)||herds.some(h=>cdist({type:'road',x:a,y:b},h)<2))break;
        for(const s of[-1,1]){let g=1;for(let j=1;j<=4;j++){const u=a+dy*j*s,v=b+dx*j*s;if(!inMap(u,v))break;const m=I(u,v);if(isRoad(m)&&i>1&&j<4)bad=true;if(j<3&&!free(m))g=0}open+=g}
        if(bad)break;run.push(q)}
      if(bad||run.length<3)continue;const v=open-Math.hypot(x+dx*4-pal.x-2,y+dy*4-pal.y-2)*.35;if(v>bs){bs=v;best=run}}}
  return best}
function auLog(t,why,x,y,s,cost){S.auG.push({p:S.at,t,why,x,y,s,r:S.round});S.auG=S.auG.slice(-12);S.auN[t]=(S.auN[t]||0)+1;S.auN.$=(S.auN.$||0)+cost}
function auStep(){
  const keep=auKeep();let tried=false;
  for(const[t,k,why,L]of auNeeds()){
    if(t==='pave'){const c=L.slice(0,6),m=c.length*price('pave');if(S.money-m<keep)continue;S.money-=m;for(const q of c)S.P[q]=1;auLog('pave',why,c[0]%N,c[0]/N|0,1,m);dirty=true;recalc();return true}
    const d=B[t],m=price(t);if(S.money-m<keep)continue;
    if(S.wood<(d.w||0)+10){const c=Math.round(110*(1+S.infl));if(S.money-m-c<keep)continue;S.money-=c;S.wood+=40;S.auN.$=(S.auN.$||0)+c;if(S.wood<(d.w||0))continue}
    if(S.iron<(d.i||0))continue;
    const p=auSpot(t,L);
    if(!p){if(!B[t].deco&&t!=='lumber'&&t!=='mine'&&!tried&&auWant('house')){tried=true;const R=auRoad(),rm=R&&R.length*price('road');if(R&&S.money-rm>=keep){S.money-=rm;for(const q of R){if(S.T[q]===2){S.T[q]=0;S.wood++}S.G[q]=1;S.P[q]=0;setPd(q,[S.total,price('road'),0,0])}auLog('road',`เปิดที่ริมถนนให้${B[t].n}`,R[0]%N,R[0]/N|0,1,rm);dirty=true;recalc();return true}}continue}
    S.money-=m;S.wood-=d.w||0;S.iron-=d.i||0;const b=put(t,p[0],p[1]);b.au=1;b.pd=[S.total,m,d.w||0,d.i||0];auLog(t,why,p[0],p[1],d.s,m);recalc();return true}
  return false}
function auTick(dt){
  const p=S.at;if(!S.auOK[p]&&!(S.over&&!S.free4)){S.auC=(S.auC||0)+dt;if(S.auC>3){S.auC=0;if(auChecks().every(c=>c[1])){S.auOK[p]=1;note(`${PROV[p][0]}สมดุลแล้ว กดปุ่ม “สร้างเอง” ให้เมืองเติบโตต่อเองได้`,'good')}}}
  if(!auOn()||auPause())return;S.auT=(S.auT||0)+dt;if(S.auT<AUL[S.auL][2])return;S.auT=0;auStep()}
// เมืองที่ไม่ได้เปิดดูอยู่ เติมทีเดียวตอนขึ้นรอบใหม่
function auSwap(p){const t=S.towns[p];S.towns[S.at]=packTown();delete S.towns[p];Object.assign(S,{b:t.b,homeless:t.homeless,missing:t.missing||0,lv:t.lv?1:0,walk:[],undo:null});for(const k of TOWNK)S[k]=grid(t[k]);S.at=p;net={};recalc()}
function auAway(){
  const L=parkedP().filter(p=>S.au[p]);if(!L.length||raiders()||S.over)return;const at=S.at;setTool(null);select(null);auQ=true;
  try{for(const p of L){auSwap(p);for(let i=0;i<5+S.auL*2&&!auPause()&&auStep();i++);}}finally{if(S.at!==at)auSwap(at);auQ=false;civLook();dirty=true}}
function auReport(){const n=S.auN,L=Object.keys(n).filter(k=>k!=='$');if(L.length)note(`รอบที่ผ่านมาเมืองสร้างเอง: ${L.map(k=>`${B[k].n} ${n[k]}`).join(' ')} ใช้เงิน ${Math.round(n.$||0)}`);S.auN={}}
function auForbid(ks){const o=S.auNo[S.at]||(S.auNo[S.at]={});for(const k of ks)o[k]=1}

function pAuto(){
  const ok=S.auOK[S.at],on=auOn(),C=auChecks(),pz=on&&auPause(),G=S.auG.filter(q=>q.p===S.at).slice().reverse();
  return`<h2>เมืองสร้างเอง: ${PROV[S.at][0]}</h2><p>เมื่อเมืองสมดุลแล้ว คนคุมงานจะเติมเมืองให้แน่นและน่าอยู่ขึ้นทีละหลัง เขาเพิ่มอย่างเดียว ไม่รื้อ ไม่ย้าย และไม่แก้สิ่งที่คุณวางไว้ เรื่องกำแพงและทหารยังเป็นหน้าที่ของคุณ</p>
  ${ok?`<div class="acts big"><button data-a="auto:on" class="${on?'on':'go'}">${on?'กำลังเปิดอยู่ แตะเพื่อปิด':'เปิดให้เมืองสร้างเอง'}</button></div>${on?`<p class="${pz?'r':'g'}">${pz?`พักอยู่: ${pz}`:'กำลังทำงาน'}</p>`:''}`:`<h3>ต้องสมดุลก่อนครั้งแรก (${C.filter(c=>c[1]).length}/${C.length})</h3><ul class="chkl">${C.map(c=>`<li class="${c[1]?'g':'r'}">${c[1]?'ผ่าน':'ยังไม่ผ่าน'}: ${c[0]}${c[2]&&!c[1]?` (${c[2]})`:''}</li>`).join('')}</ul>`}
  <h3>เก็บเงินไว้ในคลังอย่างน้อย</h3><div class="acts">${AUL.map((a,i)=>`<button data-a="auto:lv:${i}" class="${S.auL===i?'on':''}">${a[0]} (${Math.round(a[1]*(1+S.era*.6))})</button>`).join('')}</div>
  <h3>ให้สร้างอะไรบ้าง</h3><div class="opts">${Object.entries(AUK).map(([k,v])=>`<button data-a="auto:w:${k}" class="${auWant(k)?'on':''}" aria-pressed="${auWant(k)}"><b>${v[0]}: ${auWant(k)?'สร้าง':'ไม่สร้าง'}</b><small>${v[1]}</small></button>`).join('')}</div>
  ${G.length?`<h3>เพิ่งสร้าง</h3><div class="acts">${G.map(q=>`<button data-a="auto:go:${S.auG.indexOf(q)}">${B[q.t].n} · ${q.why}</button>`).join('')}</div><p class="d">แตะเพื่อดูตำแหน่ง ถ้าคุณรื้อหลังไหน เขาจะไม่สร้างทับที่เดิมอีก</p>`:''}`}
PA.auto=(a,x)=>{if(a==='on'){if(!S.auOK[S.at])return;if(S.au[S.at])delete S.au[S.at];else S.au[S.at]=1}else if(a==='lv')S.auL=+x;else if(a==='w'){if(S.auW[x])delete S.auW[x];else S.auW[x]=1}else if(a==='go'){const q=S.auG[+x];closePanel();if(q){center(q.x+q.s/2,q.y+q.s/2);flash={x:q.x,y:q.y,s:q.s,until:Date.now()+3000}}}save()};
function auUI(){const e=$('auto'),ok=S.auOK[S.at];e.hidden=!ok&&popNow()<30;if(e.hidden)return;const on=auOn(),t=ok?`สร้างเอง: ${on?(auPause()?'พัก':'เปิด'):'ปิด'}`:`สร้างเอง ${auChecks().filter(c=>c[1]).length}/5`;if(e.textContent!==t)e.textContent=t;e.classList.toggle('onn',on)}
