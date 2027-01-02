// ทัพสองฝ่ายเจอกันกลางทาง: เราออกไปสกัดผู้บุกรุก  ศัตรูยกออกมาดักทัพเรา  และชาติอื่นปะทะกันกลางทุ่ง
const raidF=()=>S.done.raid?1:clampN((S.clock-60)/60,0,1);
function raidFrom(r){ // จุดที่ผู้บุกรุกเริ่มเดินทัพ จำไว้เพื่อไม่ให้เส้นทางเปลี่ยนกลางคัน
  if(r.from)return r.from;const n=Object.keys(S.nat).find(k=>NAT[k].n===r.n),sea=seaRaid(r),h=pll(S.home),d=a=>Math.hypot(PROV[a][1]-h[0],PROV[a][2]-h[1]),c=n&&provs(n).length?provs(n).sort((a,b)=>d(a)-d(b))[0]:!sea?farLand(d):null;return r.from=c?pll(c):[h[0]+(sea?6:4),h[1]-(sea?5:0)]}
// โจรชายแดนมาจากเมืองทางบกที่ห่างพอให้ออกไปสกัดทัน
function farLand(d){seaInit();const Q=[S.home],seen=new Set(Q);for(const p of Q)for(const q of LADJ[p]||[])if(!seen.has(q)&&d(q)<16){seen.add(q);Q.push(q)}return Q.filter(p=>S.own[p]!==S.civ&&d(p)>5).sort((a,b)=>Math.abs(d(a)-9)-Math.abs(d(b)-9))[0]||null}
const nearProv=(lon,lat)=>{const c=CELL[clampN(Math.floor((WY-lat)/DEG),0,MH-1)*MW+clampN(Math.floor((lon-WX)/DEG),0,MW-1)];if(c&&c!=='-')return c;let b=S.home,d=1e9;for(const p in PROV){const e=Math.hypot(PROV[p][1]-lon,PROV[p][2]-lat);if(e<d){d=e;b=p}}return b};
// ชาติที่กล้าจะไม่รออยู่ในเมือง แต่ยกทัพออกมาดัก
function sortie(o){delete o.ef;const n=S.own[o.to];if(o.sea||hum(n)||n==='free'||!NAT[n]||R01()>Math.min(.8,.35+(NAT[n].agg||0)*.6))return o;o.ef={n:Math.max(3,Math.round(provDef(o.to)*(.55+R01()*.25))),d:.12+R01()*.2};return o}
const efF=o=>Math.max(0,o.t/o.dur-o.ef.d);
const goHome=(o,n)=>{const at=opAt(o),h=pll(S.home),q={...o,n,back:1,f0:1,tx:at,t:0,sg:0,ld:0,dur:Math.max(8,(8+Math.hypot(at[0]-h[0],at[1]-h[1])*2.6*(o.wf||1))/(1+M('speed')))};for(const k of['via','lw','wf','end','ef','foe','vs','fx'])delete q[k];return q};
function meet(o,manual){ // true = ยังเดินอยู่หรือเจอกันแล้ว ไม่ต้องไปขั้นถึงเมือง
  if(o.back||o.sg||o.ld||o.home)return false;const g=Math.min(1,o.t/o.dur);
  if(o.vs){const r=S.plan&&S.plan.raid;if(!r||S.done.raid){const q=goHome(o,o.n);delete o.vs;delete o.fx;Object.assign(o,q);return true}if(g+raidF()<1){o.t=Math.min(o.t,o.dur);return true}}
  else if(!o.ef||g+efF(o)<1)return false;
  if(manual&&S.battle)return true;o.end=1;const b=midBattle(o);if(manual)S.battle=b;else midAuto(b);return true}
const guardPow=n=>n*(1+M('def')+M('atk')*.5+S.exp)*(1+S.era*.2);
function midBattle(o){
  const q=along(opWay(o),opF(o)),lon=WX+q.x/TX*DEG,lat=WY-q.y/TX*DEG,r=o.vs?S.plan.raid:null,own=S.own[o.to],nat=r?Object.keys(S.nat).find(k=>NAT[k].n===r.n)||null:S.nat[own]?own:null;
  const b=mkBattle(r?'raid':'op',{...(o.fleet?{sea:1,sh:S.nav||0}:{}),n:o.n,src:o.src,me:o.fleet?shipPow(S.nav||0):(r?guardPow(o.n):atkPow(o.n))*spK(o.src),foe:r?r.str:o.ef.n,nat,fn:r?r.n:NAT[own].n,to:r?null:o.to,land:o.fleet?S.home:nearProv(lon,lat)});
  b.mid=1;b.op={...o};delete b.op.end;if(o.ci!==undefined)b.ci=o.ci;return b}
