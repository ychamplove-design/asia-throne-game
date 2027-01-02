// รอบเมืองไม่ใช่ขอบว่าง: ที่ดินต่อออกไป เห็นเมืองข้างๆ กดเข้าไปได้ และถนนเชื่อมเมืองที่ทำให้ทัพเดินเร็ว
const HX=768,HY=384,GO=72,GW=192;let RG=null,nearB={};
const OM=()=>phone()?[380,230]:[480,270];
const landNb=p=>{seaInit();return[...(LADJ[p]||[])]};
const pdist=(a,b)=>Math.hypot(PROV[a][1]-PROV[b][1],PROV[a][2]-PROV[b][2]);
// ทิศของเมืองข้างๆ ตรงกับแผนที่จริง ถ้าซ้อนกันจะขยับให้ห่าง
function nearSites(at){
  const[PX0,PY0]=OM(),L=[...ADJ[at]].sort((a,b)=>pdist(at,a)-pdist(at,b)).slice(0,8).map(p=>({p,a:Math.atan2(PROV[at][2]-PROV[p][2],(PROV[p][1]-PROV[at][1])||.01)})),gap=Math.min(.72,6.28/Math.max(1,L.length)*.86);
  for(let r=0;r<80;r++)for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){let d=L[i].a-L[j].a;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<gap){const k=(gap-Math.abs(d))/2*(d<0?-1:1);L[i].a+=k;L[j].a-=k}}
  const land=new Set(landNb(at));
  return L.map(({p,a})=>{const c=Math.cos(a),s=Math.sin(a),r=1/(Math.abs(c)+Math.abs(s)),k=r+.32,X=clampN(c*k*HX,-HX-PX0+130,HX+PX0-130),Y=clampN(HY+s*k*HY,-PY0+95,N*16+PY0-75);return{p,X,Y,bx:c*(r-.02)*HX,by:HY+s*(r-.02)*HY,x:(X/16+Y/8)/2,y:(Y/8-X/16)/2,land:land.has(p)}})}
function regionKey(){let h=0;for(let i=0;i<N;i++)for(const k of[i,(N-1)*N+i,i*N,i*N+N-1]){const t=S.T[k];h=(h*31+(t===1?1:t===4?2:t===5?3:0))|0}return[S.at,bioNow(),h,phone()?1:0].join()}
function regionGrid(R){
  // พื้นนอกเขตต่อจากช่องริมแผนที่ แม่น้ำ เขา และทะเลจึงไหลออกไปต่อกัน
  const side=[i=>[i,0],i=>[N-1,i],i=>[i,N-1],i=>[0,i]],thin=side.map(f=>{const o=new Uint8Array(N);let i=0;while(i<N){let j=i;const w=q=>{const[x,y]=f(q);return S.T[I(x,y)]===1};if(!w(i)){i++;continue}while(j<N&&w(j))j++;if(j-i>11){let deep=0;for(let q=i;q<j;q++){const[x,y]=f(q),dx=x===0?1:x===N-1?-1:0,dy=dx?0:y===0?1:-1;let d=0;while(d<6&&inMap(x+dx*d,y+dy*d)&&S.T[I(x+dx*d,y+dy*d)]===1)d++;deep+=d}if(deep/(j-i)<3.5)o.fill(1,i,j)}i=j}return o});
  const G=new Uint8Array(GW*GW),wood={tropic:.5,temperate:.55,steppe:.72,desert:.78}[bioNow()],base=bioNow()==='desert'&&S.T.filter(t=>t===5).length>N*N*.2?5:0;
  for(let j=0;j<GW;j++)for(let i=0;i<GW;i++){const x=i-GO,y=j-GO;if(inMap(x,y)){G[j*GW+i]=S.T[I(x,y)];continue}
    const d=Math.max(-x,-y,x-N+1,y-N+1),wob=(vn(x/9+200,y/9+200)-.5)*Math.min(d,26)*1.1,ox=x<0||x>=N,oy=y<0||y>=N;let ex=clampN(x,0,N-1),ey=clampN(y,0,N-1),sd=-1,q=0;
    if(ox&&!oy){ey=clampN(Math.round(y+wob),0,N-1);sd=x<0?3:1;q=ey}else if(oy&&!ox){ex=clampN(Math.round(x+wob),0,N-1);sd=y<0?0:2;q=ex}
    let t=S.T[I(ex,ey)];if(t===1&&sd>=0&&thin[sd][q]&&d>1)t=0;if(t===4&&d>5+vn(x/5,y/5)*16)t=0;if(t===5&&base!==5&&d>4)t=0;
    if(t!==1&&t!==4&&d>1){const f=vn(x/6+50,y/6+50),m=vn(x/11+90,y/11+10);t=f>wood?2:m>.8&&d>6?4:t===2?0:t===3?(d<9?3:0):base||t}
    for(const s of R.sites){const r=Math.hypot(x-s.x,y-s.y);if(r<7.5&&(t!==0||r<6.5))t=0;if(t===2||t===4){const ax=s.bx,ay=s.by*2,bx=s.X,by=s.Y*2,px=(x-y)*16,py=(x+y)*16,L=(bx-ax)**2+(by-ay)**2,k=clampN(((px-ax)*(bx-ax)+(py-ay)*(by-ay))/(L||1),0,1);if(Math.hypot(px-ax-(bx-ax)*k,py-ay-(by-ay)*k)<34)t=0}}
    G[j*GW+i]=t}
  const D=new Uint8Array(GW*GW).fill(9),Q=[];for(let k=0;k<GW*GW;k++)if(G[k]!==1){D[k]=0;Q.push(k)}for(let h=0;h<Q.length;h++){const k=Q[h],x=k%GW,y=k/GW|0;for(const[a,b]of D4){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<GW&&v<GW&&D[v*GW+u]>D[k]+1){D[v*GW+u]=D[k]+1;Q.push(v*GW+u)}}}
  R.G=G;R.D=D}
