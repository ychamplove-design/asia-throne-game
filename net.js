// เล่นกับเพื่อนออนไลน์: คนละอาณาจักรบนแผนที่เดียวกัน เวลาเดินพร้อมกัน วันประชุมรอกันจนครบ
// ต่อกันตรงๆ ระหว่างเบราว์เซอร์ (WebRTC) ใช้ตัวกลางสาธารณะของ PeerJS แค่ตอนจับคู่ เจ้าของห้องเป็นศูนย์กลาง
const NKEY='nakhon-net-v1',NME='nakhon-net-me',NHOST='nakhon-net-host',NMAX=6,NPEACE=3,NWEB='https://ychamplove-design.github.io/asia-throne-game/';
const NET={on:0,host:0,code:'',me:'',hc:'',name:'',P:{},st:'off',msg:'',rd:0,clk:0,sp:1,seen:1,wait:0,chat:[],pend:{},q:0,ws:null,ch:{},last:0,t:0};
const NF={name:'',code:'',chat:'',civ:'khmer',hard:1};
// lob: อยู่ในห้องที่ยังไม่เริ่ม  nn: ปิดอาณาจักรคอมพิวเตอร์
const stay=()=>!!(NET.on||NET.re||NET.lob);
const hum=n=>!!(NET.on&&NET.P[n]&&n!==S.civ),humOn=n=>hum(n)&&!!NET.P[n].on;
const nClean=(s,k=16)=>String(s??'').replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,k);
const nNum=(v,a,b)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):a,isCiv=c=>typeof c==='string'&&Object.hasOwn(HOME,c),isNat=c=>typeof c==='string'&&Object.hasOwn(NAT,c),isProv=p=>typeof p==='string'&&Object.hasOwn(PROV,p);
const nRand=n=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',u=crypto.getRandomValues(new Uint8Array(n));return[...u].map(x=>A[x%A.length]).join('')};
const nLoad=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},nStore=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const nName=c=>(NET.P[c]?NET.P[c].name+' ':'')+`(${NAT[c].n})`,nHere=()=>/claude|anthropic/.test(location.hostname);
const nSay=(t,bad)=>{NET.msg=t;NET.bad=!!bad;if(panel==='net')renderPanel()};

