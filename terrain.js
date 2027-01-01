// ภูมิประเทศของแต่ละดินแดน: ผังพื้นคนละแบบตามสถานที่จริง ดินแดนเดิมได้ผังเดิมทุกครั้ง
// ค่าช่อง: 0 ที่โล่ง 1 น้ำ 2 ป่า 3 ดินชุ่ม 4 เขา 5 ทราย
const LFEAT={beng:'delta',pegu:'delta',basra:'delta',guang:'delta',palem:'delta',thang:'delta',angk:'lake',baik:'lake',lanka:'lake',madu:'lake',punj:'five',mun:'fork',kaif:'fork',delhi:'fork',bagh:'five',hugu:'lake',
 kyu:'isle',sula:'isle',linan:'bay',kama:'bay',oris:'bay',kediri:'volcano',sunda:'volcano',luzon:'volcano',kyo:'basin',sich:'basin',dali:'basin',lhasa:'snow',amdo:'snow',ngari:'snow',altai:'snow',kash:'snow',cairo:'narrow',urge:'narrow',sama:'narrow',bagan:'bend',lavo:'bend',volga:'bend',xing:'bend'};
const SNOWY=new Set(['lhasa','amdo','ngari','altai','kash','iran','rum','kaeg']);
const LTXT={r:['ลุ่มแม่น้ำ','ดินดี น้ำถึงง่าย ที่กว้าง แต่ริมน้ำท่วมได้'],delta:['ปากแม่น้ำหลายสาย','ปลูกข้าวได้แทบทุกที่ แต่น้ำตัดที่ดินเป็นแปลง ต้องสร้างสะพาน'],lake:['ริมทะเลสาบ','น้ำเยอะมาก ที่ดินเหลือฝั่งเดียว'],five:['แม่น้ำหลายสายขนานกัน','ทำนาได้หลายแถบ แต่ต้องข้ามน้ำไปมา'],fork:['แม่น้ำสองสายมาพบกัน','น้ำกั้นศัตรูได้สองด้าน'],narrow:['แม่น้ำกลางที่แล้ง','เขียวแค่แถบริมน้ำ ไกลออกไปต้องขุดคลอง'],bend:['คุ้งแม่น้ำ','แม่น้ำโอบเมืองไว้เกือบรอบ'],
 c:['ชายฝั่ง','ทะเลด้านเดียว มีหาดทราย สร้างท่าเรือง่าย'],bay:['อ่าว','ทะเลเว้าเข้ามาถึงใกล้เมือง ที่ดินเป็นรูปเกือกม้า'],isle:['เกาะ','ทะเลขนาบสองด้าน ที่ดินแคบ'],m:['หุบเขา','ที่ราบแคบระหว่างเขา ทำเหมืองง่าย'],basin:['แอ่งกลางเขา','เขาล้อมรอบ เข้าออกได้ไม่กี่ทาง'],volcano:['เชิงภูเขาไฟ','ดินดำทำนาดี แต่เขากินที่ไปมุมใหญ่'],snow:['ที่สูงใต้ยอดเขาหิมะ','ที่โล่งข้างเขาสูง น้ำมาจากหิมะละลาย ป่าน้อย'],
 j:['ป่าทึบ','ป่าเกือบทั้งแผนที่ ได้ไม้มาก สร้างทับป่าได้เลย'],p:['ที่ราบโล่ง','ที่กว้างที่สุด เลี้ยงสัตว์ดี แต่ไม้และน้ำน้อย'],d:['โอเอซิส','น้ำมีแค่บึงเดียว ที่เหลือเป็นทราย ต้องขุดคลองและบาราย']};