function midAuto(b){const a=b.me0*(.8+R01()*.4)*comAtk(b),d=b.foe0*(.8+R01()*.4),win=a>d,k=win?Math.min(.5,d/a*.45):.65,sunk=b.sea?Math.min(S.nav||0,Math.round(b.sh*k)):0;S.nav=(S.nav||0)-sunk;const t=comResult({...b,turn:1},win);if(t)note(t);midEnd(b,win,b.sea?0:Math.round(b.n*k),false,win?0:1-Math.min(.5,a/d*.4))}
function midEnd(b,win,loss,no,f){ // f = สัดส่วนกำลังศัตรูที่เหลือ
  const o=b.op,n=o.n-loss,at=PROV[b.land][0],F=S.nat[b.nat];if(!no){killPop(loss);garLoss(o.src,o.n,loss);S.exp=Math.min(.3,S.exp+.012);if(F)F.pow*=win?.88:.95}
  const home=()=>{if(n>0||o.fleet)S.ops.push(goHome(o,n))};
  if(o.vs){const r=S.plan.raid;home();
    if(win){S.plan.raid=null;S.done.raid=1;pow(1,4);S.stab=Math.min(100,S.stab+4);mood(2);news(`คุณสกัด${b.fn}ได้${b.sea?'กลางทะเล':`กลางทางใกล้${at}`} ${b.sea?'กองเรือ':`เสียทหาร ${loss} หมวด ทัพ`}กำลังกลับบ้าน`,'good')}
    else if(!no){if(r){r.str=Math.max(1,Math.round(b.foe0*f));if(b.sea)r.land=1}S.stab-=2;news(`สกัดไม่อยู่ ${b.fn}เหลือกำลัง ${r?r.str:0} และยังมุ่งหน้ามาที่เมือง`,'bad')}
    else note('ทัพของคุณหลบทางให้ ผู้บุกรุกยังเดินต่อ','bad')}
  else if(win){if(n>0){const q={...o,n,foe:provDef(o.to)*(.62+R01()*.12)};delete q.ef;S.ops.push(q)}mood(1);news(`คุณชนะ${b.fn}กลางทางใกล้${at} ทัพเดินหน้าต่อไป${PROV[o.to][0]} ซึ่งเหลือคนเฝ้าน้อยลง`,'good')}
  else{home();if(!no){mood(-3);S.stab-=2;news(`ทัพแพ้${b.fn}กลางทาง เสียทหาร ${loss} หมวด ที่เหลือกำลังกลับบ้าน`,'bad')}else note('ทัพหันหลังกลับก่อนปะทะ')}
  dirty=true}
// ชาติอื่นรบกัน: ปะทะกลางทุ่งก่อน ผู้ชนะจึงได้ล้อมเมืองหรือไล่กลับ โอกาสรวมเท่าระบบเดิม
const fieldOdds=w=>Math.min(.9,warOdds(w)+.2),cityOdds=w=>w.fw==='b'?0:w.fw==='a'?Math.min(.95,.75*warOdds(w)/fieldOdds(w)):.75*warOdds(w);
function warFields(){if(NET.on&&!NET.host||S.clock/ROUND<.55)return;for(const w of S.wars){if(w.st||w.fw||w.left<=0||!alive(w.a)||!alive(w.b))continue;aimWar(w);if(!w.p)continue;w.fw=R01()<fieldOdds(w)?'a':'b';news(w.fw==='a'?`${NAT[w.a].n}ชนะกลางทุ่ง กำลังเข้าล้อม${PROV[w.p][0]}`:`${NAT[w.b].n}ตีทัพ${NAT[w.a].n}แตกกลางทุ่ง`)}}
const raidOn=()=>{const r=S.plan&&S.plan.raid;return r&&S.done&&S.done.warn&&!S.done.raid?r:null},guarding=()=>S.ops.some(o=>o.vs&&!o.back);
const guardCost=n=>Math.round(n*3*(1+S.era*.5));
PA.guard=f=>{const r=raidOn();if(!r||guarding())return;const from=raidFrom(r),sea=!r.land&&seaRaid(r),n=sea?0:Math.floor(sendN()*f),c=guardCost(n);if(sea?!S.nav||fleetOut():n<1||S.money<c)return;S.money-=c;S.ops.push({to:nearProv(from[0],from[1]),n,src:takeSrc(n),t:0,dur:50,sea:sea?1:0,fleet:sea?1:0,vs:1,tx:from});news(sea?`กองเรือ ${S.nav} ลำออกไปสกัด${r.n}`:`ทัพ ${n} หมวดออกไปสกัด${r.n}กลางทาง`);MT.run=true;if(!S.speed)S.speed=1;save()};
