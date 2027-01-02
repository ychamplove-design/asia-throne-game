// แผนที่เอเชียแบบมีชีวิต: ภูมิประเทศ สีชาติ ทัพเดิน เรือแล่น และศึกระหว่างชาติ  เลื่อนและซูมได้
const TX=5,AW=MW*TX,AH=MH*TX;
let AT=null,MT={tab:null,seg:null,sc:0,cv:null,x:0,y:0,z:0,run:false,back:false,sel:null,dn:0,pt:{},raf:0,last:0,key:'',rt:0};
const nh=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=nh(i,j),q=nh(i+1,j),r=nh(i,j+1),s=nh(i+1,j+1);return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b};
const tx=lon=>(lon-WX)/DEG*TX,tyy=lat=>(WY-lat)/DEG*TX;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
function atlasBase(){
  if(AT)return AT;buildMap();const ids=Object.keys(PROV),ix={};ids.forEach((p,i)=>ix[p]=i+1);const N=AW*AH,P=new Uint8Array(N),R=new Uint8ClampedArray(N*3),E=new Float32Array(N);
  const cell=(i,j)=>CELL[clampN(j,0,MH-1)*MW+clampN(i,0,MW-1)];
  // ความสูงและสีชีวนิเวศบนตารางหยาบ แล้วเกลี่ยให้เนียน
  const BC={tropic:[96,142,70],temperate:[126,152,84],steppe:[172,164,98],desert:[208,182,124]},up=new Float32Array(MW*MH);let bc=new Float32Array(MW*MH*3);
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const x=WX+(i+.5)*DEG,y=WY-(j+.5)*DEG;let h=0;for(const p of PEAKS){const d=(p[0]-x)**2*.75+(p[1]-y)**2;if(d<30)h+=Math.exp(-d/3.2)}up[j*MW+i]=Math.min(1,h);const c=cell(i,j),k=c&&c!=='-'&&LANDF[c]?LANDF[c][1]:y>50?'temperate':y>22&&x<62?'desert':'steppe',q=BC[k]||BC.temperate,n=clampN((y-49)/8,0,.6);for(let m=0;m<3;m++)bc[(j*MW+i)*3+m]=q[m]*(1-n)+[104,130,104][m]*n}
  for(let s=0;s<3;s++){const o=bc.slice();for(let j=1;j<MH-1;j++)for(let i=1;i<MW-1;i++)for(let m=0;m<3;m++){const k=(j*MW+i)*3+m;o[k]=(bc[k]*2+bc[k-3]+bc[k+3]+bc[k-MW*3]+bc[k+MW*3])/6}bc=o}
  for(let y=0;y<AH;y++)for(let x=0;x<AW;x++){const k=y*AW+x,wx=(x+(vn(x/9,y/9)-.5)*9+(vn(x/3.5+40,y/3.5)-.5)*3)/TX-.5,wy=(y+(vn(x/9+90,y/9+30)-.5)*9+(vn(x/3.5,y/3.5+70)-.5)*3)/TX-.5,i=Math.floor(wx),j=Math.floor(wy),u=wx-i,v=wy-j,A=cell(i,j),B=cell(i+1,j),C=cell(i,j+1),D=cell(i+1,j+1),w=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],Q=[A,B,C,D];
    let l=0;for(let m=0;m<4;m++)if(Q[m])l+=w[m];if(l>.5){let b=-1,bi=0;for(let m=0;m<4;m++)if(Q[m]&&w[m]>b){b=w[m];bi=m}P[k]=Q[bi]==='-'?255:ix[Q[bi]];
      const a=clampN(i,0,MW-2),c=clampN(j,0,MH-2),z=c*MW+a,h=(up[z]*(1-u)+up[z+1]*u)*(1-v)+(up[z+MW]*(1-u)+up[z+MW+1]*u)*v,r=1-Math.abs(vn((x*.8+y*.6)/13,(y*.8-x*.6)/13)*1.3+vn((x*.6-y*.8)/6,(y*.6+x*.8)/6)*.7-1);E[k]=h*(.35+r*.9)+vn(x/14,y/14)*.12;const t=(vn(x/3,y/3)-.5)*14;for(let m=0;m<3;m++)R[k*3+m]=(bc[z*3+m]*(1-u)+bc[z*3+3+m]*u)+t}}
  for(let y=1;y<AH-1;y++)for(let x=1;x<AW-1;x++){const k=y*AW+x;if(!P[k])continue;const s=clampN((E[k]-E[k-AW-1])*5+(E[k+1]-E[k-1])*1.4,-.5,.6),h=E[k];let f=1+s;for(let m=0;m<3;m++){let c=R[k*3+m];if(h>.5)c+=([150,132,112][m]-c)*Math.min(1,(h-.5)*2.2);if(h>.95)c+=(244-c)*Math.min(.9,(h-.95)*5);R[k*3+m]=c*f}}
  // ระยะจากฝั่ง สำหรับแสงริมทะเล
  const F=new Uint8Array(N).fill(60);for(let k=0;k<N;k++)if(P[k])F[k]=0;for(let y=1;y<AH;y++)for(let x=1;x<AW-1;x++){const k=y*AW+x;F[k]=Math.min(F[k],F[k-1]+1,F[k-AW]+1,F[k-AW+1]+2)}for(let y=AH-2;y>=0;y--)for(let x=AW-2;x>0;x--){const k=y*AW+x;F[k]=Math.min(F[k],F[k+1]+1,F[k+AW]+1,F[k+AW-1]+2)}
  const c=document.createElement('canvas');c.width=AW;c.height=AH;AT={P,R,F,E,ids,c,key:''};bakeOver();return AT}