function regionBake(){
  const key=regionKey();if(!RG||RG.key!==key){const[PX0,PY0]=OM(),w=(HX+PX0)*2,h=N*16+PY0*2,c=RG&&RG.c.width===w&&RG.c.height===h?RG.c:mkCanvas(w,h);RG={key,c,PX0,PY0,w,h,row:0,g:c.getContext('2d'),sites:nearSites(S.at),bio:bioNow()};RG.g.fillStyle=LANDC[RG.bio][0][0];RG.g.fillRect(0,0,w,h);regionGrid(RG)}
  const R=RG;if(R.row>=R.h){if(!R.done)regionTrees(R);return R}
  const t0=performance.now();while(R.row<R.h&&performance.now()-t0<14){const y1=Math.min(R.h,R.row+8),at=(x,y)=>clampN(y+GO,0,GW-1)*GW+clampN(x+GO,0,GW-1);
    CART.wild(R.g,R.bio,(-HX-R.PX0)*2,(R.row-R.PY0)*2,(HX+R.PX0)*2,(y1-R.PY0)*2,0,R.row,(x,y)=>R.G[at(x,y)],(x,y)=>R.D[at(x,y)]);R.row=y1}
  return R}
function regionTrees(R){
  R.done=1;const g=R.g,L=[],ty=TREES[R.bio];g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  for(let j=0;j<GW;j++)for(let i=0;i<GW;i++){const x=i-GO,y=j-GO,t=R.G[j*GW+i];if(inMap(x,y)||(t!==2&&t!==4))continue;if(x>=0&&y>=0&&Math.min(x<N?99:x-N,y<N?99:y-N)<3)continue;const px=(x-y)*16+HX+R.PX0,py=(x+y)*8+R.PY0;if(px<-40||py<-20||px>R.w+40||py>R.h+60)continue;const r=h2(x+300,y+300);
    if(t===2)L.push([x+y,ty[r%5]+(r/5|0)%3,px,py]);else if(r%3===0)L.push([x+y,'hill'+(r/3%3|0),px,py])}
  for(const[,n,px,py]of L.sort((a,b)=>a[0]-b[0])){const s=SP(n,styleNow(),S.era);if(s)g.drawImage(s.c,Math.round(px)-s.ax,Math.round(py)-s.ay,s.w,s.h)}
  for(const[x0,y0,x1,y1]of[[0,0,120,0],[R.w,0,R.w-120,0],[0,0,0,90],[0,R.h,0,R.h-90]]){const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'#14231fe6');q.addColorStop(1,'#14231f00');g.fillStyle=q;g.fillRect(0,0,R.w,R.h)}}
