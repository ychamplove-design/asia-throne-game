// เจ้าเมือง แม่ทัพประจำการ และทหารเฉพาะถิ่นของแต่ละเมือง  S.gar[ดินแดน]={g เจ้าเมือง, c แม่ทัพ, v จำนวนทหารถิ่น, t รอฝึก, pr ความคืบหน้า}
const AB={spear:['ทวนยาว','ตีทหารม้าแรงขึ้น 60%'],charge:['พุ่งชน','การพุ่งชนครั้งแรกแรงขึ้น 30%'],tough:['เกราะหนา','เสียหายน้อยลง 18%'],fast:['ว่องไว','เดินเร็วขึ้น 25% ตีข้างและหลังแรงขึ้น 20%'],brave:['ใจสู้','ขวัญเสียช้าลง 40%'],
 far:['ยิงไกล','ระยะยิงไกลขึ้น'],volley:['ยิงถี่','ยิงเร็วขึ้น 14%'],wood:['ชำนาญป่า','เดินในป่าไม่ช้า และตีแรงขึ้น 30% ในป่า'],hill:['ชำนาญเขา','ตีแรงขึ้น 35% เมื่ออยู่บนเนินหรือตีขึ้นเนิน'],water:['ชำนาญน้ำ','ข้ามแม่น้ำโดยไม่เสียเปรียบ และรบทางเรือแรงขึ้น 20%'],
 siege:['ช่างล้อมเมือง','พังประตูเมืองเร็วขึ้น 80%'],flank:['ตีข้าง','ตีด้านข้างและด้านหลังแรงขึ้น 35%'],fear:['ไฟและพิษ','ศัตรูที่โดนตีเสียขวัญเร็ว'],ele:['ช้างศึก','ตีประชิดแรงขึ้น 5% เสียหายน้อยลง 7% แต่เดินช้า']};
const TROOP={kara:['เคชิก','cav','charge'],baik:['พรานไบคาล','bow','wood'],altai:['ม้าเกราะอัลไต','cav','tough'],zhong:['ม้าเกราะเหล็กจิน','cav','tough'],kaif:['พลทวนฮวงโห','inf','spear'],manch:['ม้าเร็วหนี่ว์เจิน','cav','fast'],shand:['นักสู้เขาซานตง','inf','brave'],
 xing:['ม้าเหยี่ยวเหล็ก','cav','charge'],gansu:['พลเดินเขาตังกุต','inf','hill'],linan:['ทหารเรือหลินอัน','inf','water'],sich:['หน้าไม้เสฉวน','bow','far'],guang:['ชาวเรือจูเจียง','inf','water'],hugu:['พลธนูไฟหูกว่าง','bow','fear'],dali:['พลดาบต้าหลี่','inf','hill'],
 kaeg:['พลธนูแคกยอง','bow','far'],gyeo:['พลโล่คย็องซัง','inf','tough'],kama:['ซามูไรคามากุระ','inf','brave'],kyo:['พระนักรบโซเฮ','inf','spear'],kyu:['นักรบเรือคิวชู','inf','water'],lhasa:['พลเกราะลาซา','inf','tough'],amdo:['ม้าที่ราบสูงอัมโด','cav','fast'],ngari:['พลธนูหิมาลัย','bow','hill'],
 angk:['ช้างศึกขอม','cav','ele'],mun:['หน้าไม้ลุ่มมูล','bow','volley'],lavo:['พลดาบละโว้','inf','flank'],sukh:['พลหอกสุโขทัย','inf','spear'],bagan:['ช้างศึกพุกาม','cav','ele'],pegu:['พลเรือมอญ','inf','water'],thang:['หน้าไม้ทังล็อง','bow','volley'],thanh:['พรานเขาแทงฮว้า','inf','wood'],
 vijaya:['ช้างศึกจามปา','cav','ele'],pandu:['ชาวเรือปาณฑุรังคะ','inf','water'],kediri:['นักกริชชวา','inf','flank'],sunda:['พรานป่าซุนดา','bow','wood'],palem:['นักรบเรือปาเล็มบัง','inf','water'],melaka:['พลลูกดอกมลายู','bow','fear'],born:['นักรบป่าบอร์เนียว','inf','wood'],luzon:['นักดาบลูซอน','inf','flank'],sula:['ฝีพายหมู่เกาะเครื่องเทศ','inf','water'],
 delhi:['ช้างเกราะเดลี','cav','ele'],beng:['พลเรือเบงกอล','inf','water'],punj:['ม้าเร็วปัญจาบ','cav','fast'],guja:['ม้าราชปุต','cav','brave'],madu:['พลหอกปาณฑยะ','inf','spear'],decc:['พลเขาเดคคาน','inf','hill'],oris:['ช้างศึกโอริสสา','cav','ele'],lanka:['พลธนูลังกา','bow','volley'],
 urge:['ม้าเกราะควาเรซม์','cav','tough'],sama:['ม้าเร็วซามาร์คันด์','cav','fast'],khor:['ช่างล้อมโคราซาน','inf','siege'],iran:['พลธนูอิหร่าน','bow','far'],kash:['ม้าทางสายไหม','cav','flank'],bagh:['พลไฟแบกแดด','bow','fear'],basra:['พลเรือบัสรา','inf','water'],damas:['ช่างล้อมดามัสกัส','inf','siege'],cairo:['มัมลูก','cav','charge'],hejaz:['อูฐศึกเบดูอิน','cav','fast'],
 rum:['ม้าเซลจุก','cav','flank'],kip:['ม้าทุ่งคิปจัก','cav','fast'],volga:['ม้าเกราะโวลกา','cav','tough'],oman:['กะลาสีโอมาน','inf','water']};