// ป่า ภูเขา และแม่น้ำ วาดละเอียดเป็นชั้นบนครั้งเดียว
function bakeOver(){
  const o=document.createElement('canvas'),K=2;o.width=AW*K;o.height=AH*K;const g=o.getContext('2d'),L=[],far=(x,y)=>!AT.ids.some(p=>Math.abs(tx(PROV[p][1])-x)<9&&Math.abs(tyy(PROV[p][2])-y)<8);g.lineJoin=g.lineCap='round';
  for(const[w,s]of[[4.6,'#1f5876c0'],[3,'#4d9fc4'],[1.1,'#a9dced']]){g.lineWidth=w;g.strokeStyle=s;for(const r of RIVERS){g.beginPath();r.forEach((p,i)=>{const X=tx(p[0])*K,Y=tyy(p[1])*K;if(!i)return g.moveTo(X,Y);const q=r[i-1],U=tx(q[0])*K,V=tyy(q[1])*K,n=Math.max(4,Math.hypot(X-U,Y-V)/9|0);for(let j=1;j<=n;j++){const f=j/n,e=Math.sin(f*Math.PI),z=(vn(i*7+f*5,U/90)-.5)*22*e;g.lineTo(U+(X-U)*f+(V-Y)/Math.hypot(X-U,Y-V)*z,V+(Y-V)*f+(X-U)/Math.hypot(X-U,Y-V)*z)}});g.stroke()}}
  for(let y=6;y<AH-6;y+=5)for(let x=6;x<AW-6;x+=5){const X=x+nh(x,y)*4|0,Y=y+nh(y,x)*4|0,k=Y*AW+X,p=AT.P[k];if(!p||AT.F[k-3]||AT.F[k+3]||AT.F[k+3*AW]||AT.F[k-3*AW])continue;const h=AT.E[k],r=nh(x+9,y+4);
    if(h>.5){if(r<.3+h*.18&&far(X,Y))L.push([Y,1,X,.7+Math.min(.9,h*.7)+r*.3,h>.85])}
    else{const c=[AT.R[k*3],AT.R[k*3+1],AT.R[k*3+2]],gr=c[1]-c[0],f=vn(X/22,Y/22);if(gr>14&&f>.42&&r<(f-.3)*1.5&&far(X,Y))L.push([Y,0,X,.8+r*.5,Y<tyy(38)&&r<.4]);else if(gr<=0&&r<.012&&far(X,Y))L.push([Y,2,X,1])}}
  const T=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
  for(const[y,t,x,s,e]of L.sort((a,b)=>a[0]-b[0])){const X=x*K,Y=y*K;
    if(t===1){const w=11*s,h=15*s,q=(nh(x,y)-.5)*4;g.fillStyle='#00000026';g.beginPath();g.ellipse(X+3,Y,w,3*s,0,0,7);g.fill();T('#a2917a',X-w,Y,X+q,Y-h,X+w,Y);T('#6d5f50',X+q,Y-h,X+w,Y,X+q*.4+1,Y);T('#c4b498',X-w,Y,X+q,Y-h,X-w*.35,Y-h*.2);T('#574a3f',X+w*.4,Y-h*.45,X+w,Y,X+w*.45,Y);if(e){T('#fbfaf5',X+q-w*.36,Y-h*.64,X+q,Y-h,X+q+w*.34,Y-h*.66,X+q+w*.1,Y-h*.52,X+q-w*.08,Y-h*.62);T('#c9d3dc',X+q,Y-h,X+q+w*.34,Y-h*.66,X+q+w*.1,Y-h*.52)}}
    else if(t===0){g.fillStyle='#0000002b';g.beginPath();g.ellipse(X+1.5,Y,4.5*s,1.8*s,0,0,7);g.fill();if(e){T('#2f5539',X-4*s,Y,X,Y-11*s,X+4*s,Y);T('#4b7a50',X-4*s,Y,X,Y-11*s,X,Y)}else{const d=(c,a,b,r)=>{g.fillStyle=c;g.beginPath();g.arc(X+a*s,Y+b*s,r*s,0,7);g.fill()};d('#2f5a35',.4,-4.4,4.4);d('#457a43',-.4,-5.2,3.6);d('#6ea25a',-1.3,-6.4,1.7)}}
    else{g.strokeStyle='#8d7443';g.lineWidth=1.2;g.beginPath();g.moveTo(X-7,Y);g.quadraticCurveTo(X,Y-6,X+7,Y);g.stroke()}}
  AT.ov=o}
function atlasTint(){ // ลงสีชาติและเส้นแดน ทำใหม่เมื่อดินแดนเปลี่ยนมือ
  const a=atlasBase(),key=a.ids.map(p=>S.own[p]+(S.pb[p]&&S.pb[p].dead?'x':'')).join();if(a.key===key)return a.c;a.key=key;const g=a.c.getContext('2d'),I=g.createImageData(AW,AH),d=I.data,nats=[...new Set(Object.values(S.own))],nk=new Uint8Array(256),col=[];
  a.ids.forEach((p,i)=>{nk[i+1]=nats.indexOf(S.own[p])+1;col[i+1]=S.pb[p]&&S.pb[p].dead?[50,44,40]:rgb(NAT[S.own[p]].col)});nk[255]=250;
  for(let y=0;y<AH;y++)for(let x=0;x<AW;x++){const k=y*AW+x,o=k*4,p=a.P[k];d[o+3]=255;
    if(!p){const f=a.F[k],w=f<3?.75:f<16?.5*(1-f/16):0,n=(vn(x/5,y/2.2)-.5)*10,s=Math.max(0,1-f/60)*16;d[o]=30+s+n+w*100;d[o+1]=80+s*1.4+n+w*105;d[o+2]=112+s*1.4+n+w*95;continue}
    const n=nk[p],e=(r)=>{for(const q of[k-r,k+r,k-r*AW,k+r*AW]){const v=a.P[q];if(v&&nk[v]!==n)return true}return false},c=col[p];if(p===255){for(let m=0;m<3;m++)d[o+m]=a.R[k*3+m]*.55+70;continue}
    const b=e(1),b2=!b&&(e(2)||e(4)),t=b?.85:b2?.62:.36,q=b?.55:b2?1.05:1;let inn=0;if(!b&&!b2){const r=a.P[k+1],u=a.P[k+AW];if((r&&r!==p)||(u&&u!==p))inn=1}for(let m=0;m<3;m++)d[o+m]=(a.R[k*3+m]*(1-t)+c[m]*t)*q*(inn?.8:1);if(a.F[k-1]||a.F[k+1]||a.F[k-AW]||a.F[k+AW])for(let m=0;m<3;m++)d[o+m]*=.6}
  g.putImageData(I,0,0);
  return a.c}

// ---------- ทางเดินทัพ ----------
const WAYS={};
function way(a,b,sea){ // a,b = [ลองจิจูด,ละติจูด]  ได้จุดบนภาพพื้น
  const cl=p=>[clampN(Math.floor((p[0]-WX)/DEG),0,MW-1),clampN(Math.floor((WY-p[1])/DEG),0,MH-1)],s=cl(a),t=cl(b),key=s+'|'+t+(sea?'s':'');if(WAYS[key])return WAYS[key];
  const n=MW*MH,D=new Float32Array(n).fill(1e9),F=new Int32Array(n).fill(-1),S0=s[1]*MW+s[0],T=t[1]*MW+t[0],B=[[S0]];D[S0]=0;
  for(let q=0;q<B.length;q++){const l=B[q];if(!l)continue;if(D[T]<q)break;for(let h=0;h<l.length;h++){const k=l[h],x=k%MW,y=k/MW|0;if((D[k]|0)<q)continue;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const X=x+u,Y=y+v;if(X<0||Y<0||X>=MW||Y>=MH)continue;const m=Y*MW+X,c=D[k]+(u&&v?1.41:1)*(CELL[m]?(sea?5:1):sea?1:7);if(c<D[m]-.001){D[m]=c;F[m]=k;const z=c|0;(B[z]=B[z]||[]).push(m)}}}}
  let p=[];for(let k=T;k>=0;k=F[k])p.unshift([(k%MW+.5)*TX,((k/MW|0)+.5)*TX,CELL[k]?0:1]);p[0]=[tx(a[0]),tyy(a[1]),p[0][2]];p[p.length-1]=[tx(b[0]),tyy(b[1]),0];if(p.length<2)p=[p[0],p[0]];
  for(let r=0;r<3;r++)p=p.map((q,i)=>i&&i<p.length-1?[(p[i-1][0]+q[0]*2+p[i+1][0])/4,(p[i-1][1]+q[1]*2+p[i+1][1])/4,q[2]]:q);
  let L=0;p.forEach((q,i)=>{if(i)L+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);q[3]=L});p.len=L;return WAYS[key]=p}
