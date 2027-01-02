// ระบบเมืองที่โตเอง (ย่าน ระดับบ้าน จราจร กฎหมาย มุมมองข้อมูล) และระบบแม่ทัพ การล้อมเมือง การยึดครอง
// ---------- ย่าน ----------
const ZT={
 zh:{n:'ย่านบ้าน',s:1,$:0,w:0,c:0,zone:1,col:'#7fd07a',d:'ลากกรอบกำหนดย่าน ชาวเมืองจะสร้างบ้านเองริมถนนเมื่อมีคนอยากย้ายมา ใช้ไม้ของเมืองแต่ไม่เสียเงิน'},
 zt:{n:'ย่านค้าขาย',s:1,$:0,w:0,c:0,zone:2,col:'#6fb6ea',d:'ชาวเมืองจะเปิดตลาดและเวิร์กช็อปเองเมื่อจำเป็น'},
 zf:{n:'ย่านเกษตร',s:1,$:0,w:0,c:0,zone:3,col:'#f0cf5a',d:'ชาวนาจะบุกเบิกนาเองในที่ที่มีน้ำ แต่เก็บข้าวไว้กินเอง 15%'},
 zx:{n:'ลบย่าน',s:1,$:0,w:0,c:0,zone:9,col:'#ff8b6b',d:'ลากกรอบคลุมย่านที่ไม่ต้องการ อาคารที่สร้างไปแล้วยังอยู่'},
 pave:{n:'ถนนใหญ่',s:1,$:6,w:0,c:0,line:1,d:'ลากทับถนนเดิม รับคนได้ 3 เท่า ใช้แก้ถนนแออัด'}};
for(const[k,c]of[['zh','green'],['zt','blue'],['zf','gold']])sprite(k,2,14,({P})=>{P(.05,.05,0,1.9,1.9,2,c);P(.25,.25,2,1.5,1.5,1,'yard');if(k==='zh')P(.6,.6,3,.8,.8,7,'white');if(k==='zt'){P(.5,.5,3,.9,.9,4,'wood');P(.4,.4,8,1.1,1.1,2,'blue')}if(k==='zf')for(let i=0;i<4;i++)P(.35,.4+i*.35,3,1.3,.15,3,'green')});
sprite('zx',2,14,({P})=>{P(.05,.05,0,1.9,1.9,2,'stone');P(.25,.25,2,1.5,1.5,1,'yard');for(let i=0;i<5;i++){P(.35+i*.27,.35+i*.27,3,.26,.26,3,'red');P(.35+i*.27,1.43-i*.27,3,.26,.26,3,'red')}});
sprite('pave',2,6,({P})=>{P(.6,0,0,.8,2,2,'stone');P(0,.6,0,2,.8,2,'stone')});
const isZ=t=>!!(t&&t!=='x'&&B[t].zone),ZC=['','#7fd07a','#6fb6ea','#f0cf5a'];
function fixS(){ // เติมค่าของระบบใหม่ให้เซฟเก่า
  const e=()=>Array(N*N).fill(0);if(!Array.isArray(S.Z)||S.Z.length!==N*N)S.Z=e();if(!Array.isArray(S.P)||S.P.length!==N*N)S.P=e();
  if(!Array.isArray(S.ed))S.ed=[];S.ed=S.ed.filter(i=>Object.hasOwn(ED,i));if(!Array.isArray(S.com)){S.com=[];S.com.push(newCom());S.com.push(newCom())}fixTowns();fixRoads();fixFolk();fixPal();fixHeart();fixMetro();fixWare();S.hard=hardN();fixAu();fixStory();fixGar();S.fame=+S.fame||0;S.nav=Math.max(0,Math.round(+S.nav||0))}
function zoneRect(t,a,b){const z=B[t].zone,x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y),r=[];for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=I(x,y);if(z===9?S.Z[k]:S.T[k]!==1&&S.T[k]!==4)r.push(k)}return r}
function paintZone(t,a,b){const z=B[t].zone;for(const k of zoneRect(t,a,b))S.Z[k]=z===9?0:z;drawGround()}
// ความต้องการของเมือง 0 พอแล้ว 1 มีบ้าง 2 สูง และสิ่งที่ชาวเมืองจะสร้าง
const CIT={};
function demand(){
  const p=popNow(),f=realFood(),steppe=bioNow()==='steppe',e=empties(),hs=S.b.filter(b=>b.type==='house'&&b.pop);
  const grow=S.hap>45&&f>p*.4&&p<crowdCap()*.92,noShop=hs.filter(h=>!h.shop).length,mk=cnt('market');
  CIT.zh=S.homeless>0||(grow&&e<4)?2:grow&&e<10?1:0;
  const wantM=noShop>=2||(noShop&&!mk)||p>mk*130;CIT.zt=wantM?2:S.idle>=6&&S.goods<100&&cnt('workshop')<p/40?1:0;CIT.tb=wantM?'market':'workshop';
  CIT.zf=f<p*.8?2:f<p*2.2&&S.idle>=3?1:0;CIT.fb=steppe?'herd':'farm';
  CIT.w={zh:!S.hap||S.hap<=45?'คนไม่ย้ายมาเพราะความสุขต่ำ':f<=p*.4?'คนไม่ย้ายมาเพราะข้าวน้อย':p>=crowdCap()*.92?'เมืองใกล้เต็มสำหรับยุคนี้':'บ้านยังพอ'};return CIT}