const ab=u=>u.sp&&TROOP[u.sp]?TROOP[u.sp][2]:'',spName=p=>S.era<3?TROOP[p][0]:`กรม${PROV[p][0]}`,unm=u=>u.sp&&TROOP[u.sp]?spName(u.sp):uname(u.t),abT=p=>`${AB[TROOP[p][2]][0]}: ${AB[TROOP[p][2]][1]}`;
const GOV={farm:['ลูกชาวนา','นาและทุ่งเลี้ยงสัตว์ได้อาหารเพิ่ม 15%'],coin:['คิดเลขเร็ว','ภาษีของเมืองนี้เพิ่ม 20%'],craft:['เคยเป็นช่าง','ไม้และเหล็กของเมืองนี้เพิ่ม 25%'],kind:['ฟังคนก่อนพูด','ความสุขเมืองนี้ +4 และแยกตัวยากขึ้นมาก'],hard:['เจ้าระเบียบ','ฝึกทหารเร็วขึ้น 50% แยกตัวยากขึ้น แต่ความสุข −3']};
const GSRC={loc:['คนท้องถิ่น','ชาวเมืองยอมรับ เมืองแยกตัวยากขึ้น แต่ภักดีต่อคุณน้อยกว่า',46],off:['ขุนนางจากเมืองหลวง','ทำตามคำสั่งคุณ ชาวเมืองยังไม่รู้จัก',60],kin:['ลูกของคุณ','ภักดีมาก แต่ถ้าคุณตายแล้วเขาไม่ได้ขึ้นแทน เขาจะไม่พอใจ',82],gen:['อดีตแม่ทัพ','ทหารเกรงใจ',55]};

// ---------- คน ----------
const gars=()=>Object.values(S.gar||{}),allCom=()=>[...(S.com||[]),...gars().map(g=>g.c)],garCity=()=>provs(S.civ).filter(built),garTown=()=>garCity().filter(p=>p!==S.home);
function freshName(nat){ // ชื่อไม่ซ้ำใครที่ยังอยู่ ถ้าหมดใช้ชื่อสองคำ
  const L=(NAT[nat]&&NAT[nat].names||[]).length?NAT[nat].names:NAT[S.civ].names,used=new Set([...allCom(),...gars().flatMap(g=>[g.g,...(g.cand||[])]),...Object.values(S.min||{}),...(S.heirs||[]),...(S.ppl||[]),S.ruler].filter(Boolean).map(x=>x.n)),f=L.filter(n=>!used.has(n));if(f.length)return rnd(f);
  for(let i=0;i<40;i++){const a=rnd(L),b=rnd(L),n=`${a} ${b}`;if(a!==b&&!used.has(n))return n}return rnd(L)}
const newGen=p=>({...newCom(),at:p});
function newGov(s,kid,p){return{n:kid?kid.n:freshName(s==='loc'&&p?PROV[p][3]:''),tr:rnd(Object.keys(GOV)),s,age:kid?kid.age:30+R01()*18,loy:GSRC[s][2]+R01()*14,gr:!kid&&R01()<.35?1:0}}
function garOf(p){ // ทุกเมืองมีแม่ทัพประจำการเสมอ เมืองหลวงคุณปกครองเอง เมืองอื่นมีเจ้าเมือง
  if(!S.gar)S.gar={};let g=S.gar[p];if(!g){g=S.gar[p]={g:null,c:newGen(p),v:0,t:0,pr:0}}if(!g.g&&p!==S.home)setGov(p,newGov(R01()<.5?'loc':'off',null,p));return g}
const lordK=(p,k)=>{const g=S.gar&&S.gar[p]&&S.gar[p].g;if(!g)return 1;return k==='tax'?(g.tr==='coin'?1.2:1)*(g.gr?.85:1):k==='farm'||k==='herd'?(g.tr==='farm'?1.15:1):k==='lumber'||k==='mine'?(g.tr==='craft'?1.25:1):1};
const lordHap=p=>{const g=S.gar&&S.gar[p]&&S.gar[p].g;return g?{kind:4,hard:-3}[g.tr]||0:0};
function setGov(p,n){const k=()=>[lordK(p,'farm'),lordK(p,'mine'),lordHap(p)],a=k();S.gar[p].g=n;delete S.gar[p].cand;const b=k(),t=p!==S.at&&S.towns[p];
  if(t){const m=t.sm;m.food*=b[0]/a[0];m.fd*=b[0]/a[0];m.wood*=b[1]/a[1];m.iron*=b[1]/a[1];m.h0+=b[2]-a[2]}}
