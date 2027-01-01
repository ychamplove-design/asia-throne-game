// เพลงและเสียงทั้งหมดสังเคราะห์สดด้วย Web Audio ไม่มีไฟล์เสียง  เพลงเปลี่ยนตามอารยธรรมและเหตุการณ์
const SND=(()=>{
  const KEYS='nakhon-snd';let opt={m:.55,e:.7,on:1};try{opt={...opt,...JSON.parse(localStorage.getItem(KEYS)||'{}')}}catch(e){}
  let A=null,mus,sfxG,rev,rain,noise,timer=0;const last={};
  const store=()=>{try{localStorage.setItem(KEYS,JSON.stringify(opt))}catch(e){}},rn=(a,b)=>a+Math.random()*(b-a),pick1=a=>a[Math.random()*a.length|0],hz=n=>440*Math.pow(2,(n-69)/12);
  function start(){
    if(A){if(A.state==='suspended'&&!document.hidden)A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{A=new C()}catch(e){return}
    const out=A.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=5;out.connect(A.destination);mus=A.createGain();sfxG=A.createGain();mus.connect(out);sfxG.connect(out);
    const n=A.sampleRate*2.2|0,ir=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*.35;d[i]=l*Math.pow(1-i/n,3.2)}}
    rev=A.createConvolver();rev.buffer=ir;const rg=A.createGain();rg.gain.value=.55;rev.connect(rg);rg.connect(mus);
    noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const s=A.createBufferSource();s.buffer=noise;s.loop=true;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.35;rain=A.createGain();rain.gain.value=0;s.connect(f);f.connect(rain);rain.connect(sfxG);s.start();
    vol();timer=setInterval(pump,120)}
  function vol(){if(!A)return;const t=A.currentTime;mus.gain.setTargetAtTime(opt.on?opt.m*.8:0,t,.08);sfxG.gain.setTargetAtTime(opt.on?opt.e:0,t,.05)}
  const env=(g,t,a,p,d,r)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.setValueAtTime(p,t+a+d);g.gain.exponentialRampToValueAtTime(.0001,t+a+d+r)};
  // สายดีด (Karplus-Strong) เก็บเสียงที่คำนวณแล้วไว้ใช้ซ้ำ
  const KS={};
  function pluck(n,t,v,br=.5,wet=.35){const k=n+'|'+br;let b=KS[k];if(!b){const sr=22050,f=hz(n),N0=Math.max(2,Math.round(sr/f)),len=sr*1.9|0;b=A.createBuffer(1,len,sr);const d=b.getChannelData(0),q=new Float32Array(N0);let l=0;for(let i=0;i<N0;i++){l+=((Math.random()*2-1)-l)*(.25+br*.7);q[i]=l}for(let i=0;i<len;i++){const j=i%N0,x=q[j],y=q[(j+1)%N0];d[i]=x*(1-i/len);q[j]=(x*(.5+br*.12)+y*(.5-br*.12))*.9965}KS[k]=b;b._f=(sr/N0)/f}
    const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.playbackRate.value=1/b._f;g.gain.value=v;s.connect(g);send(g,wet);s.start(t)}
  const send=(g,wet,dst=mus)=>{g.connect(dst);if(wet){const w=A.createGain();w.gain.value=wet;g.connect(w);w.connect(rev)}};
  const tone=(type,f,t,a,p,d,r,dst,wet=0,to)=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+a+d+r);env(g,t,a,p,d,r);o.connect(g);send(g,wet,dst);o.start(t);o.stop(t+a+d+r+.05);return o};
  const hiss=(t,p,r,f,q,dst,type='bandpass',to)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+r);b.Q.value=q;env(g,t,.003,p,0,r);s.connect(b);b.connect(g);g.connect(dst);s.start(t,Math.random());s.stop(t+r+.05)};
  // ระนาดและฆ้องวง
  const mallet=(n,t,v,wet=.4)=>{const f=hz(n);tone('sine',f,t,.003,v,0,.75,mus,wet);tone('sine',f*2.76,t,.002,v*.28,0,.22,mus);tone('triangle',f*5.4,t,.001,v*.1,0,.07,mus)};
  const gongM=(t,v,f=92,dst=mus)=>{for(const[k,a,r]of[[1,1,3.4],[1.52,.5,2.4],[2.03,.45,1.9],[2.74,.3,1.3],[3.9,.16,.8]])tone('sine',f*k*rn(.998,1.002),t,.012,v*a,0,r,dst,dst===mus?.4:0)};
  const drumM=(t,v,f=78,dst=mus)=>{tone('sine',f*2.1,t,.002,v,0,.26,dst,dst===mus?.15:0,f*.8);hiss(t,v*.35,.05,900,.8,dst)};
  const tap=(t,v,f=1700)=>hiss(t,v,.05,f,2.5,mus);
  const flute=(n,t,d,v)=>{const f=hz(n),o=A.createOscillator(),o2=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),g=A.createGain(),g2=A.createGain();o.type='sine';o2.type='triangle';o.frequency.setValueAtTime(f*.985,t);o.frequency.linearRampToValueAtTime(f,t+.07);o2.frequency.value=f*2;g2.gain.value=.12;l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.007,t+d*.6);l.connect(lg);lg.connect(o.frequency);env(g,t,.06,v,Math.max(.02,d-.12),.18);o.connect(g);o2.connect(g2);g2.connect(g);send(g,.6);for(const q of[o,o2,l]){q.start(t);q.stop(t+d+.4)}hiss(t,v*.12,.12,f*2,1,mus)};
  const bow=(n,t,d,v,cut=1300)=>{const f=hz(n),b=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();b.type='lowpass';b.frequency.value=cut;b.Q.value=2;l.frequency.value=5.6;lg.gain.value=f*.006;l.connect(lg);l.start(t);l.stop(t+d+.4);for(const k of[1,1.004]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=f*k;lg.connect(o.frequency);o.connect(b);o.start(t);o.stop(t+d+.4)}b.connect(g);env(g,t,.09,v,Math.max(.02,d-.15),.25);send(g,.45)};
  // เครื่องดนตรีประจำถิ่น
  const metal=(n,t,v)=>{const f=hz(n);tone('sine',f,t,.003,v,0,1.7,mus,.5);tone('sine',f*1.006,t,.003,v*.5,0,1.5,mus);tone('sine',f*2.71,t,.002,v*.3,0,.6,mus);tone('sine',f*5.15,t,.001,v*.12,0,.2,mus)};
  const reed=(n,t,d,v)=>{const f=hz(n),o=A.createOscillator(),b=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.96,t);o.frequency.linearRampToValueAtTime(f,t+.06);l.frequency.value=5.8;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.01,t+d*.7);l.connect(lg);lg.connect(o.frequency);b.type='bandpass';b.frequency.value=Math.min(2400,f*3);b.Q.value=.9;o.connect(b);b.connect(g);env(g,t,.04,v,Math.max(.02,d-.1),.12);send(g,.45);for(const q of[o,l]){q.start(t);q.stop(t+d+.3)}};
  const slide=(n,t,d,v)=>{const f=hz(n),o=A.createOscillator(),o2=A.createOscillator(),g=A.createGain(),g2=A.createGain(),l=A.createOscillator(),lg=A.createGain(),r=Math.max(.5,d);o2.type='triangle';g2.gain.value=.25;for(const[q,k]of[[o,1],[o2,2]]){q.frequency.setValueAtTime(f*k*.89,t);q.frequency.linearRampToValueAtTime(f*k,t+.11)}l.frequency.value=6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.014,t+r*.6);l.connect(lg);lg.connect(o.frequency);o.connect(g);o2.connect(g2);g2.connect(g);env(g,t,.008,v,r*.3,r*.9);send(g,.55);for(const q of[o,o2,l]){q.start(t);q.stop(t+r*1.3)}};
  const longHorn=(n,t,d,v)=>{const b=A.createBiquadFilter(),g=A.createGain();b.type='lowpass';b.frequency.setValueAtTime(160,t);b.frequency.linearRampToValueAtTime(520,t+d*.5);b.frequency.linearRampToValueAtTime(180,t+d);b.connect(g);env(g,t,d*.3,v,d*.3,d*.4);send(g,.5);for(const k of[1,1.007]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=hz(n)*k;o.connect(b);o.start(t);o.stop(t+d+.1)}};
  let song=null,next=0,step=0,want='city',rest=0,pv='',turn=0,lastC='';
  // เมืองที่ยึดมาเล่นเพลงของคนที่นั่น  pv คือเพลงที่ผู้เล่นกดฟังเอง
  const who=()=>{if(pv)return pv;const o=S.at&&S.at!==S.home&&PROV[S.at]?PROV[S.at][3]:'';return SONG[o]?o:SONG[S.civ]?S.civ:'khmer'};
  const deg=(s,d)=>{const n=s.sc.length;return s.root+Math.floor(d/n)*12+s.sc[((d%n)+n)%n]};
  function motif(s,hi){const m=[],W=s.m*2;let p=pick1([0,2,4])+(hi?s.sc.length:0);for(let i=0;i<W;){const L=Math.min(W-i,i%4===0?pick1([2,2,4,3,1]):pick1([1,1,2,2]));m.push([i,p,L,Math.random()<.13]);i+=L;p+=pick1([-2,-1,-1,1,1,2,0]);const lo=hi?3:-2,up=hi?11:7;if(p<lo)p=lo+1;if(p>up)p=up-2}m[m.length-1][1]=pick1([0,s.sc.length]);return m}
  // รอบแรกเล่นเพลงประจำเผ่าเต็มเพลง รอบถัดไปสลับกับท่อนด้นสดในสำเนียงเดียวกัน
  function compose(kind){const c=who(),q=SONG[c];if(c!==lastC){for(const k in KS)delete KS[k];lastC=c;turn=0}
    const s=kind==='war'?{...q,bpm:q.bpm*.35+100,war:1}:q,a=songNotes(q.a),a2=songNotes(q.a2),b=songNotes(q.b),b2=songNotes(q.b2);let form=[a,a2,b,b2,a,a2];
    if(kind!=='war'){if(pv||turn%2===0)form=[a,a2,a,a2,b,b2,a,a2];else{const x=motif(s),y=motif(s,1);form=[a,a2,x,a2,y,b2,a,a2]}turn++}
    song={s,kind,civ:c,form,len:form.length*q.m*2};step=0;next=A.currentTime+.15}
  const lead=(k,n,t,d,v)=>{k==='mallet'?(mallet(n,t,v*.3),mallet(n+12,t+.012,v*.1)):k==='metal'?(metal(n,t,v*.24),metal(n+12,t+.01,v*.07)):k==='sitar'?pluck(n,t,v*.55,.95,.45):k==='oud'?pluck(n-12,t,v*.7,.6,.35):k==='pipa'?(pluck(n,t,v*.5,.85,.25),d>.5&&pluck(n,t+d/2,v*.25,.85,.25)):k==='zheng'?(pluck(n,t,v*.5,.6,.6),d>.6&&pluck(n-12,t+.03,v*.25,.5,.6)):k==='koto'?(pluck(n,t,v*.6,.8,.6),d>1&&pluck(n+12,t+d*.5,v*.14,.7,.7)):k==='harp'?(pluck(n,t,v*.5,.3,.6),pluck(n+12,t+.015,v*.18,.4,.6)):k==='bow'?bow(n,t,d,v*.1):k==='erhu'?bow(n+12,t,d,v*.075,2100):k==='reed'?reed(n,t,d,v*.2):k==='danbau'?slide(n+12,t,d,v*.15):k==='flute'?flute(n+12,t,d,v*.13):k==='shaku'?(flute(n,t,d,v*.17),hiss(t,v*.03,Math.min(.5,d),hz(n)*3,1,mus)):pluck(n,t,v*.55,.45,.5)};
  const SOFT={bow:1,erhu:1,reed:1,danbau:1,shaku:1};
  function pump(){
    if(!A||A.state!=='running'||!S||!opt.on||opt.m<.02)return;const kd=pv?'city':want,c=who();
    if(!song||song.kind!==kd||song.civ!==c){if(song&&kd==='city'&&rest<A.currentTime&&(song.kind==='war'||song.civ!==c)){rest=A.currentTime+(song.kind==='war'?2.5:.8);song=null}if(A.currentTime<rest&&kd!=='war')return;compose(kd)}
    if(next<A.currentTime-.5)next=A.currentTime+.1;
    while(next<A.currentTime+.45){
      const{s,form}=song,M=s.m,W=M*2,e=60/s.bpm/2,bar=step/M|0,i=step%W,ph=(step/W|0)%form.length,t=next+rn(0,.012),r=s.ch[bar%4],war=s.war,q=step%M,mid=M/2,thin=step<W&&!war;
      for(const[at,p,L,orn]of form[ph])if(at===i){const n=deg(s,p),v=rn(.8,1);lead(s.lead,n,t,L*e*.95,v*(war?.8:1));if(orn&&!SOFT[s.lead])lead(s.lead,deg(s,p+1),Math.max(A.currentTime,t-.07),.1,v*.4);if(s.lead==='mallet'&&L>=3)for(let k=1;k<L*2;k++)mallet(n,t+k*e/2,.07*v)}
      if(ph>1&&ph%2===0&&!war)for(const[at,p,L]of form[ph])if(at===i&&L>1)lead(s.sub,deg(s,p>4?p-s.sc.length:p),t,L*e*.9,.6);
      if(q===0)pluck(deg(s,r)-24,t,.62,.2,.2);if(q===mid)pluck(deg(s,r+(s.sc.length>5?4:3))-24,t,.4,.2,.2);if(!thin&&!war&&s.bpm>70&&(q===2||q===M-1))pluck(deg(s,r+pick1([0,2,4]))-12,t,.18,.3,.3);
      if(q===0&&(war?bar%4===0:s.gg&&bar%s.gg===0))gongM(t,war?.16:.11,s.root>60?98:88);
      if(!war&&step%W===0){const o=hz(s.root-24);if(s.dn){tone('sawtooth',o,t,1.2,.022,e*W*.7,1.5,mus,.3);tone('sine',o*1.5,t,1.2,.03,e*W*.7,1.5,mus,.3)}if(s.hn&&ph%2===0)longHorn(s.root-24,t,e*W*.9,.16)}
      if(war){if(q===0||q===3||q===6)drumM(t,q?.34:.5,62);else drumM(t,.13,120);tap(t,.05,3200);if(i===0)bow(deg(s,r)-24,t,e*(M-1),.075,620);if(i===M)bow(deg(s,r+2)-24,t,e*(M-1),.06,620)}
      else if(!thin){const k=s.k[q],h=s.h[q];if(k!=='.')drumM(t,k==='x'?.19:.1,s.kf);if(h!=='.')tap(t,h==='x'?.07:.035,s.hf)}
      next+=e;step++;if(step>=song.len){if(war)compose('war');else{song=null;if(pv){pv='';rest=A.currentTime+3;if(panel==='snd')renderPanel()}else rest=A.currentTime+rn(5,11)}break}}
  }
  function hear(c){pv=SONG[c]?c:'';song=null;rest=0;if(c)start()}
  const F={
    click:t=>{tone('triangle',620,t,.001,.13,0,.05,sfxG,0,420)},
    road:t=>{hiss(t,.4,.09,420,1.2,sfxG);tone('sine',120,t,.002,.35,0,.08,sfxG,0,70)},
    splash:t=>{hiss(t,.34,.3,1500,.8,sfxG,'bandpass',500);tone('sine',420,t,.004,.12,0,.12,sfxG,0,880)},
    build:t=>{for(const d of[0,.13,.27]){hiss(t+d,.42,.045,1900,3,sfxG);tone('square',rn(300,360),t+d,.001,.09,0,.05,sfxG,0,160)}tone('sine',95,t+.36,.003,.5,0,.18,sfxG,0,50);hiss(t+.36,.22,.2,500,.7,sfxG)},
    crumble:t=>{for(let i=0;i<7;i++)hiss(t+i*.05+rn(0,.03),.36*(1-i*.1),.11,rn(250,900),1.1,sfxG);tone('sine',80,t,.004,.5,0,.35,sfxG,0,38)},
    good:t=>[72,76,79].forEach((n,i)=>tone('sine',hz(n),t+i*.08,.004,.16,0,.35,sfxG)),
    bad:t=>{tone('triangle',196,t,.005,.24,.05,.16,sfxG);tone('triangle',147,t+.14,.005,.24,.05,.26,sfxG)},
    coin:t=>{tone('square',1560,t,.001,.05,0,.08,sfxG);tone('sine',2340,t+.05,.001,.12,0,.25,sfxG)},
    gong:t=>gongM(t,.34,86,sfxG),
    bell:t=>{for(const[k,a]of[[1,.2],[2.4,.1],[4.1,.05]])tone('sine',520*k,t,.003,a,0,1.5,sfxG)},
    horn:t=>{for(const[d,f]of[[0,147],[.42,220]])for(const k of[1,1.006]){const o=A.createOscillator(),b=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*k*.94,t+d);o.frequency.linearRampToValueAtTime(f*k,t+d+.08);b.type='lowpass';b.frequency.value=900;env(g,t+d,.06,.17,d?.7:.22,.2);o.connect(b);b.connect(g);g.connect(sfxG);o.start(t+d);o.stop(t+d+1.4)}drumM(t,.4,60,sfxG);drumM(t+.42,.5,60,sfxG)},
    drum:t=>{drumM(t,.45,64,sfxG);drumM(t+.2,.3,64,sfxG);drumM(t+.32,.5,64,sfxG)},
    clash:t=>{const f=rn(1900,3400);for(const k of[1,1.47,2.09])tone('square',f*k,t,.001,.028,0,rn(.07,.16),sfxG);hiss(t,.12,.05,5200,1.5,sfxG)},
    thud:t=>{tone('sine',rn(90,130),t,.002,.28,0,.1,sfxG,0,50);hiss(t,.12,.06,500,1,sfxG)},
    arrow:t=>hiss(t,.16,.17,3400,2.5,sfxG,'bandpass',1100),
    cannon:t=>{tone('sine',120,t,.002,.7,0,.4,sfxG,0,32);hiss(t,.5,.32,700,.5,sfxG,'lowpass',120)},
    win:t=>{[60,64,67,72,76].forEach((n,i)=>{for(const k of[1,1.005])tone('sawtooth',hz(n)*k,t+i*.13,.02,.045,i===4?.6:.1,.3,sfxG);tone('sine',hz(n+12),t+i*.13,.004,.14,0,.5,sfxG)});drumM(t+.52,.6,64,sfxG);gongM(t+.52,.14,110,sfxG)},
    lose:t=>{[57,55,52,45].forEach((n,i)=>tone('triangle',hz(n),t+i*.32,.03,.24,.12,.5,sfxG));drumM(t+.96,.5,52,sfxG)},
    bird:t=>{const f=rn(2300,3600),n=2+(Math.random()*4|0);for(let i=0;i<n;i++)tone('sine',f*rn(.94,1.08),t+i*.12,.012,.032,.015,.06,sfxG,0,f*rn(.8,1.25))},
    boom:t=>{tone('sine',70,t,.01,.9,.5,3,sfxG,0,22);hiss(t,.8,3.2,900,.3,sfxG,'lowpass',60)}};
  const GAP={click:.05,road:.07,splash:.12,build:.12,crumble:.15,good:.5,bad:.35,clash:.06,arrow:.05,cannon:.12,bird:1,thud:.07,bell:.4};
  function play(n,d=0){if(!A||A.state!=='running'||!opt.on||opt.e<.02||!F[n])return;const t=A.currentTime;if(t-(last[n]??-9)<(GAP[n]||.3))return;last[n]=t;try{F[n](t+.005+d)}catch(e){}}
  // ฟังสถานะเกมแล้วเลือกเสียง
  let P={},amb=3;
  function tick(dt){
    if(!S)return;if(pv&&$('modal').hidden&&panel!=='snd'){pv='';song=null;rest=0}if(!A)return;const b=S.battle,fight=!!b&&b.phase==='fight',bt=b&&!b.over?b.phase:'';want=b&&b.phase!=='end'||S.walk.some(w=>w.kind==='raid'&&w.str)?'war':'city';
    const wet=S.clock<RAIN&&!S.dryNow&&!panel&&!b&&$('modal').hidden&&S.speed>0?.05:0;if(P.wet!==wet){P.wet=wet;rain.gain.setTargetAtTime(wet,A.currentTime,1)}
    const raid=!!raidOn(),end=b&&b.phase==='end'?b.res&&b.res.how:'',ev=!!S.evt,c=!!S.council,now={civ:S.civ,era:S.era,raid,end,bt,ev,c,nk:-(S.flags.nuked||0),ops:S.ops.length};
    if(P.now&&P.now.civ===S.civ){const o=P.now;if(now.era>o.era)play('gong');if(raid&&!o.raid)play('horn');if(end&&!o.end)play(end==='win'?'win':'lose');if(bt==='fight'&&o.bt!=='fight')play('horn');if(bt&&!o.bt&&bt!=='fight')play('drum');if(ev&&!o.ev)play('bell');if(c&&!o.c)play('gong');if(now.ops>o.ops)play('drum');if(o.nk>now.nk)play('boom')}else song=null;P.now=now;
    if(fight&&BT.play){if(!b.sea&&Math.random()<dt*9&&b.u.some(u=>u.eng&&!u.fl))play(Math.random()<.7?'clash':'thud')}
    else if(want==='city'&&!panel&&S.speed&&(amb-=dt)<0){amb=rn(3,10);if(!wet)play('bird')}}
  const gate=()=>start();for(const e of['pointerup','keydown','touchend'])addEventListener(e,gate,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!A)return;document.hidden?A.suspend():A.resume()});
  document.addEventListener('click',e=>{const q=e.target.closest&&e.target.closest('button');if(q&&!q.disabled)play('click')},true);
  return{play,tick,opt,hear,get pv(){return pv},get now(){return song?song.civ:''},set(k,v){opt[k]=v;store();vol()},get ctx(){return A},get song(){return song},start,names:Object.keys(F),bus:()=>({mus,sfxG})}})();