const DEM=['พอแล้ว','ต้องการ','ต้องการมาก'];
function zoneSpot(type,z){
  const s=B[type].s,p=S.b.find(b=>b.type==='palace');let best=null,bd=1e9;
  for(let k=0;k<N*N;k++){if(S.Z[k]!==z)continue;const x=k%N,y=k/N|0,d=Math.hypot(x+s/2-p.x-2,y+s/2-p.y-2);if(d>=bd||x+s>N||y+s>N)continue;const f={type,x,y},c=cells(f);
    if(c.some(q=>S.Z[q]!==z||net.occ[q]||S.G[q])||!adj(x,y,s).some(q=>net.pal&&net.pal[q]>=0)||!canPlace(type,x,y,true).ok)continue;
    if(type==='farm'&&(!c.some(q=>net.n2[q]||net.b2[q])||c.some(q=>net.r1[q])))continue;if(type==='herd'&&pasture(f)<.5)continue;
    if(type==='house'&&(c.some(q=>net.r1[q])||S.b.some(q=>(q.type==='barracks'&&cdist(f,q)<4)||(DIRTY.includes(q.type)&&cdist(f,q)<=5))))continue;
    best=[x,y];bd=d}
  return best}
function zoneTick(dt){
  S.zt=(S.zt||0)+dt;if(S.zt<5)return;S.zt=0;demand();if(!S.Z.some(z=>z))return;
  for(const[t,z,type]of[['zf',3,CIT.fb],['zh',1,'house'],['zt',2,CIT.tb]].sort((a,b)=>CIT[b[0]]-CIT[a[0]])){
    CIT[t+'n']='';if(!CIT[t]||!S.Z.includes(z))continue;if(lock(type)){CIT[t+'n']='ยังไม่รู้วิธี';continue}
    if(S.wood<(B[type].w||0)+(type==='workshop'?40:0)){CIT[t+'n']='รอไม้';continue}const p=zoneSpot(type,z);if(!p){CIT[t+'n']=z===3?'ไม่มีที่ที่ได้น้ำ':'ที่เต็ม';continue}
    S.wood-=B[type].w||0;const b=put(type,p[0],p[1]);b.own=1;recalc();once('zone'+type,`ชาวเมืองสร้าง${B[type].n}เองในย่านที่คุณกำหนด`,'good');return}}

// ---------- ระดับบ้าน ----------
const HLN=['บ้านชาวบ้าน','บ้านไม้สองชั้น','บ้านคหบดี','บ้านเศรษฐี'],hc=b=>Math.round(hcap()*(1+.25*(b.hl||0)));
const wfrac=b=>Math.max(.3,Math.min(.85,[.6,.58,.54,.5][b.hl||0]+M('labor')));
const lvNeed=h=>[[['ข้าวไม่ขาด',h.hunger<4],['ใกล้น้ำสะอาด',!!h.wet],['ใกล้ตลาด',!!h.shop]],[['ใกล้ศาสนสถาน',!!h.god],['เมืองมีสินค้าใช้',S.goods>1]],[['มีหมอดูแล',!!h.doc],['ใกล้สำนักศึกษา',!!h.edu],['ไม่มีควัน',!h.smog],['ความสุขเกิน 58',h.hap>58]]];
function lvTick(h,dt){const n=lvNeed(h);let t=0;while(t<3&&n[t].every(q=>q[1]))t++;const l=h.hl||0;
  if(t>l&&!h.keep&&h.pop>=hc(h)*.6){h.lt=Math.max(0,h.lt||0)+dt;if(h.lt>35){h.hl=l+1;h.lt=0;once('lv'+h.hl,`บ้าน${zone(h)}ยกระดับเป็น${HLN[h.hl]}`,'good')}}
  else if(t<l){h.lt=Math.min(0,h.lt||0)-dt;if(h.lt<-60){h.hl=l-1;h.lt=0;once('ld'+l,`บ้าน${zone(h)}ทรุดลง เพราะขาด${n[l-1].filter(q=>!q[1]).map(q=>q[0]).join(' และ')}`,'bad')}}else h.lt=0}
const luxTax=()=>(S.b.reduce((a,b)=>a+(b.type==='house'?b.pop*(b.hl||0):0),0)+tsum('lux'))*.003*(S.ed.includes('lux')?2.2:1);
const lvCap=()=>S.b.reduce((a,b)=>a+(b.type==='house'?(b.hl||0)*2:0),0);

// ---------- จราจร ----------
const roadCap=k=>34*(1+S.era*.35)*(S.P[k]?3:1);
function traffic(){
  net.load=new Float32Array(N*N);const W=S.b.filter(b=>b.from&&b.from.length&&b.wk),R=[];
  for(const w of W)for(const id of w.from){const h=byId(id),p=h&&path(h,w);if(!p)continue;R.push([w,p]);for(const k of p)if(isRoad(k))net.load[k]+=w.wk/w.from.length}
  for(const w of W)w.jam=0;for(const[w,p]of R){let m=0;for(const k of p)m=Math.max(m,net.load[k]/roadCap(k));w.jam=Math.max(w.jam,Math.min(.3,Math.max(0,m-1)*.3))}}