// โอกาสแยกตัวของเมืองที่มีเจ้าเมือง
function garRisk(p){const q=S.gar&&S.gar[p],g=q&&q.g;if(!g||!built(p))return 1;let k=({kind:.6,hard:.75}[g.tr]||1)*(g.s==='loc'?.7:1)*(g.loy<35?1.7:g.loy>=70?.8:1);if(solHere(p)>=3)k*=q.c.loy<35?1.35:.75;return k*(q.bond&&(g.loy<50||q.c.loy<50)?1.5:1)}
const loyT=n=>n<35?['r','ตอบจดหมายคุณช้าลงทุกครั้ง']:n<60?['','ทำตามคำสั่ง']:['g','ส่งข่าวมาเองโดยไม่ต้องถาม'];

// ---------- ทหารของแต่ละเมือง ----------
const solIn=p=>p===(S.at||S.home)?S.b.reduce((a,b)=>a+(b.type==='barracks'&&b.on?b.wk:0),0):S.towns&&S.towns[p]?S.towns[p].sm.sol||0:0;
function srcOf(o){const r={},T=Object.values(o.src||{}).reduce((a,x)=>a+x[0],0);if(T)for(const p in o.src)r[p]=o.src[p].map(x=>x*o.n/T);return r} // ทัพที่เสียคนไปแล้ว ลดทุกเมืองตามส่วน
const outOfP=(p,i)=>S.ops.reduce((a,o)=>{const s=o.src&&srcOf(o)[p];return a+(s?s[i]:0)},0);
const solHere=p=>Math.max(0,Math.floor(solIn(p)-outOfP(p,0)+.01)),spHere=p=>{const g=S.gar&&S.gar[p];return g?Math.max(0,Math.min(solHere(p),Math.round(g.v-outOfP(p,1)))):0};
let garOff={},garP=null;
const garFrom=()=>garCity().filter(p=>solHere(p)>0&&!garOff[p]),sendN=()=>Math.min(homeSol(),garFrom().reduce((a,p)=>a+solHere(p),0));
function takeSrc(n,L=garFrom()){const A=L.reduce((a,p)=>a+solHere(p),0),r={};if(!A)return r;let left=Math.min(n,A);for(const p of L){const k=Math.min(solHere(p),Math.floor(n*solHere(p)/A));r[p]=[k,0];left-=k}
  for(const p of L)while(left>0&&r[p][0]<solHere(p)){r[p][0]++;left--}for(const p of L){r[p][1]=Math.min(r[p][0],spHere(p));if(!r[p][0])delete r[p]}return r}
const allSrc=()=>takeSrc(1e4,garCity().filter(p=>solHere(p)>0));
const spK=s=>{const a=Object.values(s||{}),n=a.reduce((t,x)=>t+x[0],0);return n?1+.15*a.reduce((t,x)=>t+x[1],0)/n:1};
function garLoss(src,n,loss){if(!src||!n||!loss)return;const s=srcOf({src,n});for(const p in s){const g=S.gar[p];if(!g)continue;const k=s[p][1]*Math.min(1,loss/n);g.v=Math.max(0,g.v-Math.floor(k+R01()))}}
const srcT=s=>Object.entries(s).filter(([,x])=>x[1]>=.5).map(([p,x])=>`${spName(p)} ${Math.round(x[1])}`).join(' · ');
function garChips(){const L=garCity().filter(p=>solHere(p)>0);if(!L.length)return'';const sp=srcT(takeSrc(1e4));return(L.length>1?`<p class="d">ใช้ทหารจากเมืองไหน แตะเพื่อเลือก</p><div class="acts chips">${L.map(p=>`<button data-a="gfrom:${p}" class="${garOff[p]?'':'on'}">${PROV[p][0]}<small>${solHere(p)} หมวด${spHere(p)?` ${spName(p)} ${spHere(p)}`:''}</small></button>`).join('')}</div>`:'')+(sp?`<p class="d">ทหารถิ่นที่ไปด้วย: ${sp}</p>`:'')}
// จัดกองทหารถิ่นลงสนามรบ
function garUnits(b,src){const U=b.u.filter(u=>!u.s),per=b.n/U.length,s=srcOf({src:src||{},n:b.n});
  for(const p of Object.keys(s).sort((a,c)=>s[c][1]-s[a][1])){const[,ty,a]=TROOP[p];if(b.sea&&a!=='water')continue;let k=s[p][1]<.5?0:Math.max(1,Math.round(s[p][1]/per));const T=b.sea?'gal':ty;
    while(k-->0){const F=U.filter(u=>!u.sp),u=F.find(q=>q.t===T)||F.find(q=>q.t==='inf')||F[0];if(!u)return;u.t=T;u.sp=p}}}