function along(p,f){const d=clampN(f,0,1)*p.len;let i=1;while(i<p.length-1&&p[i][3]<d)i++;const a=p[i-1],b=p[i],k=(d-a[3])/Math.max(.001,b[3]-a[3]);return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,L:b[0]<a[0]-.01,sea:a[2]&&b[2]}}
const pll=p=>[PROV[p][1],PROV[p][2]];
function aimWar(w){ // เลือกเมืองที่ทัพกำลังไปตี ผลสงครามในรอบนั้นตัดสินที่เมืองนี้
  if(w.p&&S.own[w.p]===w.b&&S.own[w.f]===w.a&&ADJ[w.p].has(w.f))return;const f=provs(w.b).filter(p=>[...ADJ[p]].some(q=>S.own[q]===w.a));w.st=0;if(!f.length){w.p=w.f=null;return}w.p=rnd(f);const q=[...ADJ[w.p]].filter(q=>S.own[q]===w.a),d=k=>Math.hypot(PROV[k][1]-PROV[w.p][1],PROV[k][2]-PROV[w.p][2]);w.f=q.sort((a,b)=>d(a)-d(b))[0]}
const warOdds=w=>S.nat[w.a].pow/(S.nat[w.a].pow+S.nat[w.b].pow*.9);
const rev=p=>{if(p.rv)return p.rv;const q=p.map(a=>[a[0],a[1],a[2]]).reverse();let L=0;q.forEach((a,i)=>{if(i)L+=Math.hypot(a[0]-q[i-1][0],a[1]-q[i-1][1]);a[3]=L});q.len=L;return p.rv=q};
const opWay=o=>o.vs&&!o.back?rev(way(o.tx,pll(S.home),o.sea)):o.via&&!o.back&&!o.sg&&!o.ld?viaWay(o):way(o.fx||pll(S.home),o.tx||pll(o.to),o.sea),opF=o=>o.back?(o.f0??1)*(1-Math.min(1,o.t/o.dur)):o.sg||o.ld?1:Math.min(1,o.t/o.dur);
const opAt=o=>{const q=along(opWay(o),opF(o));return[WX+q.x/TX*DEG,WY-q.y/TX*DEG]};
function armies(){
  const A=[],c=S.clock/ROUND;buildMap();
  for(const o of S.ops){const p=opWay(o),f=opF(o),q=along(p,f);A.push({...q,ref:o,op:o,nat:S.civ,n:o.fleet?S.nav||0:o.n,p,f,sea:q.sea||o.fleet,fight:!!(o.sg||o.ld)&&!o.back,odds:.5+clampN((atkPow(o.n)-(o.foe||provDef(o.to)))/60,-.4,.4),L:o.back?!q.L:q.L,me:1});
    if(o.ef&&!o.back&&efF(o)>0){const e=along(p,1-efF(o));A.push({...e,L:!e.L,ref:o,nat:S.own[o.to],n:o.ef.n,p:null,f:0,hot:1,ef:1})}}
  for(const w of S.wars){if(w.left<=0||!alive(w.a)||!alive(w.b))continue;aimWar(w);if(!w.p)continue;const p=way(pll(w.f),pll(w.p),0),na=Math.round(S.nat[w.a].pow),nb=Math.round(S.nat[w.b].pow),lost=w.fw==='b',won=w.fw==='a';let fa,fb,fight,odds=.5;
    if(w.st){fa=fb=1;fight=true;odds=.5+(warOdds(w)-.5)*clampN(c*1.4,.2,1.4)}
    else if(lost){fa=.5*(1-clampN((c-.55)/.25,0,1));fb=.5+.5*clampN((c-.65)/.25,0,1);fight=false}
    else if(won){fa=.5+.5*clampN((c-.55)/.2,0,1);fb=1;fight=fa>=1;odds=.5+(warOdds(w)-.4)*clampN((c-.7)*3,.1,1.2)}
    else{fa=.5*Math.min(1,c/.3);fb=1-fa;fight=c>=.3;odds=.5+(fieldOdds(w)-.5)*clampN((c-.3)*4,.1,1)}
    const q=along(p,fa),e=along(p,fb),L=lost?!q.L:q.L;A.push({...q,L,ref:w,war:w,nat:w.a,n:na,p:lost?null:p,f:fa,fight,odds,off:q.L?1:-1});A.push({...e,L:fight||!won?!q.L:!q.L,ref:w,def:fight||won||w.st,war:w,nat:w.b,n:nb,fight,f:1,off:q.L?-1:1})}
  const r=S.plan&&S.plan.raid,on=S.done&&S.done.warn&&r&&(!S.done.raid||S.walk.some(w=>w.kind==='raid')||S.battle);
  if(on){const n=Object.keys(S.nat).find(k=>NAT[k].n===r.n),p=way(raidFrom(r),pll(S.home),seaRaid(r)),f=raidF(),q=along(p,f);A.push({...q,ref:r,raid:r,nat:n||'free',n:r.str,p,f,fight:f>=1,odds:clampN(r.str/(r.str+myPow()),.08,.92),hot:1})}
  return A}