function jamAlert(){if(!net.load)return null;const W=S.b.filter(b=>b.jam>.04);if(W.length<2)return null;let m=0,at=0;net.load.forEach((v,k)=>{const r=v/roadCap(k);if(r>m){m=r;at=k}});
  return{k:'road',sev:1,t:`ถนนแออัด ${W.length} อาคารงานช้าลง`,why:`มีคนเดินผ่านจุดนี้ ${Math.round(net.load[at])} คน ถนนรับได้ ${Math.round(roadCap(at))}`,fix:'ลากถนนใหญ่ทับตรงนี้ หรือย้ายที่ทำงานไปใกล้บ้าน',at:[[at%N,at/N|0,1]]}}

// ---------- มุมมองข้อมูล ----------
let view=null,viewC=null,viewT=0;
const VW={
 happy:['ความสุข','เขียวสุขมาก แดงทุกข์'],lv:['ระดับบ้าน','ยิ่งเข้มยิ่งระดับสูง'],water:['น้ำสะอาด','ฟ้าคือมีน้ำ บ้านแดงคือไกลน้ำ'],food:['ตลาดและข้าว','เขียวคือใกล้ตลาด บ้านแดงคือหิวหรือไกล'],
 doc:['หมอและโรค','เขียวคือหมอดูแลถึง ม่วงคือมีคนป่วย'],god:['ศรัทธา','เขียวคือใกล้ศาสนสถาน'],edu:['การศึกษา','เขียวคือใกล้สำนักศึกษา'],jam:['จราจร','เขียวโล่ง เหลืองหนาแน่น แดงแออัด'],wall:['แนวป้องกัน','เขียวอยู่ในแนว แดงผู้บุกรุกเข้าถึงได้']};
const EDU=['school','university'];
function viewCell(k,cov){
  const x=k%N,y=k/N|0,id=net.occ[k],b=id&&byId(id),h=b&&b.type==='house'?b:null,G='#4fc26b',R='#ff5a47',Y='#f0c35a';
  if(view==='happy')return h&&h.pop?(h.hap<45?R:h.hap<62?Y:G):null;
  if(view==='lv')return h?['#c9d6c4','#9fd08c','#4fb56a','#1f8f55'][h.hl||0]:null;
  if(view==='water')return h&&!net.n5[k]?R:net.n5[k]?'#4aa6d8':null;
  if(view==='jam'){if(!isRoad(k)||!net.load)return null;const r=net.load[k]/roadCap(k);return r>1?R:r>.6?Y:G}
  if(view==='wall')return S.T[k]===1?null:net.out[k]?(b?R:'#a8483f'):G;
  if(view==='doc'&&h&&h.ill>0&&h.pop)return'#b45ad8';
  if(view==='food'&&h&&h.pop&&(h.hunger>8||!(h.sup&&h.sup.length)))return R;
  return cov[k]?G:h?R:null}
function drawView(){
  if(!view)return;if(!viewC||performance.now()>viewT){viewT=performance.now()+600;viewC=viewC||mkCanvas(N*32+8,N*16+8);const q=viewC.getContext('2d');q.clearRect(0,0,viewC.width,viewC.height);
    const src={food:['market'],doc:['hospital'],god:['temple'],edu:EDU}[view],cov=new Uint8Array(N*N);
    if(src)for(const b of S.b)if(src.includes(b.type)&&b.on&&b.wk){const r=view==='edu'?14:view==='god'&&cells(b).some(k=>S.T[k]===4)?18:12;for(let k=0;k<N*N;k++)if(!cov[k]&&cdist({type:'road',x:k%N,y:k/N|0},b)<=r)cov[k]=1}
    for(let k=0;k<N*N;k++){const c=viewCell(k,cov);if(c)diamond(q,OX+(k%N-(k/N|0))*16,(k%N+(k/N|0))*8,c)}}
  g.globalAlpha=.75;g.drawImage(viewC,Math.round(-cam.x)-OX,Math.round(-cam.y));g.globalAlpha=1}
function setView(v){view=view===v?null:v;viewT=0;viewUI()}
let viewOpen=false;
function viewUI(){const e=$('vw');e.onclick=vwClick;const h=`<button data-v="">${viewOpen?'ปิดมุมมอง':'มุมมอง'}</button>`+(viewOpen?`<div class="acts">${Object.entries(VW).map(([k,v])=>`<button data-v="${k}" class="${k===view?'on':''}">${v[0]}</button>`).join('')}</div>${view?`<p>${VW[view][1]}</p>`:'<p>เลือกสิ่งที่อยากดู</p>'}`:'');if(e._h!==h){e._h=h;e.innerHTML=h}e.classList.toggle('open',viewOpen)}
const vwClick=e=>{const t=e.target.closest('[data-v]');if(!t)return;if(t.dataset.v)setView(t.dataset.v);else{viewOpen=!viewOpen;if(!viewOpen)view=null;viewUI()}};