const landKey=p=>LFEAT[p]&&(LANDF[p][0]!=='j')?LFEAT[p]:LANDF[p][0],landTxt=p=>LTXT[landKey(p)];
function genLand(p,rnd0){
  const [kd,bio]=LANDF[p],ft=LFEAT[p]||'',rs=PROV[p][4];let h=7;for(const c of p)h=(h*31+c.charCodeAt(0))>>>0;if(rnd0!==undefined)h=(h+Math.floor(rnd0*1e6))>>>0;
  const hs=(a,b)=>{let q=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^h;q=Math.imul(q^q>>>13,1274126177);return((q^q>>>16)>>>0)/4294967296},
    nz=(x,y,s,o=0)=>{x=x/s+o*17+90;y=y/s+o*31+90;const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hs(a,b)*(1-u)+hs(a+1,b)*u)*(1-v)+(hs(a,b+1)*(1-u)+hs(a+1,b+1)*u)*v-.5};
  const ori=rnd0!==undefined?[0,1,3][h%3]:h%4,mir=(h>>4)&1?-1:1,sg=(h>>6)%7,T=[];
  const ell=(u,v,a,b,r,q,n=.5)=>Math.hypot((u-a)/r,(v-b)/q)+n*nz(u,v,5,3);
  const wood={tropic:.12,temperate:.14,steppe:.3,desert:.3}[bio]-(kd==='j'?.38:0)-(rs==='wood'?.12:0)+(kd==='p'?.03:0)-(ft==='volcano'?.1:0),low=(kd==='d'||ft==='narrow'?2:kd==='m'?2:4)+(rs==='food'?2:0);
  const cell=(x,y)=>{const X=x-26,Y=y-24;let[u,v]=[[X,Y],[Y,X],[-X,Y],[-Y,X]][ori];v*=mir;const wv=Math.sin(v*.17+sg)*2.4+nz(u,v,9)*3,far=Math.hypot(u,v);let W=99,H=99;const w=d=>{W=Math.min(W,d)},hl=d=>{H=Math.min(H,d)};
    if(kd==='r'){const main=ft==='narrow'?1.5:ft==='five'?1:1.7;
      if(ft==='bend'){const R=Math.hypot(u-1,v*.95);if(u<9)w(Math.abs(R-14-nz(u,v,8)*3)-1.6);else w(Math.abs(Math.abs(v)-13.3-Math.sin(u*.3)*1.5)-1.6)}
      else w(Math.abs(u+12+wv)-main);
      if(ft==='delta'){w(Math.abs(v-12-Math.sin(u*.25+sg)*1.8)-1.1+(u<-12?9:0));w(Math.abs(u-13-Math.sin(v*.2)*2)-1.1+(v<-3?0:0));w(Math.abs(v+14+Math.sin(u*.2)*1.5)-1+(u<-12?9:0));w((ell(u,v,-20,17,7,6)-1)*5)}
      if(ft==='five'){w(Math.abs(u-12-wv*.6)-.9);w(Math.abs(u-19-wv*.7)-.9);w(Math.abs(u+20+wv*.6)-.9)}
      if(ft==='fork')w(Math.abs(v+12+Math.sin(u*.22+sg)*2)-1.3+(u<-12?9:0));
      if(ft==='lake')w((ell(u,v,-21,3,11,17,.35)-1)*8);
      if(!ft)w((ell(u,v,17,-14,4,3)-1)*4)}
    else if(kd==='c'){if(ft==='bay'){const in0=Math.max(0,1-Math.abs(v-13)/9)*22;w(u+15-in0*.95-nz(u,v,7)*4)}else w(u+11-nz(u,v,8)*7-Math.sin(v*.2+sg)*2);if(ft==='isle')w(-(u-14-nz(u,v,7,2)*6));
      if(W<-4&&ell(u,v,-20,-9,3.6,3)<1)W=2;if(ft!=='isle')w(Math.abs(v+11+Math.sin(u*.3+sg)*1.7)-.8)}
    else if(kd==='m'){w(Math.abs(u+10+wv*.6)-(ft==='snow'?.6:.9));
      if(ft==='basin')hl(17-far-nz(u,v,7)*8+(Math.abs(v-u*.3)<4&&u>0?12:0));else if(ft==='volcano'){hl((ell(u,v,15,-13,11,11,.25)-1)*8);hl(u<-15?-(u+15)*0+(-16-u<0?3:-2)+nz(u,v,5)*6:9)}else{hl(13-u-nz(u,v,6)*9);hl(u+15+nz(u,v,6)*7)}}
    else if(kd==='j'){w(Math.abs(u+11+wv)-.9);if(ft==='lake'){w((ell(u,v,-17,-8,8,8)-1)*6);w((ell(u,v,13,13,5,4)-1)*4)}else w((ell(u,v,14,11,3.5,3)-1)*4)}
    else if(kd==='p'){w((ell(u,v,-14,6,5,4)-1)*4);if(ft==='lake'){w((ell(u,v,13,-13,5,4)-1)*4);w((ell(u,v,-12,-14,4,5)-1)*4)}else w(Math.abs(v-17-Math.sin(u*.2+sg)*2)-.7)}
    else{w((ell(u,v,-12,1,5,6)-1)*5);hl((ell(u,v,15,13,7,6)-1)*6)}
    if(kd!=='m'||ft==='volcano')hl((ell(u,v,17,ft==='volcano'?15:rs==='iron'||rs==='gold'?-8:-15,rs==='iron'||rs==='gold'?8:5,rs==='iron'||rs==='gold'?10:5)-1)*6);
    if(Math.abs(X-.5)<=6.5&&Y>=-7&&Y<=7&&W>-3)return 0;
    if(W<=0)return 1;if(H<=0)return 4;
    if(kd==='c'&&W<=2.6)return 5;const f=nz(u,v,5.5,1)+nz(u,v,2.6,4)*.35;
    if(kd==='d'){if(W<=4&&f>.02)return 2;if(W<=3)return 3;if(f>.27)return 2;return nz(u,v,8,6)>-.12?5:0}
    if(kd==='j'&&far<9.5+nz(u,v,4)*5)return W<=low?3:0;
    if(f>wood&&W>1)return 2;if(W<=low+nz(u,v,4,7)*2)return 3;if(ft==='narrow'&&nz(u,v,7,6)>-.05)return 5;
    if((x>44||y>45||x<2||y<2)&&f>wood-.22)return 2;return 0};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)T.push(cell(x,y));return T}