// ---------- วาดเมืองข้างๆ ----------
const RING=[[-3,1],[5,1],[1,5],[1,-3],[-3,-2],[5,4],[4,-3],[-2,5],[-5,3],[7,-1],[-1,-5],[3,7]];
const nearN=p=>{const n=S.own[p];if(S.pb[p]&&S.pb[p].dead)return 0;if(n===S.civ)return S.towns[p]?clampN(Math.round(popT(S.towns[p])/22),3,12):3;const o=S.nat[n];return clampN(Math.round(2+Math.sqrt((o?o.pow:8)/Math.max(1,provs(n).length))*1.1),3,12)};
const styOf=p=>{const n=S.own[p],o=NAT[PROV[p][3]]||{};return n===S.civ?o.style||NAT[S.civ].style:(NAT[n]||{}).style||o.style||({tropic:'sea',desert:'islam',steppe:'steppe'}[LANDF[p][1]]||'east')};
function drawRegion(now,still){
  const R=regionBake(),x0=Math.round(-HX-R.PX0-cam.x),y0=Math.round(-R.PY0-cam.y);g.drawImage(R.c,x0,y0);
  if(!R.done)return;const X=x=>x-cam.x,Y=y=>y-cam.y;g.lineCap=g.lineJoin='round';
  for(const s of R.sites){if(!s.land)continue;const rd=roadOn(S.at,s.p),mx=(s.bx+s.X)/2+(s.Y-s.by)*.16,my=(s.by+s.Y)/2-(s.X-s.bx)*.05,ln=(w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(X(s.bx),Y(s.by));g.quadraticCurveTo(X(mx),Y(my),X(s.X),Y(s.Y+14));g.stroke()};
    if(rd){ln(11,'#7a5d3ccc');ln(8.5,'#c9a674');ln(3,'#d9bb8c');const k=s.p.charCodeAt(0);for(let i=0;i<(still?0:3);i++){let t=(now/26000+i/3+k*.13)%1;if((i+k)%2)t=1-t;const u=1-t,px=u*u*s.bx+2*u*t*mx+t*t*s.X,py=u*u*s.by+2*u*t*my+t*t*(s.Y+14),dx=((i+k)%2?-1:1)*(2*u*(mx-s.bx)+2*t*(s.X-mx)),dy=((i+k)%2?-1:1)*(2*u*(my-s.by)+2*t*(s.Y+14-my)),set=RSET[peopleOf(i===2?s.p:S.at).ride],r=i===1?set[S.era*2+1][0]:set[S.era*2][(k+i)%set[S.era*2].length];RIDE.draw(g,X(px),Y(py)-3,rideKey(r,i===1?'carry':'walk'),CL[(i+k)%CL.length],dx>=0?dy>=0?0:3:dy>=0?2:1,(frame>>3)&1,(i*3+k)%12)}}
    else{g.setLineDash([5,7]);ln(2.5,'#8f7145a0');g.setLineDash([])}}
  for(const s of R.sites){if(X(s.X)<-170||Y(s.Y)<-120||X(s.X)>CW+170||Y(s.Y)>CH+150)continue;const n=nearN(s.p),st=styOf(s.p),L=n?[[4,'palace',-2,-2]]:[];for(let i=0;i<n;i++){const[a,b]=RING[i];L.push([a+b-2,'house',a-2,b-2])}if(!(S.own[s.p]===S.civ&&!S.towns[s.p])){if(n>6)L.push([10,'temple',5,-5])}else L.shift();
    metroDraw(s,X,Y);for(const[,q,a,b]of L.sort((u,v)=>u[0]-v[0])){HLK=lookOf(s.p);const e=SP(q,st,S.era);HLK='';if(e)g.drawImage(e.c,Math.round(X(s.X+(a-b)*16))-e.ax,Math.round(Y(s.Y+(a+b)*8))-e.ay,e.w,e.h)}}
  g.fillStyle=tool?'#14231f78':'#14231f12';g.fillRect(0,0,CW,CH)}