function garFoe(b){if(b.sea)return;const F=b.u.filter(u=>u.s),n=b.nat,p=b.kind==='op'?b.to:n&&(provs(n).includes(HOME[n])?HOME[n]:provs(n)[0]);if(!p||F.length<4)return;const T=TROOP[p][1],u=F.find(q=>q.t===T)||F.find(q=>q.t==='inf');if(u){u.t=T;u.sp=p}}

// ---------- การฝึก ----------
const trCost=()=>({m:Math.round(22*(1+S.era*.6)),i:S.era>=1?3:2}),trMax=p=>{const g=garOf(p);return Math.max(0,Math.floor(solIn(p))-g.v-g.t)},trSec=p=>{const g=garOf(p);return 24/((g.g&&g.g.tr==='hard'?1.5:1)*(1+g.c.lv*.08))};
function garTick(dt){if(!S.own)return;for(const p of garCity()){const g=garOf(p);if(!(g.t>0)||g.v>=Math.floor(solIn(p)))continue;g.pr+=dt/trSec(p);if(g.pr>=1){g.pr=0;g.t--;g.v++;if(!g.t)note(`${spName(p)}จาก${PROV[p][0]}ฝึกเสร็จแล้ว รวม ${g.v} หมวด`,'good')}}}

// ---------- ทุกการประชุม ----------
function garLost(p){const g=S.gar&&S.gar[p];if(!g)return;if(S.com.length<4&&R01()<.6){delete g.c.at;S.com.push(g.c);note(`แม่ทัพ${g.c.n}ตีฝ่าออกมาจาก${PROV[p][0]}ได้`)}delete S.gar[p]}
function garRound(dy){
  const T=garTown();for(const p of garCity())garOf(p);
  if(S.garR&&S.garR!==S.ruler.n)for(const p of T){const q=S.gar[p],g=q.g;if(g.n===S.ruler.n){setGov(p,newGov('off'));note(`${q.g.n}ไปเป็นเจ้าเมือง${PROV[p][0]}แทนผู้นำคนใหม่`)}else if(g.s==='kin'){g.loy-=38;note(`${g.n} เจ้าเมือง${PROV[p][0]} ไม่มาร่วมพิธีขึ้นครองของ${S.ruler.n}`,'bad')}}S.garR=S.ruler.n;
  for(const p of garCity()){const q=S.gar[p],g=q.g,c=q.c;c.age+=dy;c.loy=Math.max(0,c.loy-(c.w>1?3:.7));if(c.age>67){q.c=newGen(p);note(`แม่ทัพ${c.n}ที่${PROV[p][0]}วางดาบแล้ว ${q.c.n}รับหน้าที่ต่อ`)}
    if(!g)continue;g.age+=dy;g.loy=clampN(g.loy+(S.hap-58)*.07+[1,0,-2][S.taxL]-.5,0,100);if(g.age>70){setGov(p,newGov(R01()<.5?'loc':'off',null,p));note(`${g.n} เจ้าเมือง${PROV[p][0]} จากไปแล้ว ${q.g.n}รักษาการแทน กดปุ่มเมืองถ้าอยากเลือกเอง`)}}
  if(S.round<6||S.evq.some(q=>q.act==='bord'||q.act==='gar'))return;
  const L=[];for(const p of T)if((p===S.at?popNow():popT(S.towns[p]))>=25)for(const n of new Set([...ADJ[p]].map(q=>S.own[q])))if(S.nat[n]&&S.nat[n].war&&alive(n))L.push([p,n]);
  if(L.length&&R01()<.24){const[p,n]=rnd(L);return garAlarm(p,n,Math.max(5,Math.round(S.nat[n].pow*(.13+R01()*.14))))}
  if(T.length&&R01()<.3)garLetter(rnd(T))}
// ศัตรูตีเมืองอื่นที่ไม่ใช่เมืองหลวง แม่ทัพประจำการเป็นคนรับ
const garMen=p=>solHere(p)+Math.max(1,Math.round((p===S.at?popNow():popT(S.towns[p]))/15));
const garPow=p=>{const s=solHere(p);return guardPow(s)*spK({[p]:[s,spHere(p)]})+guardPow(garMen(p)-s)*.6+(S.pb[p]&&S.pb[p].fort?8*(1+S.era*.25):0)+2};
function garAlarm(p,n,str){const g=garOf(p),s=solHere(p);S.evq.push({k:'dyn',act:'bord',p,n,str,t:`ไฟสัญญาณจาก${PROV[p][0]}`,s:`${g.g.n} เจ้าเมือง${PROV[p][0]} ส่งม้าเร็วมาถึงตอนเช้า ทัพ${NAT[n].n}กำลัง ${str} กำลังเดินมาที่นั่น ในเมืองมีทหาร ${s} หมวดกับชาวเมืองที่ถือมีดพร้า กำลังรวม ${Math.round(garPow(p))} แม่ทัพ${g.c.n}ปิดประตูเมืองแล้ว และรอคำสั่ง`,
  o:[[`ให้${g.c.n}รับมือเอง`,null,null,`คุณเชื่อใจแม่ทัพที่${PROV[p][0]}`],['ฉันจะสั่งการรบเอง',null,null,'คุณขอแผนที่ของเมืองนั้นมาดู'],['ส่งทหารครึ่งหนึ่งจากเมืองอื่นไปช่วย',{m:-Math.round(60*(1+S.era*.6))},null,'ทหารเดินทั้งคืนเพื่อไปให้ทัน'],['พาคนออกมา แล้วทิ้งเมือง',{h:-3},null,'คนแบกของเท่าที่แบกได้ แล้วเดินออกจากประตูเมือง']],pic:'mongolenvoy'})}
