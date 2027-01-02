// พาหนะบนถนน: เดินเท้า ขี่ม้า ขี่ควาย เกวียนวัว แล้วเปลี่ยนไปตามยุคจนถึงรถยนต์ ต่างกันตามถิ่น
// ชุดพาหนะ [ของคนทั่วไป, ของที่ใช้ขนของ] ต่อยุค ยุคละ 1 ชุด ใส่ซ้ำ = เจอบ่อย
const RSET={
 sea:[['buffalo','buffalo','horse','elephant'],['oxcart'],['buffalo','horse','horse','sedan','elephant'],['oxcart'],['horse','horse','sedan','buffalo','elephant'],['oxcart'],['carriage','rickshaw','horse','bicycle'],['oxcart'],['bicycle','bicycle','cyclo','oldcar'],['truck','oxcart'],['motorbike','motorbike','tuktuk','car','bus'],['truck']],
 isle:[['buffalo','buffalo','horse'],['oxcart'],['buffalo','horse','sedan'],['oxcart'],['horse','sedan','buffalo'],['oxcart'],['carriage','horse','bicycle'],['oxcart'],['bicycle','bicycle','cyclo','oldcar'],['truck','oxcart'],['motorbike','motorbike','car','bus'],['truck']],
 east:[['horse','donkey','buffalo'],['barrow','oxcart'],['horse','sedan','donkey'],['barrow','oxcart'],['horse','horse','sedan','donkey'],['barrow','oxcart'],['rickshaw','rickshaw','carriage','horse'],['barrow','oxcart'],['bicycle','bicycle','rickshaw','oldcar'],['truck','barrow'],['bicycle','motorbike','car','car','bus'],['truck']],
 japan:[['horse','horse','sedan'],['oxcart'],['horse','sedan'],['oxcart'],['sedan','sedan','horse'],['oxcart'],['rickshaw','rickshaw','carriage','bicycle'],['oxcart'],['bicycle','oldcar','bus'],['truck'],['car','car','bus','bicycle'],['truck']],
 steppe:[['horse','horse','horse','camel2'],['camel2','oxcart'],['horse','horse','camel2'],['camel2','oxcart'],['horse','horse','camel2'],['camel2','oxcart'],['horse','horse','carriage'],['camel2','oxcart'],['horse','horse','oldcar'],['truck','camel2'],['horse','motorbike','car'],['truck']],
 tibet:[['yak','horse','horse'],['yak'],['yak','horse'],['yak'],['yak','horse','sedan'],['yak'],['horse','yak','bicycle'],['yak'],['horse','bicycle','oldcar'],['truck','yak'],['motorbike','motorbike','car','bus'],['truck']],
 india:[['buffalo','horse','elephant'],['oxcart'],['horse','elephant','sedan'],['oxcart'],['horse','sedan','elephant'],['oxcart'],['carriage','horse','bicycle'],['oxcart'],['bicycle','bicycle','rickshaw','oldcar'],['oxcart','truck'],['motorbike','tuktuk','tuktuk','car','bus'],['truck','oxcart']],
 arid:[['camel','horse','donkey','donkey'],['camel','donkey'],['camel','horse','donkey'],['camel','donkey'],['horse','camel','donkey'],['camel','donkey'],['carriage','horse','donkey','bicycle'],['camel','oxcart'],['bicycle','oldcar','donkey'],['truck','donkey'],['car','car','bus','motorbike'],['truck']]};