function drawEdge(){if(!tool)return;const p=[[0,0],[HX,HY],[0,HY*2],[-HX,HY]];g.setLineDash([7,6]);g.lineWidth=1.5;g.strokeStyle='#ffe7a0';g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x-cam.x,y-cam.y));g.closePath();g.stroke();g.setLineDash([])}
function nearLabels(){
  const box=$('near'),hide=!RG||!RG.done||tool||S.council||panel||S.battle||!$('modal').hidden;box.hidden=!!hide;if(hide)return;
  const ids=RG.sites.map(s=>s.p);for(const p in nearB)if(!ids.includes(p)){nearB[p].remove();delete nearB[p]}
  for(const s of RG.sites){let e=nearB[s.p];if(!e){e=nearB[s.p]=document.createElement('button');e.append(document.createElement('i'),document.createElement('b'),document.createElement('small'));e.onclick=()=>openNear(s.p);box.append(e)}
    const own=S.own[s.p],o=S.nat[own],dead=S.pb[s.p]&&S.pb[s.p].dead,t=dead?'ร้าง':own===S.civ?(S.towns[s.p]?'เข้าเมือง':'สร้างเมืองได้'):o&&o.war?`${NAT[own].n} · รบอยู่`:NAT[own].n,k=own+t;
    if(e._k!==k){e._k=k;e.children[0].style.background=NAT[own].col;e.children[1].textContent=PROV[s.p][0];e.children[2].textContent=t;e.className=own===S.civ?'mine':o&&o.war?'war':''}
    const x=(s.X-cam.x)*Z,up=(s.Y-cam.y-58)*Z,low=innerHeight<400,lim=low?(x<250?155:90):phone()?(x<200?205:140):x<450?265:x>innerWidth-240?245:150,y=up<lim?low?lim:Math.max(lim,(s.Y-cam.y+62)*Z+40):up;e.hidden=x<40||x>innerWidth-40||(s.Y-cam.y+60)*Z<50||y>innerHeight-(low?38:phone()?50:110);e.style.left=x+'px';e.style.top=y+'px'}}