// ---------- กฎหมายเมือง: ทุกข้อได้อย่างเสียอย่าง ----------
const ED={
 corvee:{n:'เกณฑ์แรงงาน',eff:{labor:.1,happy:-7},d:'ทุกบ้านส่งคนมาทำงานเพิ่ม',P:[[4,-4],[0,3]]},
 farmtax:{n:'ยกเว้นภาษีชาวนา',eff:{food:.2,tax:-.12},d:'ชาวนาขยันขึ้น คลังบางลง',P:[[4,4],[0,-3]]},
 open:{n:'เปิดประตูเมืองรับทุกคน',eff:{growth:.6,health:-.3},d:'คนมาเร็ว โรคก็มาเร็ว',P:[[3,3]]},
 watch:{n:'ห้ามออกจากบ้านยามค่ำ',eff:{def:.15,truth:.08,trade:-.12,happy:-4},d:'สายลับทำงานยาก พ่อค้าก็เช่นกัน',P:[[1,4],[3,-3]]},
 learn:{n:'เด็กทุกคนต้องเรียน',eff:{sci:.3,labor:-.05},d:'วันนี้ขาดมือ วันหน้าได้หัว',P:[[2,3]]},
 draft:{n:'เกณฑ์ทหารทุกครอบครัว',eff:{atk:.15,growth:-.3,happy:-5},d:'กองทัพแข็ง บ้านเงียบ',P:[[1,5],[4,-4]]},
 freet:{n:'ค้าเสรี',eff:{trade:.35,goods:-.2},d:'ของนอกถูกกว่า ช่างในเมืองขายไม่ออก',P:[[3,5]]},
 heal:{n:'รักษาฟรี',eff:{health:.4,tax:-.1},d:'ไม่มีใครต้องเลือกระหว่างยากับข้าว',P:[[4,3],[2,2]]},
 lux:{n:'เก็บภาษีบ้านใหญ่',eff:{happy:-2},d:'ภาษีจากบ้านที่ยกระดับแล้วเพิ่มเป็น 2 เท่ากว่า',P:[[0,-5],[4,4]]},
 forest:{n:'สงวนป่า',eff:{wood:-.35,happy:5},d:'ไม้น้อยลง คนหายใจโล่งขึ้น',P:[[2,3]]},
 seize:{n:'เวนคืนได้ทันที',eff:{happy:-3},d:'รื้อหรือย้ายบ้านที่ชาวเมืองสร้างเองได้โดยไม่มีใครกล้าโกรธ',P:[[0,-3]]}};
const edSlots=()=>2+(S.era>=2)+(S.era>=4),edLeft=()=>S.edR===S.round?Math.max(0,2-(S.edN||0)):2;
function pEd(){const l=edLeft();return`<h2>กฎหมายเมือง</h2><p>ใช้พร้อมกันได้ ${S.ed.length}/${edSlots()} ฉบับ · ออกหรือยกเลิกได้อีก ${l} ครั้งก่อนประชุมหน้า</p><div class="regs">${Object.entries(ED).map(([k,e])=>{const on=S.ed.includes(k);return`<div class="${on?'cur':''}"><h3>${e.n}</h3><p>${e.d}</p><p class="d">${modText(e.eff)}</p><p class="d">${e.P.map(([f,v])=>`${FAC[f]}${v>0?'ชอบ':'ไม่ชอบ'}`).join(' · ')}</p>${btn('ed:'+k,on?'ยกเลิก':'ประกาศใช้',!l||(!on&&S.ed.length>=edSlots()),on?'on':'')}</div>`}).join('')}</div>`}
function setEd(k){if(!edLeft())return;const on=S.ed.includes(k);if(!on&&S.ed.length>=edSlots())return;S.edN=S.edR===S.round?(S.edN||0)+1:1;S.edR=S.round;
  if(on){S.ed=S.ed.filter(i=>i!==k);mood(-1)}else{S.ed.push(k);ED[k].P.forEach(([f,v])=>pow(f,v))}calcMods();assign();save()}