// ---------- วาด ----------
const mfont=(s,b=1)=>`${b?'bold ':''}${s}px "Leelawadee UI",Tahoma,sans-serif`;
const minZ=c=>Math.max(c.clientWidth/AW,c.clientHeight/AH);
function clampCam(c){MT.z=clampN(MT.z,minZ(c),5);const w=c.clientWidth/MT.z/2,h=c.clientHeight/MT.z/2;MT.x=clampN(MT.x,w,AW-w);MT.y=clampN(MT.y,h,Math.max(h,AH-h+(innerWidth<760&&document.querySelector('.acard:not([hidden])')?h*.9:0)))}
function drawAtlas(now){
  const c=$('wmap');if(!c){MT.raf=0;return}MT.raf=requestAnimationFrame(drawAtlas);if(now-MT.last<30||!c.clientWidth)return;MT.last=now;
  const D=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;if(c.width!==Math.round(W*D)||c.height!==Math.round(H*D)){c.width=Math.round(W*D);c.height=Math.round(H*D)}clampCam(c);
  const g=c.getContext('2d'),z=MT.z,ox=W/2-MT.x*z,oy=H/2-MT.y*z,X=x=>x*z+ox,Y=y=>y*z+oy,vis=(x,y,m=60)=>x>-m&&y>-m&&x<W+m&&y<H+m;g.setTransform(D,0,0,D,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';{const t=atlasTint(),sx=Math.max(0,-ox/z),sy=Math.max(0,-oy/z),sw=Math.min(AW-sx,W/z),sh=Math.min(AH-sy,H/z);g.drawImage(t,sx,sy,sw,sh,sx*z+ox,sy*z+oy,sw*z,sh*z);g.globalAlpha=z<1?.75:1;g.drawImage(AT.ov,sx*2,sy*2,sw*2,sh*2,sx*z+ox,sy*z+oy,sw*z,sh*z);g.globalAlpha=1}
  // คลื่นและเงาเมฆ
  g.lineCap='round';g.lineWidth=1.4;for(let i=0;i<150;i++){const a=(i*389)%AW,b=(i*233+i*i*7)%AH,x=X(a),y=Y(b);if(!vis(x,y,10)||AT.P[b*AW+a]||AT.F[b*AW+a]<8)continue;const f=Math.sin(now/900+i);if(f<0)continue;g.strokeStyle=`rgba(190,226,238,${f*.4})`;g.beginPath();g.moveTo(x-6,y);g.quadraticCurveTo(x-3,y-3,x,y);g.quadraticCurveTo(x+3,y-3,x+6,y);g.stroke()}
  for(let i=0;i<7;i++){const x=X((i*271+now/220)%(AW+300)-150),y=Y((i*197+60)%AH),r=(46+i%3*16)*z;if(!vis(x,y,r))continue;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#10203024');q.addColorStop(1,'#10203000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
  const pill=(x,y,t,col,hot)=>{g.font=mfont(12);const w=g.measureText(t).width+21;g.fillStyle=hot?'#5a1712e8':'#1c1410e0';g.beginPath();g.roundRect(x-w/2,y-9,w,18,6);g.fill();if(hot){g.strokeStyle='#ff9b85';g.lineWidth=1.5;g.stroke()}g.fillStyle=col;g.fillRect(x-w/2+6,y-5,5,10);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(t,x-w/2+15,y+.5);g.textBaseline='alphabetic';return w};
  atlasRoads(g,X,Y,z);atlasTravel(g,X,Y,z,now);
  // เมือง
  const big=z>1.7;for(const p in PROV){const x=X(tx(PROV[p][1])),y=Y(tyy(PROV[p][2]));if(!vis(x,y))continue;const n=S.own[p],r=p===S.home?7:z<1?3.5:5;if(p===wsel){g.strokeStyle='#ffd977';g.fillStyle='#ffd97733';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y+1,(20+Math.sin(now/250)*1.5)*clampN(z/1.5,.7,1.3),(14+Math.sin(now/250))*clampN(z/1.5,.7,1.3),0,0,7);g.fill();g.stroke()}const cs=(p===S.home?1.05:.72)*clampN(z/1.5,.55,1.35);if(z<.85&&p!==S.home&&p!==wsel){g.fillStyle='#fff4e0';g.beginPath();g.arc(x,y,4.6,0,7);g.fill();g.fillStyle=shade(NAT[n].col,.72);g.beginPath();g.arc(x,y,3.2,0,7);g.fill()}else{g.fillStyle='#0000002c';g.beginPath();g.ellipse(x+2,y+5,15*cs,5*cs,0,0,7);g.fill();stamp(g,'city',NAT[n].col,p===S.home?1:0,x,y+7,false,cs,LANDF[p]?LANDF[p][1]:'temperate')}
    if(big||p===wsel){g.font=mfont(12);g.textAlign='center';g.lineWidth=3;g.strokeStyle='#1c1410d0';g.lineJoin='round';g.strokeText(PROV[p][0],x,y+r+17);g.fillStyle='#fff4e0';g.fillText(PROV[p][0],x,y+r+17)}}
  // ชื่อชาติ
  const seen=new Set(),box=[];for(const p of[S.home,...Object.keys(PROV)]){const n=S.own[p];if(seen.has(n)||n==='free')continue;seen.add(n);const a=provs(n),cx=a.reduce((s,k)=>s+PROV[k][1],0)/a.length,cy=a.reduce((s,k)=>s+PROV[k][2],0)/a.length,b=a.sort((u,v)=>Math.hypot(PROV[u][1]-cx,PROV[u][2]-cy)-Math.hypot(PROV[v][1]-cx,PROV[v][2]-cy))[0],s=clampN((9+Math.sqrt(a.length)*4)*Math.sqrt(z),12,30),x=X(tx(PROV[b][1])),y0=Y(tyy(PROV[b][2]))-22*clampN(z/1.5,.6,1.3);if(!vis(x,y0,90))continue;g.font=mfont(s);const w=g.measureText(NAT[n].n).width/2+2,free=y=>!box.some(o=>Math.abs(o[0]-x)<o[2]+w&&Math.abs(o[1]-y)<(o[3]+s)*.55),y=[0,s+20,-s,s*2+22].map(d=>y0+d).find(free);if(y===undefined)continue;box.push([x,y,w,s]);g.textAlign='center';g.lineJoin='round';g.lineWidth=s/4.5;g.strokeStyle='#2a1a10c8';g.strokeText(NAT[n].n,x,y);g.fillStyle=n===S.civ?'#ffd977':S.nat[n].war?'#ffb09c':'#fff4e0';g.fillText(NAT[n].n,x,y)}
  // ทัพ
  const A=armies();MT.hit=[];const k=z<1.1?1:z<2.2?1.4:1.8;
  for(const a of A)if(a.p&&a.f<1&&(a.me||a.hot||MT.sel===a.ref)){g.setLineDash([6,5]);g.lineDashOffset=a.op&&a.op.back?now/50:-now/50;g.lineWidth=2.5;g.strokeStyle=a.hot?'#ff8a70':a.me?'#ffe7a0':'#ffffffb0';g.beginPath();a.p.forEach((q,i)=>g[i?'lineTo':'moveTo'](X(q[0]),Y(q[1])));g.stroke();g.setLineDash([])}
  for(const a of A.sort((p,q)=>p.y-q.y)){const x=X(a.x)+(a.fight&&a.off?a.off*16*k:0),y=Y(a.y)+(a.fight?8:4);if(!vis(x,y))continue;if(!a.sea){g.fillStyle='#0000002e';g.beginPath();g.ellipse(x,y+3*k,24*k,10*k,0,0,7);g.fill()}const col=a.me?NAT[S.civ].col:NAT[a.nat].col,N=a.sea?clampN(1+a.n/25|0,2,5):clampN(3+Math.sqrt(a.n)*.9|0,4,14),ph=now/180|0;
    if(MT.sel===a.ref){g.strokeStyle='#ffd977';g.lineWidth=2;g.beginPath();g.ellipse(x,y-4*k,24*k,15*k,0,0,7);g.stroke()}
    for(let i=0;i<N;i++){const row=a.sea?i%2:i%3,cl=a.sea?i>>1:i/3|0,u=(cl-(Math.ceil(N/(a.sea?2:3))-1)/2)*(a.sea?24:11)*k*(a.L?1:-1)+row*3,v=(row-1)*(a.sea?13:8.5)*k,m=a.fight?Math.sin(now/110+i*2)*2:0,t=a.sea?(i%2?'arc':'gal'):i%5===4&&(a.nat==='mongol'||i===4)?'cav':i%3===2?'bow':'inf';stamp(g,t,col,a.fight?(ph+i)%3?0:2:a.def?0:(ph+i)%2,x+u+m,y+v+4,a.L,k*(a.sea?.62:.62),a.raid&&a.nat==='free'?'desert':styleOf(a.nat))}
    if(a.fight&&!a.def)for(let i=0;i<3;i++){const t=(now/300+i*.33)%1;g.fillStyle=`rgba(235,225,205,${.5*(1-t)})`;g.beginPath();g.arc(X(a.x)+(i-1)*9*k,Y(a.y)-t*14*k,4*k*(.5+t),0,7);g.fill()}
    const py=y-(a.sea?36:31)*k;pill(x,py,String(a.n),shade(col,1.1),a.hot);MT.hit.push([x,y-6*k,a]);
    if(a.fight&&a.odds!==undefined&&!a.def){const w=74,bx=X(a.x)-w/2,by=py-20,fc=a.op?NAT[S.own[a.op.to]].col:a.raid?NAT[S.civ].col:NAT[a.war.b].col,s=w*clampN(a.odds+Math.sin(now/700)*.01,.05,.95);g.fillStyle='#fff4e0';g.beginPath();g.roundRect(bx-2.5,by-2.5,w+5,12,6);g.fill();const l=!a.L;g.fillStyle=l?col:fc;g.fillRect(bx,by,l?s:w-s,7);g.fillStyle=l?fc:col;g.fillRect(bx+(l?s:w-s),by,l?w-s:s,7);g.fillStyle='#fff';g.fillRect(bx+(l?s:w-s)-1,by-3,2.5,13)}}
  const hs=homeSol(),hx=X(tx(PROV[S.home][1])),hy=Y(tyy(PROV[S.home][2]));if(vis(hx,hy))pill(hx+4,hy-19,`${hs}${S.nav?` · เรือ ${S.nav}`:''}`,'#f0c35a');
  if(S.news.length&&!MT.tab){const t=S.news[0];g.font=mfont(13,0);const y=W<760?96:62,w=Math.min(W-90,g.measureText(t).width+20);g.fillStyle='#1c1410c8';g.beginPath();g.roundRect(10,y,w,24,6);g.fill();g.fillStyle='#fff4e0';g.textAlign='left';g.fillText(t,20,y+17,w-20)}}
const mapSide=()=>[S.ops.length,S.ops.map(o=>[o.to,o.back,o.sg]).join(),S.wars.map(w=>w.a+w.p).join(),S.env,S.news[0],homeSol(),S.nav,!!raidOn(),S.ops.map(o=>o.ef&&efF(o)>0?1:0).join('')].join('|');
function atlasOn(){
  let c=$('wmap');if(!c)return;if(MT.cv&&MT.cv!==c){c.replaceWith(MT.cv);c=MT.cv}MT.cv=c;{const q=document.querySelector('.acard');if(q){q.scrollTop=MT.sc;q.onscroll=()=>MT.sc=q.scrollTop}}if(!MT.z){MT.z=Math.max(minZ(c),innerWidth<760?1.9:1.6);MT.x=tx(PROV[S.home][1]);MT.y=tyy(PROV[S.home][2])+(innerWidth<760&&raidOn()?c.clientHeight*.22/MT.z:0)}MT.key=mapSide();
  const pts=MT.pt={},zoom=(f,cx,cy)=>{const r=c.getBoundingClientRect(),a=cx-r.left-r.width/2,b=cy-r.top-r.height/2,z=MT.z;MT.z=clampN(z*f,minZ(c),5);MT.x+=a/z-a/MT.z;MT.y+=b/z-b/MT.z;clampCam(c)};let moved=0;
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pts[e.pointerId]=[e.clientX,e.clientY];if(Object.keys(pts).length===1)moved=0;else moved=99};
  c.onpointermove=e=>{const p=pts[e.pointerId];if(!p)return;const I=Object.keys(pts);if(I.length===1){const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved>7){MT.x-=dx/MT.z;MT.y-=dy/MT.z;clampCam(c)}pts[e.pointerId]=[e.clientX,e.clientY]}
    else{const o=pts[I.find(i=>+i!==e.pointerId)],d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);pts[e.pointerId]=[e.clientX,e.clientY];if(d0>5)zoom(d1/d0,(e.clientX+o[0])/2,(e.clientY+o[1])/2)}};
  c.onpointerup=e=>{const was=pts[e.pointerId];delete pts[e.pointerId];if(was&&moved<=7)tapAtlas(e)};c.onpointercancel=e=>{delete pts[e.pointerId]};
  c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.18:.85,e.clientX,e.clientY)};
  document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const r=c.getBoundingClientRect(),k=b.dataset.z;if(k==='h'){MT.x=tx(PROV[S.home][1]);MT.y=tyy(PROV[S.home][2])}else zoom(k==='+'?1.4:.71,r.left+r.width/2,r.top+r.height/2)});
  if(!MT.raf)MT.raf=requestAnimationFrame(drawAtlas)}
