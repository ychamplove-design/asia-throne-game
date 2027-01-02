// ซูมออกไกล: รวมพื้น ป่า เมืองข้างๆ และอาคารเป็นภาพเดียว ไม่วาดใหม่ทุกเฟรม และไม่วาดคนเดินถนน
const FARZ=1.3;let FAR=null,netV=0;
const isFar=()=>Z<FARZ&&!!RG&&RG.done&&(()=>{regionBake();return!!RG.done})();
function farKey(s){let h=netV;for(const b of S.b)h=(h*31+b.id*7+(b.hl||0)*3+(b.f?1:0))|0;for(const p in S.own){const n=S.own[p];h=(h*31+n.length+n.charCodeAt(0)+n.charCodeAt(1)*3)|0}
  return[S.at,S.era,view?1:0,tool?1:0,S.dryNow?1:0,Math.floor(S.clock/34),RG.key,h,S.nav||0,fleetOut()?1:0,Object.values(S.nat).filter(o=>o.tr&&!o.dead).length,Object.keys(S.rd||{}).length,s].join()}
// แบ่งวาดทีละไม่เกิน 8 มิลลิวินาที เสร็จแล้วค่อยสลับภาพ จึงไม่สะดุดตอนเมืองเปลี่ยน
function farBase(statics,now){
  const[a,b]=OM(),W=(HX+a)*2,H=N*16+b*2,sc=[.5,.65,.8,1,1.25].find(q=>q>=RK-.02)||1.25,key=farKey(sc);FAR=FAR||{show:null,key:'',job:null,spare:null};
  if(FAR.key!==key&&(!FAR.job||FAR.job.key!==key)){let c=FAR.job?FAR.job.c:FAR.spare;const w=Math.ceil(W*sc),h=Math.ceil(H*sc);FAR.spare=null;if(!c||c.width!==w||c.height!==h)c=mkCanvas(w,h);FAR.job={key,c,i:-2,at:S.at,L:statics()}}
  const J=FAR.job;if(J){const keep=[g,cam,CW,CH],t0=performance.now(),all=!FAR.show||FAR.at!==S.at;g=J.c.getContext('2d');g.setTransform(sc,0,0,sc,0,0);g.globalAlpha=1;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';cam={x:-HX-a,y:-b};CW=W;CH=H;
    isBake=1;try{while(J.i<J.L.length&&(all||performance.now()-t0<8)){if(J.i===-2)drawRegion(now,1);else if(J.i===-1)g.drawImage(ground,Math.round(-cam.x)-OX,Math.round(-cam.y),N*32+8,N*16+8);else{const[,n,x,y,o]=J.L[J.i];drawOne(n,x,y,o,now,1)}J.i++}}finally{isBake=0;[g,cam,CW,CH]=keep}
    if(J.i>=J.L.length){FAR.spare=FAR.show;FAR.show=J.c;FAR.key=key;FAR.at=J.at;FAR.job=null}}
  g.imageSmoothingQuality='low';g.drawImage(FAR.show,Math.round(-cam.x)-HX-a,Math.round(-cam.y)-b,W,H)}