// ---------- แม่ทัพ ----------
const GT={bold:['กล้าบ้าบิ่น','ตีแรงขึ้น 12% แต่ทหารบาดเจ็บง่ายขึ้น'],care:['รอบคอบ','ทหารเสียหายน้อยลง 12%'],sly:['เจ้าเล่ห์','เห็นทัพและแผนศัตรูโดยไม่ต้องจ่าย'],siege:['นักล้อมเมือง','พังประตูและล้อมเมืองได้ผลเร็วกว่า'],love:['ทหารรัก','ขวัญทหาร +15 แต่ถ้าน้อยใจ ทหารจะเข้าข้างเขา']};
function newCom(){const n=freshName();return{id:'g'+(S.cid=(S.cid||0)+1),n,tr:rnd(Object.keys(GT)),age:28+Math.random()*16,lv:1,xp:0,w:0,loy:55+Math.random()*20}}
const comCost=()=>110*(1+S.era),rulerOK=()=>!REG[S.reg].rep&&S.ruler.age>=16&&!S.ruler.sick;
const comOf=b=>b.ci==='r'?{n:S.ruler.n,tr:'',lv:2,r:1}:allCom().find(c=>c.id===b.ci)||null;
// แม่ทัพที่เลือกได้ในศึกนี้: แม่ทัพหลวง และแม่ทัพประจำเมืองที่ส่งทหารมา
const comsFor=b=>[...Object.keys(b.src||{}).filter(p=>S.gar[p]).map(p=>S.gar[p].c),...(b.gar?[]:S.com)];
const comTx=c=>c?`${c.n}${c.r?' (คุณเอง)':` ${GT[c.tr][0]} ฝีมือ ${c.lv}`}`:'ไม่มีแม่ทัพ';
const comAtk=b=>{const c=comOf(b);return c?1+c.lv*.025+(c.tr==='bold'?.12:0)+(c.r?.05:0)+(c.at&&b.src&&b.src[c.at]?.05:0):.95},comDef=b=>{const c=comOf(b);return c?(c.tr==='care'?.88:c.tr==='bold'?1.08:1):1};
// ขวัญทหารขึ้นกับเมืองที่เขาจากมา
const morale0=b=>{const c=comOf(b);return Math.round(Math.max(25,Math.min(100,45+S.hap*.15+S.stab*.1+S.exp*40+[-12,0,10][bd(0)]+(b.kind==='raid'?8:0)+(c?c.lv*2+(c.tr==='love'?15:0)+(c.r?18:0):-8))))};
function readyCom(b){const m=morale0(b),c=comOf(b);for(const u of b.u)u.m=u.s?b.fm||(b.walls?62:66):m;b.m0=m;if(c&&c.tr==='sly')b.scout=true;b.rally=c?1:0}
function comResult(b,win,back){ // คืนข้อความให้หน้าผลศึก
  const c=comOf(b);if(!c||back&&!b.turn)return'';
  if(c.r){if(R01()<(win?.04:.3)){const n=S.ruler.n;S.evq.push({k:'info',t:'ม้าที่กลับมาตัวเดียว',s:`ม้าศึกของ${n}เดินกลับค่ายโดยไม่มีคนขี่ ไม่มีใครในค่ายพูดอะไรอยู่นาน`,pic:'peace'});succession();return`${n}ตายในสนามรบ`}return win?'ทหารเล่ากันว่าคุณยืนอยู่แถวหน้ากับพวกเขา':'คุณรอดกลับมาได้'}
  if(win){c.w++;c.xp++;c.loy-=7;if(c.xp>=c.lv*2&&c.lv<5){c.lv++;c.xp=0;return`${c.n}มีฝีมือขึ้นเป็น ${c.lv} และรอดูว่าคุณจะให้รางวัลหรือไม่`}return`${c.n}รอดูว่าคุณจะให้รางวัลหรือไม่`}
  c.w=0;if(R01()<(c.tr==='bold'?.3:.18)){S.com=S.com.filter(q=>q!==c);mood(-2);if(c.at&&S.gar[c.at]&&S.gar[c.at].c===c)S.gar[c.at].c=newGen(c.at);return`แม่ทัพ${c.n}ตายในศึกนี้`}return''}
function comTick(dy){
  for(const c of S.com){c.age+=dy;c.loy=Math.max(0,c.loy-(c.w>1?4:1))}
  for(const c of S.com.filter(c=>c.age>66))note(`แม่ทัพ${c.n}วางดาบ กลับไปปลูกผักที่บ้านเกิด`);S.com=S.com.filter(c=>c.age<=66);
  if(!S.com.length&&R01()<.6){const c=newCom();S.com.push(c);note(`${c.n} นายกองหนุ่มขึ้นเป็นแม่ทัพ`)}
  const a=S.com.find(c=>c.w>=2&&c.loy<42);if(a&&!S.evq.some(q=>q.act==='amb'))S.evq.push({k:'dyn',act:'amb',c:a.id,t:'ชื่อที่ทหารตะโกน',s:`${a.n}ชนะมา ${a.w} ศึกติดกัน เมื่อวานตอนเดินเข้าเมือง คนโห่ร้องชื่อเขาดังกว่าชื่อคุณ เขาหันมามองที่ระเบียงแล้วยิ้ม`,o:[['ให้ทองและบ้านหลังใหญ่',{m:-200}],['ส่งไปเป็นเจ้าเมืองที่ไกล ดินแดนสงบแต่คุณเสียแม่ทัพ',{st:3}],['ปลดออกวันนี้',{P:[[1,-4]]}],['ยิ้มตอบ แล้วไม่ทำอะไร',null]],pic:'peace'})}
function comRevolt(c){S.com=S.com.filter(q=>q!==c);S.stab-=14;killPop(Math.ceil(totalSol()*.3));pow(1,4);news(`แม่ทัพ${c.n}พาทหารส่วนหนึ่งก่อกบฏ`,'bad')}
ACT.amb=(i,q)=>{const c=S.com.find(x=>x.id===q.c);if(!c)return;if(i===0){c.loy=Math.min(100,c.loy+40);return}
  if(i===1){S.com=S.com.filter(x=>x!==c);const w=garTown().sort((a,b)=>garRisk(b)-garRisk(a))[0];if(w){const o=garOf(w).g.n;setGov(w,{...newGov('gen'),n:c.n,age:c.age,tr:'hard',gr:0,loy:58});return note(`${c.n}ไปเป็นเจ้าเมือง${PROV[w][0]}แทน${o}`)}const p=provs(S.civ).find(p=>p!==S.home&&!(S.pb[p]&&S.pb[p].gov));if(p)S.pb[p]={...S.pb[p],gov:1};return note(p?`${c.n}ไปเป็นเจ้าเมือง${PROV[p][0]}`:`${c.n}ไปดูแลชายแดน`)}
  if(i===2){if(R01()<(c.tr==='love'?.55:.25))comRevolt(c);else S.com=S.com.filter(x=>x!==c);return}
  if(R01()<(c.tr==='love'?.5:.35))comRevolt(c)};