function nearTap(e){if(!RG||tool)return;const x=e.clientX/Z+cam.x,y=e.clientY/Z+cam.y,s=RG.sites.map(s=>[Math.hypot(s.X-x,(s.Y-y)*1.5),s.p]).sort((a,b)=>a[0]-b[0])[0];if(s&&s[0]<100)openNear(s[1]);else if(!pickIn(x,y))note('ตรงนี้อยู่นอกเขตเมือง แตะเมืองข้างๆ เพื่อไปที่นั่น')}
const pickIn=(wx,wy)=>inMap(Math.floor((wx/16+wy/8)/2),Math.floor((wy/8-wx/16)/2));
function openNear(p){wsel=p;MT.seg=null;MT.sel=null;openPanel('near')}
function pNear(){return wsel?`<div class="nearc">${provCard()}<p class="d">${folkLine(wsel)}</p><div class="acts">${btn('seemap','ดูบนแผนที่เอเชีย')}</div></div>`:''}
// ---------- ถนนเชื่อมเมือง ----------
const rdK=(a,b)=>[a,b].sort().join('-'),roadOn=(a,b)=>!!(S.rd&&S.rd[rdK(a,b)]),pact=n=>n===S.civ||!!(S.nat[n]&&!S.nat[n].war&&(S.nat[n].tr||S.nat[n].ally));
const roadCost=(a,b)=>({m:Math.round((90+pdist(a,b)*32)*(1+S.era*.6)*hm('cost')),w:30});
const roadsN=()=>Object.keys(S.rd||{}).filter(k=>k.split('-').some(p=>S.own[p]===S.civ)).length;
// เมืองที่มีถนนของเราต่อเนื่องถึงเมืองหลวง
function roadNet(){const H=new Set([S.home]),Q=[S.home];if(S.rd)for(const p of Q)for(const k in S.rd){const[a,b]=k.split('-'),q=a===p?b:b===p?a:null;if(q&&!H.has(q)&&S.own[q]===S.civ){H.add(q);Q.push(q)}}return H}
const canRoad=(a,b)=>landNb(a).includes(b)&&(S.own[a]===S.civ||S.own[b]===S.civ)&&pact(S.own[a])&&pact(S.own[b]);
function roadCard(p){
  const L=landNb(p).filter(q=>S.own[q]===S.civ||S.own[p]===S.civ);if(!L.length)return'';
  const row=q=>{const on=roadOn(p,q),c=roadCost(p,q),ok=canRoad(p,q);return on?act(`rdx:${p}:${q}`,`มีถนนไป${PROV[q][0]}แล้ว`,rdAsk===rdK(p,q)?'แตะอีกครั้งเพื่อรื้อ':'แตะเพื่อรื้อถนน',0,rdAsk===rdK(p,q)?'bad':''):ok?act(`road:${p}:${q}`,`สร้างถนนไป${PROV[q][0]}`,`${c.m} เงิน ${c.w} ไม้`,S.money<c.m||S.wood<c.w,'go'):''},B0=L.map(row).join('');
  const shut=L.some(q=>!canRoad(p,q)&&!roadOn(p,q));
  return`<h3>ถนนเชื่อมเมือง</h3>${B0?`<div class="grid2">${B0}</div>`:''}<p class="d">${shut?'ชาติอื่นต้องค้าขายหรือเป็นพันธมิตรกับเราก่อน จึงสร้างถนนเข้าแดนเขาได้ · ':''}ทัพเดินบนถนนเร็วขึ้นเกือบเท่าตัว เมืองที่ถนนถึงเมืองหลวงเก็บภาษีได้เพิ่ม 10% แต่ศัตรูก็ใช้ถนนเดียวกันบุกมาได้</p>`}
let rdAsk=null;
Object.assign(PA,{seemap:()=>{const p=wsel;MT.x=tx(PROV[p][1]);MT.y=tyy(PROV[p][2]);panel=null;openPanel('map');wsel=p},
 road:(a,b)=>{const c=roadCost(a,b);if(!canRoad(a,b)||roadOn(a,b)||S.money<c.m||S.wood<c.w)return;pay(c.m);S.wood-=c.w;(S.rd=S.rd||{})[rdK(a,b)]=1;sfx('build');news(`สร้างถนน ${PROV[a][0]} ถึง${PROV[b][0]} เสร็จแล้ว`,'good');save()},
 rdx:(a,b)=>{const k=rdK(a,b);if(!roadOn(a,b))return;if(rdAsk!==k){rdAsk=k;return}rdAsk=null;delete S.rd[k];sfx('crumble');note(`รื้อถนน ${PROV[a][0]} ถึง${PROV[b][0]}แล้ว`);save()}});
// ---------- เส้นทางและความเร็วทัพ ----------
const landW=p=>{const n=S.own[p];return n===S.civ?1:pact(n)?1.3:1.9},ROADW=.55;
function marchRoute(from,to){
  const C={[from]:0},F={},done=new Set();seaInit();
  for(;;){let u=null;for(const p in C)if(!done.has(p)&&(u===null||C[p]<C[u]))u=p;if(u===null||u===to)break;done.add(u);for(const q of LADJ[u]){const c=C[u]+pdist(u,q)*(roadOn(u,q)?ROADW:(landW(u)+landW(q))/2);if(!(C[q]<=c)){C[q]=c;F[q]=u}}}
  if(C[to]===undefined)return null;const via=[to];while(via[0]!==from)via.unshift(F[via[0]]);return via}