function tapAtlas(e){
  const c=$('wmap'),r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let h=null,d=26;for(const q of MT.hit||[]){const v=Math.hypot(q[0]-x,q[1]-y);if(v<d){d=v;h=q[2]}}S.nukeAsk=null;
  const ux=(x-r.width/2)/MT.z+MT.x,uy=(y-r.height/2)/MT.z+MT.y;let b=null,bd=13/MT.z+3;for(const p in PROV){const v=Math.hypot(tx(PROV[p][1])-ux,tyy(PROV[p][2])-uy);if(v<bd){bd=v;b=p}}
  if(h&&!(b&&bd*MT.z<d&&!h.def)){MT.sel=MT.sel===h.ref?null:h.ref;if(MT.sel)wsel=null}
  else{if(!b){const v=AT.P[clampN(uy|0,0,AH-1)*AW+clampN(ux|0,0,AW-1)];if(v&&v<255)b=AT.ids[v-1]}if(b){wsel=b;if(!S.ops.includes(MT.sel))MT.sel=null}else{MT.sel=null;wsel=null}}
  MT.tab=null;MT.sc=0;MT.seg=null;if(innerWidth<760&&(MT.sel||wsel)&&y>r.height*.42)MT.y+=(y-r.height*.34)/MT.z;renderPanel()}