function pCom(){const c0=comCost();return`<h3>แม่ทัพของคุณ</h3><div class="regs">${S.com.map(c=>`<div><h3>${c.n}</h3><p>${GT[c.tr][0]} · ฝีมือ ${c.lv}/5 · อายุ ${Math.floor(c.age)}</p><p class="d">${GT[c.tr][1]}</p><p class="${c.loy<35?'r':c.loy<60?'':'g'}">${c.loy<35?'ไม่มองหน้าคุณเวลารายงาน':c.loy<60?'ทำตามคำสั่ง':'พร้อมตายแทนคุณ'}${c.w>1?` · ชนะติดกัน ${c.w} ศึก`:''}</p><div class="acts">${btn('cgold:'+c.id,`ให้รางวัล (${c0/2})`,S.money<c0/2||c.loy>=95)}${btn('cfire:'+c.id,'ปลด')}</div></div>`).join('')}${S.com.length<4?`<div><h3>หาแม่ทัพใหม่</h3><p class="d">ไม่รู้นิสัยจนกว่าจะรับเข้ามา</p>${btn('chire',`รับเข้ากองทัพ (${c0})`,S.money<c0)}</div>`:''}</div>`}
Object.assign(PA,{ed:setEd,cgold:id=>{const c=allCom().find(q=>q.id===id),v=comCost()/2;if(!c||S.money<v)return;S.money-=v;c.loy=Math.min(100,c.loy+22);save()},
 cfire:id=>{const c=S.com.find(q=>q.id===id);if(!c)return;if(c.loy<35&&c.w>1&&R01()<.35)comRevolt(c);else{S.com=S.com.filter(q=>q!==c);note(`${c.n}วางตราแม่ทัพบนโต๊ะ แล้วเดินออกไป`)}save()},
 chire:()=>{const v=comCost();if(S.money<v||S.com.length>3)return;S.money-=v;const c=newCom();S.com.push(c);note(`${c.n} (${GT[c.tr][0]}) เข้ากองทัพ`,'good');save()}});

// ---------- เมืองมีกำแพงและการล้อม ----------
const CITY=new Set([...Object.values(HOME),'kaif','bagh','damas','sama','hugu','gyeo','khor','iran']);
const fortified=p=>CITY.has(p)||!!(S.pb[p]&&S.pb[p].fort);
function wallField(){const f=Array(BW*BH).fill('.');for(let x=0;x<BW;x++)f[3*BW+x]='W';const a=1+(R01()*2|0),c=4+(R01()*2|0);f[3*BW+a]=f[3*BW+c]='G';
  for(let i=0;i<6;i++){const k=(4+(R01()*3|0))*BW+(R01()*BW|0);if(f[k]==='.'&&k%BW!==a&&k%BW!==c)f[k]=i<2?'h':'t'}return f.join('')}
const yieldP=b=>Math.max(.03,Math.min(.85,(b.me0/b.foe0-1.1)*.28+(b.sg||0)*.13+S.fame*.05));
const siegeCost=b=>Math.round(b.n*4*(1+S.era*.4));
Object.assign(BA,{com:i=>{S.battle.ci=i;showBattle();save()},
 rally:()=>{const b=S.battle;if(!b.rally)return;b.rally=0;b.u.forEach(u=>{if(!u.s&&!u.fl)u.m=Math.min(100,u.m+28)});b.log.unshift(`${comOf(b)?comOf(b).n:'แม่ทัพ'}ขี่ม้าเลียบแถว ทหารโห่ร้อง`);paintBattle();save()},
 siege:()=>{const b=S.battle,c=siegeCost(b);if(S.money<c)return;S.money-=c;S.battle=null;$('modal').hidden=true;$('modal').innerHTML='';S.ops.push({to:b.to,n:b.n,src:b.src,t:0,dur:40,sg:(b.sg||0)+1,foe:b.foe0,ci:b.ci});note(`ทัพตั้งค่ายล้อม${PROV[b.to][0]} จ่ายเสบียง ${c}`);save()},
 yield:()=>{const b=S.battle;if(b.asked)return;b.asked=1;if(R01()<yieldP(b)){b.yielded=1;endBattle(b,'win');showBattle()}else{b.fm=(b.fm||62)+8;b.say='เขาโยนสาส์นของคุณลงจากกำแพง ทหารของเขาโห่ร้อง';showBattle();save()}}});
// ผลของการล้อมแต่ละช่วง: เขาหิว แต่ทัพคุณก็ป่วยได้ และอาจมีทัพมาช่วยเขา
function siegeStep(o){const c=comOf(o),p=PROV[o.to][0];o.foe*=c&&c.tr==='siege'?.68:.79;let t=`ในเมือง${p}เริ่มขาดข้าว กำลังเขาเหลือราว ${Math.round(o.foe)}`;
  if(R01()<.4&&o.n>1){const k=Math.max(1,Math.round(o.n*.1));garLoss(o.src,o.n,k);o.n-=k;killPop(k);t+=` · ไข้ในค่ายทำให้คุณเสียทหาร ${k} หมวด`}
  if(R01()<.1+o.sg*.05){o.foe*=1.45;o.open=1;t+=' · มีทัพมาช่วยเขา ต้องรบกันกลางทุ่ง'}return t}