function garBattle(p,n,str,help){const s=solHere(p),src={[p]:[garMen(p),spHere(p)]};let me=garPow(p),N=garMen(p);
  if(help){const L=garCity().filter(q=>q!==p&&solHere(q)>0),k=Math.floor(L.reduce((a,q)=>a+solHere(q),0)/2);if(k){const x=takeSrc(k,L);Object.assign(src,x);N+=k;me+=guardPow(k)*spK(x)}}
  const b=mkBattle('raid',{n:N,me,foe:str,nat:n,fn:NAT[n].n,land:p,src});b.gar=p;b.ci=garOf(p).c.id;return b}
ACT.bord=(i,q)=>{const p=q.p;if(S.own[p]!==S.civ||!built(p)||!alive(q.n))return;if(i===3){const k=Math.round((p===S.at?popNow():popT(S.towns[p]))*.5);transfer(p,q.n);S.homeless+=k;S.stab-=3;news(`คุณทิ้ง${PROV[p][0]}ให้${NAT[q.n].n} คน ${k} คนเดินมาถึงเมืองหลวง`,'bad');dirty=true;return}
  const b=garBattle(p,q.n,q.str,i===2);if(i===1&&!autoBattle&&!S.battle)S.battle=b;else garAuto(b)};
function garAuto(b){const a=b.me0*(.82+R01()*.36)*comAtk(b),d=b.foe0*(.82+R01()*.36),win=a>d,t=comResult({...b,turn:1},win);if(t)note(t);garEnd(b,win,Math.round(b.n*(win?Math.min(.45,d/a*.4):.6)))}
function garEnd(b,win,loss,no){if(no)return garAuto(b);const p=b.gar,g=S.gar[p],F=S.nat[b.nat];killPop(loss);garLoss(b.src,b.n,loss);S.exp=Math.min(.3,S.exp+.012);if(F)F.pow*=win?.88:.95;
  if(win){S.stab=Math.min(100,S.stab+3);mood(1);if(g&&g.g)g.g.loy=Math.min(100,g.g.loy+6);news(`${PROV[p][0]}ต้านทัพ${b.fn}ไว้ได้ เสียคน ${loss} หมวด`,'good')}
  else{S.stab-=5;mood(-4);if(S.own[p]===S.civ)transfer(p,alive(b.nat)?b.nat:'free');news(`${PROV[p][0]}แตกแล้ว ${b.fn}ยึดเมืองไป`,'bad')}dirty=true}