const aidCost=()=>160*(1+S.era);
const verdict=(a,d)=>{const r=a/Math.max(1,d);return r>1.6?['g','เราแข็งกว่ามาก']:r>1.15?['g','เราแข็งกว่า']:r>.87?['','สูสี']:r>.6?['r','เราอ่อนกว่า']:['r','เราอ่อนกว่ามาก']};
const vs2=(a,d,an='ทัพเรา',dn='ฝ่ายเขา')=>{const[c,t]=verdict(a,d),p=clampN(a/(a+d)*100,4,96);return`<div class="vs"><span>${an} ${Math.round(a)}</span><b class="${c}">${t}</b><span>${dn} ${Math.round(d)}</span><i><u style="width:${p}%"></u></i></div>`};
const act=(a,t,why,dis,cls='')=>`<button data-a="${a}" class="act ${cls}" ${dis?'disabled':''}><b>${t}</b>${why?`<small>${why}</small>`:''}</button>`;
function raidCard(r){const sec=Math.max(0,Math.ceil(120-S.clock)),sea=!r.land&&seaRaid(r),hs=sendN(),h=Math.floor(hs/2);
  return`<div class="hotc"><h3>${r.n}กำลังมา</h3><p>กำลัง ${r.str} · ถึงเมืองในอีก ${sec} วินาที</p>${sea?(S.nav>0&&!fleetOut()?vs2(shipPow(S.nav),r.str,'กองเรือ')+`<div class="grid2">${act('guard:1',`ส่งกองเรือ ${S.nav} ลำ`,'ไปสกัดกลางทะเล',0,'go')}</div>`:'<p class="d">มาทางทะเล และไม่มีเรือว่าง ต้องรับในเมือง</p>'):hs<1?'<p class="d">ไม่มีทหารว่างออกไปสกัด</p>':vs2(guardPow(hs)*spK(takeSrc(hs)),r.str,'ถ้าส่งหมด')+garChips()+`<div class="grid2">${h>0?act('guard:.5',`ส่ง ${h} หมวด`,`${guardCost(h)} เงิน`,S.money<guardCost(h)):''}${act('guard:1',`ส่งหมด ${hs} หมวด`,`${guardCost(hs)} เงิน เมืองไม่มีคนเฝ้า`,S.money<guardCost(hs),'go')}</div>`}<p class="d">หรือไม่ส่งใคร แล้วใช้กำแพงกับป้อมรับในเมือง (กำลังป้องกัน ${Math.round(myPow())})</p></div>`}
function armyCard(){
  const r=MT.sel;if(!r)return'';
  if(S.ops.includes(r)){const n=wsel&&S.own[wsel],go=wsel&&n!==S.civ&&!r.back&&!r.fleet&&!(S.pb[wsel]&&S.pb[wsel].dead)&&wsel!==r.to,near=r.ef&&!r.back&&efF(r)>0;return`<h3>${r.fleet?`กองเรือของคุณ ${S.nav} ลำ`:`ทัพของคุณ ${r.n} หมวด`}</h3><p>${r.back?'กำลังเดินทางกลับ':r.vs?'กำลังไปสกัดผู้บุกรุก':r.sg?`กำลังล้อม${PROV[r.to][0]}`:`กำลังไป${PROV[r.to][0]}`}${r.vs&&!r.back?'':` · อีก ${Math.max(0,Math.ceil(r.dur-r.t))} วินาที`}</p>${r.src&&srcT(srcOf(r))?`<p class="d">มี ${srcT(srcOf(r))}</p>`:''}${near?`<p class="r"><b>${NAT[S.own[r.to]].n}ยกทัพออกมาดัก</b></p>${vs2(atkPow(r.n)*spK(r.src),r.ef.n)}`:''}${r.back?'':`<div class="grid2">${act('recall','เรียกกลับ','ทัพหันหลังกลับบ้าน')}${go?act('redir',`ไปตี${PROV[wsel][0]}แทน`,reach(wsel)?S.nat[n].war?'':'เปิดศึกใหม่':'ไกลเกินไป',!reach(wsel),'bad'):''}</div>${go||r.fleet?'':'<p class="d">แตะเมืองศัตรูเพื่อเปลี่ยนเป้าหมาย</p>'}`}`}
  if(S.wars.includes(r)&&r.p){const w=r,c=aidCost(),o=Math.round((w.fw||w.st?cityOdds(w):.75*warOdds(w))*100);return`<h3>${NAT[w.a].n}ตี${NAT[w.b].n}</h3><p>${w.st?`กำลังล้อม${PROV[w.p][0]}`:w.fw==='a'?`${NAT[w.a].n}ชนะกลางทุ่ง กำลังเข้า${PROV[w.p][0]}`:w.fw==='b'?`${NAT[w.b].n}ชนะกลางทุ่ง ${NAT[w.a].n}กำลังถอย`:S.clock/ROUND<.3?'สองทัพกำลังเดินเข้าหากัน':'กำลังปะทะกลางทุ่ง'}</p>${vs2(S.nat[w.a].pow,S.nat[w.b].pow,NAT[w.a].n,NAT[w.b].n).replace(/<b class="[^"]*">[^<]*<\/b>/,`<b>เมืองแตก ${o}%</b>`)}<div class="grid2">${['a','b'].map(k=>act('aid:'+k,`ช่วย${NAT[w[k]].n}`,S.nat[w[k]].war?'รบกับคุณอยู่':`ส่งเสบียง ${c} เงิน 1 ทูต`,S.env<1||S.money<c||S.nat[w[k]].war)).join('')}</div><p class="d">ฝ่ายที่คุณช่วยแข็งขึ้นและไว้ใจคุณ อีกฝ่ายจะจำไว้</p>`}
  if(S.plan&&r===S.plan.raid)return raidOn()&&!guarding()?'':`<h3>${r.n}</h3><p>กำลัง ${r.str} กำลังมุ่งหน้ามาที่เมืองหลวง</p>${guarding()?'<p class="g">ทัพของคุณกำลังออกไปสกัด</p>':''}`;
  MT.sel=null;return''}