// วางเมืองเริ่มต้น แล้วหาที่ทำนาใกล้น้ำที่สุดและลากถนนไปถึง
function newMapFor(){
  const p=S.at||S.home,T=genLand(p,atHome()?Math.random():undefined),z=()=>Array(N*N).fill(0);
  Object.assign(S,{T,G:z(),Z:z(),P:z(),b:[],walk:[],homeless:0,undo:null,dryNow:false,lv:1});net={};sel=null;
  put('palace',24,21).stock=160;for(let x=20;x<=31;x++)S.G[I(x,25)]=1;for(let y=20;y<=30;y++)S.G[I(23,y)]=1;
  [[24,26],[26,26],[28,26]].forEach(([x,y])=>put('house',x,y).pop=8);
  const herd=bioNow()==='steppe',busy=new Uint8Array(N*N);for(const b of S.b)for(const k of cells(b))busy[k]=1;
  const from=new Int32Array(N*N).fill(-2),q=[];S.G.forEach((g,k)=>{if(g===1){from[k]=-1;q.push(k)}});
  const free=(a,b)=>inMap(a,b)&&!busy[I(a,b)]&&S.G[I(a,b)]===0&&[0,2,3,5].includes(T[I(a,b)]);
  const wet=(a,b,r)=>{for(let i=-r;i<3+r;i++)for(let j=-r;j<3+r;j++)if(inMap(a+i,b+j)&&T[I(a+i,b+j)]===1)return true;return false};
  const site=(a,b)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(!free(a+i,b+j)||(herd&&T[I(a+i,b+j)]===2))return false;return herd?a<21||b<17||a>30:wet(a,b,2)&&!wet(a,b,1)};
  for(let h=0;h<q.length;h++){const k=q[h],x=k%N,y=k/N|0;
    for(const[a,b]of[[x-3,y-1],[x-3,y-2],[x-3,y],[x+1,y-1],[x+1,y],[x+1,y-2],[x-1,y-3],[x,y-3],[x-2,y-3],[x-1,y+1],[x,y+1],[x-2,y+1]])if(site(a,b)){const way=[];for(let c=k;from[c]!==-1;c=from[c])way.push(c);if(way.some(c=>c%N>=a&&c%N<a+3&&(c/N|0)>=b&&(c/N|0)<b+3))continue;
      for(const c of way){S.G[c]=1;if(T[c]===2)T[c]=0}put(herd?'herd':'farm',a,b);dirty=true;return}
    for(const[a,b]of D4)if(free(x+a,y+b)&&from[I(x+a,y+b)]===-2){from[I(x+a,y+b)]=k;q.push(I(x+a,y+b))}}
  dirty=true}