const legW=(a,b)=>roadOn(a,b)?[ROADW,ROADW]:[landW(a),landW(b)];
// คืนแผนเดินทัพ: via เมืองที่ผ่าน, lw ความช้าของแต่ละช่วง, dur วินาที
function march(to,fx,sea){
  const sp=1+M('speed'),s=fx||pll(S.home),d0=Math.hypot(s[0]-PROV[to][1],s[1]-PROV[to][2]),via=sea?null:marchRoute(fx?nearProv(fx[0],fx[1]):S.home,to);
  if(!via)return{dur:Math.max(fx?12:25,((fx?12:30)+d0*3)/sp),rd:0,far:0};
  if(via.length<2)return{dur:Math.max(10,(10+d0*6)/sp),rd:0,far:0};
  const lw=[];let c=0,d=0,rd=0,far=0;for(let i=1;i<via.length;i++){const a=via[i-1],b=via[i],l=i===1?Math.hypot(s[0]-PROV[b][1],s[1]-PROV[b][2]):pdist(a,b),w=legW(a,b);lw.push(w);c+=l*(w[0]+w[1])/2;d+=l;if(roadOn(a,b))rd++;else if(w[0]>1||w[1]>1)far++}
  return{via,lw,wf:clampN(c/(d||1),ROADW,1.9),rd,far,legs:lw.length,dur:Math.max(fx?10:16,(12+6*Math.min(c,12)+3*Math.max(0,c-12))/sp)}}
const setMarch=(o,m)=>{for(const k of['via','lw','wf'])if(m[k])o[k]=m[k];else delete o[k];o.dur=m.dur;return o};
const VWAY={};
function viaWay(o){const s=o.fx||pll(S.home),key=s+'|'+o.via+'|'+o.lw;if(VWAY[key])return VWAY[key];const p=[];let C=0;
  for(let i=1;i<o.via.length;i++){const g0=way(i===1?s:pll(o.via[i-1]),pll(o.via[i]),0),w=o.lw[i-1]||[1,1];g0.forEach((q,j)=>{if(!j){if(!p.length)p.push([q[0],q[1],q[2],0]);return}C+=(q[3]-g0[j-1][3])*(q[3]<g0.len/2?w[0]:w[1]);p.push([q[0],q[1],q[2],C])})}
  p.len=C||.001;return VWAY[key]=p}
function marchTx(p){if(bySea(p))return'';const m=march(p);return`<p class="d">เดินทัพราว <b>${Math.round(m.dur)} วินาที</b>${m.legs?` · ${m.rd?`ใช้ถนน ${m.rd} จาก ${m.legs} ช่วง`:'ไม่มีถนน'}${m.far?` · <span class="r">ผ่านแดนคนอื่น ${m.far} ช่วง เดินช้าลง</span>`:''}`:''}</p>`}
function atlasRoads(g,X,Y,z){if(!S.rd)return;g.lineCap=g.lineJoin='round';for(const k in S.rd){const[a,b]=k.split('-');if(!PROV[a]||!PROV[b])continue;const p=way(pll(a),pll(b),0);for(const[w,c]of[[4.5,'#4a3420c0'],[2.4,'#e8c48a']]){g.lineWidth=w*clampN(z/1.6,.7,1.4);g.strokeStyle=c;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](X(q[0]),Y(q[1])));g.stroke()}}}
// ศัตรูที่มีถนนต่อกับเราบุกได้แรงขึ้น
const foeRoad=n=>Object.keys(S.rd||{}).some(k=>{const[a,b]=k.split('-').map(p=>S.own[p]);return a===S.civ&&b===n||b===S.civ&&a===n});
function fixRoads(){if(!S.rd||typeof S.rd!=='object'||Array.isArray(S.rd))S.rd={};for(const k in S.rd)if(!k.split('-').every(p=>Object.hasOwn(PROV,p))||k.split('-').length!==2)delete S.rd[k];for(const o of S.ops||[])if(o.via&&!(Array.isArray(o.via)&&o.via.length>1&&o.via.every(p=>Object.hasOwn(PROV,p))&&Array.isArray(o.lw)&&o.lw.length===o.via.length-1)){delete o.via;delete o.lw}}