const RN={horse:'ขี่ม้า',buffalo:'ขี่ควาย',elephant:'ขี่ช้าง',camel:'ขี่อูฐ',camel2:'ขี่อูฐสองหนอก',donkey:'ขี่ลา',yak:'ขี่จามรี',oxcart:'เกวียนวัว',barrow:'รถเข็นล้อเดียว',sedan:'เสลี่ยง',carriage:'รถม้า',rickshaw:'รถลาก',bicycle:'จักรยาน',cyclo:'สามล้อถีบ',oldcar:'รถยนต์รุ่นแรก',truck:'รถบรรทุก',motorbike:'มอเตอร์ไซค์',tuktuk:'สามล้อเครื่อง',car:'รถยนต์',bus:'รถเมล์'};
// ความเร็วเทียบกับคนเดิน และสัดส่วนคนที่ใช้พาหนะในแต่ละยุค
const RSP={horse:1.5,camel:1.2,camel2:1.2,elephant:.9,buffalo:.85,yak:.9,sedan:1,carriage:1.5,rickshaw:1.3,bicycle:1.5,cyclo:1.3,oldcar:1.7,motorbike:2,tuktuk:1.8,car:2,bus:1.7},RUSE=[.3,.36,.42,.52,.62,.76];
const rideSet=()=>RSET[peopleOf(S.at||S.home).ride]||RSET.sea,rideList=(e=S.era,set=rideSet())=>[...new Set([...set[e*2],...set[e*2+1]])];
function rideFor(kind,era=S.era,set=rideSet(),r=Math.random(),q=Math.random()){const l=kind==='carry'?set[era*2+1]:set[era*2];return kind==='carry'?(r<.72+era*.05?l[q*l.length|0]:''):r<RUSE[era]?l[q*l.length|0]:''}
const WARM=['#b5533f','#d9a441','#4f7f8f','#7a8f4f','#e6dcc4','#8a5a7a','#3f4f6a'];
const RIDE=(()=>{
  const W=150,H=104,CX=75,BY=88,PC=new Map();
  function paint(G,t,c,st,v,k){
    const R=(x,y,w,h,q)=>{G.fillStyle=q;G.fillRect(x,y,w,h)},E=(x,y,a,b,q,rot=0)=>{G.fillStyle=q;G.beginPath();G.ellipse(x,y,a,b,rot,0,7);G.fill()},
      PG=(p,q)=>{G.fillStyle=q;G.beginPath();p.forEach(([x,y],i)=>G[i?'lineTo':'moveTo'](x,y));G.closePath();G.fill()},LN=(p,w,q)=>{G.strokeStyle=q;G.lineWidth=w;G.lineCap=G.lineJoin='round';G.beginPath();p.forEach(([x,y],i)=>G[i?'lineTo':'moveTo'](x,y));G.stroke()},
      far=(i,f)=>{G.save();G.translate(2*i*k,-1.84*i);f(i);G.restore()},sk=['#b9794e','#c98d60','#a4673f'][v%3],dk=shade(c,.66),lt=shade(c,1.22);
    const head=(x,y,hat=1)=>{R(x-3,y-6,6,6,sk);R(x-3,y-7,6,2,'#21140f');if(hat)hatOn(R,x,y-6,c,v)};
    const rider=(x,y,leg=1)=>{if(leg)LN([[x,y-1],[x+4,y+4],[x+2,y+8]],3,shade(c,.5));R(x-4,y-10,8,10,c);R(x-4,y-10,3,10,dk);R(x+2,y-10,2,9,lt);LN([[x+1,y-7],[x+7,y-4]],2.4,sk);head(x,y-10)};
    const foot=(x,y,q=c,a=0)=>{const d=(st^a)?3:-2;LN([[x,y-9],[x-d,y]],3,sk);LN([[x,y-9],[x+d,y]],3,shade(sk,.8));R(x-4,y-19,8,11,q);R(x-4,y-19,3,11,shade(q,.7));head(x,y-19)};
    const wheel=(x,r,q='#4a3220',sp=6,rim=2)=>{G.strokeStyle=q;G.lineWidth=rim;G.beginPath();G.arc(x,-r,r-1,0,7);G.stroke();G.lineWidth=1;G.beginPath();for(let i=0;i<sp;i++){const a=i/sp*6.283+(st?.3:0);G.moveTo(x,-r);G.lineTo(x+Math.cos(a)*(r-1),-r+Math.sin(a)*(r-1))}G.stroke();E(x,-r,1.6,1.6,q)};
    const tire=(x,r,q='#c9ced0')=>{E(x,-r,r,r,'#17181b');E(x,-r,r*.5,r*.5,q)};
    const legs=(xs,h,w,q)=>xs.forEach((x,i)=>{const d=((i+st)%2?1:-1)*h*.16,f=i%2;LN([[x+(f?3*k:0),-h-3-(f?2:0)],[x+d+(f?3*k:0),f?-2:0]],w,f?shade(q,.62):shade(q,.88))});
    // ---- สัตว์ x = กลางตัว
    const A={
      horse(x,q=['#7a4a2c','#3d2a22','#a8743f','#c9bfae'][v%4]){LN([[x-10,-18],[x-15,-14],[x-15,-7]],3,shade(q,.45));legs([x-8,x-5,x+6,x+9],11,2.8,q);E(x,-16,12,5.6,q);E(x-1,-18,9,2.4,shade(q,1.2));PG([[x+6,-18],[x+12,-29],[x+17,-27],[x+12,-13]],q);E(x+18,-26.5,5.4,2.7,q,.45);LN([[x+6,-20],[x+11,-29]],2.6,shade(q,.45));R(x+12,-32,2,3,q);R(x+18,-28,1,1,'#111');return-20},
      donkey(x){const q='#8b8078';LN([[x-8,-13],[x-11,-8]],2,shade(q,.6));legs([x-6,x-4,x+5,x+7],8,2.4,q);E(x,-12,9,4.8,q);PG([[x+5,-13],[x+9,-21],[x+13,-19],[x+9,-9]],q);E(x+14,-19,4.6,2.4,shade(q,1.1),.4);LN([[x+9,-21],[x+7,-27]],2,q);LN([[x+11,-21],[x+11,-27]],2,q);return-16},
      buffalo(x){const q='#56525a';LN([[x-12,-15],[x-15,-7]],2,shade(q,.6));legs([x-8,x-5,x+6,x+9],8,3.6,q);E(x,-13,13,7,q);E(x-1,-17,9,2.4,shade(q,1.24));E(x+14,-14,5.4,4,q,.35);E(x+18,-12,2.2,2,shade(q,1.3));G.strokeStyle='#d8d2c0';G.lineWidth=2.4;G.beginPath();G.moveTo(x+14,-17);G.quadraticCurveTo(x+11,-25,x+3,-23);G.stroke();return-19},
      ox(x,q=['#e3d3b4','#b47a4a'][v%2]){LN([[x-11,-16],[x-14,-7]],2,shade(q,.6));legs([x-8,x-5,x+6,x+9],9,3,q);E(x,-14,12,6.2,q);E(x-1,-18,9,2.2,shade(q,1.15));E(x+6,-20,4,3.4,shade(q,1.06));E(x+14,-17,5,3.4,q,.5);E(x+18,-14.5,2,1.7,shade(q,.7));LN([[x+12,-20],[x+13,-26],[x+16,-28]],1.8,'#efe6d0');return-20},
      camel(x,q='#cfa163',two=0){LN([[x-11,-22],[x-14,-13]],2,shade(q,.6));legs([x-8,x-5,x+5,x+8],15,2.8,q);E(x,-20,12,5.6,q);if(two){E(x-5,-26,4,5,q);E(x+5,-26,4,5,q);E(x-5,-30,3,2,shade(q,.7));E(x+5,-30,3,2,shade(q,.7))}else E(x-1,-26,6,5,shade(q,1.08));LN([[x+10,-21],[x+15,-20],[x+17,-30]],4,q);E(x+20,-31,4.6,2.4,q,.2);R(x+19,-32,1,1,'#111');return two?-27:-30},
      yak(x){const q='#3b302b';LN([[x-12,-14],[x-16,-6]],4,'#241c19');legs([x-8,x-5,x+6,x+9],6,3.4,q);E(x,-13,13,7.4,q);PG([[x-12,-12],[x+11,-12],[x+9,-3],[x+5,-5],[x+1,-2],[x-4,-5],[x-9,-3]],'#2a211d');E(x+3,-19,7,3,shade(q,1.35));E(x+14,-13,5,4.2,q,.3);G.strokeStyle='#e8e0d0';G.lineWidth=2;G.beginPath();G.moveTo(x+14,-17);G.quadraticCurveTo(x+18,-22,x+15,-26);G.stroke();return-20},
      elephant(x){const q='#83858d';LN([[x-16,-26],[x-19,-14]],2,shade(q,.7));legs([x-11,x-6,x+7,x+11],14,6.4,q);E(x,-25,17,11.5,q);E(x-2,-32,12,4,shade(q,1.16));E(x+17,-29,8,8.4,shade(q,1.04));LN([[x+23,-27],[x+26,-16],[x+(st?24:28),-6]],4.4,shade(q,1.02));LN([[x+21,-22],[x+27,-20]],2,'#f3ecd8');E(x+12,-28,5.4,7,shade(q,.82));R(x+20,-32,1.4,1.4,'#111');return-35}};
    const cart=(x,load)=>{far(4,()=>wheel(x,9,'#33231a'));for(let i=4;i>=0;i--)far(i,()=>R(x-15,-17,30,4,i?'#a9764a':'#7d5130'));
      if(load==='roof'){for(let i=4;i>=0;i--)far(i,()=>PG([[x-15,-17],[x-15,-27],[x-9,-34],[x+9,-34],[x+15,-27],[x+15,-17]],i?'#d8b565':'#b98f4a'));PG([[x-9,-18],[x-9,-26],[x-5,-30],[x+5,-30],[x+9,-26],[x+9,-18]],'#4b3422');R(x-15,-27,30,1.5,'#8a6a36')}
      else for(const[a,b,q]of[[-9,0,'#d9bd84'],[2,0,'#c9a666'],[10,0,'#d9bd84'],[-4,-6,'#e6cf9a'],[6,-6,'#d2b274']])E(x+a,-20+b,6.5,4.6,q);wheel(x,9)};
    const box=(n,f)=>{for(let i=n;i>=0;i--)far(i,()=>f(i))};
    if(A[t]||t==='camel2'){const y=t==='camel2'?A.camel(0,'#b98a55',1):A[t](0);
      if(t==='elephant'){R(-9,y,16,3,'#b6403c');box(3,i=>R(-8,y-5,14,5,i?'#d9a63c':'#a8742a'));rider(0,y-4,0);LN([[-8,y-5],[-8,y-22]],1.4,'#8a5a2a');LN([[6,y-5],[6,y-22]],1.4,'#8a5a2a');PG([[-12,y-20],[-1,y-28],[10,y-20]],'#c5483f');return}
      if(t==='yak'||t==='camel'||t==='camel2')E(0,y+4,7,3.4,'#a83c38');else if(t==='horse')E(-1,y+3,5,2,'#8c3336');rider(t==='buffalo'?-3:0,y+2);return}
    if(t.startsWith('pack')){const a=t.slice(4),y=a==='camel2'?A.camel(0,'#b98a55',1):A[a](-3);E(-3-4*k,y+7,5,5.4,'#b98f55');E(-7,y+8,5.4,5.6,'#d9bd84');E(2,y+8,5.4,5.6,'#c9a666');LN([[-10,y+6],[6,y+6]],1.4,'#7d5130');foot(24,0,c,1);LN([[18,y+2],[24,-13]],1,'#5b3b28');return}
    if(t==='oxcart'){cart(-20,v%3===1?'roof':'load');LN([[-6,-14],[22,-15]],2,'#7d5130');A.ox(20);R(21,-22,3,7,'#7d5130');rider(-6,-15,0);return}
    if(t==='carriage'){const q=shade(c,.8);far(4,()=>{wheel(-28,9,'#2a1c16',8);wheel(-8,7,'#2a1c16',8)});box(5,i=>{R(-34,-31,28,20,i?shade(q,1.25):q);R(-36,-34,32,4,i?'#4a3a34':'#2c211d')});R(-30,-28,8,8,'#f3e2b0');R(-19,-28,8,8,'#f3e2b0');LN([[-6,-12],[24,-15]],1.6,'#5b3b28');rider(-1,-17,0);wheel(-28,9,'#2a1c16',8);wheel(-8,7,'#2a1c16',8);A.horse(22);return}
    if(t==='barrow'){foot(-15,0);LN([[-11,-12],[14,-9]],2.4,'#7d5130');wheel(3,9);for(const[a,b]of[[-3,0],[8,0],[3,-6]])E(a,-20+b,6,4.6,b?'#e6cf9a':'#c9a666');return}
    if(t==='sedan'){LN([[-32,-16],[32,-16]],2,'#8a5a2a');foot(-27,0,'#4f6a7a',1);box(4,i=>{R(-11,-33,22,24,i?shade(c,1.15):c);PG([[-14,-33],[0,-41],[14,-33]],i?'#e6b34e':'#c8923a')});R(-7,-29,14,11,'#3a2420');head(0,-19,0);R(-5,-19,10,4,lt);foot(27,0,'#4f6a7a');return}
    if(t==='rickshaw'){far(3,()=>wheel(-12,9,'#2a2426',8,1.6));rider(-14,-14,0);box(3,i=>{PG([[-24,-12],[-24,-24],[-20,-32],[-8,-34],[-10,-30],[-18,-26],[-18,-12]],i?'#4a3a40':'#2f2529')});R(-22,-15,16,4,'#8c3336');wheel(-12,9,'#2a2426',8,1.6);LN([[-8,-13],[18,-12]],1.6,'#8a5a2a');foot(20,0,'#4f6a7a');return}
    const bike=(x,q,fr='#2f3a44')=>{wheel(x-9,7,'#22252a',8,1.5);wheel(x+10,7,'#22252a',8,1.5);LN([[x-9,-7],[x-3,-15],[x+7,-15],[x+1,-7],[x-9,-7]],1.6,fr);LN([[x+10,-7],[x+7,-18],[x+11,-19]],1.6,fr);LN([[x-3,-15],[x+(st?3:0),-5]],3,shade(q,.5));R(x-6,-28,8,12,q);R(x-6,-28,3,12,shade(q,.68));LN([[x,-24],[x+8,-19]],2.4,sk);head(x-1,-28)};
    if(t==='bicycle'){bike(0,c);return}
    if(t==='cyclo'){far(4,()=>wheel(12,7,'#22252a',8,1.5));box(4,i=>{R(4,-15,19,7,i?shade(c,1.2):c);if(i===0||i===4)R(4,-24,4,10,dk)});R(10,-25,8,11,'#f0e4c8');head(14,-25,0);PG([[1,-33],[20,-36],[24,-31],[4,-30]],'#3f7f8f');wheel(14,7,'#22252a',8,1.5);bike(-13,'#5f7f4f');return}
    if(t==='motorbike'){tire(-10,6);tire(12,6);LN([[12,-6],[8,-18]],2,'#8f979c');PG([[-15,-11],[-12,-16],[2,-15],[7,-18],[10,-12],[3,-6],[-6,-6]],c);R(-6,-9,8,4,'#3a3d42');LN([[0,-15],[5,-9]],3,'#2a3040');R(-6,-27,8,12,lt);LN([[0,-23],[8,-18]],2.4,sk);R(-4,-34,7,7,'#e8e4da');R(0,-32,3,3,'#22303a');if(v%3===0){R(-13,-26,7,11,'#d8829c');R(-12,-33,6,7,sk);R(-12,-34,6,3,'#21140f')}return}
    if(t==='tuktuk'){far(4,()=>tire(-12,6));box(5,i=>{R(-20,-16,36,10,i?lt:c);R(-20,-32,32,4,i?shade(c,1.3):dk)});R(-19,-28,2,12,dk);R(10,-28,2,12,dk);R(-16,-26,8,10,'#e0c8a0');R(-15,-31,6,5,sk);R(2,-25,7,9,'#4f6a7a');R(3,-30,5,5,sk);PG([[12,-28],[18,-16],[12,-16]],'#a9d4dc');R(-20,-12,36,2,'#f0c35a');tire(-12,6);tire(13,6);E(17,-12,1.6,1.6,'#fff2b0');return}
    if(t==='oldcar'){far(5,()=>{tire(-13,7,'#d9c9a0');tire(14,7,'#d9c9a0')});box(6,i=>{const q=i?shade(c,.8):shade(c,.55);R(-20,-17,40,9,q);R(-18,-32,23,16,q);R(-20,-34,27,3,i?'#3a3430':'#1e1a18')});R(-15,-29,8,9,'#cfe0dc');R(-5,-29,8,9,'#cfe0dc');R(8,-15,10,1,'#c8a24a');R(8,-12,10,1,'#c8a24a');LN([[-22,-6],[-13,-15],[-4,-6],[6,-6],[14,-15],[22,-7]],2.6,'#1b1917');tire(-13,7,'#d9c9a0');tire(14,7,'#d9c9a0');E(21,-15,2.4,2.4,'#ffe9a0');return}
    if(t==='car'){far(6,()=>{tire(-12,5.6);tire(13,5.6)});box(7,i=>{const q=i?lt:c;PG([[-22,-5],[-22,-15],[-14,-17],[-9,-25],[6,-25],[13,-17],[22,-14],[23,-5]],q);if(i)PG([[6,-25],[13,-17],[12,-16],[4,-24]],'#9fc4cf')});PG([[-12,-17],[-8,-23],[-2,-23],[-2,-17]],'#2c4450');PG([[0,-17],[0,-23],[5,-23],[10,-17]],'#2c4450');R(-22,-8,45,2,dk);R(20,-13,3,3,'#fff2b0');R(-22,-14,2,4,'#ff5a48');tire(-12,5.6);tire(13,5.6);return}
    if(t==='bus'){far(6,()=>{tire(-18,6.4);tire(19,6.4)});box(8,i=>{R(-32,-33,64,28,i?lt:c);if(!i)R(-32,-33,64,3,'#f3eedd')});for(let i=0;i<6;i++)R(-29+i*10,-27,8,9,i===5?'#8fbccb':'#2c4450');for(let i=0;i<5;i++)if((i+v)%3)R(-27+i*10,-23,4,5,sk);R(-32,-14,64,2,'#f3eedd');R(30,-12,2,4,'#fff2b0');tire(-18,6.4);tire(19,6.4);return}
    if(t==='truck'){far(6,()=>{tire(-16,6.6);tire(18,6.6)});box(7,i=>{R(-28,-16,38,8,i?'#8a6f4a':'#6b5434');R(11,-28,16,20,i?lt:c);if(!i)R(-28,-22,38,7,'#8f7448')});for(const[a,b]of[[-20,0],[-10,0],[1,0],[-14,-6],[-4,-6]])far(3,()=>E(a,-22+b,7,5,b?'#e6cf9a':'#cfae74'));R(15,-25,10,8,'#2c4450');R(25,-13,2,3,'#fff2b0');tire(-16,6.6);tire(18,6.6);return}
  }
  // dir 0=ล่างขวา 1=บนซ้าย 2=ล่างซ้าย 3=บนขวา
  function get(t,c,dir,st,v){const hk=S.era>3?'m':hatNow(),key=[t,c,dir,st,v%12,hk].join();let o=PC.get(key);if(o)return o;if(PC.size>1400)PC.clear();
    const a=mkCanvas(W,H),G=a.getContext('2d'),fl=dir===1||dir===2,k=dir===0||dir===2?1:-1;G.translate(CX,BY);if(fl)G.scale(-1,1);G.transform(1,.42*k,0,1,0,0);paint(G,t,c,st,v,k);
    const m=mkCanvas(W,H),M=m.getContext('2d');M.drawImage(a,0,0);M.globalCompositeOperation='source-in';M.fillStyle='#21140f';M.fillRect(0,0,W,H);
    o=mkCanvas(W,H);const O=o.getContext('2d'),s=LONG.has(t)?30:20;O.save();O.translate(CX,BY);O.transform(1,.42*(fl?-k:k),0,1,0,0);O.fillStyle='#0a101838';O.beginPath();O.ellipse(0,0,s,6,0,0,7);O.fill();O.restore();for(const[x,y]of[[-1,0],[1,0],[0,-1],[0,1]])O.drawImage(m,x,y);O.drawImage(a,0,0);PC.set(key,o);return o}
  const LONG=new Set(['bus','truck','oxcart','carriage','sedan']);
  return{get,draw:(g,x,y,t,c,dir,st,v,s=1)=>g.drawImage(get(t,c,dir,st,v),Math.round((x-CX/2*s)*2)/2,Math.round((y-BY/2*s)*2)/2,W/2*s,H/2*s),up:t=>({elephant:33,camel:27,camel2:24,bus:20,horse:20}[t]||18)}})();