function provCard(){
  const p=PROV[wsel],n=S.own[wsel],o=S.nat[n],b=S.pb[wsel]||{},c=300*(1+S.era),lf=LANDF[wsel],head=`<p class="d">${landTxt(wsel)[0]} · ${lf[2]} · ของดี: ${RESN[p[4]]} ${wareTx(wsel)}${n===S.civ?'':` · ทหารถิ่น: ${spName(wsel)}`}</p>`;
  if(n===S.civ)return`<h3>${p[0]} <em class="tag g">ของคุณ</em></h3>${head}${b.occ||b.gov?`<p>${b.occ?OCC[b.occ][0]:''}${b.gov&&!built(wsel)?' มีเจ้าเมืองดูแล':''}</p>`:''}${built(wsel)?garLine(wsel)+`<div class="grid2">${act('garr:'+wsel,wsel===S.home?'แม่ทัพและทหารถิ่น':'เจ้าเมืองและทหาร',abT(wsel))}</div>`:`<p class="d">ถ้าสร้างเมืองที่นี่ จะฝึก${spName(wsel)}ได้ (${abT(wsel)})</p>`}${wsel===S.home?`<p>เมืองหลวงที่คุณสร้างเอง · ทหารว่าง ${homeSol()} หมวด</p>`:`<div class="grid2">${act('town:'+wsel,built(wsel)?'เข้าเมืองนี้':'เข้าไปสร้างเมือง',built(wsel)?`คน ${wsel===S.at?popNow():popT(S.towns[wsel])}`:priceTown(),!built(wsel)&&poorTown(),'go')}${act('pb:fort',b.fort?'มีป้อมแล้ว':'สร้างป้อม',b.fort?'':`${c} เงิน กบฏน้อยลง`,b.fort||S.money<c)}${built(wsel)?'':act('pb:dev',b.dev?'พัฒนาแล้ว':'พัฒนาเมือง',b.dev?'':`${c} เงิน รายได้ 2 เท่า`,b.dev||S.money<c)}${act('free','คืนเอกราช','ทุกชาติไว้ใจคุณขึ้น',S.env<1)}</div>`}${roadCard(wsel)}`;
  if(b.dead)return`<h3>${p[0]}</h3><p class="r">ดินแดนร้างจากระเบิดนิวเคลียร์</p>`;
  const g=80*(1+S.era),ws=S.wars.find(w=>w.a===n||w.b===n),can=reach(wsel),hs=sendN(),free=n==='free',seg=free?'war':MT.seg||(o.war?'war':'dip'),ct=Object.keys(TECH).filter(t=>techOK(t)&&t!=='bomb'&&t!=='atom').length,E=S.env<1?'ทูตหมด รอประชุมหน้า':'';
  const why=(cost,t,need)=>E||(S.money<cost?`ต้องมี ${cost} เงิน`:need&&o.t<need?`ต้องไว้ใจ ${need}`:t);
  let q=`<h3>${p[0]} <em class="tag ${o&&o.war?'r':''}">${NAT[n].n}</em></h3>${head}${free?'':`<div class="trust"><span>${o.war?'<b class="r">รบกับคุณอยู่</b>':tier(o.t)}${o.tr?' · ค้าขายกัน':''}${o.ally?' · พันธมิตร':''}</span><i><u style="width:${Math.round(o.t)}%"></u></i><span>ไว้ใจ ${Math.round(o.t)}</span></div><div class="seg">${btn('seg:dip','การทูต',0,seg==='dip'?'on':'')}${btn('seg:war','ส่งทัพ',0,seg==='war'?'on':'')}</div>`}`;
  if(seg==='war'){const h=Math.floor(hs/2),cost=k=>Math.round(k*6*(1+S.era*.5)*(1-Math.min(.6,M('cheap'))));
    q+=hum(n)&&!humOn(n)?'<p>เขาหลุดจากห้องอยู่ บุกไม่ได้จนกว่าจะกลับมา</p>':hum(n)&&S.round<NPEACE?`<p>ช่วง ${NPEACE} การประชุมแรก ผู้เล่นยังบุกกันไม่ได้ เหลืออีก ${NPEACE-S.round}</p>`:!can?'<p>ไกลเกินไป ต้องมีดินแดนติดกัน หรือมีท่าเรือกับเทคโนโลยีเรือ</p>':hs<1?'<p>ไม่มีทหารว่าง สร้างค่ายทหารและให้มีคนทำงานก่อน</p>':vs2(atkPow(hs)*spK(takeSrc(hs)),provDef(wsel),'ถ้าส่งหมด','เมืองนี้')+garChips()+`<p class="d">${fortified(wsel)?'มีกำแพงเมือง · ':''}${free||bySea(wsel)?'':'เขาอาจยกทัพออกมาดักกลางทาง · '}${o&&!o.war?'การส่งทัพคือการประกาศศึก':'ส่งได้เลย'}</p>${seaInfo(wsel,hs)}${marchTx(wsel)}<div class="grid2">${h>0?act('atk:0.5',`ส่ง ${h} หมวด`,`${cost(h)} เงิน`,S.money<cost(h),'bad'):''}${act('atk:1',`ส่งหมด ${hs} หมวด`,`${cost(hs)} เงิน`,S.money<cost(hs),'bad')}</div>`;
    if(S.nukes>0&&!free&&!hum(n))q+=`<div class="grid2">${act('nuke',S.nukeAsk===n?'ยืนยัน: ลบเมืองทั้งหมดของเขา':'ใช้อาวุธนิวเคลียร์','ย้อนกลับไม่ได้',0,'bad')}</div>`}
  else if(hum(n))q+=netCard(n);
  else q+=`<div class="grid2">${o.war?act('peace','ขอสงบศึก',why(g*2,`${g*2} เงิน`),S.env<1||S.money<g*2,'go'):act('gift','ส่งของขวัญ',why(g,`${g} เงิน ไว้ใจขึ้น`),S.env<1||S.money<g)+act('trade',o.tr?'เลิกการค้า':'ทำการค้า',o.tr?'':why(0,'มีรายได้ทุกปี',30),!o.tr&&(S.env<1||o.t<30))+act('ally',o.ally?'เลิกเป็นพันธมิตร':'เป็นพันธมิตร',o.ally?'':why(0,'ช่วยกันรบ',60),!o.ally&&(S.env<1||o.t<60))}${ws?act('mediate','ไกล่เกลี่ยสงคราม',why(g,`${g} เงิน กับ${NAT[ws.a===n?ws.b:ws.a].n}`,30),S.env<1||S.money<g||o.t<30):''}${NAT[n].eu?act('buy','ซื้อเทคโนโลยี',E||`เป็นหนี้ ${TCOST[S.era]*4}`,S.env<1||!ct):act('swap','แลกเทคโนโลยี',ct?why(g*2,`${g*2} เงิน`,50):'ไม่มีอะไรให้แลก',S.env<1||S.money<g*2||o.t<50||!ct)}${act('steal','ส่งสายลับ',E||(ct?'ขโมยเทคโนโลยี ถ้าโดนจับเขาจะโกรธ':'ไม่มีอะไรให้ขโมย'),S.env<1||!ct)}</div>`;
  return q+roadCard(wsel)}