// ---------- หลังยึดได้ ----------
const OCC={loot:['ถูกปล้น',2,.5],kind:['ปกครองอย่างอ่อนโยน',.45,.9],vassal:['ประเทศราช',.25,.6],levy:['ถูกกวาดต้อน',1.6,.7]};
const occRisk=p=>{const b=S.pb[p]||{};return(b.occ?OCC[b.occ][1]:1)*(b.gov?.4:1)*folkRisk(p)},occInc=p=>(S.pb[p]&&S.pb[p].occ?OCC[S.pb[p].occ][2]:1)*folkTax(p);
function askOcc(p){S.evq.push({k:'dyn',act:'occ',p,t:`ประตูเมือง${PROV[p][0]}`,s:`ทหารของคุณยืนอยู่ในตลาดของ${PROV[p][0]} ผู้คนปิดหน้าต่างเงียบ เด็กคนหนึ่งถามแม่ว่าคนพวกนี้มาทำอะไร ทุกคนรอคำสั่งของคุณ`,
  o:[['ปล่อยให้ทหารเก็บของที่อยากได้ (คนที่นี่จะจำไว้)',{m:240,exp:.015,h:-2,tr:-6}],['แจกข้าว ใช้กฎเดียวกับเมืองหลวง',{m:-120,tr:3}],['คืนบัลลังก์ให้เจ้าเดิม ขอแค่ส่งบรรณาการ',{tr:5}],['ย้ายช่างฝีมือและครอบครัวไปเมืองหลวง',{p:14,h:-3,tr:-4}]],pic:'mongolenvoy'})}
ACT.occ=(i,q)=>{if(S.own[q.p]!==S.civ)return;S.pb[q.p]={...S.pb[q.p],occ:['loot','kind','vassal','levy'][i]};S.fame=Math.max(-4,Math.min(4,S.fame+[-1.5,1,1,-1][i]));if(i===0)allCom().forEach(c=>{c.loy=Math.min(100,c.loy+8)})};

// ---------- เงิน: รายรับ รายจ่าย และงบ 3 ก้อน ----------
const BUD=[['กองทัพ',['ขวัญทหาร −12 แม่ทัพไม่พอใจ','ไม่มีผลเพิ่มหรือลด','ขวัญทหาร +10 แม่ทัพภักดีขึ้น']],['บริการเมือง',['ความสุข −6 โรคระบาดง่ายขึ้น','ไม่มีผลเพิ่มหรือลด','ความสุข +4 โรคน้อยลง']],['ขุนนาง',['ของรั่วไหลมากขึ้น ความมั่นคงลดทุกรอบ','ไม่มีผลเพิ่มหรือลด','ของรั่วไหลน้อยลง ความมั่นคงเพิ่มทุกรอบ']]],BM=[.6,1,1.5];
const bd=i=>(S.bd||[1,1,1])[i],dealN=n=>Math.min(n,5)+Math.max(0,n-5)*.3;
function incParts(){
  const p=popAll(),e=S.era,n=Object.values(S.nat).filter(o=>o.tr&&!o.dead).length,cheap=1-Math.min(.6,M('cheap')),L=[];
  L.push(['ภาษีชาวเมือง',taxAll()*(S.cnt.market?1.25:1)*(1+M('tax')+[-.25,0,.3][S.taxL])]);
  L.push(['ภาษีบ้านที่ยกระดับ',luxTax()*(1+M('tax'))]);
  L.push([`การค้า ${n} ฉบับ`,dealN(n)*.07*(1+e*.5)*(S.cnt.port?1.6:1)*(1+M('trade'))*plagueK()]);
  let t=0;for(const q of provs(S.civ))if(!built(q))t+=.1*(1+e*.5)*(S.pb[q]&&S.pb[q].dev?2:1)*occInc(q)*({gold:1.8,trade:1.5}[PROV[q][4]]||1);L.push(['ส่วยจากดินแดน',t]);{const k=(goldHere()+tsum('gold'))*(1+e*.3);if(k>0)L.push(['เหมืองทอง',k])}
  {const k=innsN()+tsum('inn');if(k)L.push(['โรงเตี๊ยม',k*.05*(1+e*.4)*innPay()])}
  const g=L.reduce((a,x)=>a+x[1],0);if(hardN())L.push([`ค่าดูแลเมือง ระดับ${HARD[hardN()].n}`,-g*(1-hm('tax')+admK())]);if(roadsN())L.push(['ซ่อมถนนเชื่อมเมือง',-roadsN()*.02*(1+e*.4)]);if(S.vassal)L.push(['ส่งบรรณาการ',-g*.25]);if(S.euro>50)L.push(['ต่างชาติคุมศุลกากร',-g*(S.euro-50)*.008]);
  L.push(['งบกองทัพ',-totalSol()*.052*(1+e*.27)*cheap*BM[bd(0)]]);
  if(S.nav)L.push(['กองเรือ',-S.nav*.022*(1+e*.35)*cheap*BM[bd(0)]]);
  L.push(['งบบริการเมือง',-(upkeep()+tsum('up'))*(1+e*.45)*BM[bd(1)]]);
  L.push(['งบขุนนาง',-(p*.0025+Math.max(0,p-90)*.0065+(provs(S.civ).length-1)*.05+townsN()*.12)*(1+e*.14)*BM[bd(2)]]);
  if(S.debt>1)L.push(['ดอกเบี้ย',-S.debt*.00004]);return L}