// ---------- จดหมายจากเจ้าเมือง ----------
const LETTER={
 book:[(p,q)=>q.g.gr,()=>'บัญชีสองเล่ม',(p,q)=>`เสมียนจาก${PROV[p][0]}วางบัญชีสองเล่มลงตรงหน้าคุณ เล่มหนึ่ง${q.g.n}ส่งมาทุกปี อีกเล่มเขาเจอใต้พื้นบ้าน ตัวเลขไม่ตรงกัน`,
  [['เรียกมาคืนเงิน แล้วให้ทำงานต่อ',{m:160},null,'เขาคืนเงินครบ และไม่สบตาใครในห้องเลย'],['ปลดออก ตั้งคนใหม่',{st:2},null,'คนใหม่เปิดหน้าต่างทุกบานในศาลากลาง'],['ปิดบัญชี แล้วถามเรื่องฝนแทน',null,null,'เขายิ้มกว้าง และส่งผลไม้มาให้ทุกเดือน']],
  (i,p,q)=>{if(i===0){q.g.gr=0;q.g.loy-=14}else if(i===1)setGov(p,newGov('off'));else q.g.loy+=10}],
 quar:[()=>1,()=>'สองคนในเมืองเดียว',(p,q)=>`${q.g.n} เจ้าเมือง${PROV[p][0]} เขียนมาว่าแม่ทัพ${q.c.n}เอายุ้งข้าวไปเก็บหอก วันเดียวกันมีจดหมายอีกฉบับจาก${q.c.n} บอกว่าเจ้าเมืองเอาลานฝึกไปจัดตลาด`,
  [['ยุ้งข้าวเป็นของเจ้าเมือง',{f:20},null,'หอกถูกย้ายออกมากองไว้กลางฝน'],['ลานฝึกเป็นของแม่ทัพ',{exp:.01},null,'แม่ค้าย้ายแผงไปริมถนน และบ่นทุกเช้า'],['สร้างยุ้งกับลานเพิ่ม ให้พอทั้งสองคน',{m:-130},null,'ทั้งสองคนยังไม่คุยกัน แต่เลิกเขียนจดหมาย']],
  (i,p,q)=>{q.g.loy+=[9,-9,5][i];q.c.loy+=[-9,9,5][i]}],
 far:[(p,q)=>q.v>=2,()=>'ไกลบ้าน',(p,q)=>`${spName(p)}กลุ่มหนึ่งมายืนหน้าบ้านแม่ทัพ${q.c.n} พวกเขาถามว่าทำไมต้องไปรบให้เมืองที่ไม่เคยเห็น ในเมื่อข้าวที่บ้านกำลังจะเกี่ยว`,
  [['จ่ายค่าเดินทางให้ครอบครัว',{m:-90},null,'คนที่ยืนหน้าสุดกลับไปบอกแม่ว่าจะส่งเงินมาให้'],['ให้กลับบ้านสองหมวด',{h:2},null,'สองหมวดเดินกลับบ้านทันเกี่ยวข้าวพอดี'],['สั่งให้กลับเข้าแถว',{st:1},null,'พวกเขากลับเข้าแถว ไม่มีใครพูดอะไรอีก']],
  (i,p,q)=>{q.c.loy+=[10,2,-12][i];if(i===1)q.v=Math.max(0,q.v-2)}],
 stat:[()=>1,()=>'รูปปั้นหน้าตลาด',(p,q)=>`คนใน${PROV[p][0]}กำลังปั้นรูป${q.g.n}ไว้หน้าตลาด สูงกว่ารูปของคุณหนึ่งศอก เจ้าเมืองบอกว่าเขาไม่รู้เรื่องมาก่อน`,
  [['ปล่อยไว้ คนรักเจ้าเมืองก็ดีแล้ว',{h:2},null,'เด็กๆ เอาดอกไม้ไปวางที่รูปนั้นทุกวันพระ'],['ให้ทุบทิ้ง',{h:-3},null,'เศษปูนกองอยู่หน้าตลาดหลายวัน ไม่มีใครเก็บ'],['ให้ปั้นรูปคุณเพิ่มให้สูงกว่า',{m:-110,st:1},null,'ตอนนี้ตลาดมีที่ขายของน้อยลงสองแผง']],
  (i,p,q)=>{q.g.loy+=[6,-12,-3][i]}],
 wed:[(p,q)=>!q.bond,()=>'งานแต่งที่ชายแดน',(p,q)=>`แม่ทัพ${q.c.n}ขออนุญาตแต่งงานกับคนในบ้านของ${q.g.n} เมืองนั้นจะมีทั้งเจ้าเมืองและแม่ทัพเป็นครอบครัวเดียวกัน`,
  [['ส่งของขวัญไปร่วมงาน',{m:-60,h:2},null,'งานเลี้ยงยาวสามวัน ทั้งเมืองได้กินข้าวฟรี'],['ไม่อนุญาต',null,null,'จดหมายตอบกลับมาสั้นมาก'],['อนุญาต แต่เชิญญาติของเขามาอยู่เมืองหลวง',{m:-90},null,'ญาติของเขาได้บ้านสวยใกล้วัง มีคนเฝ้าหน้าประตู']],
  (i,p,q)=>{q.g.loy+=[12,-10,-3][i];q.c.loy+=[12,-12,-3][i];if(i===0)q.bond=1}],
 vol:[(p,q)=>solIn(p)>q.v+1,()=>'แถวหน้าค่าย',(p,q)=>`เช้านี้มีหนุ่มสาวจากหมู่บ้านรอบ${PROV[p][0]}มาต่อแถวหน้าค่าย อยากเป็น${spName(p)}เหมือนรุ่นพ่อ แม่ทัพ${q.c.n}ถามว่าจะรับกี่คน`,
  [['รับทุกคนที่ผ่าน',{f:-15},null,'ลานฝึกเต็มจนต้องผลัดกันใช้หอก'],['รับเฉพาะคนที่มีพี่น้องอยู่ช่วยนา',null,null,'คนที่ไม่ได้รับเลือกเดินกลับบ้านพร้อมข้าวหนึ่งห่อ'],['ส่งกลับไปทำนา',{f:25},null,'หน้าค่ายเงียบลง แต่นาเต็มไปด้วยเสียงเพลง']],
  (i,p,q)=>{const k=[2,1,0][i];q.v=Math.min(q.v+k,Math.floor(solIn(p)));q.c.loy+=[5,2,-3][i]}]};