const TABS={ops:['ทัพ',()=>`<h3>ทัพที่ออกไป</h3>${S.ops.map((o,i)=>act('goop:'+i,o.fleet?`กองเรือ ${S.nav} ลำ`:`${o.n} หมวด${o.sea?' ทางเรือ':''}`,o.back?'กำลังกลับ':o.vs?'ไปสกัดผู้บุกรุก':`${o.sg?'ล้อม':'ไป'}${PROV[o.to][0]} อีก ${Math.max(0,Math.ceil(o.dur-o.t))} วินาที`)).join('')||'<p class="d">ยังไม่มีทัพออกไป แตะเมืองบนแผนที่แล้วเลือก "ส่งทัพ"</p>'}<p>ทหารว่างในเมือง <b>${homeSol()}</b> จาก ${totalSol()} หมวด</p>${act('autoB',`เมื่อเจอศึก: ${S.autoB?'ให้แม่ทัพจัดการ':'ถามฉันก่อน'}`,'แตะเพื่อเปลี่ยน')}`],
 com:['แม่ทัพ',()=>pCom()],nav:['กองเรือ',()=>pNavy()],news:['ข่าว',()=>`<h3>ข่าวจากทั่วเอเชีย</h3><p>${S.news.slice(0,12).join('<br>')||'ยังเงียบสงบ'}</p><p class="d">ความไว้ใจเฉลี่ย ${Math.round(avgTrust())} · ดินแดนของคุณ ${provs(S.civ).length}</p>${S.nukes?`<div class="acts">${btn('disarm','ปลดอาวุธนิวเคลียร์ทั้งหมด')}</div>`:''}`]};
function pMap(){
  const r=raidOn(),body=MT.tab?TABS[MT.tab][1]():armyCard()||(wsel?provCard():''),card=(r&&!guarding()?raidCard(r):'')+body;
  return`<div class="atl"><canvas id="wmap" aria-label="แผนที่เอเชีย ลากเพื่อเลื่อน แตะเมืองหรือทัพเพื่อสั่งการ"></canvas>
  <div class="atop"><b>ปี ${Math.floor(year())}</b><span>เงิน <b>${Math.floor(S.money)}</b></span><span>ทหารว่าง <b>${homeSol()}</b></span><span>ทูต <b>${S.env}</b></span></div>
  <div class="mz"><button data-z="+" aria-label="ซูมเข้า">+</button><button data-z="-" aria-label="ซูมออก">−</button><button data-z="h" aria-label="กลับไปเมืองหลวง">⌂</button></div>
  <div class="acard" ${card?'':'hidden'}>${body?`<button class="cx" data-a="cardx" aria-label="ปิดการ์ด">✕</button>`:''}${card}</div>
  <div class="abar"><div class="mbar">${btn('mrun',MT.run?'❚❚ หยุด':'▶ เดินเวลา',0,MT.run?'on':'go')}${btn('mspd:'+({1:2,2:4,4:1}[S.speed||1]),(S.speed||1)+'x')}</div><div class="atabs">${Object.entries(TABS).map(([k,v])=>btn('tab:'+k,v[0]+(k==='ops'&&S.ops.length?` ${S.ops.length}`:''),0,MT.tab===k?'on':'')).join('')}</div></div>
  ${card?'':'<p class="ahint">แตะเมืองหรือกองทัพเพื่อสั่งการ</p>'}</div>`}
Object.assign(PA,{mrun:()=>{MT.run=!MT.run;if(MT.run&&!S.speed)S.speed=1},mspd:v=>{S.speed=+v;MT.run=true},
 tab:k=>{MT.tab=MT.tab===k?null:k;MT.sc=0},seg:k=>{MT.seg=k},cardx:()=>{MT.tab=null;MT.sel=null;wsel=null;S.nukeAsk=null},
 goop:i=>{const o=S.ops[i];if(!o)return;const q=along(opWay(o),opF(o));MT.x=q.x;MT.y=q.y;MT.tab=null;MT.sel=o;wsel=null},
 recall:()=>{const o=MT.sel;if(!S.ops.includes(o)||o.back)return;const q=goHome(o,o.n);S.ops[S.ops.indexOf(o)]=q;MT.sel=q;news(`${o.fleet?'กองเรือ':`ทัพ ${o.n} หมวด`}หันกลับบ้าน`);save()},
 redir:()=>{const o=MT.sel,p=wsel;if(!S.ops.includes(o)||o.back||o.fleet||!p||S.own[p]===S.civ||!reach(p))return;const q=along(opWay(o),opF(o)),a=[WX+q.x/TX*DEG,WY-q.y/TX*DEG];if(!S.nat[S.own[p]].war)declareWar(S.own[p],true);o.sea=bySea(p)?1:0;o.fx=a;o.to=p;o.t=0;o.sg=0;o.ld=0;delete o.foe;delete o.vs;delete o.tx;setMarch(o,march(p,a,o.sea));sortie(o);news(`ทัพ ${o.n} หมวดเปลี่ยนทางไป${PROV[p][0]}`);save()},
 aid:k=>{const w=MT.sel,c=aidCost();if(!S.wars.includes(w)||S.env<1||S.money<c)return;const a=w[k],b=w[k==='a'?'b':'a'];if(S.nat[a].war)return;S.env--;pay(c);S.nat[a].pow*=1.18;trust(a,12);trust(b,-14);news(`คุณส่งเสบียงช่วย${NAT[a].n} ${NAT[b].n}รู้เรื่องแล้ว`);save()}});
// เวลาบนแผนที่: คืนค่า true ถ้าเกมควรเดินต่อทั้งที่เปิดแผนที่อยู่
function atlasLive(dt){
  if(panel!=='map'){if(MT.back&&!panel&&$('modal').hidden&&!S.council&&!S.battle&&!S.evq.length&&!S.over){MT.back=false;MT.run=true;openPanel('map')}return false}
  if(!$('modal').hidden||S.battle||S.council||S.evq.length||S.over){if(MT.run){closePanel();MT.back=true}return false}
  if(!MT.run)return false;MT.rt+=dt;if(MT.rt>.7&&!MT.dn&&!Object.keys(MT.pt).length){MT.rt=0;if(mapSide()!==MT.key||MT.sel||raidOn()||MT.tab==='ops')renderPanel()}return true}
addEventListener('pointerdown',()=>MT.dn=1,true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>MT.dn=0,60),true);