// สัตว์ที่ใช้ขนของจะบรรทุกของและมีคนจูง
const PACK=new Set(['camel','camel2','yak','donkey']),rideKey=(t,kind)=>kind==='carry'&&PACK.has(t)?'pack'+t:t;
const dirOf=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?(dx>=0?0:1):dy>=0?2:3;
function pickRide(w){w.rd='';if(w.nm||w.kind==='soldier')return w;if(w.kind==='raid'){if(!w.ox&&S.era<4)w.rd='horse';else if(w.str&&S.era>3)w.rd='truck';return w}
  if(w.path&&w.path.some(k=>fld(k)))return w; // คันนาแคบ เดินเท้าและหาบของ
  w.rd=rideFor(w.kind);if(w.rd&&w.kind==='walk'){w.sp*=RSP[w.rd]||1;if(S.era>3)w.c=WARM[Math.random()*7|0]}else if(w.kind==='carry'){w.sp*=1+S.era*.06;if(w.rd==='truck')w.c=WARM[Math.random()*7|0]}return w}
function mover(g,px,py,o,st){
  if(o.path&&o.rd===undefined)pickRide(o);if(!o.rd||!RN[o.rd])return person(g,px,py,o.kind,o.c,st,o.v);
  const i=clampN(Math.floor(o.p),0,o.path.length-2),a=o.path[i],b=o.path[i+1]??a;RIDE.draw(g,px,py,rideKey(o.rd,o.kind),o.c,dirOf(b%N-a%N,(b/N|0)-(a/N|0)),st,o.v)}
