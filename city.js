// วาดเมืองแบบละเอียด: 1 พิกเซลเดิม = 2x2 จุด  ทุกอย่างคำนวณด้วยโค้ด ไม่มีไฟล์ภาพ
const CART=(()=>{
  const cv0=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const RC={},hex=h=>RC[h]||(RC[h]=rgb(h.length===4?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h.slice(0,7)));
  let Q;
  const buf=(w,h,ax,ay)=>Q={w,h,ax,ay,d:new Uint8ClampedArray(w*h*4),s:new Uint8Array(w*h)};
  const plot=(x,y,c,m=1)=>{x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=Q.w||y>=Q.h)return;const i=(y*Q.w+x)*4,d=Q.d;d[i]=c[0]*m;d[i+1]=c[1]*m;d[i+2]=c[2]*m;d[i+3]=255};
  const KIND={wood:'plank',dark:'plank',thatch:'straw',stone:'block',late:'block',grey:'block',sand:'block',brick:'brick',white:'plas',red:'post',yard:'dirt',green:'grass',glass:'glass',iron:'corr'};
  const side=(k,a,j,H)=>{const A=a|0;let m;
    if(H<=4)m=.95+nh(A>>1,j)*.1;
    else if(k==='plank')m=A%5===0?.76:.92+nh(A/5|0,j>>3)*.16+(nh(A,j>>2)-.5)*.08;
    else if(k==='block'){const r=j/7|0;m=j%7===0||(A+r*5)%12===0?.78:.92+nh(r,(A+r*5)/12|0)*.17+(nh(A,j)-.5)*.06;if(j%7===1)m*=1.07}
    else if(k==='brick'){const r=j/3|0;m=j%3===0||(A+r*3)%6===0?1.14:.86+nh(r,(A+r*3)/6|0)*.24}
    else if(k==='plas')m=H>=13&&(A%15<2)?.74:(j>H-6?.9:1)*(.97+nh(A>>2,j>>2)*.06);
    else if(k==='post')m=A%9<2?1.2:A%9<3?.72:j>2&&j<5?1.18:j===5?.75:.95;
    else if(k==='glass')m=A%6===0||j%6===0?1.24:(A+j)%19<4?1.18:.92;
    else if(k==='corr')m=A%4<1?.8:A%4<2?1.13:.97;
    else if(k==='straw')m=.84+nh(A,j>>3)*.32;
    else m=.95+nh(A>>1,j>>1)*.1;
    return m*(1.06-.17*j/H)*(j===0?1.12:1)};
  const topT=(k,u,v,X,Y)=>{const n=nh(X,Y);
    if(k==='plank')return((v*8%1)+1)%1<.14?.82:.96+n*.08;
    if(k==='block'){const r=Math.floor(v*4);return((v*4%1)+1)%1<.12||((u*3+r*.5)%1+1)%1<.09?.86:.94+nh(r,Math.floor(u*3+r*.5))*.12};
    if(k==='grass')return n<.1?1.2:n>.88?.78:.95+n*.1;
    if(k==='dirt')return n<.05?1.18:n>.93?.8:.94+n*.1;
    if(k==='straw')return.86+nh(X,Y>>1)*.28;
    if(k==='glass')return((u*5%1)+1)%1<.13||((v*5%1)+1)%1<.13?1.2:.97;
    if(k==='corr')return((v*10%1)+1)%1<.4?.9:1.05;
    return.98+n*.05};
  function shadow(x,y,w,d,h){const n=Math.min(18,h*.55);for(let i=0;i<=n;i+=1){const ox=Q.ax+(x-y)*32-i*2,oy=Q.ay+(x+y)*16+i*.3;for(let X=Math.max(0,Math.round(ox-d*32));X<Math.min(Q.w,Math.round(ox+w*32));X++){const r=X+.5-ox,t=Math.abs(r)/2,b=r<(w-d)*32?d*16+(r+d*32)/2:w*16+(w*32-r)/2;for(let Y=Math.max(0,Math.round(oy+t));Y<Math.min(Q.h,Math.round(oy+b));Y++)Q.s[Y*Q.w+X]=1}}}
  function box(x,y,z,w,d,h,mat){
    const c=COL[mat].map(hex),k=KIND[mat],ox=Q.ax+(x-y)*32,oy=Q.ay+(x+y)*16-z*2,H=Math.max(1,Math.round(h*2)),L=Math.round(ox-d*32),R=Math.round(ox+w*32),M=(w-d)*32;
    if(z+h>4)shadow(x,y,w,d,z+h);
    for(let X=L;X<R;X++){const r=X+.5-ox,t=Math.abs(r)/2,b=r<M?d*16+(r+d*32)/2:w*16+(w*32-r)/2,y0=Math.round(oy+t-H),y1=Math.max(y0+1,Math.round(oy+b-H));
      for(let Y=y0;Y<y1;Y++){const s=(Y-oy+H)/16,u=(r/32+s)/2,v=(s-r/32)/2;plot(X,Y,c[0],topT(k,u+x,v+y,X,Y)*(Y>=y1-1?1.13:1))}
      const lf=r<M,a=lf?r+d*32:r-M,cc=lf?c[1]:c[2],e=!lf&&a<1.2?1.16:1;for(let j=0;j<H;j++)plot(X,y1+j,cc,side(k,a,j,H)*e*(z<3&&j>H-3&&H>5?.84:1))}}
  // รูปทรงกลม: เจดีย์ โดม กระโจม หอหล่อเย็น
  function rev(x,y,z,h,rf,mat,band){const c=hex(COL[mat][0]),n=Math.round(h*2),X0=Q.ax+(x-y)*32,Y0=Q.ay+(x+y)*16-z*2;const r0=rf(0);if(z+h>4)shadow(x-r0*.35,y-r0*.35,r0*.7,r0*.7,z+h);
    for(let j=0;j<=n;j++){const a=rf(j/n)*25,b=a/2;if(a<.6){plot(X0,Y0-j,c);plot(X0-1,Y0-j,c,.8);continue}
      for(let dy=-b;dy<=b;dy++){const q=a*Math.sqrt(Math.max(0,1-dy*dy/(b*b)));for(let dx=-q;dx<q;dx++){const nx=dx/a,m=1.1-.27*(nx-.45)*(nx-.45)*(nx<.45?1:2.2);plot(X0+dx,Y0-j+dy,c,m*(band?band(j,nx,n):1)*(.98+nh(X0+dx|0,Y0-j+dy|0)*.05))}}}}
  const bell=t=>t<.32?1-.28*t/.32:.72*Math.pow((1-t)/.68,1.7),onion=t=>Math.sqrt(Math.max(0,1-t*t))*(1+.14*Math.sin(Math.PI*t*1.25))*(t>.9?.6:1);
  function tower(x,y,z,s,h,col){
    if(col==='stone'||col==='late'||col==='wood'){const n=Math.max(3,Math.round(h/3));for(let i=0;i<n;i++){const k=s*Math.sqrt(1-i/n);box(x-k/2,y-k/2,z+i*3,k,k,2,i===n-1?'gold':col);const q=k*.84;if(i<n-1)box(x-q/2,y-q/2,z+i*3+2,q,q,1,'late')}rev(x,y,z+h,4,t=>.1*(1-t),'gold');return}
    if(['teal','blue','glass'].includes(col))rev(x,y,z,h,t=>s*onion(t),col,col==='teal'?(j,nx)=>Math.abs((Math.asin(cl(nx,-1,1))*5)%1)<.16?.84:1:null);
    else rev(x,y,z,h,t=>s*bell(t),col,(j)=>j%7===0?.72:j%7===1?1.14:1);
    rev(x,y,z+h-1,5,t=>.09*(1-t*.8),'gold')}
  // หลังคาจั่วจริง: ลาดสองข้าง แอ่นแบบเอเชีย ชายคางอน
  function gable(x,y,z,w,d,col,steps=6,ridge){
    const H=steps*1.6*1.12,straw=col==='thatch',plank=col==='wood'||col==='dark',c=COL[col].map(hex),P=(t,s,right)=>{const u=right?x+w-t*w/2:x+t*w/2,v=y+s*d;let zz=z+H*(straw?1-Math.pow(1-t,1.35):plank?t:Math.pow(t,1.28));if(!straw&&!plank){const e=Math.max(0,(Math.abs(s-.5)*2-.72)/.28);zz+=e*e*2.6*(1-t)*(1-t)}return[Q.ax+(u-v)*32,Q.ay+(u+v)*16-zz*2]};
    shadow(x,y,w,d,z+H);
    const nT=Math.ceil(w*40+H*2),nS=Math.ceil(d*72);
    for(const rt of[false,true])for(let i=0;i<=nT;i++)for(let j=0;j<=nS;j++){const t=i/nT,s=j/nS,[X,Y]=P(t,s,rt),a=s*d*32,b=t*(w*16+H*1.4);let m=rt?1:.76;
      if(straw)m*=.8+nh(a|0,(b/5|0)+(rt?9:0))*.36-(b%6<1?.12:0);
      else if(plank)m*=(b%5<1?.76:.93+nh(b/5|0,a/14|0)*.16);
      else{m*=(a%4<1?.8:a%4<2?1.14:.99)*(b%4<1?.86:1)}
      if(t<.05)m*=rt?1.16:.8;plot(X,Y,c[0],m);if(t<.03)for(let q=1;q<3;q++)plot(X,Y+q,c[1],.8)}
    // หน้าจั่ว
    const wall=hex(COL[straw||plank?'wood':'white'][1]);for(let i=0;i<=nT;i++){const t=i/nT,[Xl,Yl]=P(t,1,false),[Xr,Yr]=P(t,1,true);const n=Math.max(1,Math.ceil(Xr-Xl));for(let q=0;q<=n;q++)plot(Xl+(Xr-Xl)*q/n,Yl+(Yr-Yl)*q/n+1,wall,(q%6<1?.82:1)*(.82+t*.2))}
    const trim=hex(ridge?COL[ridge][0]:straw?COL.thatch[1]:COL[col][1]);for(const rt of[false,true])for(let i=0;i<=nT*2;i++){const[X,Y]=P(i/nT/2,1,rt);for(let q=0;q<3;q++)plot(X,Y+q,trim,q===2?.7:rt?1.1:.9)}
    const rc=hex(COL[ridge||col][ridge?0:1]);for(let j=0;j<=nS;j++){const[X,Y]=P(1,j/nS,true);plot(X,Y-2,rc,1.15);plot(X,Y-1,rc);plot(X,Y,rc,.8)}
    if(ridge)for(const s of[0,1]){const[X,Y]=P(1,s,true);for(let q=0;q<5;q++){plot(X+(s?-q*.4:q*.4),Y-2-q,rc,1.1);plot(X+1,Y-2-q*.6,rc,.85)}}}
  function at(x,y,z,col,w=1,h=1){const c=hex(col),l=(c[0]*3+c[1]*6+c[2])/2550,W=w*2,HH=h*2,sk=x>y+.05?-.5:y>x+.05?.5:0,X0=Q.ax+(x-y)*32,Y0=Q.ay+(x+y)*16-z*2,door=l<.42&&w>=3&&h>=5,win=l>=.42&&w>=2&&w<=6&&h>=3&&h<=6&&sk;
    for(let i=door||win?-1:0;i<(door||win?W+1:W);i++)for(let j=door||win?-1:0;j<(win?HH+1:HH);j++){let cc=c,m=1.05-.15*j/HH;if(i<0||i>=W||j<0||j>=HH){cc=door?hex('#b98f55'):hex('#4a3020');m=j<0?1.15:.95}else if(door){if(i===(W>>1))m=.55;else if(i===(W>>1)+1&&j===(HH>>1)){cc=hex('#ffd977');m=1}else m*=1.15}else if(win&&(i===(W>>1)||j===(HH>>1)))m=.62;plot(X0+i,Y0+j+i*sk,cc,m)}}
  function tri(p,q,r,c,tex){const a=[p,q,r],x0=Math.floor(Math.min(...a.map(v=>v[0]))),x1=Math.ceil(Math.max(...a.map(v=>v[0]))),y0=Math.floor(Math.min(...a.map(v=>v[1]))),y1=Math.ceil(Math.max(...a.map(v=>v[1]))),e=(m,n,X,Y)=>(n[0]-m[0])*(Y-m[1])-(n[1]-m[1])*(X-m[0]),s=Math.sign(e(p,q,r[0],r[1]))||1;for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++)if(e(p,q,X,Y)*s>=0&&e(q,r,X,Y)*s>=0&&e(r,p,X,Y)*s>=0)plot(X,Y,c,.92+vn(X/5,Y/3)*.18+(nh(X,Y)<.06?-.12:0))}
  const pt=(x,y,z)=>[Q.ax+(x-y)*32,Q.ay+(x+y)*16-z*2];
  function leaf(x,y,z,r,col,seed=0){const[X0,Y0]=pt(x,y,z),c=hex(col);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const q=Math.hypot(dx,dy*1.1)/r,n=vn((X0+dx)/3.4+seed,(Y0+dy)/3);if(q>.82+n*.28)continue;let m=.74+(dx*.3-dy*.62)/r*.5+(n-.5)*.75;m=m<.6?.58:m<.78?.74:m<.98?.92:m<1.16?1.1:1.32;plot(X0+dx,Y0+dy,c,m)}}
  const trunk=(x,y,h,w=2,col='#6b4a2e')=>{const[X,Y]=pt(x,y,0),c=hex(col);for(let j=0;j<h;j++)for(let i=0;i<w;i++)plot(X-w/2+i,Y-j,c,i<w/2?.8:1.15)};
  const blobSh=(x,y,r)=>{const[X,Y]=pt(x,y,0);for(let dy=-r/2;dy<=r/2;dy++)for(let dx=-r;dx<=r;dx++)if((dx/r)**2+(dy/r*2)**2<1){const a=Math.floor(X-r*.45+dx),b=Math.floor(Y+1+dy);if(a>=0&&b>=0&&a<Q.w&&b<Q.h)Q.s[b*Q.w+a]=1}};
  function palm(x,y,h,lean,g='#5f9a48'){blobSh(x,y,11);const[X,Y]=pt(x,y,0),b=hex('#8a6a45'),c=hex(g);let tx=X,ty=Y;for(let j=0;j<h;j++){tx=X+lean*(j/h)**2;ty=Y-j;for(let i=0;i<3;i++)plot(tx+i-1,ty,b,(j%4<1?.7:1)*(i===0?.8:1.1))}
    for(let k=0;k<9;k++){const a=k/9*Math.PI*2+.2,L=13+k%3*2;for(let i=0;i<L*2;i++){const t=i/(L*2),px=tx+Math.cos(a)*L*t,py=ty+Math.sin(a)*L*.42*t-5*t+11*t*t;for(let q=0;q<4;q++)plot(px+(q%2?1:0),py+q*(1-t*.6),c,(Math.sin(a)<0?.72:1)*(q===0?1.28:q===3?.7:.95))}}for(let q=0;q<3;q++)plot(tx+q*2-2,ty+3,hex('#c98a3c'))}
  function pine(x,y,h,r){blobSh(x,y,r+1);trunk(x,y,8,3);const[X,Y]=pt(x,y,0),c=hex('#4f7d50');for(let j=0;j<h;j++){const t=j/h,k=r*(1-t)*(1-.32*((t*4)%1))+1;for(let i=-k;i<k;i++){const n=nh(X+i|0,j);plot(X+i,Y-6-j+Math.abs(i)*.22,c,(i<-k*.2?.72:i>k*.35?1.2:.98)*(((t*4)%1)<.14?.72:1)+(n-.5)*.2)}}}
  function bake(name,n,up,draw){const m=14,w=(n*32+m*2)*2,h=(n*16+up+16)*2,ax=(n*16+m)*2,ay=(up+8)*2;buf(w,h,ax,ay);draw({plot,vn,P:box,gable,tower,at,rev,leaf,trunk,palm,pine,tri,pt,blobSh,hex});
    const d=Q.d,s=Q.s,o=!/^(wall|gate)/.test(name),E=[];if(o)for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;if(d[i+3])continue;const j=d[i-1]?i-4:d[i+7]?i+4:d[i+w*4+3]?i+w*4:d[i-w*4+3]?i-w*4:-1;if(j>=0)E.push(i,d[j]*.3,d[j+1]*.28,d[j+2]*.3)}
    for(let i=0;i<E.length;i+=4){d[E[i]]=E[i+1];d[E[i]+1]=E[i+2];d[E[i]+2]=E[i+3];d[E[i]+3]=205}
    for(let i=0;i<w*h;i++)if(s[i]&&d[i*4+3]<205){d[i*4]=18;d[i*4+1]=20;d[i*4+2]=30;d[i*4+3]=70}
    const c=cv0(w,h);c.getContext('2d').putImageData(new ImageData(d,w,h),0,0);return{c,ax:ax/2,ay:ay/2,w:w/2,h:h/2,n}}
  const define=(name,f)=>Object.defineProperty(SPR,name,{configurable:true,enumerable:true,get(){const v=f();Object.defineProperty(SPR,name,{value:v,configurable:true,enumerable:true,writable:true});return v}});

  // ---- ช่องพื้น 1 ช่อง = 64x32 จุด  เว้นด้านบน 12 จุดให้ต้นข้าว
  const TC={},tile=(key,fn,post)=>TC[key]||(TC[key]=(()=>{const w=64,h=46,Y0=12,d=new Uint8ClampedArray(w*h*4);const put=(X,Y,c,m=1,a=255)=>{X|=0;Y|=0;if(X<0||Y<0||X>=w||Y>=h)return;const i=(Y*w+X)*4;d[i]=c[0]*m;d[i+1]=c[1]*m;d[i+2]=c[2]*m;d[i+3]=a};
    for(let Y=0;Y<32;Y++)for(let X=0;X<w;X++){const r=(X+.5-32)/32,q=(Y+.5)/16,u=(r+q)/2,v=(q-r)/2;if(u<0||v<0||u>=1||v>=1)continue;const o=fn(u,v,X,Y);if(o)put(X,Y+Y0,o[0],o[1],o[2]??255)}
    if(post)post((u,v,z,c,m)=>put(32+(u-v)*32,Y0+(u+v)*16-z,c,m));const c=cv0(w,h);c.getContext('2d').putImageData(new ImageData(d,w,h),0,0);return c})());
  const dist=(mask,u,v)=>{let e=9;if(mask&1)e=v;if(mask&2)e=Math.min(e,1-u);if(mask&4)e=Math.min(e,1-v);if(mask&8)e=Math.min(e,u);return e}; // mask = ด้านที่เป็นขอบ
  const road=(mask,pv,r)=>tile('r'+mask+pv+r%4,(u,v,X,Y)=>{const n=vn(X/4+r%4*9,Y/3),e=dist(mask,u,v),q=nh(X+r%4*70,Y);if(!pv){if(e<.05+n*.09)return null;let m=e<.12+n*.09?.78:.95+n*.1;if(q<.05)m*=1.16;else if(q>.95)m*=.82;const a=mask===5?v:mask===10?u:0;if(a&&(Math.abs(a-.36)<.035||Math.abs(a-.64)<.035))m*=.88;return[hex('#c39c6b'),m]}
    if(e<.045)return[hex('#8b8473'),.8];if(e<.11)return[hex('#d3ccb8'),1];const a=Math.floor(v*5),U=u*4+a*.5,b=Math.floor(U);if(v*5%1<.13||U%1<.1)return[hex('#8f8977'),.95];return[hex('#bcb5a2'),.9+nh(a+r%4*7,b)*.2+q*.05]});
  const wave=(X,Y,s)=>.93+vn(X/9+s,Y/2.6)*.16;
  const canal=(mask,wet,r)=>tile('c'+mask+wet+r%3,(u,v,X,Y)=>{const e=dist(mask,u,v),n=nh(X,Y);if(e<.05)return[hex('#d8c08f'),.95+n*.1];if(e<.1)return[hex('#a98456'),.95+n*.1];if(e<.15&&(mask&9)&&Math.min(mask&1?v:9,mask&8?u:9)<.17)return[hex('#7b5c3c'),.9];if(!wet)return[hex('#9b8258'),(vn(X/3,Y/2)>.62?.8:.95)+n*.08];const q=wave(X,Y,r%3*5);return[mix(hex('#6fbac4'),hex('#3f90ac'),cl((e-.12)*3,0,1)),q>1.045?1.22:q]});
  const pond=(mask,lv,r)=>tile('b'+mask+lv+r%3,(u,v,X,Y)=>{const e=dist(mask,u,v),n=nh(X,Y);if(e<.07)return[hex('#c8775a'),.94+n*.1];if(e<.13)return[hex('#8e4b39'),1];if(e<.19)return[hex('#b2654b'),.95+n*.08];if(e<.23)return[hex('#6b3a30'),1];if(!lv)return[hex('#9c8a60'),(vn(X/3,Y/2)>.6?.82:.97)+n*.07];const q=wave(X,Y,r%3*7);return[hex(lv===2?'#3a87a4':'#5f9fa2'),q>1.05?1.22:q]});
  // นา: สถานะ flood dry idle หรือ 0-3 ตามฤดู
  // pm = ด้านที่ติดนาอีกผืน ตรงนั้นเป็นคันนาดินให้คนเดิน
  const farm=(mask,st,r,pm=0)=>tile('f'+mask+st+r%3+'p'+pm,(u,v,X,Y)=>{const e=dist(mask,u,v),n=nh(X,Y),w=pm?dist(pm,u,v):9;if(w<.085)return[hex('#cba571'),.9+n*.16];if(w<.13)return[hex(n<.55?'#86a64f':'#a8874f'),.9+n*.16];if(w<.155)return[hex('#5f4a2e'),1];if(e<.09)return[hex(n<.4?'#8fae55':'#9a7d4c'),.92+n*.16];if(e<.12)return[hex('#5f4a2e'),1];if(st==='flood'||st===0){const q=wave(X,Y,r*3);return[hex(st===0?'#7fa9a0':'#5a93a8'),q>1.05?1.2:q]}if(st==='dry')return[hex('#bfa069'),(vn(X/2.5,Y/1.8)>.62?.76:.98)+n*.06];if(st==='idle')return[hex('#a08a58'),.92+n*.14];return[hex(st===3?'#c9a748':st===2?'#6f9a44':'#6d8f45'),.82+n*.12]},
    put=>{if(st==='flood')return;const H=st==='dry'?2:st==='idle'?3:[3,5,7,8][st],c=st==='dry'?['#a88a50','#c9ac70']:st==='idle'?['#7d8a48','#a5a565']:[['#5e9a4a','#9fd06a'],['#4f8f3a','#93cc58'],['#5d9638','#b4d25a'],['#b88a2c','#f6dc78']][st];
      for(let a=0;a<13;a++)for(let i=0;i<6;i++){const s=a/12*2,v=.17+i*.135,u=.1+a*.067;if(dist(mask,u,v)<.13||pm&&dist(pm,u,v)<.17||nh(a+r*20,i)<(st==='idle'||st==='dry'?.6:.04))continue;const j=(nh(i+r,a)-.5)*.03;for(let z=0;z<H;z++){put(u+j,v,z,hex(c[z>H*.5?1:0]),z===H-1?1.12:.85+z/H*.2);if(st===3&&z===H-1)put(u+j+.03,v,z-1,hex('#ffe99a'))}}});
  const yard=(mask,biome,r)=>tile('y'+mask+biome+r%3,(u,v,X,Y)=>{const n=vn(X/4+r%3*8,Y/3),q=nh(X,Y),e=dist(mask,u,v);if(e<.04+n*.12)return null;return[hex(biome==='desert'?'#cdb07c':'#b59d6c'),(q<.05?1.15:q>.94?.82:.94+n*.1)*(e<.1+n*.1?.92:1)]});

  // ---- พื้นธรรมชาติทั้งแผนที่ คำนวณทีละจุด แล้วซ่อมเฉพาะช่องที่เปลี่ยน
  let base=null,bT=null,bKey='',bId=null;const KEEP=new Map();
  function depth(T){const d=new Uint8Array(N*N).fill(9),q=[];for(let k=0;k<N*N;k++)if(T[k]!==1){d[k]=0;q.push(k)}for(let h=0;h<q.length;h++){const k=q[h],x=k%N,y=k/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(inMap(x+a,y+b)&&d[k+a+b*N]>d[k]+1){d[k+a+b*N]=d[k]+1;q.push(k+a+b*N)}}return d}
  function paintBase(T,biome,x0,y0,x1,y1,O){
    const N2=N,K=O?2:1,OXX=O?0:N*32+8,g=O?O.g:base.getContext('2d'),W=(x1-x0)/K,H=(y1-y0)/K,I0=new ImageData(W,H),d=I0.data,LC=LANDC[biome],cs=[0,1,2,3,4,5].map(t=>LC[t].map(hex)),DP=O?null:depth(T),lush=hex(biome==='desert'?'#b9b16e':biome==='steppe'?'#a9ad60':'#7fa552'),dryc=hex(biome==='desert'?'#e3cc96':biome==='steppe'?'#c6ba78':'#a7b565'),sand=hex(biome==='temperate'?'#cdb98a':'#dcc48e');
    const S4=4,gw=(W>>2)+2,gh=(H>>2)+2,wx=new Float32Array(gw*gh),wy=new Float32Array(gw*gh),pa=new Float32Array(gw*gh);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const X=(x0+i*4*K)+(O?N*32+8:0),Y=y0+j*4*K,k=j*gw+i;wx[k]=(vn(X/38,Y/22)-.5)*.75+(vn(X/13,Y/8)-.5)*.3;wy[k]=(vn(X/38+50,Y/22)-.5)*.75+(vn(X/13+50,Y/8)-.5)*.3;pa[k]=vn(X/120+9,Y/70)*.65+vn(X/34,Y/20+30)*.35}
        for(let j=0;j<H;j++){const Y=y0+j*K,q=(Y+.5)/16;for(let i=0;i<W;i++){const X=x0+i*K+(O?N*32+8:0),rr=(X+.5-N*32-8)/32,u=(rr+q)/2,v=(q-rr)/2,o=(j*W+i)*4;
      if(O?u>1&&v>1&&u<N2-1&&v<N2-1:u<0||v<0||u>=N2||v>=N2)continue;
      const k4=(j>>2)*gw+(i>>2),fx=(i&3)/4,fy=(j&3)/4,L=(A)=>A[k4]*(1-fx)*(1-fy)+A[k4+1]*fx*(1-fy)+A[k4+gw]*(1-fx)*fy+A[k4+gw+1]*fx*fy;
      const U=u-.5+L(wx),V=v-.5+L(wy),a=Math.floor(U),b=Math.floor(V),f=U-a,h=V-b,p=L(pa);let w=0,R=0,G=0,B0=0,sw=0,fo=0,ro=0,dp=0,du=0;
      for(let t=0;t<4;t++){const cx=O?a+(t&1):cl(a+(t&1),0,N2-1),cy=O?b+(t>>1):cl(b+(t>>1),0,N2-1),q1=(t&1?f:1-f)*(t>>1?h:1-h),ty=O?O.t(cx,cy):T[cy*N2+cx];if(ty===1){w+=q1;dp+=q1*(O?O.d(cx,cy):DP[cy*N2+cx]);continue}const c=cs[ty][1];R+=c[0]*q1;G+=c[1]*q1;B0+=c[2]*q1;sw+=q1;if(ty===2)fo+=q1;if(ty===4)ro+=q1;if(ty===5)du+=q1}
      const n=nh(X,Y);let r1,g1,b1,m;
      if(w>.5){const D=cl((w-.5)*2,0,1),z=wave(X,Y,1),c=mix([112,186,190],[46,124,154],Math.pow(D,.7));m=w<.545?1.16:z>1.05?1.13:z;r1=c[0];g1=c[1];b1=c[2];const q9=cl((dp/w-2)/3.5,0,1)*.62;r1+=(24-r1)*q9;g1+=(72-g1)*q9;b1+=(118-b1)*q9}
      else{const iv=1/(sw||1);r1=R*iv;g1=G*iv;b1=B0*iv;const e=cl((p-.5)*2.4,-1,1)*(1-ro)*(1-du),c=e>0?lush:dryc,z=Math.abs(e)*.5;r1+=(c[0]-r1)*z;g1+=(c[1]-g1)*z;b1+=(c[2]-b1)*z;m=n<.06?1.1:n>.94?.88:.97+n*.05;m*=1-fo*.1;if(du>.3)m*=.96+Math.sin((X*.35+Y*1.1)/5+vn(X/30,Y/18)*9)*.045*du;if(ro>.3){const cr=vn(X/6,Y/3);if(cr>.66)m*=.84;else if(cr<.25)m*=1.1}
        if(w>.3){const z2=cl((w-.3)/.1,0,1);r1+=(sand[0]-r1)*z2;g1+=(sand[1]-g1)*z2;b1+=(sand[2]-b1)*z2;if(w>.46)m*=.84}}
      d[o]=r1*m;d[o+1]=g1*m;d[o+2]=b1*m;d[o+3]=255}}
    if(O)return g.putImageData(I0,O.x,O.y);g.putImageData(I0,x0,y0);
    // กอหญ้า ดอกไม้ ก้อนหิน พุ่มไม้
    const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)},FL=biome==='desert'?['#e9a04a','#f4e2a0']:['#f6d6e2','#fff3c0','#e98ba4','#f2f2ff'];
    for(let y=0;y<N2;y++)for(let x=0;x<N2;x++){const px=OXX+(x-y)*32,py=(x+y)*16;if(px<x0-32||px>x1+32||py<y0-32||py>y1)continue;const t=T[y*N2+x];if(t===1)continue;const col=LC[t][1],dk=shade(col,.72),lt=shade(col,1.25);
      for(let i=0;i<(t===2?10:t===3?6:t===5?1:3);i++){const a=.08+nh(x*31+i,y*17)*.84,b=.08+nh(y*29+i,x*13+5)*.84,X=px+(a-b)*32,Y=py+(a+b)*16,s=nh(x+i*7,y+i*3);
        if([[1,0],[-1,0],[0,1],[0,-1]].some(([p,q])=>T[(y+q)*N2+x+p]===1)&&s>.3){if(s>.75){for(let q=0;q<4;q++)R(X+q*2-3,Y-6-q%2*2,1,7,q%2?'#7f9a4a':'#5f7f3c')}continue}
        if(t===4||s>.965){R(X-2,Y-2,5,3,'#6f6a5c');R(X-2,Y-3,4,2,'#aca793');R(X-1,Y-3,2,1,'#cfcab6')}else if(s>.86&&t!==2&&(x*7+y*3)%5<2){R(X,Y-3,1,3,dk);R(X-1,Y-5,3,2,FL[(x+y*3+i)%FL.length]);R(X,Y-5,1,1,'#ffe07a')}
        else{R(X,Y-4,1,4,dk);R(X-2,Y-2,1,2,dk);R(X+2,Y-3,1,3,lt);R(X+1,Y-5,1,3,lt)}}}}
  function ground(T,biome,id=''){const key=biome+T.length;if(id!==bId){if(base)KEEP.set(bId,[base,bT,bKey]);const o=KEEP.get(id);KEEP.delete(id);if(!o&&KEEP.size>1){const old=KEEP.keys().next().value;base=KEEP.get(old)[0];KEEP.delete(old);bT=null}else[base,bT,bKey]=o||[null,null,''];bId=id}if(!base){base=cv0(N*64+16,N*32+16)}
    if(bKey!==key||!bT){base.getContext('2d').clearRect(0,0,base.width,base.height);paintBase(T,biome,0,0,base.width,base.height);bT=T.slice();bKey=key;return base}
    const ch=[];for(let k=0;k<T.length;k++)if(T[k]!==bT[k])ch.push(k);if(!ch.length)return base;
    if(ch.length>60){bT=null;return ground(T,biome,id)}
    for(const k of ch){const x=k%N,y=k/N|0,px=N*32+8+(x-y)*32,py=(x+y)*16;paintBase(T,biome,Math.max(0,px-88),Math.max(0,py-40),Math.min(base.width,px+88),Math.min(base.height,py+72))}bT=T.slice();return base}

  // ---- คน
  const PC={};
  function man(kind,col,step,v){const MO=HATK==='m',key=kind+col+step+v+HATK;if(PC[key])return PC[key];const c=cv0(28,44),g=c.getContext('2d'),R=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},sk=['#b9794e','#c98d60','#a4673f'][v%3],X=13,Y=39,dk=shade(col,.68),lt=shade(col,1.22);
    R(X-6,Y-1,14,3,'#00000040');const L=step?[[-3,0],[2,-2]]:[[-3,-2],[2,0]];for(const[a,b]of L){R(X+a-1,Y-7,4,8+b,'#2a1a14');R(X+a,Y-7,2,7+b,MO?'#39404c':sk)}
    R(X-5,Y-17,12,12,'#2a1a14');R(X-4,Y-16,10,10,col);R(X-4,Y-16,3,10,dk);R(X+3,Y-16,3,10,lt);R(X-4,Y-11,10,1,v%2?'#f0d9a0':dk);R(X-4,Y-7,10,2,dk);R(X+5,Y-14+step,2,6,sk);R(X-5,Y-13-step,2,6,sk);
    R(X-3,Y-25,8,9,'#2a1a14');R(X-2,Y-23,6,6,sk);R(X+2,Y-23,2,6,shade(sk,1.14));R(X-2,Y-24,6,2,'#21140f');R(X+2,Y-21,1,1,'#21140f');
    if(MO&&(kind==='soldier'||kind==='raid')){const q=kind==='raid'?'#6b5a3a':'#56684a';R(X-4,Y-27,10,4,q);R(X-3,Y-29,8,2,shade(q,1.25));R(X+6,Y-22,2,16,'#2a2420');R(X+5,Y-12,3,5,'#7d5130')}
    else if(kind==='soldier'){R(X-3,Y-26,8,4,'#8b98a0');R(X-2,Y-28,6,2,'#c2ccd0');R(X,Y-30,2,2,'#c5483f');R(X+8,Y-36,1,36,'#6b4a2e');R(X+7,Y-40,3,5,'#e6eaea');R(X-8,Y-15,5,9,'#2a1a14');R(X-7,Y-14,3,7,'#d9a63c')}
    else if(kind==='raid'){R(X-4,Y-26,10,4,'#5b3b28');R(X-3,Y-28,8,2,'#7d5a3c');R(X+7,Y-26,2,14,'#d9dde0');R(X+6,Y-13,4,2,'#8a5a2a')}
    else if(kind==='carry'){R(X-6,Y-31,14,6,'#5b3b20');R(X-5,Y-30,12,4,'#e2bd62');R(X-5,Y-32,12,2,'#f3dc94')}
    else hatOn(R,X+1,Y-23,col,v);if(HATK!=='m'&&HATK!=='fur'&&v%4===3&&kind==='walk'){R(X-1,Y-27,4,3,'#21140f')}
    return PC[key]=c}
  return{bake,define,road,canal,pond,farm,yard,ground,man,tile,wild:(g,biome,x0,y0,x1,y1,x,y,t,d)=>paintBase(null,biome,x0,y0,x1,y1,{g,x,y,t,d})}})();
const PALD={};
function sprite(name,n,up,draw){if(name.startsWith('palace'))PALD[name]=[up,draw];CART.define(name,()=>CART.bake(name,n,up,draw))}