function garLetter(p,id){const q=garOf(p);if(!S.garU)S.garU={};const L=Object.keys(LETTER).filter(k=>S.round-(S.garU[k]??-99)>9&&LETTER[k][0](p,q));id=id||rnd(L);if(!id)return;S.garU[id]=S.round;const l=LETTER[id];S.evq.push({k:'dyn',act:'gar',id,p,t:l[1](p,q),s:l[2](p,q),o:l[3].map(x=>[x[0],x[1],null,x[3]]),pic:'info'})}
ACT.gar=(i,q)=>{const g=S.gar[q.p],l=Object.hasOwn(LETTER,q.id)&&LETTER[q.id];if(!g||!g.g||!l)return;l[4](i,q.p,g);if(g.g)g.g.loy=clampN(g.g.loy,0,100);g.c.loy=clampN(g.c.loy,0,100)};

// ---------- หน้าจอ ----------
const govCost=()=>Math.round(80*(1+S.era*.7));
const garLine=p=>{const g=garOf(p),s=solIn(p);return`<p class="d">${g.g?`เจ้าเมือง ${g.g.n}`:'คุณปกครองเอง'} · แม่ทัพ ${g.c.n} · ทหาร ${s} หมวด${g.v?` (${spName(p)} ${Math.min(g.v,s)})`:''}</p>`};
const riskT=p=>{const r=garRisk(p)*occRisk(p)*(1+(55-S.hap)*.06);return r>1.5?['r','สูง']:r>.7?['','ปานกลาง']:['g','ต่ำ']};
function pGar(){
  let p=garP;if(!p||!built(p)||S.own[p]!==S.civ)p=garP=S.at;const q=garOf(p),g=q.g,c=q.c,L=garCity(),[,ty]=TROOP[p],s=Math.floor(solIn(p)),mx=trMax(p),k=trCost(),can=Math.min(mx,Math.floor(S.money/k.m),Math.floor(S.iron/k.i)),v=Math.min(q.v,s),gc=govCost(),c2=comCost()/2;
  const src=x=>`${GSRC[x.s][0]} · ${GOV[x.tr][0]}`;
  return`<h2>เจ้าเมืองและทหาร</h2>${L.length>1?`<div class="acts chips">${L.map(x=>btn('garr:'+x,PROV[x][0],0,x===p?'on':'')).join('')}</div>`:''}<div class="regs">
  <div><h3>${g?'เจ้าเมือง':'ผู้ปกครอง'} ${g?g.n:S.ruler.n}</h3>${g?`<p>${src(g)} · อายุ ${Math.floor(g.age)}</p><p class="g">${GOV[g.tr][1]}</p><p class="d">${GSRC[g.s][1]}</p><p class="${loyT(g.loy)[0]}">${loyT(g.loy)[1]}</p><p>โอกาสที่เมืองจะแยกตัว: <b class="${riskT(p)[0]}">${riskT(p)[1]}</b></p><div class="acts">${btn('ggold:'+p,`ให้รางวัล (${gc/2|0})`,S.money<gc/2||g.loy>=95)}${btn('gcand:'+p,q.cand?'ยังไม่เปลี่ยน':'หาคนใหม่')}</div>`:'<p>นี่คือเมืองหลวง คุณปกครองเอง</p><p class="d">เมืองอื่นที่คุณสร้างจะมีเจ้าเมืองดูแล</p>'}</div>
  <div><h3>แม่ทัพประจำการ ${c.n}</h3><p>${GT[c.tr][0]} · ฝีมือ ${c.lv}/5 · อายุ ${Math.floor(c.age)}</p><p class="d">${GT[c.tr][1]}</p><p class="d">อยู่เฝ้าเมืองนี้ และนำทหารของเมืองนี้ได้ดีกว่าคนอื่น 5%</p><p class="${c.loy<35?'r':c.loy<60?'':'g'}">${c.loy<35?'ไม่มองหน้าคุณเวลารายงาน':c.loy<60?'ทำตามคำสั่ง':'พร้อมตายแทนคุณ'}</p><div class="acts">${btn('cgold:'+c.id,`ให้รางวัล (${c2})`,S.money<c2||c.loy>=95)}${S.com.map(x=>btn(`gswap:${p}:${x.id}`,`สลับกับ${x.n} (${GT[x.tr][0]} ${x.lv})`)).join('')}</div></div>
  <div><h3>${spName(p)}</h3><p>${UN[ty][S.era]}เฉพาะถิ่นของ${PROV[p][0]} · กำลังมากกว่าทหารธรรมดา 15%</p><p class="g">${abT(p)}</p><p>ทหารในค่าย ${s} หมวด เป็น${spName(p)}แล้ว <b>${v}</b></p>${q.t?`<p class="truth">กำลังฝึกอีก ${q.t} หมวด หมวดถัดไปเสร็จใน ${Math.ceil((1-q.pr)*trSec(p))} วินาที</p>`:''}
  ${s?`<div class="acts">${btn(`gtr:${p}:1`,`ฝึก 1 หมวด (${k.m} เหล็ก${k.i})`,can<1)}${can>1?btn(`gtr:${p}:${can}`,`ฝึก ${can} หมวด (${k.m*can} เหล็ก${k.i*can})`,0,'go'):''}</div><p class="d">${mx<1?'ทหารในค่ายฝึกครบแล้ว อยากได้เพิ่มให้สร้างค่ายทหารหรือเพิ่มคน':can<1?'เงินหรือเหล็กไม่พอ':'ฝึกทหารที่มีอยู่ให้เก่งขึ้น จำนวนทหารไม่เพิ่ม'}</p>`:`<p class="r">เมืองนี้ยังไม่มีทหาร ต้องมีค่ายทหารที่มีคนทำงานก่อน</p><div class="acts">${btn('gbar:'+p,'ไปสร้างค่ายทหาร',0,'go')}</div>`}</div></div>
  ${q.cand?`<h3>เลือกเจ้าเมืองคนใหม่ (${gc})</h3><div class="regs">${q.cand.map((x,i)=>`<div><h3>${x.n}</h3><p>${src(x)}</p><p class="g">${GOV[x.tr][1]}</p><p class="d">${GSRC[x.s][1]}</p>${btn(`gset:${p}:${i}`,'ตั้งเป็นเจ้าเมือง',S.money<gc)}</div>`).join('')}</div>`:''}<div class="acts">${btn('gback','กลับไปหน้าเมือง')}</div>`}