// เมืองใหญ่ขึ้น ที่ดินและค่าแรงแพงขึ้น
const landK=()=>(1+Math.max(0,popNow()-80)/350)*hm('cost');
// ขายสินค้ามากพร้อมกัน ราคาตก
const exportPay=(k,dt)=>k*2.5/(1+k/Math.max(.01,dt)*1.6)*(1+M('trade'));
// คลังว่าง: หยุดถามก่อนว่าจะแก้อย่างไร ถ้ายังว่างต่อ ความมั่นคงจึงค่อยๆ ลด
function brokeTick(dt){if(S.money>1||S.inc>=0){S.brk=0;return}S.brk=(S.brk||0)+dt;
  if(S.brk>15&&S.round-(S.brkR??-9)>=3&&!S.evq.some(q=>q.act==='broke')){S.brkR=S.round;S.brk=0;const c=1+S.era*.6;
    S.evq.push({k:'dyn',act:'broke',t:'หีบเปล่า',s:`พระคลังเปิดหีบใบสุดท้ายให้คุณดู ข้างในมีแต่บัญชี ตอนนี้รายจ่ายมากกว่ารายรับ ${Math.round(-S.inc*ROUND)} ต่อการประชุม ทหารกำลังจะมารับเงินเดือน`,o:[['รัดเข็มขัด ลดงบทั้ง 3 ก้อนเป็นประหยัด',{h:-2}],[`ยืมพ่อค้า (คืนพร้อมดอกเบี้ย)`,{m:500,debt:620,P:[[3,5]]}],['ขึ้นภาษีเป็นระดับสูง',{P:[[4,-4]]}],['ขอให้ทุกคนอดทน',{st:-3}]],pic:'info'});return}
  if(S.brk<80)return;S.brk=0;S.stab-=2;mood(-2);allCom().forEach(c=>{c.loy=Math.max(0,c.loy-6)});note('คลังว่าง ไม่มีเงินจ่ายทหารและขุนนาง กดปุ่มคลังเพื่อปรับงบ','bad')}
ACT.broke=i=>{if(i===0){S.bd=[0,0,0]}if(i===2)S.taxL=2;S.inc=income()};
function budgetRound(){
  if(bd(2)!==1)S.stab=Math.min(100,S.stab+(bd(2)?1.5:-2));if(bd(0)!==1)allCom().forEach(c=>{c.loy=Math.max(0,Math.min(100,c.loy+(bd(0)?5:-7)))});
  if(S.money>1300*(1+S.era)&&S.round-(S.rich||-9)>=4&&!S.evq.some(q=>q.act==='rich')){S.rich=S.round;const v=Math.round(S.money*.35/(1+S.era*.6));
    S.evq.push({k:'dyn',act:'rich',t:'คลังที่ล้น',s:'คนในตลาดเล่ากันว่าคลังของคุณเต็มจนต้องวางหีบไว้ที่ทางเดิน เช้านี้มีคนมายืนรอหน้าวังสามกลุ่ม ชาวนา ทหาร และคนที่ไม่ยอมบอกว่ามาจากไหน',o:[['เปิดคลังแจกราษฎร',{m:-v,h:8,P:[[4,4]]}],['ขึ้นเงินให้ทหารและขุนนาง',{m:-Math.round(v*.8),st:7,P:[[1,3],[0,3]]}],['ปิดประตู เก็บไว้ใช้ยามจำเป็น',{h:-5,st:-4}]],pic:'treasure'})}}
ACT.rich=i=>{if(i===1)allCom().forEach(c=>{c.loy=Math.min(100,c.loy+15)});if(i===2&&R01()<.35){const k=S.money*.2;S.money-=k;note(`มีคนขุดกำแพงคลัง เงินหายไป ${Math.round(k)}`,'bad')}};
function pBudget(){const L=incParts().filter(x=>Math.abs(x[1])>.001),r=v=>Math.round(v*ROUND),sum=r(L.reduce((a,x)=>a+x[1],0)),row=x=>`<tr><td>${x[0]}</td><td class="${x[1]<0?'r':'g'}">${x[1]<0?'−':'+'}${Math.abs(r(x[1]))}</td></tr>`;
  return`<table class="led">${L.map(row).join('')}<tr><th>เหลือต่อการประชุม</th><th class="${sum<0?'r':'g'}">${sum<0?'−':'+'}${Math.abs(sum)}</th></tr></table><p class="d">ยังไม่รวมขายสินค้าและค่าก่อสร้าง · เมืองใหญ่ขึ้น ค่าก่อสร้างแพงขึ้น ตอนนี้ ×${landK().toFixed(1)}</p>
  <h3>งบประมาณ</h3><div class="regs">${BUD.map(([n,t],i)=>`<div><h3>${n}</h3><div class="acts">${['ประหยัด','ปกติ','ทุ่มเงิน'].map((w,j)=>btn(`bud:${i}:${j}`,w,0,bd(i)===j?'on':'')).join('')}</div><p class="${['r','d','g'][bd(i)]}">${t[bd(i)]}</p></div>`).join('')}</div>`}
PA.bud=(i,j)=>{S.bd=[...(S.bd||[1,1,1])];S.bd[+i]=+j;calcMods();S.inc=income();save()};