// ขบวนเดินทางบนแผนที่เอเชีย ระหว่างเมืองของเราและตามถนน
function atlasTravel(g,X,Y,z,now){
  const E={};for(const k in S.rd||{})E[k]=1;for(const p of provs(S.civ))for(const q of landNb(p))if(S.own[q]===S.civ||S.nat[S.own[q]]&&S.nat[S.own[q]].tr)E[rdK(p,q)]=E[rdK(p,q)]||0;
  let n=0;for(const k in E){const[a,b]=k.split('-');if(!PROV[a]||!PROV[b])continue;const w=way(pll(a),pll(b),0),m=E[k]?2:1;for(let i=0;i<m;i++){const h=(a.charCodeAt(0)*7+b.charCodeAt(1)*3+i*5)%97/97,set=RSET[peopleOf(i?b:a).ride],sp=E[k]?1.6:1;let t=(now/(16000+w.len*700)*sp+h)%2;const back=t>1;if(back)t=2-t;const q=along(w,t),d=along(w,clampN(t+(back?-.02:.02),0,1)),x=X(q.x),y=Y(q.y);if(q.sea||x<-20||y<-20||x>innerWidth+20||y>innerHeight+20||++n>60)continue;
    const l=set[S.era*2+((h*100|0)%2)],r=l[(h*31|0)%l.length],dx=d.x-q.x,dy=d.y-q.y;RIDE.draw(g,x,y,rideKey(r,(h*100|0)%2?'carry':'walk'),WARM[(h*70|0)%7],dx>=0?dy>=0?0:3:dy>=0?2:1,(now/220|0)&1,(h*12|0),clampN(z*.42,.5,1))}}}