const garOk=p=>S.own[p]===S.civ&&built(p);
Object.assign(PA,{garr:p=>{if(!garOk(p))return;garP=p;if(panel!=='garr'){closePanel();openPanel('garr')}},gback:()=>{closePanel();openPanel('city')},
 ggold:p=>{const g=S.gar[p]&&S.gar[p].g,v=Math.floor(govCost()/2);if(!g||S.money<v)return;S.money-=v;g.loy=Math.min(100,g.loy+20);save()},
 gcand:p=>{const q=S.gar[p];if(!q||!q.g)return;if(q.cand){delete q.cand;return}const busy=gars().map(x=>x.g&&x.g.n),kid=S.heirs.find(h=>h.age>=16&&!busy.includes(h.n));q.cand=[];q.cand.push(newGov('loc',null,p));q.cand.push(newGov('off'));q.cand.push(kid?newGov('kin',kid):newGov('off'));save()},
 gset:(p,i)=>{const q=S.gar[p],v=govCost(),n=q&&q.cand&&q.cand[+i];if(!n||S.money<v)return;S.money-=v;const o=q.g.n;setGov(p,n);note(`${n.n}ไปเป็นเจ้าเมือง${PROV[p][0]}แทน${o}`,'good');S.inc=income();save()},
 gswap:(p,id)=>{const q=S.gar[p],i=S.com.findIndex(c=>c.id===id);if(!q||i<0)return;const a=S.com[i],b=q.c;delete b.at;S.com[i]=b;a.at=p;q.c=a;delete q.bond;note(`${a.n}ไปประจำการที่${PROV[p][0]} ส่วน${b.n}เข้ากองทัพหลวง`);save()},
 gtr:(p,n)=>{const g=garOf(p),k=trCost();n=Math.min(+n,trMax(p),Math.floor(S.money/k.m),Math.floor(S.iron/k.i));if(!(n>0))return;S.money-=k.m*n;S.iron-=k.i*n;g.t+=n;sfx('build');save()},
 gbar:p=>{if(!garOk(p)||!enterTown(p))return;closePanel();setTool('barracks');note('เลือกที่ติดถนนเพื่อวางค่ายทหาร')},
 gfrom:p=>{const L=garFrom();if(garOff[p])delete garOff[p];else if(L.length>1)garOff[p]=1}});
function fixGar(){ // เซฟเก่าไม่มีข้อมูลนี้ และรหัสเซฟจากคนอื่นอาจผิดรูป
  if(!S.gar||typeof S.gar!=='object'||Array.isArray(S.gar))S.gar={};garOff={};garP=null;const num=(v,d=0)=>Number.isFinite(+v)?+v:d;
  for(const p in S.gar){const q=S.gar[p],c=q&&q.c,g=q&&q.g;if(!Object.hasOwn(PROV,p)||!c||!Object.hasOwn(GT,c.tr)||(g&&(!Object.hasOwn(GOV,g.tr)||!Object.hasOwn(GSRC,g.s)))){delete S.gar[p];continue}q.v=Math.max(0,Math.round(num(q.v)));q.t=Math.max(0,Math.round(num(q.t)));q.pr=num(q.pr);c.loy=num(c.loy,50);if(g)g.loy=num(g.loy,50);if(!Array.isArray(q.cand)||!q.cand.every(x=>x&&Object.hasOwn(GOV,x.tr)&&Object.hasOwn(GSRC,x.s)))delete q.cand}}