// ---------- การเชื่อมต่อ ----------
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]};
const peerId=c=>'bkasia-'+c;
function wsOpen(id,tok,ready,fail){let w,ok=0,done=0;const bad=m=>{if(done)return;done=1;fail(m)};
  try{w=new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${encodeURIComponent(id)}&token=${encodeURIComponent(tok)}&version=1.5.4`)}catch(e){return bad('block')}
  w.cid=nRand(10).toLowerCase();NET.ws=w;const hb=setInterval(()=>{if(w.readyState===1)w.send('{"type":"HEARTBEAT"}')},5000),to=setTimeout(()=>{if(!ok){bad('time');w.close()}},12000);
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.type==='OPEN'){ok=1;clearTimeout(to);ready(w)}else if(m.type==='ID-TAKEN'){bad('taken');w.close()}else if(m.type==='ERROR'||m.type==='INVALID-KEY'){if(!ok)bad('err')}else if(w.sig)w.sig(m)};
  w.onclose=()=>{clearInterval(hb);clearTimeout(to);if(!ok)bad('block');else if(NET.ws===w&&NET.host&&NET.st!=='off')setTimeout(()=>{if(NET.ws===w&&NET.host)hostOpen(1)},3000)};return w}
// รูปแบบข้อความตามที่ไลบรารี PeerJS ส่ง
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
const sig=(w,type,dst,d)=>{if(w.readyState===1)w.send(JSON.stringify({type,dst,payload:{sdp:{type:d.type,sdp:d.sdp},type:'data',connectionId:'dc_'+w.cid,...(type==='OFFER'?{label:'dc_'+w.cid,reliable:true,serialization:'json'}:{})}}))};
function wire(dc,pc,c){c.dc=dc;c.pc=pc;c.t=Date.now();dc.onmessage=e=>{c.t=Date.now();if(typeof e.data!=='string'||e.data.length>90000)return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(m&&typeof m==='object')c.on(m)};dc.onclose=()=>c.end();pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')c.end()}}
const nPut=(c,m)=>{if(c&&c.dc&&c.dc.readyState==='open')try{c.dc.send(JSON.stringify(m))}catch(e){}};
const shutC=(c,slow)=>{c.dead=1;const f=()=>{try{c.dc&&c.dc.close();c.pc&&c.pc.close()}catch(e){}};slow?setTimeout(f,400):f()}; // slow: ให้คำลาส่งถึงก่อนค่อยปิด
// กุญแจของแต่ละคนส่งต่อกันเป็นแฮช เจ้าของห้องคนใหม่จึงตรวจได้ว่าใครเป็นใคร โดยไม่มีใครเห็นกุญแจของคนอื่น
const nHash=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('bk'+t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
function myH(){const me=nLoad(NME),n=NET.me;if(me)nHash(me.tok).then(h=>{if(NET.host&&NET.P[n]){NET.P[n].h=h;shareP()}})}
const KEEP={siege:1,sres:1,give:1,sold:1,buy:1,ans:1,ask:1,cut:1,war:1,peace:1,help:1,take:1,chat:1}; // เรื่องที่ต้องไม่หายระหว่างเปลี่ยนเจ้าของห้อง
const nPost=(p,e)=>{if(p.c)nPut(p.c,e);else if(p.was&&KEEP[e.m.t])(p.bx||(p.bx=[])).length<30&&p.bx.push(e)};
const holdOn=()=>Date.now()<(NET.hold||0)&&Object.values(NET.P).some(p=>p.was);
// เจ้าของห้องหายไป: ใครจองรหัสห้องที่ตัวกลางได้ก่อนเป็นเจ้าของห้องคนใหม่ คนอื่นจองไม่ได้ก็เข้าไปหาคนนั้น
const canTake=()=>{const h=nLoad(NHOST);return!!(h&&h.code===NET.code&&(h.on||h.P)&&h.tok)};
function seek(){if(NET.st==='off'||NET.host)return;if(canTake()&&Date.now()-(NET.lost||0)>(NET.grace||0))takeOver();else joinOpen()}
function takeOver(){const h=nLoad(NHOST);if(NET.ws){const w=NET.ws;NET.ws=null;try{w.close()}catch(e){}}
  wsOpen(peerId(NET.code),h.tok,w=>{if(NET.st==='off'||NET.host)return w.close();const old=NET.hc,lob=!NET.on&&!h.on,fresh=!NET.on;
    if(fresh&&!(lob&&NET.P[NET.me])){NET.P={};for(const c in h.P||{})if(isCiv(c))NET.P[c]={...h.P[c]};NET.hard=h.hard|0;NET.nn=h.nn?1:0;NET.rd=nNum(h.rd,0,999)|0;NET.clk=nNum(h.clk,0,ROUND)}
    if(!NET.P[NET.me])return netOff('ไม่มีชื่อคุณในห้อง');
    if(lob)return lobTake(w,old);
    for(const c in NET.P){const p=NET.P[c];p.was=!fresh&&p.on&&c!==old&&c!==NET.me?1:0;p.on=c===NET.me?1:0;p.c=null;p.skip=0}
    NET.host=1;NET.hc=NET.me;NET.lost=0;NET.hold=Date.now()+15000;const me=nLoad(NME);nStore(NME,{...me,host:1});
    if(fresh)netResume();NET.st='play';NET.P[NET.me].done=NET.wait?S.round+1:S.round;const bx=NET.box||[];NET.box=[];for(const[t,m]of bx)if(m.t!=='take'&&t!==old&&t!==NET.me)nSend(t,m);
    hostSig(w);myH();nSay('');shareP();news(fresh?'เปิดห้องเดิมแล้ว รอเพื่อนกลับเข้ามา':`คุณเป็นเจ้าของห้องแทน${isCiv(old)&&old!==NET.me?nName(old):'คนเดิม'} เล่นต่อได้เลย`,'good');setTimeout(tryGo,15200)},
   why=>{if(NET.st==='off'||NET.host)return;if(why==='taken')joinOpen();else{NET.st='re';netBar();clearTimeout(NET.rt);NET.rt=setTimeout(seek,4000)}})}
// ห้องที่ยังไม่เริ่ม: เก็บที่ไว้ให้คนเดิม 15 วินาที ใครไม่กลับมาค่อยเอาชื่อออก
function lobTake(w,old){if(isCiv(old)&&old!==NET.me)delete NET.P[old];for(const c in NET.P){const p=NET.P[c],me=c===NET.me;p.c=null;p.skip=0;p.on=me?1:0;p.was=me?0:1}
  NET.host=NET.lob=1;NET.hc=NET.me;NET.lost=0;NET.st='lobby';nStore(NME,{...nLoad(NME),host:1});hostSig(w);myH();nSay(isCiv(old)&&old!==NET.me?'เจ้าของห้องออกไปแล้ว คุณเป็นเจ้าของห้องแทน กดเริ่มได้เมื่อพร้อม':'');shareP();
  setTimeout(()=>{if(!NET.host||NET.on||NET.st==='off')return;for(const c in NET.P)if(NET.P[c].was)delete NET.P[c];shareP()},15000)}
// เจ้าของเดิมกลับมาแล้วพบว่ามีคนรับช่วงไปแล้ว: เข้าเป็นผู้เล่นธรรมดา
function stepDown(){NET.host=0;for(const k in NET.ch){nPut(NET.ch[k],{t:'bye'});shutC(NET.ch[k],1)}NET.ch={};for(const c in NET.P)NET.P[c].c=null;nStore(NME,{...nLoad(NME),host:0});NET.lost=Date.now();NET.grace=4000;joinOpen()}
// เจ้าของห้อง
function hostOpen(again){const h=nLoad(NHOST);if(!h||h.code!==NET.code)return;if(!again)NET.tries=0;
  wsOpen(peerId(NET.code),h.tok,w=>{hostSig(w);NET.st=NET.on?'play':'lobby';if(!NET.on)NET.lob=1;nSay('');shareP()},
   why=>{if(NET.st==='off')return;if(why==='taken'&&stay())return stepDown();if(why!=='block'&&(NET.tries=(NET.tries||0)+1)<12){nSay('กำลังเปิดห้องอีกครั้ง');setTimeout(()=>NET.host&&hostOpen(1),5000)}else if(NET.on||NET.lob)setTimeout(()=>NET.host&&hostOpen(1),NET.on?15000:6000);else netOff(whyTx(why))})}
function hostSig(w){w.sig=async m=>{if(m.type!=='OFFER'||!m.payload||!m.payload.sdp||Object.keys(NET.ch).length>NMAX*2)return;
      const pc=new RTCPeerConnection(ICE),c={id:String(m.src).slice(0,60),on:x=>hostGot(c,x),end:()=>hostLost(c)};NET.ch[c.id]=c;pc.ondatachannel=e=>wire(e.channel,pc,c);
      try{await pc.setRemoteDescription(m.payload.sdp);await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);w.cid=String(m.payload.connectionId||'').replace(/^dc_/,'').slice(0,40);sig(w,'ANSWER',m.src,pc.localDescription)}catch(e){delete NET.ch[c.id];pc.close()}}}
const whyTx=w=>w==='block'?'เครือข่ายหรือหน้าเว็บนี้ไม่ยอมให้เชื่อมต่อ':'ตัวกลางจับคู่ไม่ตอบ ลองใหม่อีกครั้ง';
function hostLost(c,bye){if(c.dead)return;shutC(c);delete NET.ch[c.id];const p=NET.P[c.civ];if(!c.civ||!p||p.c!==c)return;p.c=null;p.on=0;p.was=0;if(NET.on){news(`${nName(c.civ)}${bye?'ออกจากห้อง':'หลุดจากห้อง'} อาณาจักรของเขาพักไว้จนกว่าจะกลับมา ทุกคนเล่นต่อได้`,'bad');tryGo()}else delete NET.P[c.civ];shareP()}
function hostGot(c,x){if(x.t==='bye')return hostLost(c,1);
  if(!c.civ){if(x.t!=='hi'||c.hi)return;c.hi=1;nHash(String(x.tok||'').slice(0,40)).then(h=>{if(!c.dead&&NET.host)hostHi(c,x,h)});return}
  hostMsg(c,x)}
function hostHi(c,x,h){
  {const civ=x.civ,name=nClean(x.name)||'เพื่อน',tok=String(x.tok||'').slice(0,40),p=isCiv(civ)&&NET.P[civ],no=w=>{nPut(c,{t:'no',w});setTimeout(()=>{shutC(c);delete NET.ch[c.id]},500)};
    const mine=p&&(p.h?p.h===h:!!p.tok&&p.tok===tok);if(x.v!==3)return no('ver');if(!isCiv(civ)||tok.length<8)return no('bad');if(NET.on?!mine:p&&!mine)return no(NET.on?'started':'civ');if(!NET.on&&!p&&Object.keys(NET.P).length>=NMAX)return no('full');
    if(p&&p.c&&p.c!==c){p.c.civ='';shutC(p.c);delete NET.ch[p.c.id]}
    c.civ=civ;NET.P[civ]={...(p||{}),name:p&&NET.on?p.name:name,tok:undefined,h,on:1,was:0,bx:null,c,skip:0};const late=NET.on&&nNum(x.rd,0,999)|0;if(late>NET.rd&&Object.values(NET.P).filter(q=>q.on).length===2)netGo(late);nPut(c,{t:'wel',hc:NET.me,on:NET.on,P:plist(),rd:NET.rd,clk:NET.clk,sp:NET.sp,hard:NET.hard,nn:NET.nn});
    if(NET.on){news(`${nName(civ)}กลับเข้าห้องแล้ว`,'good');shareOwn();for(const e of p.bx||[])nPut(c,e)}shareP();return}}
function hostMsg(c,x){
  const to=x.to,m=x.m;if(!m||typeof m!=='object'||typeof m.t!=='string')return;const env={f:c.civ,m};
  if(to==='*'){for(const k in NET.P)if(k!==c.civ)nPost(NET.P[k],env);netGot(c.civ,m)}else if(to===NET.me)netGot(c.civ,m);else if(isCiv(to)&&NET.P[to])nPost(NET.P[to],env)}
const plist=()=>Object.keys(NET.P).map(c=>({civ:c,name:NET.P[c].name,on:NET.P[c].on?1:0,done:NET.P[c].done||0,ov:NET.P[c].ov?1:0,h:NET.P[c].h||''}));
function setP(L){if(!Array.isArray(L))return;const o=NET.P;NET.P={};for(const p of L.slice(0,NMAX))if(p&&isCiv(p.civ))NET.P[p.civ]={...(o[p.civ]||{}),name:nClean(p.name)||'เพื่อน',on:p.on?1:0,done:nNum(p.done,0,999),ov:p.ov?1:0,h:/^[0-9a-f]{64}$/.test(p.h)?p.h:''};if(NET.on)markP();if(NET.on||NET.lob)nHostSave()}
function shareP(){for(const k in NET.P)nPut(NET.P[k].c,{f:NET.me,m:{t:'pl',P:plist(),nn:NET.nn}});if(NET.on)markP();nHostSave();if(panel==='net')renderPanel();netBar()}
const markP=()=>{for(const n in NET.P)if(n!==S.civ){if(!S.nat[n])addNat(n,50);S.nat[n].dead=0}};
const nHostSave=()=>{const me=nLoad(NME);if(!NET.host&&!NET.on&&!NET.lob||!me||me.code!==NET.code)return;const P={};for(const c in NET.P)P[c]={name:NET.P[c].name,tok:NET.P[c].tok,h:NET.P[c].h,done:NET.P[c].done||0,ov:NET.P[c].ov||0};nStore(NHOST,{tok:me.tok,code:NET.code,me:NET.me,on:NET.on,rd:NET.rd,clk:NET.clk,hard:NET.hard,nn:NET.nn?1:0,at:Date.now(),P})};
// ส่งข้อความ: '*' ทุกคน หรือชื่อชาติ
function nSend(to,m){if(!NET.st||NET.st==='off')return;if(NET.host){const e={f:NET.me,m};if(to==='*'){for(const k in NET.P)if(k!==NET.me)nPost(NET.P[k],e)}else if(to===NET.me)netGot(NET.me,m);else if(NET.P[to])nPost(NET.P[to],e)}else if(NET.on&&NET.st!=='play'){if(KEEP[m.t])(NET.box||(NET.box=[])).length<30&&NET.box.push([to,m])}else nPut(NET.hch,{to,m})}
// ผู้เข้าร่วม
function joinOpen(){const me=nLoad(NME);if(!me)return;NET.st=NET.on?'re':'join';clearTimeout(NET.rt);const again=(ms=2500)=>{if(NET.st==='off')return;if(stay()){NET.st='re';netBar();if(panel==='net')renderPanel();clearTimeout(NET.rt);NET.rt=setTimeout(seek,ms)}};
  if(NET.ws){const w=NET.ws;NET.ws=null;try{w.close()}catch(e){}}
  wsOpen('bkasia-g-'+nRand(12),nRand(12),async w=>{const pc=new RTCPeerConnection(ICE),dc=pc.createDataChannel('g',{ordered:true}),c={on:x=>guestGot(c,x),end:()=>{if(c.dead)return;shutC(c);if(NET.hch===c){NET.hch=null;if(NET.on){if(!NET.lost){NET.lost=Date.now();note(c.bye?'เจ้าของห้องออกไปแล้ว กำลังตั้งเจ้าของห้องคนใหม่':'ขาดการติดต่อกับเจ้าของห้อง กำลังต่อใหม่','bad')}NET.grace=c.bye?0:4000;again(c.bye?300+Math.random()*900:2500)}else if(NET.lob){if(!NET.lost)NET.lost=Date.now();NET.grace=c.bye?0:4000;nSay(c.bye?'เจ้าของห้องออกไปแล้ว กำลังตั้งเจ้าของห้องคนใหม่':'ขาดการติดต่อกับเจ้าของห้อง กำลังต่อใหม่');again(c.bye?300+Math.random()*900:2500)}else if(NET.st!=='off')netOff('ห้องปิดแล้ว หรือการเชื่อมต่อหลุด')}}};
    NET.hch=c;wire(dc,pc,c);dc.onopen=()=>{nPut(c,{t:'hi',v:3,civ:me.civ,name:me.name,tok:me.tok,rd:nRdSaved()});try{w.close()}catch(e){}};
    let got=0;w.sig=m=>{if(m.type==='ANSWER'&&m.payload&&m.payload.sdp&&!got){got=1;pc.setRemoteDescription(m.payload.sdp).catch(()=>{})}else if(m.type==='EXPIRE'&&!got){got=1;NET.hch=null;shutC(c);w.close();if(stay())again();else if(NET.st!=='off'&&(NET.tj=(NET.tj||0)+1)<15){nSay('ยังไม่พบห้องนี้ กำลังลองต่อให้เอง ระหว่างนี้ตรวจรหัส หรือให้เจ้าของห้องเปิดหน้าเกมไว้');clearTimeout(NET.rt);NET.rt=setTimeout(joinOpen,3000)}else netOff('ไม่พบห้องนี้ ตรวจรหัส หรือให้เจ้าของห้องเปิดหน้าเว็บค้างไว้')}};
    try{await pc.setLocalDescription(await pc.createOffer());await gathered(pc);sig(w,'OFFER',peerId(NET.code),pc.localDescription)}catch(e){return netOff(whyTx('block'))}
    setTimeout(()=>{if(NET.hch===c&&dc.readyState!=='open'){c.dead=1;NET.hch=null;shutC(c);if(stay())again();else netOff('ต่อกับเจ้าของห้องไม่ติด อาจเป็นเพราะเครือข่ายของฝั่งใดฝั่งหนึ่ง ลองเปลี่ยนจากไวไฟเป็นเน็ตมือถือ')}},stay()?10000:20000)},
   why=>{if(stay())again();else netOff(whyTx(why))})}
const NO={ver:'เวอร์ชันเกมไม่ตรงกัน ให้ทุกคนรีเฟรชหน้าเว็บ',civ:'มีคนเลือกชาตินี้แล้ว เลือกชาติอื่น',full:'ห้องเต็มแล้ว',started:'ห้องนี้เริ่มเล่นไปแล้ว เข้าได้เฉพาะคนที่อยู่ในห้องตั้งแต่แรก',bad:'ข้อมูลไม่ถูกต้อง'};
const nRdSaved=()=>{if(NET.on)return S.round;const o=nLoad(NKEY);return o&&o.net&&o.net.code===NET.code&&o.civ===NET.me?o.round|0:0};
function guestGot(c,x){if(c!==NET.hch)return;if(x.t==='bye'){c.bye=1;return c.end()}if(x.t==='no')return netOff(NO[x.w]||'เข้าห้องไม่ได้');
  if(x.t==='wel'){if(!isCiv(x.hc))return;const moved=(NET.on||NET.lob)&&isCiv(NET.hc)&&NET.hc!==x.hc;NET.lost=0;NET.tj=0;NET.lob=x.on?0:1;NET.nn=x.nn?1:0;NET.hc=x.hc;NET.hard=nNum(x.hard,0,3)|0;setP(x.P);const was=NET.on;NET.st=x.on?'play':'lobby';if(x.on){setClk(x);if(!was)netResume();else if(S.round<NET.rd)netGo(NET.rd);else if(NET.wait||S.round>NET.rd)nSend('*',{t:'done',r:NET.wait?S.round:S.round-1});const bx=NET.box||[];NET.box=[];for(const[t,m]of bx)nSend(m.t==='take'?NET.hc:t,m)}nnSync(x.nn);nSay(moved&&!x.on?`${nName(x.hc)}เป็นเจ้าของห้องแทน`:'');netBar();if(was)note(moved?`${nName(x.hc)}เป็นเจ้าของห้องแทน เล่นต่อได้เลย`:'ต่อกับห้องได้แล้ว','good');return}
  if(x.m&&typeof x.m==='object'&&typeof x.m.t==='string'&&isCiv(x.f))netGot(x.f,x.m)}
function netOff(msg){clearTimeout(NET.rt);if(NET.on||NET.host)nHostSave();if(NET.hch)nPut(NET.hch,{t:'bye'});if(NET.host)for(const k in NET.ch)nPut(NET.ch[k],{t:'bye'});NET.st='off';NET.on=NET.host=NET.lob=NET.nn=NET.tj=NET.wait=NET.re=NET.lost=NET.grace=NET.hold=0;NET.box=[];NET.buy={};const w=NET.ws;NET.ws=null;try{w&&w.close()}catch(e){}for(const k in NET.ch)shutC(NET.ch[k],1);if(NET.hch)shutC(NET.hch,1);NET.ch={};NET.hch=null;NET.P={};NET.pend={};netBar();nSay(msg||'',1)}

// ---------- ห้อง ----------
function nMe(){NF.name=nClean(NF.name);if(!NF.name){nSay('ใส่ชื่อของคุณก่อน',1);return false}return true}
function netHost(){if(!nMe())return;netOff();const code=nRand(6),tok=nRand(16);NET.host=1;NET.code=code;NET.me=NET.hc=NF.civ;NET.name=NF.name;NET.hard=NF.hard;NET.rd=0;NET.clk=0;NET.P={[NF.civ]:{name:NF.name,tok,on:1}};nStore(NHOST,{code,tok,me:NF.civ});nStore(NME,{code,civ:NF.civ,name:NF.name,tok,host:1});NET.st='open';nSay('กำลังเปิดห้อง');hostOpen();myH()}
function netJoin(){if(!nMe())return;const code=NF.code.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6)return nSay('รหัสห้องมี 6 ตัว',1);const old=nLoad(NME),tok=old&&old.code===code&&!old.host?old.tok:nRand(16),civ=NF.civ;netOff();NET.code=code;NET.me=civ;NET.name=NF.name;nStore(NME,{code,civ,name:NF.name,tok,host:0});NET.st='join';nSay('กำลังเข้าห้อง');joinOpen()}
function netBack(){const me=nLoad(NME);if(!me||!isCiv(me.civ))return;netOff();NET.code=me.code;NET.me=me.civ;NET.name=me.name;NET.re=1;
  if(me.host){const h=nLoad(NHOST);if(!h||h.code!==me.code)return netOff('ไม่พบข้อมูลห้องเดิม');NET.host=1;NET.hc=me.civ;NET.hard=h.hard|0;NET.nn=h.nn?1:0;NET.P={};for(const c in h.P||{})if(isCiv(c))NET.P[c]={...h.P[c],on:c===me.civ?1:0};if(!h.on){NET.P={[me.civ]:{name:me.name,tok:h.tok,on:1}}}NET.st='open';if(h.on){NET.rd=h.rd;NET.clk=nNum(h.clk,0,ROUND);netResume()}hostOpen();myH()}else{NET.st='join';nSay('กำลังกลับเข้าห้อง');seek()}}
function netLeave(){if(NET.on)save();netOff('ออกจากห้องแล้ว กลับเข้ามาใหม่ได้ด้วยปุ่มกลับเข้าห้องเดิม');const o=nLoad(KEY);if(o&&o.v===2)resume(o);else{playing=false;newGame();recalc();closePanel();intro()}}
const nReady=()=>Object.keys(NET.P).length>1&&!Object.values(NET.P).some(p=>p.was);
function netStart(){if(!NET.host||NET.on||!nReady())return;NET.rd=0;NET.clk=0;NET.sp=1;for(const c in NET.P)NET.P[c].done=0,NET.P[c].ov=0;nSend('*',{t:'start',P:plist(),hard:NET.hard,nn:NET.nn});netBegin()}
function netBegin(){if(playing&&!S.net)save();playing=true;NET.on=1;NET.lob=0;NET.st='play';NET.wait=0;NET.chat=[];NET.sp=NET.seen=1;closePanel();newGame(NET.me,'free',NET.hard);S.net={code:NET.code};NET.rd=0;NET.clk=0;S.speed=1;recalc();$('modal').hidden=true;$('modal').innerHTML='';markP();nnSync(NET.nn);center(26,25);for(const n in NET.P)if(hum(n))S.nat[n].t=50;nHostSave();save();netBar();note('เริ่มแล้ว เวลาเดินพร้อมกันทุกคน','good')}
function netResume(){const o=nLoad(NKEY);NET.on=1;NET.re=NET.lob=0;NET.st='play';NET.wait=0;if(playing&&!S.net)try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  if(o&&o.v===2&&o.net&&o.net.code===NET.code&&o.civ===NET.me){closePanel();resume(o);if(NET.host&&S.round>NET.rd)NET.rd=S.round;if(S.netD===S.round)NET.wait=1}else{const r=NET.rd,k=NET.clk;netBegin();NET.rd=r;NET.clk=k}
  NET.seen=S.speed=NET.sp;markP();nnSync(NET.nn);if(S.round<NET.rd)netGo(NET.rd);netBar()}
const netSave=()=>NET.on&&S.net?NKEY:KEY;

// ---------- เปิดหรือปิดอาณาจักรคอมพิวเตอร์ ----------
function nnSync(v){NET.nn=v?1:0;if(NET.on&&!!S.npc0!==!!v)quiet(()=>npcSet(v))}
function nnSet(v){if(!NET.host||!!NET.nn===!!v)return;nnSync(v);if(NET.on){nSend('*',{t:'npc',v:NET.nn});shareOwn();save()}shareP()}
const nnTx=()=>NET.nn?'ปิดอยู่ แผนที่มีแค่ผู้เล่น ที่ดินอื่นเป็นดินแดนอิสระที่ยึดได้ ไม่มีโจรหรือยุโรปมาบุก':'เปิดอยู่ อาณาจักรอื่นเล่นโดยคอมพิวเตอร์ ค้าขาย ขู่ และรบกันเอง';
const nnRow=()=>`<h3>อาณาจักร NPC</h3><p class="d">${nnTx()}</p>${NET.host?`<div class="acts">${NET.on?btn('nnpc:'+(NET.nn?0:1),NET.nnAsk?(NET.nn?'ยืนยันเปิด NPC':'ยืนยันปิด NPC'):NET.nn?'เปิด NPC':'ปิด NPC',0,NET.nnAsk?'bad':''):btn('nnpc:0','เปิด',0,NET.nn?'':'on')+btn('nnpc:1','ปิด',0,NET.nn?'on':'')}</div>${NET.on&&NET.nnAsk?`<p class="r">${NET.nn?'อาณาจักรเดิมจะกลับมาบนที่ดินที่ยังไม่มีใครยึด':'อาณาจักร NPC ทั้งหมดจะหายไป การค้าและพันธมิตรกับเขาจะจบ เปิดกลับทีหลังได้'}</p>`:''}`:''}`;

// ---------- เวลาเดียวกัน ----------
function setClk(m){NET.rd=nNum(m.rd,0,999)|0;NET.clk=nNum(m.clk,0,ROUND);const sp=[0,1,2,4].includes(m.sp)?m.sp:1;if(NET.seen===S.speed){NET.sp=NET.seen=S.speed=sp}}
const canRun=()=>!NET.wait&&!S.over&&!S.council&&!S.battle&&!S.evt&&$('modal').hidden&&(!S.evq.length||!!panel)&&S.round===NET.rd;
function netLoop(raf){ const now=performance.now(),dt=clampN((now-(NET.lt||now))/1000,0,5),max=raf?8+Math.ceil(dt*40):60;if(!raf&&NET.raf&&now-NET.raf<700)return;NET.lt=now;if(raf)NET.raf=now; // ทุกเครื่องไล่ตามนาฬิกากลาง ใครติดเหตุการณ์อยู่จะเดินเร็วตามมาเอง
  if(S.speed!==NET.seen){NET.sp=NET.seen=S.speed;nSend(NET.host?'*':NET.hc,{t:'sp',v:S.speed});if(NET.host)shareClk()}
  NET.clk=Math.min(ROUND,NET.clk+dt*NET.sp);
  const T=NET.clk>=ROUND?ROUND+.2:NET.clk;let n=0;while(n<max&&S.clock<T-.004&&canRun()){step(Math.min(.1,T-S.clock));n++}}
function shareClk(){nSend('*',{t:'clk',rd:NET.rd,clk:NET.clk,sp:NET.sp})}
function netDone(){NET.wait=1;S.netD=S.round;save();nSend('*',{t:'done',r:S.round});if(NET.host){NET.P[NET.me].done=S.round+1;tryGo()}netBar()}
function tryGo(){if(!NET.host||!NET.on||holdOn())return;const L=Object.values(NET.P).filter(p=>p.on&&!p.skip);if(!L.length||L.every(p=>p.ov)||!L.every(p=>p.ov||p.done>=NET.rd+1))return shareP();
  const r=NET.rd+1;for(const c in NET.P)NET.P[c].skip=0;nSend('*',{t:'go',r});netGo(r);shareP();shareOwn()}
function netGo(r){NET.rd=r;NET.clk=0;NET.wait=0;
  if(S.over){S.round=r;nSend('*',{t:'done',r});return netBar()}
  if(S.council||S.evt||S.battle){S.council=S.evt=S.battle=null;$('modal').hidden=true;$('modal').innerHTML='';note('รอบใหม่เริ่มแล้ว เรื่องที่ค้างถูกตัดสินโดยขุนนาง','bad')}
  if(S.round<r){S.round=r-1;nextRound();if(S.evq.length>3)S.evq.length=3}
  netBar()}
let nTick=0;
setInterval(()=>{if(NET.st==='off')return;if(NET.on)netLoop();nTick++; // แท็บที่ซ่อนอยู่ก็ยังเดินเวลาต่อ
  if(!NET.on&&nTick%6===0){if(NET.host)for(const k in NET.ch)nPut(NET.ch[k],{t:'hb'});else nPut(NET.hch,{t:'hb'})} // ห้องที่ยังไม่เริ่มก็ต้องบอกกันว่ายังอยู่
  if(NET.host){if(NET.on&&nTick%2===0)shareClk();if(NET.on&&nTick%12===0)shareOwn();if(nTick%20===0){for(const k in NET.ch){const c=NET.ch[k];if(c.t&&Date.now()-c.t>25000)hostLost(c)}}}
  else if((NET.on||NET.lob)&&NET.hch&&NET.hch.t&&Date.now()-NET.hch.t>20000)NET.hch.end(); // เจ้าของห้องเงียบไป เช่นล็อกหน้าจอมือถือ
  if(NET.on&&nTick%20===0){nHostSave();for(const k in NET.buy||{})if(Date.now()-(NET.buyT||0)>20000){S.money+=NET.buy[k];delete NET.buy[k];note('เขาไม่ตอบ คืนเงินค่าของให้แล้ว','bad')}}
  if(NET.on){netRaid();if(nTick%8===0)nSend('*',snap());if(nTick%4===0)netBar()}},500);

// ---------- ข้อมูลของแต่ละอาณาจักร ----------
function snap(){const wr={};for(const w in S.wr)if(S.wr[w]>=1)wr[w]=Math.floor(S.wr[w]);return{t:'st',pow:Math.round(myPow()),pop:popAll(),hap:Math.round(S.hap),era:S.era,cap:S.home,wr,raid:raidOn()||S.netR?1:0,ov:S.over?1:0,s:S.over?'จบเกมแล้ว':NET.wait?'ประชุมเสร็จแล้ว':S.council?'กำลังประชุม':S.battle?'กำลังรบ':S.evt?'กำลังตัดสินใจ':'กำลังสร้างเมือง'}}
const capOf2=n=>NET.P[n]&&NET.P[n].sn&&isProv(NET.P[n].sn.cap)?NET.P[n].sn.cap:HOME[n];
function shareOwn(){if(NET.host&&NET.on)nSend('*',{t:'own',nn:NET.nn,o:S.own,w:S.wars.map(w=>({a:w.a,b:w.b,left:w.left,p:w.p||'',st:w.st?1:0}))})}
// เรียกจาก transfer(): บอกทุกคนเมื่อดินแดนของเราเปลี่ยนมือ
function netTake(p,from,to){if(!NET.on||NET.q)return;if(NET.host)return void setTimeout(shareOwn,50);if(from===S.civ||to===S.civ){NET.pend[p]=Date.now();nSend(NET.hc,{t:'take',p,n:to})}}
const quiet=f=>{NET.q++;try{f()}finally{NET.q--}};
function netOwn(m){if(!m.o||typeof m.o!=='object')return;nnSync(m.nn);quiet(()=>{for(const p in PROV){const n=m.o[p];if(!isNat(n)||n===S.own[p])continue;if(Date.now()-(NET.pend[p]||0)<7000)continue;if(p===S.home){nSend(NET.hc,{t:'take',p,n:S.civ});continue}
    if(n!==S.civ&&!S.nat[n])addNat(n);const old=S.own[p];transfer(p,n);if(old===S.civ){S.stab-=3;mood(-3);news(`${hum(n)?nName(n):NAT[n].n}ยึด${PROV[p][0]}จากคุณ`,'bad')}else if(hum(n))news(`${nName(n)}ได้${PROV[p][0]}`)}});
  S.wars=(Array.isArray(m.w)?m.w:[]).slice(0,8).filter(w=>w&&isNat(w.a)&&isNat(w.b)&&S.nat[w.a]&&S.nat[w.b]).map(w=>({a:w.a,b:w.b,left:nNum(w.left,0,9),p:isProv(w.p)?w.p:undefined,st:w.st?1:0}));dirty=true}

// ---------- ข้อความจากเพื่อน ----------
const NASK={tr:['ขอทำการค้า','ถ้าตกลง ทั้งสองฝ่ายได้รายได้การค้า และซื้อของดีของกันได้'],ally:['ขอเป็นพันธมิตร','พันธมิตรส่งกำลังช่วยกันตอนถูกบุกได้'],peace:['ขอสงบศึก','ทัพที่กำลังเดินทางจะกลับบ้าน']};
const NRES={money:['เงิน',1e5],wood:['ไม้',1e4],iron:['เหล็ก',1e4]};
const gTx=(k,n)=>`${NRES[k]?NRES[k][0]:WARE[k][0]} ${n}`,gHas=k=>NRES[k]?S[k]:S.wr[k]||0,gAdd=(k,n)=>{if(NRES[k])S[k]=Math.max(0,S[k]+n);else S.wr[k]=Math.max(0,Math.min(wCap(),(S.wr[k]||0)+n))},gOk=k=>typeof k==='string'&&(Object.hasOwn(NRES,k)||Object.hasOwn(WARE,k));
function netGot(f,m){const hostly=f===NET.hc;
  if(m.t==='start'){if(hostly&&!NET.on){setP(m.P);if(!NET.P[NET.me])return netOff('ไม่มีชื่อคุณในห้อง');NET.hard=nNum(m.hard,0,3)|0;NET.nn=m.nn?1:0;netBegin()}return}
  if(m.t==='pl'){if(hostly&&!NET.host){setP(m.P);if(!NET.on)NET.nn=m.nn?1:0;netBar();if(panel==='net')renderPanel()}return}
  if(m.t==='chat'){const t=nClean(m.x,120);if(t&&NET.P[f]){NET.chat.push([f,t]);NET.chat=NET.chat.slice(-40);if(f!==NET.me&&panel!=='net')note(`${NET.P[f].name}: ${t}`);if(panel==='net')renderPanel()}return}
  if(!NET.on)return;const P=NET.P[f],o=S.nat[f];
  switch(m.t){
   case'clk':if(hostly&&!NET.host){const r=NET.rd;setClk(m);if(NET.rd>S.round&&NET.rd>r)netGo(NET.rd)}break;
   case'go':if(hostly&&!NET.host)netGo(nNum(m.r,0,999)|0);break;
   case'sp':if([0,1,2,4].includes(m.v)){NET.sp=NET.seen=S.speed=m.v;if(P)note(m.v?`${P.name}ให้เวลาเดิน ${m.v}x`:`${P.name}หยุดเวลา`);if(NET.host)shareClk()}break;
   case'done':if(NET.host&&P){P.done=(nNum(m.r,0,999)|0)+1;tryGo()}break;
   case'npc':if(hostly&&!NET.host){nnSync(m.v);save()}break;
   case'own':if(hostly&&!NET.host)netOwn(m);break;
   case'take':if(NET.host&&isProv(m.p)&&isNat(m.n)){if(m.n!==f&&S.own[m.p]!==f)break;const v=S.own[m.p];if(hum(v)&&v!==f&&capOf2(v)===m.p)break;if(m.p===S.home)break;const old=S.own[m.p];quiet(()=>{if(m.n!==S.civ&&!S.nat[m.n])addNat(m.n);transfer(m.p,m.n)});if(old===S.civ){S.stab-=3;mood(-3)}if(m.n===f)news(`${nName(f)}ยึด${PROV[m.p][0]}${old===S.civ?'จากคุณ':''}`,old===S.civ?'bad':undefined);dirty=true;shareOwn()}break;
   case'med':if(NET.host&&isNat(m.a)&&isNat(m.b)){S.wars=S.wars.filter(w=>!(w.a===m.a&&w.b===m.b));news(`${nName(f)}ไกล่เกลี่ยให้${NAT[m.a].n}กับ${NAT[m.b].n}วางอาวุธ`);shareOwn()}break;
   case'st':if(P&&f!==S.civ){const wr={};if(m.wr&&typeof m.wr==='object')for(const w in WARE)if(m.wr[w])wr[w]=nNum(m.wr[w],0,9999)|0;P.sn={pow:nNum(m.pow,0,1e5),pop:nNum(m.pop,0,1e6)|0,hap:nNum(m.hap,0,100)|0,era:nNum(m.era,0,5)|0,cap:isProv(m.cap)?m.cap:HOME[f],wr,raid:m.raid?1:0,s:nClean(m.s,30)};if(NET.host){P.ov=m.ov?1:0;if(P.ov)tryGo()}if(o)o.pow=P.sn.pow}break;
   case'war':if(o&&!o.war)quiet(()=>declareWar(f));break;
   case'peace':if(o&&o.war){quiet(()=>makePeace(f));S.ops.forEach(q=>{if(!q.back&&S.own[q.to]===f){q.home=1}})}break;
   case'atk':if(isProv(m.p))news(`ทัพของ${nName(f)}กำลังเดินทางมาที่${PROV[m.p][0]}${capOf2(NET.me)===m.p||m.p===S.home?' เมืองหลวงของคุณ เตรียมตัวไว้':''} ถึงในราว ${nNum(m.d,1,600)|0} วินาที`,'bad');break;
   case'ask':if(NASK[m.k]&&o&&!S.evq.some(e=>e.act==='netask'&&e.n===f&&e.ak===m.k))S.evq.push({k:'dyn',t:`${P?P.name:''} ${NASK[m.k][0]}`,s:`ทูตจาก${NAT[f].n}มาถึงแล้ว ${NASK[m.k][1]}`,o:[['ตกลง',null],['ยังไม่ใช่ตอนนี้',null]],act:'netask',n:f,ak:m.k,pic:'peace'});break;
   case'ans':if(NASK[m.k]&&o&&NET.asked&&NET.asked[f+m.k]){delete NET.asked[f+m.k];if(m.ok){netDeal(f,m.k)}else note(`${nName(f)}ยังไม่ตกลงเรื่อง${NASK[m.k][0].slice(2)}`,'bad')}break;
   case'cut':if(o&&(m.k==='tr'||m.k==='ally')){o[m.k]=0;news(`${nName(f)}เลิก${m.k==='tr'?'การค้า':'พันธมิตร'}กับคุณ`,'bad')}break;
   case'give':if(gOk(m.k)){const n=nNum(m.n,0,NRES[m.k]?NRES[m.k][1]:200)|0;if(n){gAdd(m.k,n);trust(f,6);news(`${nName(f)}ส่ง${gTx(m.k,n)} มาให้คุณ`,'good')}}break;
   case'buy':if(Object.hasOwn(WARE,m.w||'')){const ok=o&&o.tr&&(S.wr[m.w]||0)>=10,pr=Math.round(wPrice(m.w)*10);if(ok){S.wr[m.w]-=10;S.money+=pr;news(`${nName(f)}ซื้อ${WARE[m.w][0]} 10 จากคุณ ได้เงิน ${pr}`,'good')}nSend(f,{t:'sold',w:m.w,ok:ok?1:0,pr})}break;
   case'sold':if(Object.hasOwn(WARE,m.w||'')&&NET.buy&&NET.buy[f+m.w]){const pr=NET.buy[f+m.w];delete NET.buy[f+m.w];if(m.ok){gAdd(m.w,10);note(`ได้${WARE[m.w][0]} 10 จาก${nName(f)}`,'good')}else{S.money+=pr;note(`${nName(f)}มี${WARE[m.w][0]}ไม่พอขาย คืนเงินให้แล้ว`,'bad')}}break;
   case'siege':if(o){S.netQ=(S.netQ||[]).slice(0,4);S.netQ.push({a:f,id:nClean(m.id,12),str:Math.round(nNum(m.str,1,1e5))});netRaid()}break;
   case'sres':{const q=(S.netS||[]).find(x=>x.id===m.id&&x.to===f);if(!q)break;S.netS=S.netS.filter(x=>x!==q);const loss=Math.round(q.n*(m.won?.25:.6)),lo=m.won?nNum(m.loot,0,1e5)|0:0;killPop(loss);garLoss(q.src,q.n,loss);S.money+=lo;S.exp=Math.min(.3,S.exp+.015);if(m.won){pow(1,4);mood(2);news(`ทัพของคุณบุกเข้าเมืองหลวงของ${nName(f)}ได้ ยึดเงินมา ${lo} เสียทหาร ${loss} หมวด`,'good')}else{mood(-4);S.stab-=3;news(`${nName(f)}ป้องกันเมืองหลวงไว้ได้ ทัพของคุณเสียทหาร ${loss} หมวด`,'bad')}dirty=true;break}
   case'help':{const k=nNum(m.pw,0,1e5),r=S.plan&&S.plan.raid;let hit=0;if(r&&!S.done.raid){r.str=Math.max(1,Math.round(r.str-k*.6));hit=1}for(const q of S.netQ||[]){q.str=Math.max(1,Math.round(q.str-k*.6));hit=1;break}for(const w of S.walk)if(w.kind==='raid'&&w.str&&!hit){w.str=Math.max(1,Math.round(w.str-k*.6));hit=1}news(hit?`กำลังช่วยจาก${nName(f)}มาถึง ผู้บุกรุกอ่อนแรงลง`:`${nName(f)}ส่งกำลังมาช่วย แต่ศึกจบไปแล้ว`,'good')}}
}
function netDeal(n,k){const o=S.nat[n];if(!o)return;if(k==='peace'){quiet(()=>makePeace(n));S.ops.forEach(q=>{if(!q.back&&S.own[q.to]===n)q.home=1})}else{o[k]=1;trust(n,10);news(k==='tr'?`คุณกับ${nName(n)}เริ่มค้าขายกัน`:`คุณกับ${nName(n)}เป็นพันธมิตรกัน`,'good')}save()}
ACT.netask=(i,q)=>{if(!hum(q.n))return;const ok=i===0&&!(q.ak!=='peace'&&S.nat[q.n].war);if(ok)netDeal(q.n,q.ak);nSend(q.n,{t:'ans',k:q.ak,ok:ok?1:0})};
// บุกเมืองหลวงของเพื่อน: ตัดสินที่เครื่องของฝ่ายตั้งรับ เขาได้ใช้กำแพงและวางแผนรบเอง
function netOp(o){const n=S.own[o.to];if(o.home&&!o.back){o.end=1;S.ops.push(goHome(o,o.n));return true}if(!hum(n)||o.back)return false;
  if(NET.st!=='play'||NET.P[n].was)return false;if(!NET.P[n].on){if(o.t<o.dur)return false;o.end=1;S.ops.push(goHome(o,o.n));note(`${nName(n)}ไม่อยู่ในห้อง ทัพของคุณเดินทางกลับ`);return true}
  if(o.t<o.dur||capOf2(n)!==o.to)return false;const id=nRand(8);o.end=1;(S.netS||(S.netS=[])).push({id,to:n,n:o.n,src:o.src});S.netS=S.netS.slice(-6);nSend(n,{t:'siege',id,str:Math.round(atkPow(o.n)*spK(o.src))});S.ops.push(goHome(o,o.n));news(`ทัพของคุณถึงเมืองหลวงของ${nName(n)}แล้ว รอผลจากเขา`);return true}
function netRaid(){if(S.netR){const r=S.netR;if(S.battle||raiders()||S.total<r.t0+1)return;S.netR=null;const loot=r.lost?Math.round(Math.min(S.money*.25,400*(1+S.era))):0;if(loot)S.money-=loot;if(r.lost)news(`ทัพของ${nName(r.a)}ขนเงินไป ${loot}`,'bad');nSend(r.a,{t:'sres',id:r.id,won:r.lost?1:0,loot});return}
  const q=S.netQ&&S.netQ[0];if(!q||S.battle||S.council||S.over||NET.wait||raiders()||raidOn()||!$('modal').hidden||S.clock>ROUND-4)return;S.netQ.shift();S.netR={...q,t0:S.total,lost:0};if(!atHome())homeAgain('ทัพของเพื่อนมาถึงเมืองหลวงแล้ว คุณรีบกลับมา');S.done.warn=S.done.raid=1;raid({str:q.str,n:NAT[q.a].n,hu:1})}

// ---------- หน้าจอ ----------
const nBusy=n=>NET.P[n].sn?NET.P[n].sn.s:'';
function netCard(n){const P=NET.P[n],o=S.nat[n],s=P.sn||{wr:{}},off=!P.on,g=100*(1+S.era),sell=o.tr?Object.keys(s.wr).filter(w=>s.wr[w]>=10&&wOn(w)):[],mine=Object.keys(WARE).filter(w=>wOn(w)&&S.wr[w]>=10);
  return`<p>${off?'<span class="r">หลุดจากห้อง</span>':nBusy(n)||'อยู่ในห้อง'} · กำลังรบ ${Math.round(o.pow)} · คน ${s.pop||'?'} · ความสุข ${s.hap??'?'} · ${provs(n).length} ดินแดน${o.war?' · <b class="r">รบกับคุณอยู่</b>':''}${o.tr?' · ค้าขายกัน':''}${o.ally?' · พันธมิตร':''}</p>
  ${off?'':`<div class="acts">${o.war?btn('nask:'+n+':peace','ขอสงบศึก',0,'go'):btn('nask:'+n+':tr',o.tr?'เลิกการค้า':'ขอทำการค้า')+btn('nask:'+n+':ally',o.ally?'เลิกพันธมิตร':'ขอเป็นพันธมิตร')+btn('nwar:'+n,NET.warAsk===n?'ยืนยันประกาศสงคราม':'ประกาศสงคราม',0,NET.warAsk===n?'bad':'')}${o.ally&&s.raid?btn('nhelp:'+n,`ส่งกำลังช่วย (${30*(1+S.era)} เงิน)`,homeSol()<1||S.money<30*(1+S.era),'go'):''}</div>
  <p class="d">ส่งของให้</p><div class="acts">${[['money',g],['wood',50],['iron',30]].map(([k,v])=>btn(`ngive:${n}:${k}-${v}`,gTx(k,v),S[k]<v)).join('')}${mine.map(w=>btn(`ngive:${n}:${w}-10`,gTx(w,10))).join('')}</div>
  ${o.tr?`<p class="d">ซื้อของดีจากเขา</p><div class="acts">${sell.map(w=>btn(`nbuy:${n}:${w}`,`${WARE[w][0]} 10 (${Math.round(wPrice(w)*10)})`,S.money<wPrice(w)*10)).join('')||'<span class="d">ตอนนี้เขายังไม่มีของเหลือขาย</span>'}</div>`:''}`}`}
function pNet(){const me=nLoad(NME),sv=nLoad(NKEY),hv=nLoad(NHOST),back=me&&NET.st==='off'&&(sv&&sv.net&&sv.net.code===me.code||hv&&hv.code===me.code&&!hv.on&&Date.now()-(hv.at||0)<864e5),m=NET.msg?`<p class="${NET.bad?'r':'g'}" role="status">${NET.msg}</p>`:'',L=Object.keys(NET.P);
  if(nHere())return`<h2>เล่นกับเพื่อน</h2><p>หน้าเว็บนี้ไม่อนุญาตให้เครื่องของคุณต่อกับเครื่องเพื่อน ให้เปิดเกมเดียวกันที่ลิงก์นี้แทน แล้วส่งให้เพื่อน</p><p><a href="${NWEB}#room" target="_blank" rel="noopener">${NWEB}</a></p><p class="d">ย้ายเกมเดิมไปได้ด้วยรหัสเซฟในหน้าเซฟเกม</p>`;
  if(NET.st==='off')return`<h2>เล่นกับเพื่อน</h2><p>สูงสุด ${NMAX} คน ครองคนละอาณาจักรบนแผนที่เดียวกัน ค้าขาย ช่วยเหลือ เป็นพันธมิตร หรือยกทัพไปหากันได้ เกมที่คุณเล่นคนเดียวจะยังอยู่</p>${m}
   ${back?`<div class="acts">${btn('nback',`กลับเข้าห้องเดิม ${me.code}`,0,'go')}</div>`:''}
   <label class="fld">ชื่อของคุณ<input id="nName" maxlength="16" value="${NF.name}" autocomplete="nickname"></label>
   <h3>อาณาจักรของคุณ</h3><div class="civs">${Object.keys(HOME).map(k=>`<button data-a="nciv:${k}" class="${k===NF.civ?'on':''}"><i style="background:${NAT[k].col}"></i>${NAT[k].n}</button>`).join('')}</div>
   <div class="regs"><div><h3>เข้าห้องของเพื่อน</h3><label class="fld">รหัสห้อง<input id="nCode" maxlength="6" value="${NF.code}" autocapitalize="characters" autocomplete="off"></label><div class="acts">${btn('njoin','เข้าห้อง',0,NF.code?'go':'')}</div></div>
   <div><h3>เปิดห้องใหม่</h3><p class="d">ความยาก</p><div class="acts">${HARD.map((h,i)=>btn('nhard:'+i,h.n,0,i===NF.hard?'on':'')).join('')}</div><div class="acts">${btn('nhost','เปิดห้อง',0,NF.code?'':'go')}</div></div></div>
   <p class="d">ทุกคนต้องเปิดเกมอยู่พร้อมกัน เครื่องของผู้เล่นต่อถึงกันโดยตรง คนในห้องจึงอาจเห็นที่อยู่ IP ของกันได้ เล่นกับคนที่รู้จัก</p>`;
  if(!NET.on)return`<h2>เล่นกับเพื่อน</h2>${NET.st==='lobby'||NET.lob?`<p>รหัสห้อง</p><p class="rcode">${NET.code}</p>${m}<div class="acts">${btn('ncopy','คัดลอกลิงก์ชวนเพื่อน',0,NET.host&&L.length<2?'go':'')}</div>
   <h3>คนในห้อง ${L.length}/${NMAX}</h3><div class="regs">${L.map(c=>`<div><h3><i class="dot" style="background:${NAT[c].col}"></i>${NET.P[c].name}</h3><p>${NAT[c].n}${c===NET.hc?' · เจ้าของห้อง':''}${c===NET.me?' · คุณ':''}${NET.P[c].was?' · กำลังต่อกลับ':''}</p></div>`).join('')}</div>
   <p class="d">ความยาก: ${HARD[NET.hard|0].n}</p>${nnRow()}${nChat()}<div class="acts">${NET.host?btn('nstart',L.length<2?'รอเพื่อนเข้าห้อง':nReady()?'เริ่มเล่น':'รอเพื่อนต่อกลับ',!nReady(),'go'):'<span>รอเจ้าของห้องกดเริ่ม</span>'}${btn('nquit','ออกจากห้อง')}</div><p class="d">ห้องอยู่ต่อแม้เจ้าของห้องออก เกมจะให้เพื่อนที่ยังอยู่เป็นเจ้าของห้องแทน</p>`:`${m||'<p>กำลังเชื่อมต่อ</p>'}<div class="acts">${btn('nquit','ยกเลิก')}</div>`}`;
  return`<h2>ห้อง ${NET.code}</h2>${NET.st==='re'?'<p class="r">กำลังต่อกลับเข้าห้อง สร้างเมืองต่อได้ระหว่างรอ</p>':''}${m}<div class="regs">${L.filter(c=>c!==NET.me).map(c=>`<div><h3><i class="dot" style="background:${NAT[c].col}"></i>${NET.P[c].name} · ${NAT[c].n}</h3>${netCard(c)}${NET.host&&NET.wait&&NET.P[c].on&&!(NET.P[c].done>=NET.rd+1)&&!NET.P[c].skip?`<div class="acts">${btn('nskip:'+c,'ไม่รอคนนี้ในรอบนี้')}</div>`:''}</div>`).join('')}</div>${nnRow()}${nChat()}<div class="acts">${btn('ncopy','คัดลอกลิงก์ห้อง')}${btn('nquit',NET.qAsk?'ยืนยันออกจากห้อง':'ออกจากห้อง',0,NET.qAsk?'bad':'')}</div>${NET.host?'<p class="d">คุณเป็นเจ้าของห้อง ถ้าคุณออก เกมจะตั้งเพื่อนคนอื่นเป็นเจ้าของห้องแทน ทุกคนเล่นต่อได้ และคุณกลับเข้ามาใหม่ได้</p>':''}`}
const nChat=()=>`<h3>คุยกัน</h3><div class="chat" aria-live="polite">${NET.chat.slice(-8).map(([f,t])=>`<p><b style="color:${NAT[f].col==='#000'?'inherit':NAT[f].col}">${NET.P[f]?NET.P[f].name:''}</b> ${t}</p>`).join('')||'<p class="d">ยังไม่มีข้อความ</p>'}</div><div class="acts chatf"><input id="nChat" maxlength="120" value="${NF.chat}" aria-label="ข้อความ" placeholder="พิมพ์ข้อความ">${btn('nchat','ส่ง')}</div>`;
Object.assign(PA,{nciv:c=>{if(isCiv(c))NF.civ=c},nhard:i=>{NF.hard=+i},nhost:netHost,njoin:netJoin,nback:netBack,nstart:netStart,nquit:()=>{if(NET.on&&!NET.qAsk){NET.qAsk=1;return}NET.qAsk=0;if(NET.on)netLeave();else netOff(NET.lob?'ออกจากห้องแล้ว กลับเข้ามาใหม่ได้ด้วยปุ่มกลับเข้าห้องเดิม':'')},
 nnpc:v=>{if(NET.on&&!NET.nnAsk){NET.nnAsk=1;return}NET.nnAsk=0;nnSet(+v)},
 nskip:c=>{if(NET.P[c]){NET.P[c].skip=1;tryGo()}},
 ncopy:()=>{const u=location.origin+location.pathname+'#room='+NET.code;navigator.clipboard&&navigator.clipboard.writeText(u).then(()=>nSay('คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย')).catch(()=>nSay('ส่งรหัสห้องให้เพื่อนแทน: '+NET.code))},
 nchat:()=>{const t=nClean(NF.chat,120);NF.chat='';if(t){NET.chat.push([NET.me,t]);NET.chat=NET.chat.slice(-40);nSend('*',{t:'chat',x:t})}},
 nask:(n,k)=>{const o=S.nat[n];if(!humOn(n)||!NASK[k])return;if(k!=='peace'&&o[k]){o[k]=0;nSend(n,{t:'cut',k});return}(NET.asked||(NET.asked={}))[n+k]=1;nSend(n,{t:'ask',k});nSay('ส่งทูตไปแล้ว รอเขาตอบ')},
 nwar:n=>{if(!humOn(n))return;if(NET.warAsk!==n){NET.warAsk=n;return}NET.warAsk='';declareWar(n,true)},
 ngive:(n,x)=>{const[k,v]=String(x).split('-'),c=+v;if(!humOn(n)||!gOk(k)||!(c>0)||gHas(k)<c)return;gAdd(k,-c);trust(n,4);nSend(n,{t:'give',k,n:c});nSay(`ส่ง${gTx(k,c)} ให้${nName(n)}แล้ว`)},
 nbuy:(n,w)=>{const pr=Math.round(wPrice(w)*10);NET.buy=NET.buy||{};if(!humOn(n)||S.money<pr||NET.buy[n+w])return;S.money-=pr;NET.buy[n+w]=pr;NET.buyT=Date.now();nSend(n,{t:'buy',w})},
 nhelp:n=>{const c=30*(1+S.era);if(!humOn(n)||S.money<c||homeSol()<1)return;S.money-=c;nSend(n,{t:'help',pw:Math.round(atkPow(homeSol())*.5)});nSay('ส่งกำลังไปช่วยแล้ว')}});
document.addEventListener('input',e=>{const i=e.target.id;if(i==='nName')NF.name=nClean(e.target.value);if(i==='nCode')NF.code=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);if(i==='nChat')NF.chat=e.target.value.replace(/[<>&"'`]/g,'').slice(0,120)});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const i=e.target.id;if(i==='nChat'){PA.nchat();renderPanel();const q=document.getElementById('nChat');if(q)q.focus()}if(i==='nCode'){netJoin();if(panel)renderPanel()}});
let nbK='';
function netBar(){const el=document.getElementById('netBar');if(!el)return;const late=NET.wait?Object.keys(NET.P).filter(c=>c!==NET.me&&NET.P[c].on&&!NET.P[c].ov&&!(NET.P[c].done>=NET.rd+1)):[];
  const t=!NET.on?'':NET.st==='re'||!NET.host&&!NET.hch?'<b class="r">กำลังต่อกลับเข้าห้อง</b>':NET.wait?`<b>รอ${late.map(c=>NET.P[c].name).join(' ')||'เจ้าของห้อง'}ประชุมให้เสร็จ</b>`:'',h=NET.on?`${t}<span>${Object.keys(NET.P).map(c=>`<i class="dot ${NET.P[c].on?'':'off'}" style="background:${NAT[c].col}"></i>${NET.P[c].name}`).join(' ')}</span>`:'';
  if(h!==nbK){nbK=h;el.innerHTML=h;el.hidden=!h;el.onclick=()=>openPanel('net')}}
// เปิดจากลิงก์ชวน
function netBoot(){const h=/^#room(?:=([A-Za-z0-9]{6}))?$/.exec(location.hash);if(!h)return;if(h[1])NF.code=h[1].toUpperCase();const me=nLoad(NME);if(me&&me.name)NF.name=nClean(me.name);if(me&&isCiv(me.civ))NF.civ=me.civ;$('modal').hidden=true;$('modal').innerHTML='';openPanel('net')}