// ภูเขาใหญ่: หาที่ว่าง 3x3 ในแนวเขา ไม่บังเมืองที่อยู่ข้างหลัง
let MTN=[],MTU=[];
function findPeaks(){
  MTN=[];MTU=new Uint8Array(N*N);const p=S.at||S.home,snow=SNOWY.has(p),hi=(x,y)=>{if(!inMap(x,y))return true;const k=I(x,y);return S.T[k]===4&&!S.G[k]&&!net.occ[k]};
  const take=(x,y,n,name)=>{MTN.push([x,y,n,name]);for(let i=0;i<n;i++)for(let j=0;j<n;j++)MTU[I(x+i,y+j)]=1},ok=(x,y,n,bk)=>{for(let i=-bk;i<n;i++)for(let j=-bk;j<n;j++){if(!hi(x+i,y+j))return false;if(i>=0&&j>=0&&(!inMap(x+i,y+j)||MTU[I(x+i,y+j)]))return false}return true};
  if(LFEAT[p]==='volcano'&&S.lv){let b=null,bs=-1;for(let x=0;x<N-6;x++)for(let y=0;y<N-6;y++)if(ok(x,y,6,0)){let c=0;for(let i=-3;i<9;i++)for(let j=-3;j<9;j++)c+=hi(x+i,y+j)?1:0;if(c>bs){bs=c;b=[x,y]}}if(b)take(...b,6,'volcano')}
  for(let s=0;s<2;s++)for(let y=0;y<N-2;y++)for(let x=0;x<N-2;x++)if((s||h2(x,y)%3===0)&&ok(x,y,3,2))take(x,y,3,(snow?'snow':bioNow()==='desert'?'dryp':'peak')+h2(x,y)%3);
}
// เมืองทอง: เขามีสายแร่สีทอง เหมืองเปลี่ยนเป็นเหมืองทอง
const goldTown=()=>typeof S!=='undefined'&&!!S&&resOf(S.at||S.home)==='gold',ROCKY=/^(hill|peak|dryp|snow|volcano)/,GILT={};
let MINE0=null;
function mineLook(){MINE0=MINE0||{n:B.mine.n,d:B.mine.d};Object.assign(B.mine,goldTown()?{n:'เหมืองทอง',d:'วางใกล้เนินที่มีสายแร่ทอง ได้ทั้งเงินและเหล็ก แต่บ้านใกล้ๆ จะป่วย'}:MINE0)}
const mineGold=(eff=1)=>eff*.35*(1+S.era*.3)*ROUND,mineIron=(eff=1)=>eff*.14*resB('mine')*(1+M('iron'))*ROUND;
// ย้อมหินตามแนวสายแร่ เก็บจุดไว้ทำประกาย
function gilt(n){
  if(GILT[n])return GILT[n];const s=SPR[n],w=s.c.width,h=s.c.height,c=mkCanvas(w,h),q=c.getContext('2d'),pts=[];q.drawImage(s.c,0,0);const im=q.getImageData(0,0,w,h),d=im.data,sd=n.charCodeAt(n.length-1)*7,big=n.startsWith('hill')?1:1.9;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,r=d[i],gr=d[i+1],b=d[i+2];if(d[i+3]<250||r<70||gr>r+3||r-b>75||(r>222&&b>205))continue;
    const a=x+Math.sin(y/(7*big)+sd)*5*big,v=Math.abs(((a*.55+y*.9+sd)/(17*big))%1-.5)*17*big,v2=Math.abs(((a*.8-y*.5+sd*3)/(29*big))%1-.5)*29*big,gap=Math.sin(x*.13/big+y*.09/big+sd)>-.35;
    if(gap&&(v<1.5*big||v2<1.1*big)){const k=(r+gr+b)/480,e=v<.6*big||v2<.4*big;d[i]=Math.min(255,(e?255:226)*k+14);d[i+1]=Math.min(255,(e?208:160)*k+8);d[i+2]=Math.min(255,(e?84:44)*k);if(e&&(x*3+y*7)%23===0)pts.push([x,y])}}
  q.putImageData(im,0,0);return GILT[n]={...s,c,pts}}