const sfx=SND.play;
function pSnd(){const o=SND.opt,row=(k,n)=>`<label class="vol"><span>${n}</span><input type="range" min="0" max="100" value="${Math.round(o[k]*100)}" data-vol="${k}" aria-label="ระดับเสียง${n}"></label>`;return`<h2>เสียง</h2><div class="acts">${btn('snd',o.on?'ปิดเสียงทั้งหมด':'เปิดเสียง',0,o.on?'':'go')}</div>${row('m','เพลง')}${row('e','เอฟเฟกต์')}<h3>เพลงประจำเผ่า</h3><p>เพลงของคุณ: ${songLine(S.civ)}</p><div class="civs">${Object.keys(SONG).map(c=>`<button data-a="song:${c}" class="${SND.pv===c?'on':''}" aria-pressed="${SND.pv===c}"><i style="background:${NAT[c].col}"></i>${NAT[c].n}</button>`).join('')}</div>${SND.pv?`<p aria-live="polite">กำลังเล่นเพลงของ${NAT[SND.pv].n}: ${songLine(SND.pv)}</p><div class="acts">${btn('songx','กลับไปเพลงของเมือง')}</div>`:'<p class="d">แตะชื่อเพื่อฟังเพลงของเผ่านั้น</p>'}<p class="d">เมืองที่ยึดมาจะเล่นเพลงของคนที่นั่น ตอนมีศึกเพลงจะเร่งเป็นเพลงรบ กดปุ่ม N เพื่อปิดหรือเปิดเสียงได้ทุกเมื่อ</p>`}
PA.snd=()=>SND.set('on',SND.opt.on?0:1);
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.vol;if(k)SND.set(k,e.target.value/100)});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.vol;if(k==='e')sfx('build')});
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&!e.ctrlKey&&!e.metaKey){PA.snd();if(panel==='snd')renderPanel();note(SND.opt.on?'เปิดเสียงแล้ว':'ปิดเสียงแล้ว')}});