function glint(n,x,y,now){const s=GILT[n];if(!s||!s.pts.length)return;const t=now/1500+h2(x,y)*.37,z=Math.floor(t),f=Math.sin((t-z)*Math.PI),[px,py]=scr(x,y);if(f<.25||px<-100||py<-20||px>CW+100||py>CH+120)return;
  const p=s.pts[(z*31+h2(x,y)*7)%s.pts.length],k=s.w/s.c.width,X=Math.round(px)-s.ax+p[0]*k,Y=Math.round(py)-s.ay+p[1]*k,l=2.6*f;g.fillStyle=`rgba(255,246,196,${f})`;g.fillRect(X-l,Y-.4,l*2,.8);g.fillRect(X-.4,Y-l,.8,l*2)}
const MCOL={0:'#8fae58',1:'#3b86a4',2:'#3f6b36',3:'#6f9f50',4:'#a39a86',5:'#e2cb93'},MBIO={steppe:{0:'#b7af68',3:'#9aa95f'},desert:{0:'#d8bf86',2:'#66803f',3:'#9aad62'},temperate:{0:'#98ab69'}},MINI={};
function miniLand(p){
  const own=p===S.at,t=S.towns[p],T=own?S.T:t?t.T:null,key=T?null:p;if(key&&MINI[key])return MINI[key];const L=T||genLand(p),c=mkCanvas(N*4,N*2+10),g=c.getContext('2d'),bio=LANDF[p][1];
  for(let s=0;s<N*2-1;s++)for(let x=Math.max(0,s-N+1);x<=Math.min(N-1,s);x++){const y=s-x,v=+L[y*N+x],up=v===4?3+(x*7+y*5)%4:v===2?2:0,col=(MBIO[bio]&&MBIO[bio][v])||MCOL[v],X=N*2+(x-y)*2-2,Y=8+s;g.fillStyle=v===4?'#6f6858':v===2?'#2b4d28':col;g.fillRect(X,Y-up,4,2+up);g.fillStyle=col;g.fillRect(X,Y-up,4,1+(up?1:1))}
  const b=own?S.b:t?t.b:[{x:24,y:21,type:'palace'},{x:26,y:26,type:'house'}];for(const q of b)if(!['farm','herd','baray'].includes(q.type)){g.fillStyle=q.type==='palace'?'#ffd977':'#c5483f';g.fillRect(N*2+(q.x-q.y)*2-2,8+q.x+q.y,q.type==='palace'?7:3,q.type==='palace'?5:3)}
  if(resOf(p)==='gold')for(let k=0;k<N*N;k++)if(+L[k]===4&&h2(k%N,k/N|0)%5===0){const x=k%N,y=k/N|0;g.fillStyle='#ffcf45';g.fillRect(N*2+(x-y)*2-1,8+x+y-4,3,2)}
  const u=c.toDataURL();if(key)MINI[key]=u;return u}
const miniImg=p=>`<img class="mini" src="${miniLand(p)}" alt="ผังที่ดิน ${landTxt(p)[0]}" width="${N*4}" height="${N*2+10}">`;
// เมืองที่สร้างก่อนมีผังใหม่ เลือกย้ายมาใช้ได้ ได้ค่าก่อสร้างคืนทั้งหมด
let reAsk=0;
function relandCost(){const r={m:0,w:0,i:0};for(const b of S.b)if(b.type!=='palace'&&!b.own){const d=B[b.type];r.m+=d.$||0;r.w+=d.w||0;r.i+=d.i||0}S.G.forEach(g=>{if(g)r.m+=g===3||g>=6?6:2});return r}
function reland(){if(S.lv||raiders())return;const r=relandCost(),n=popNow(),f=realFood();setTool(null);select(null);newMapFor();S.b.forEach(b=>{if(b.type==='house')b.pop=Math.min(8,n)});
  const now=popL(S.b);S.homeless=Math.max(0,n-now);S.free.house=(S.free.house||0)+Math.ceil(S.homeless/hcap());addFood(Math.max(0,f-160));S.money+=r.m;S.wood+=r.w;S.iron+=r.i;townReady(S.at);note('ย้ายมาผังที่ดินใหม่แล้ว ได้ค่าก่อสร้างคืน และมีบ้านฟรีให้คนที่ยังไม่มีบ้าน','good')}
