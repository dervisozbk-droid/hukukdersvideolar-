// Çizim çekirdeği + kukla sistemi. Her şey yalnız zamana bağlıdır (kare kare aynı sonuç).
const INK="#26201d",CR="#f4ead7",RED="#cf4430",MUS="#e2a52f",TEAL="#2c6e70",PINK="#e9b59c",SKY="#a9c9c4",KRAFT="#d0a56b",PAPER="#fffaf0",GRN="#5d7f4a";
let C,boil=0,cnt=0,still=false; // aktif bağlam
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,k)=>a+(b-a)*k;
const eio=k=>{k=cl(k);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}, eo=k=>1-Math.pow(1-cl(k),3), ei=k=>Math.pow(cl(k),3), back=(k,s=1.5)=>{k=cl(k)-1;return 1+(s+1)*k*k*k+s*k*k};
const hash=(a,b=0)=>{let x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
const ramp=(t,a,d=.4,f=eo)=>f((t-a)/d);
const J=()=>still?0:(hash(++cnt,boil)-.5)*2.1;
function curve(p,closed,ten=.5){ // Catmull-Rom, titrek nokta
  const q=p.map(a=>[a[0]+J(),a[1]+J(),a[2]]),n=q.length;C.beginPath();C.moveTo(q[0][0],q[0][1]);
  for(let i=0;i<(closed?n:n-1);i++){const a=q[closed?(i-1+n)%n:Math.max(i-1,0)],b=q[i],c=q[(i+1)%n],d=q[closed?(i+2)%n:Math.min(i+2,n-1)];
    const t1=b[2]?0:ten/6,t2=c[2]?0:ten/6; C.bezierCurveTo(b[0]+(c[0]-a[0])*t1,b[1]+(c[1]-a[1])*t1,c[0]-(d[0]-b[0])*t2,c[1]-(d[1]-b[1])*t2,c[0],c[1]);}
  if(closed)C.closePath();}
function dark(h,k=.82){const n=parseInt(h.slice(1),16);return `rgb(${(n>>16)*k|0},${((n>>8)&255)*k|0},${(n&255)*k|0})`}
// kapalı şekil: gölge hilali + hafif kaymış baskı + mürekkep
function sh(p,f,o={}){const {lw=5,sx=9,sy=9,shade=.84,ten=1,ink=INK}=o;const c0=cnt;C.lineJoin=C.lineCap="round";
  if(f){curve(p,1,ten);C.fillStyle=shade<1?dark(f,shade):f;C.fill();if(shade<1){C.save();C.clip();C.translate(-sx,-sy);cnt=c0;curve(p,1,ten);C.fillStyle=f;C.fill();C.restore();}}
  if(lw){cnt=c0;curve(p,1,ten);C.lineWidth=lw;C.strokeStyle=ink;C.stroke();}}
function ln(p,lw=5,col=INK,ten=1){C.lineJoin=C.lineCap="round";curve(p,0,ten);C.lineWidth=lw;C.strokeStyle=col;C.stroke()}
const R=(x,y,w,h)=>[[x,y,1],[x+w,y,1],[x+w,y+h,1],[x,y+h,1]];
const E=(x,y,a,b=a,n=10,r=0)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832;const X=Math.cos(t)*a,Y=Math.sin(t)*b;return[x+X*Math.cos(r)-Y*Math.sin(r),y+X*Math.sin(r)+Y*Math.cos(r)]});
const rect=(x,y,w,h,f,o)=>sh(R(x,y,w,h),f,o), ell=(x,y,a,b,f,o)=>sh(E(x,y,a,b),f,o);
function limb(p,w,col,lw=5,T=1){const c0=cnt;C.lineCap=C.lineJoin="round";curve(p,0,T);C.lineWidth=w+lw*2;C.strokeStyle=INK;C.stroke();cnt=c0;curve(p,0,T);C.lineWidth=w;C.strokeStyle=col;C.stroke()}
function tx(s,x,y,sz,o={}){const {f="Rakkas",c=INK,al="center",r=0,w=f=="Rakkas"?400:800,max}=o;C.save();C.translate(x,y);C.rotate(r);C.font=`${w} ${sz}px ${f}`;C.textAlign=al;C.textBaseline="middle";
  if(max){const m=C.measureText(s).width;if(m>max)C.scale(max/m,max/m)}C.fillStyle=c;C.fillText(s,0,0);C.restore()}
const hand=(s,x,y,sz,o={})=>tx(s,x,y,sz,{f:"Grandstander",...o});
function G(x,y,s,r,fn){C.save();C.translate(x,y);C.rotate(r||0);C.scale(s,s);fn();C.restore()}
const pop=(x,y,k,fn,r=0)=>{if(k>0)G(x,y,Math.max(.001,back(k)),r*(1-cl(k)),fn)};

// ---------- ifadeler
const X0={bl:0,br:0,an:0,lid:.92,low:0,sm:.08,sk:0,mo:0,mw:1,pu:1,bsh:0,ti:0,sw:0,sho:0};
const FX={
 neutral:{},happy:{bl:.3,br:.35,low:.4,sm:.85,mw:1.1,bsh:.5},grin:{bl:.35,br:.35,low:.5,sm:1,mo:.28,mw:1.2,bsh:.6},
 shocked:{bl:1.05,br:1.1,an:-.15,lid:1.28,sm:-.12,mo:.55,mw:.75,pu:.68,sho:.5},
 worried:{bl:.45,br:.4,an:-.75,lid:1.02,sm:-.5,mw:.85,ti:-.05,sho:.3},
 annoyed:{bl:-.45,br:-.35,an:.75,lid:.74,low:.22,sm:-.55,mw:.95,ti:.03},
 skeptic:{bl:-.4,br:.85,an:.15,lid:.7,low:.12,sm:-.15,sk:.4,mw:.8,ti:.09},
 sly:{bl:.05,br:.65,an:.25,lid:.6,low:.35,sm:.6,sk:.5,ti:-.08},
 sheepish:{bl:.6,br:.45,an:-.6,lid:.84,low:.15,sm:.3,sk:-.5,mw:1.15,bsh:.9,ti:.1,sw:1,sho:.55},
 stern:{bl:-.28,br:-.25,an:.42,lid:.8,low:.08,sm:-.2,mw:.85},
 think:{bl:.35,br:-.2,an:-.05,lid:.78,sm:-.1,sk:.45,mw:.7,ti:.1},
 proud:{bl:.45,br:.5,lid:.52,low:.2,sm:.65,sk:.2,ti:-.1},
 relieved:{bl:.45,br:.45,an:-.25,lid:.16,low:.15,sm:.6,sho:-.3},
 disgust:{bl:-.2,br:.15,an:.5,lid:.42,low:.6,sm:-.8,sk:-.35,mo:.12,mw:1.05,ti:.08},
 plead:{bl:.75,br:.75,an:-.95,lid:1.1,sm:-.3,mw:.8,pu:1.2,ti:-.06},
 dreamy:{bl:.55,br:.55,an:-.2,lid:.62,low:.3,sm:.8,bsh:.7,ti:-.12}};
for(const k in FX)FX[k]={...X0,...FX[k]};
// ---------- el/duruş: göğüsten uzaklık; ön el F, arka el B  [x,y,el]
const PZ={
 rest:{F:[74,192,"fist"],B:[-74,190,"fist"]},clasp:{F:[26,128,"fist"],B:[2,132,"fist"]},hips:{F:[70,150,"fist"],B:[-70,150,"fist"]},
 open:{F:[142,78,"up"],B:[-52,150,"fist"]},open2:{F:[136,64,"up"],B:[-118,84,"up"]},shrug:{F:[150,26,"up"],B:[-150,26,"up"]},
 point:{F:[176,6,"point"],B:[-70,150,"fist"]},pointup:{F:[138,-66,"pointup"],B:[-70,150,"fist"]},stop:{F:[148,-18,"palm"],B:[-60,160,"fist"]},
 chin:{F:[42,16,"fist"],B:[28,108,"fist"]},cross:{F:[-44,88,"fist"],B:[52,96,"fist"]},cheeks:{F:[94,-26,"palm"],B:[-94,-26,"palm"]},
 heart:{F:[8,72,"palm"],B:[-74,190,"fist"]},scratch:{F:[70,190,"fist"],B:[-92,-96,"fist"]},hold:{F:[72,96,"fist"],B:[-34,100,"fist"]},
 hug:{F:[-30,70,"palm"],B:[46,112,"palm"]},raise:{F:[96,-150,"palm"],B:[-70,150,"fist"]},give:{F:[178,52,"up"],B:[-60,160,"fist"]},
 read:{F:[70,56,"fist"],B:[-26,58,"fist"]},plead:{F:[44,74,"palm"],B:[16,80,"palm"]},desk:{F:[92,150,"fist"],B:[-60,156,"fist"]},cheer:{F:[120,-140,"palm"],B:[-120,-140,"palm"]},hammer:{F:[118,-40,"fist"],B:[-60,156,"fist"]}};
const TALK={S:["open","clasp","open2","heart","open"],O:["clasp","point","open","hips","clasp"],C:["clasp","open","scratch","open2","clasp"],R:["open2","hips","open","pointup","open2"],H:["desk","open","pointup","desk"],K:["open","rest"],P:["open","rest"],W:["clasp","open"]};
// ---------- oyuncular
const CAST={
 S:{leg:196,tor:176,sw:112,hip:98,hw:76,hh:92,skin:"#e6ad82",hair:"#3b2420",top:"#3b8183",bot:"#3a3a4d",arm:32,ap:MUS},
 O:{leg:246,tor:196,sw:116,hip:88,hw:66,hh:104,skin:"#ecc3a0",hair:"#7d7a75",top:"#8a6f54",bot:"#40372f",arm:34,coat:1,mus:1,gl:1},
 C:{leg:152,tor:160,sw:112,hip:112,hw:84,hh:82,skin:"#f0c49c",hair:"#8c4a24",top:"#6d8c55",bot:"#59503f",arm:34,card:1},
 R:{leg:172,tor:204,sw:166,hip:168,hw:92,hh:98,skin:"#d99a72",hair:"#2b2424",top:"#a5352f",bot:"#332f3a",arm:44,vest:1,mus:2},
 H:{leg:190,tor:198,sw:142,hip:150,hw:76,hh:96,skin:"#e2b391",hair:"#e9e6df",top:"#2b2730",bot:"#2b2730",arm:46,robe:1,mus:3},
 K:{leg:104,tor:110,sw:78,hip:70,hw:74,hh:78,skin:"#efbf97",hair:"#53301f",top:RED,bot:"#33515f",arm:26,cap:"#2c6e70"},
 P:{leg:200,tor:176,sw:118,hip:98,hw:72,hh:90,skin:"#dba27b",hair:"#2f2622",top:"#e2b341",bot:"#2d3e55",arm:32,cap:"#2d3e55",bag:1},
 W:{leg:178,tor:160,sw:100,hip:112,hw:74,hh:86,skin:"#c98d66",hair:"#1f1a1c",top:"#b45b77",bot:"#40415c",arm:28,long:1}};
function ik(a,b,l1,l2,bend){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,m=(l1+l2)*.985;if(d>m){dx*=m/d;dy*=m/d;d=m}
  const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k));return[[a[0]+dx/d*k-dy/d*h*bend,a[1]+dy/d*k+dx/d*h*bend],[a[0]+dx,a[1]+dy]]}
function elb(s,h,l1,l2,side){const A=ik(s,h,l1,l2,1),B=ik(s,h,l1,l2,-1);const low=cl((h[1]-s[1]-70)/60); // eller aşağıdayken dirsek dışa, yukarıdayken aşağı
 const sc=q=>q[0][1]*(1-low)+q[0][0]*side*(low+.35);return sc(A)>sc(B)?A:B}
function drawHand(p,ang,type,c,s,side=1){C.save();C.translate(p[0],p[1]);if(type=="up"){C.scale(side,1);ang=-.3}else if(type=="pointup")ang=-1.45;else if(type=="palm"){const d=Math.atan2(Math.sin(ang+1.57),Math.cos(ang+1.57));ang=-1.57+d*.45}C.rotate(ang);C.scale(s,s);const L=(q,w=11)=>limb(q,w,c,3.6);
  // yerel +x = parmak yönü
  if(type=="point"||type=="pointup"){L([[4,-4],[24,-8],[50,-8]]);sh(E(6,2,19,17),c,{lw:4,sx:3,sy:3});ln([[14,3],[21,8]],3);L([[-2,-12],[10,-20]],10)}
  else if(type=="palm"){for(const[a,l]of[[-.34,36],[-.1,42],[.13,40],[.36,33]])L([[10,a*28],[10+l*Math.cos(a),a*28+l*Math.sin(a)]]);sh(E(6,0,20,20),c,{lw:4,sx:3,sy:3});C.fillStyle=c;C.beginPath();C.ellipse(13,0,13,14,0,0,7);C.fill();L([[-2,14],[10,30]],11)}
  else if(type=="up"){for(const[a,l]of[[-.1,30],[.12,34],[.34,28]])L([[10,a*24],[10+l*Math.cos(a),a*24+l*Math.sin(a)]],11);sh(E(5,2,19,16),c,{lw:4,sx:3,sy:3});C.fillStyle=c;C.beginPath();C.ellipse(13,4,11,10,0,0,7);C.fill();L([[2,-9],[16,-26]],10)}
  else{sh(E(4,0,19,18),c,{lw:4.4,sx:4,sy:4});ln([[14,-7],[20,-6]],3);ln([[15,0],[22,1]],3);ln([[14,7],[20,8]],3)}
  C.restore()}
// st: {x,y,s,f(yön),lean,turn,nod,ex,F,B,o,rd,wd,gx,gy,bl(blink),sq,wk(yürüme fazı),sit,prop(fn el konumları)}
function person(id,st){const c=CAST[id],e=st.ex;C.save();C.translate(st.x,st.y);const S=st.s||1,q=st.sq||0;C.scale(S*(st.f||1)*(1+q*.6),S*(1-q));
 const br=st.br||0,lean=st.lean||0,sho=(e.sho||0)*-12-br*2;
 const hip=[0,st.sit?-120:-c.leg+Math.abs(Math.sin(st.wk||0))*-6*(st.wk?1:0)],up=[Math.sin(lean),-Math.cos(lean)];
 const ch=[hip[0]+up[0]*c.tor,hip[1]+up[1]*(c.tor+br*2.5)];const at=(x,y)=>[ch[0]+x,ch[1]+y];
 const tw=1-Math.abs(st.turn||0)*.12,sF=at(c.sw/2*tw-8,20+sho),sB=at(-c.sw/2*tw+8,20+sho);const l1=c.tor*.47+12,l2=c.tor*.45+12;
 const hF=at(st.F[0]*(c.sw/118),st.F[1]*(c.tor/176)),hB=at(st.B[0]*(c.sw/118),st.B[1]*(c.tor/176));
 const [eF,wF]=elb(sF,hF,l1,l2,1),[eB,wB]=elb(sB,hB,l1,l2,-1);
 const hs=c.arm/33*1.08,slv=c.top;
 // bacaklar
 if(!st.sit){const w=st.wk;for(const k of[-1,1]){const ph=(w||0)+(k>0?0:Math.PI),fx=w?Math.sin(ph)*62:k*c.hip*.27,fy=w?-Math.max(0,Math.cos(ph))*30:0;const h=[k*c.hip*.22,hip[1]+6];const[kn,ft]=ik(h,[fx,fy-20],c.leg*.47,c.leg*.46,-1);
   limb([h,kn,ft],c.arm*1.2,c.bot,5,.9);sh([[ft[0]-20,ft[1]+20],[ft[0]-18,ft[1]-6],[ft[0]+12,ft[1]-8],[ft[0]+42,ft[1]+8],[ft[0]+44,ft[1]+20]],"#3a2a24",{lw:4.5,sx:3,sy:4})}}
 const armB=()=>{limb([sB,eB,wB],c.arm,c.vest?"#f0e4d2":dark(slv,.86),5,1);drawHand(wB,Math.atan2(wB[1]-eB[1],wB[0]-eB[0]),st.Bh,c.skin,hs,-1)};
 const backOver=st.B[1]<130&&st.B[0]>-60;if(!backOver)armB();
 if(st.behind)st.behind(ch,wF,wB);
 // gövde
 const h2=c.hip/2,s2=c.sw/2*tw;const T=[[hip[0]-h2,hip[1]+8],[mix(hip[0],ch[0],.45)-h2*(c.vest?1.16:.98),mix(hip[1],ch[1],.45)],[ch[0]-s2,ch[1]+34+sho],[ch[0]-s2*.62,ch[1]+4+sho],[ch[0]+s2*.62,ch[1]+4+sho],[ch[0]+s2,ch[1]+34+sho],[mix(hip[0],ch[0],.45)+h2*(c.vest?1.28:1),mix(hip[1],ch[1],.45)],[hip[0]+h2,hip[1]+8]];
 // boyun
 const hc=[ch[0]+up[0]*c.hh*.8+(st.turn||0)*7+(e.ti||0)*30,ch[1]-c.hh*.86+(st.nod||0)*8+2];
 limb([[ch[0],ch[1]+20],[mix(ch[0],hc[0],.5),ch[1]-20]],c.hw*.42,dark(c.skin,.86),4.5);
 if(c.robe||c.coat){const L=c.robe?-20:hip[1]+118;T[0]=[hip[0]-h2-18,st.sit?hip[1]+30:L,1];T[7]=[hip[0]+h2+18,st.sit?hip[1]+30:L,1]}else{T[0][2]=T[7][2]=1}
 sh(T,c.vest?"#f0e4d2":c.top,{sx:14,sy:6});dress(id,c,hip,ch,h2,s2,sho,st);
 if(backOver)armB();
 head(id,c,hc,st);
 if(st.prop)st.prop(ch,wF,wB,hc);
 limb([sF,eF,wF],c.arm,c.vest?"#f0e4d2":slv,5,1);if(c.robe)ln([[wF[0]-14,wF[1]-10],[wF[0]+4,wF[1]+16]],5,RED);
 drawHand(wF,Math.atan2(wF[1]-eF[1],wF[0]-eF[0]),st.Fh,c.skin,hs);
 if(st.front)st.front(ch,wF,wB,hc);
 C.restore();return{hc:[st.x+hc[0]*S*(st.f||1),st.y+hc[1]*S]}}
function dress(id,c,hip,ch,h2,s2,sho,st){const y=ch[1]+sho,x=ch[0],tu=(st.turn||0)*8;
 if(c.ap){sh([[x-26+tu,y+44],[x+30+tu,y+44],[x+38+tu,y+96],[hip[0]+h2+5,hip[1]-14],[hip[0]+h2+16,st.sit?hip[1]+30:hip[1]+92,1],[hip[0]-h2-12,st.sit?hip[1]+30:hip[1]+92,1],[hip[0]-h2-4,hip[1]-14],[x-34+tu,y+96]],c.ap,{sx:10,sy:6});ln([[x-26+tu,y+44],[x-36,y+6]],7,dark(c.ap,.8));ln([[x+30+tu,y+44],[x+38,y+6]],7,dark(c.ap,.8));sh([[hip[0]-24,hip[1]-16,1],[hip[0]+32,hip[1]-16,1],[hip[0]+28,hip[1]+24],[hip[0]-18,hip[1]+24]],dark(c.ap,.92),{lw:3.5,shade:1})}
 if(c.coat){sh([[x-18+tu,y+4],[x+18+tu,y+4],[x+12+tu,y+92],[x-8+tu,y+92]],PAPER,{lw:3.5,shade:1});sh([[x-4+tu,y+12],[x+8+tu,y+12],[x+13+tu,y+66],[x+2+tu,y+86],[x-8+tu,y+66]],"#26364f",{lw:3.5,shade:1});
   for(const k of[-1,1])sh([[x+k*20+tu,y-2],[x+k*46,y+22],[x+k*34,y+50],[x+k*8+tu,y+98]],dark(c.top,.9),{lw:4,shade:1});ln([[x+2,y+98],[hip[0]+6,hip[1]+(st.sit?20:110)]],4);for(const k of[0,1])ell(x+18,y+118+k*40,5,5,INK,{lw:0,shade:1})}
 if(c.card){sh([[x-20+tu,y+2],[x+20+tu,y+2],[x+22,hip[1]+4],[x-16,hip[1]+4]],PAPER,{lw:3.5,shade:1});for(const k of[-1,1])sh([[x+k*6+tu,y+2],[x+k*30+tu,y-4],[x+k*20+tu,y+24]],PAPER,{lw:3.5,shade:1});for(let k=0;k<3;k++)ell(x+3,y+42+k*34,3.4,3.4,INK,{lw:0,shade:1});ln([[hip[0]-h2+4,hip[1]-6],[x-18,hip[1]-2]],3);ln([[x+24,hip[1]-2],[hip[0]+h2-4,hip[1]-6]],3)}
 if(c.vest){for(let k=-2;k<=2;k++)ln([[x+k*30,y+10],[x+k*30,y+44]],2.5,"#c9785e");for(const k of[-1,1])sh([[x+k*s2*.62,y+10],[x+k*20+tu,y+96],[x+k*3+tu,hip[1]-2],[hip[0]+k*h2*.98,hip[1]+6],[hip[0]+k*h2*1.16,mix(hip[1],y,.42)],[x+k*s2*.93,y+66]],c.top,{sx:k>0?10:4,sy:5,lw:4.5});for(let k=0;k<3;k++)ell(x+tu,y+124+k*30,4.5,4.5,MUS,{lw:2.5,shade:1});
   sh([[x-20+tu,y+4],[x+tu,y+16],[x+20+tu,y+4],[x+16+tu,y+30],[x+tu,y+20],[x-16+tu,y+30]],MUS,{lw:3.5,shade:1});ln([[x+16+tu,y+130],[x+46,y+150],[x+70,y+132]],4,MUS)}
 if(c.robe){sh([[x-40,y+2],[x+40,y+2],[x+24+tu,y+60],[x+tu,y+84],[x-24+tu,y+60]],RED,{lw:4.5,sx:5,sy:5});sh([[x-16+tu,y+2],[x+16+tu,y+2],[x+tu,y+44]],PAPER,{lw:3.5,shade:1});ln([[x-34,y+22],[x+tu,y+72],[x+34,y+22]],5,GRN)}
 if(c.bag){ln([[x-s2+8,y+18],[hip[0]+h2-4,hip[1]-20]],9,"#6b432b");sh(R(hip[0]+h2-34,hip[1]-30,64,54),"#8a5736",{lw:4.5});ln([[hip[0]+h2-34,hip[1]-10],[hip[0]+h2+30,hip[1]-10]],3.5)}
 if(id=="K")for(let k=0;k<3;k++)ln([[x-s2+3,y+40+k*22],[x+s2-3,y+40+k*22]],7,PAPER)}
function head(id,c,p,st){const e=st.ex,W=c.hw,H=c.hh,tn=st.turn||0,fx=tn*W*.36,ny=(st.nod||0)*7+(st.gy||0)*5;C.save();C.translate(p[0],p[1]);C.rotate((e.ti||0)+(st.tilt||0));
 const jaw=(st.o||0)*9,wd=c.vest?1.06:id=="O"?.8:id=="C"?1.02:.84;
 // arka saç
 if(id=="S"){sh(E(-W*.72-tn*14,-H*.78,36,33,9),c.hair,{sx:7,sy:7});ln([[-W*.72-tn*14-14,-H*.8],[-W*.72-tn*14+8,-H*.95]],3.5,"#6b4637")}
 if(c.long)sh([[-W*1.1,-H*.2],[-W*.7,-H*1.12],[W*.7,-H*1.12],[W*1.1,-H*.2],[W*1.12,H*.95],[W*.4,H*.72],[-W*.4,H*.72],[-W*1.14,H*.95]],c.hair,{sx:8,sy:8});
 // kulaklar
 for(const k of[-1,1]){const vis=k*tn;if(vis<.55)sh(E(k*W*.99-tn*W*.16,6+ny*.4,13,19,8),c.skin,{lw:4.5,sx:3,sy:3})}
 sh([[-W*.97,-H*.25],[-W*.62,-H*.93],[0,-H*1.05],[W*.62,-H*.93],[W*.97,-H*.25],[W*.95,H*.28],[W*wd*.66+tn*5,H*.8+jaw],[tn*8,H*1.0+jaw],[-W*wd*.66+tn*5,H*.8+jaw],[-W*.95,H*.28]],c.skin,{sx:10,sy:7,lw:5.5});
 if(e.bsh>.05){C.globalAlpha=cl(e.bsh)*.42;C.fillStyle="#d9523a";for(const k of[-1,1]){C.beginPath();C.ellipse(fx+k*W*.6,H*.32+ny,W*.2,W*.13,0,0,7);C.fill()}C.globalAlpha=1}
 // saç
 if(id=="S"){sh([[-W*1.02,-H*.05],[-W*.98,-H*.66],[-W*.3,-H*1.18],[W*.5,-H*1.12],[W*1.02,-H*.5],[W*1.0,-H*.08],[W*.86,-H*.42],[W*.3+fx*.4,-H*.66],[-W*.35+fx*.4,-H*.44],[-W*.82,-H*.34]],c.hair,{sx:8,sy:8});sh([[-W*1.02,-H*.5],[-W*.55,-H*.98],[W*.1,-H*1.2],[W*.7,-H*1.03],[W*.62,-H*.84],[W*.08,-H*.98],[-W*.5,-H*.76],[-W*.94,-H*.3]],RED,{sx:4,sy:5,lw:4.5});for(const k of[0,1,2])ell(-W*.55+k*W*.5,-H*.83-(k==1)*20+(k==2)*2-6,4,4,PAPER,{lw:0,shade:1});ln([[W*.93,-H*.2],[W*1.02,H*.18],[W*.94,H*.36]],5,c.hair);
   C.globalAlpha=.85;C.fillStyle=PAPER;C.beginPath();C.ellipse(fx-W*.58,H*.38+ny,11,6,-.5,0,7);C.fill();C.globalAlpha=1}
 if(id=="O"){sh([[-W*1.0,H*.02],[-W*1.05,-H*.6],[-W*.5,-H*1.16],[W*.4,-H*1.2],[W*1.02,-H*.78],[W*1.0,H*.0],[W*.84,-H*.46],[W*.2,-H*.8],[-W*.52,-H*.62],[-W*.84,-H*.36]],c.hair,{sx:7,sy:7});ln([[-W*.45,-H*.68],[-W*.1,-H*.98],[W*.5,-H*1.05]],3,"#a5a29b");ln([[-W*.3,-H*.72],[W*.1,-H*.92]],3,"#a5a29b")}
 if(id=="C"){const Q=[];for(let i=0;i<13;i++){const a=Math.PI*(1.06-.0+ -i/12*1.12+1)-Math.PI*0,rr=1.16+(i%2)*.17;Q.push([Math.cos(a)*-W*rr*.96,Math.sin(a)*-H*rr*-1])}
   const pts=[];for(let i=0;i<13;i++){const a=Math.PI*(1.04+i/12*.92+ .0),rr=1.1+(i%2)*.16;pts.push([Math.cos(a)*W*rr,Math.sin(a)*H*rr-4])}pts.push([W*.8,-H*.42],[W*.45,-H*.58],[W*.1,-H*.44],[-W*.3,-H*.6],[-W*.8,-H*.38]);sh(pts,c.hair,{sx:7,sy:8});for(const k of[-.5,0,.5])ln([[W*k-9,-H*.92],[W*k+2,-H*1.02],[W*k+11,-H*.9]],3.2,"#bf6d3c");
   C.save();C.translate(W*.92,-H*.2);C.rotate(-.5);sh(R(-34,-6,74,11),MUS,{lw:3.5,shade:1});sh([[40,-6,1],[54,0,1],[40,5,1]],PINK,{lw:3.5,shade:1});C.restore();
   C.globalAlpha=.16;C.fillStyle=INK;C.beginPath();C.ellipse(fx*.7,H*.72,W*.62,H*.27,0,0,7);C.fill();C.globalAlpha=1}
 if(id=="R"){for(const k of[-1,1])sh([[k*W*1.0,H*.1],[k*W*1.1,-H*.2],[k*W*.98,-H*.52],[k*W*.84,-H*.3],[k*W*.88,H*.08]],c.hair,{lw:4.5,shade:1});C.globalAlpha=.5;C.strokeStyle="#fff3e2";C.lineWidth=8;C.lineCap="round";C.beginPath();C.arc(-W*.2,-H*.42,W*.56,3.7,4.5);C.stroke();C.globalAlpha=1}
 if(id=="H"){for(const k of[-1,1])sh([[k*W*.98,H*.25],[k*W*1.14,-H*.1],[k*W*1.06,-H*.62],[k*W*.62,-H*.98],[k*W*.8,-H*.45],[k*W*.86,H*.1]],c.hair,{sx:4,sy:5})}
 if(id=="W")sh([[-W*1.02,H*.1],[-W*1.0,-H*.6],[-W*.3,-H*1.14],[W*.5,-H*1.1],[W*1.02,-H*.5],[W*1.0,H*.1],[W*.8,-H*.4],[-W*.1,-H*.7],[-W*.8,-H*.3]],c.hair,{sx:6,sy:6});
 if(c.cap){sh([[-W*1.03,-H*.36],[-W*.9,-H*.95],[0,-H*1.28],[W*.9,-H*.95],[W*1.03,-H*.36]],c.cap,{sx:7,sy:6});sh([[-W*.2,-H*.5],[W*.6,-H*.6],[W*1.5,-H*.42],[W*1.42,-H*.3],[W*.4,-H*.4]],dark(c.cap,.8),{lw:4.5,shade:1})}
 // gözler
 const ey=-H*.06+ny,ed=W*.42,er=id=="K"?17:id=="R"?15:16.5,asym=1-Math.abs(tn)*.16;
 for(const k of[-1,1]){const x=fx+k*ed*(k*tn>0?asym:1),rw=er*(k*tn>0?.88:1)*.95,rh=er*1.18;const blk=st.bl||0,open=Math.max(0,e.lid*(1-blk)),pg=st.gx||0,pv=st.gy||0;
  C.save();C.beginPath();C.ellipse(x,ey,rw,rh*Math.max(1,e.lid),0,0,7);C.fillStyle="#fffdf7";C.fill();C.clip();
  C.fillStyle=INK;C.beginPath();C.ellipse(x+pg*rw*.52,ey+pv*rh*.42,er*.5*e.pu,er*.58*e.pu,0,0,7);C.fill();C.fillStyle="#fff";C.beginPath();C.arc(x+pg*rw*.52-3,ey+pv*rh*.42-5,3*e.pu,0,7);C.fill();
  const top=ey-rh*1.3+(1-Math.min(1,open))*rh*2.25,sl=e.an*k*-7;C.fillStyle=dark(c.skin,.88);
  C.beginPath();C.moveTo(x-40,ey-60);C.lineTo(x+40,ey-60);C.lineTo(x+rw+6,top+sl+rh*.3);C.quadraticCurveTo(x,top-3+rh*.12,x-rw-6,top-sl+rh*.3);C.fill();
  const lo=ey+rh*1.1-e.low*rh*1.05-blk*rh*.25;C.fillStyle=c.skin;C.beginPath();C.moveTo(x-40,ey+60);C.lineTo(x+40,ey+60);C.lineTo(x+rw+6,lo+3);C.quadraticCurveTo(x,lo-7,x-rw-6,lo+3);C.fill();C.restore();
  // kapak çizgisi
  C.lineCap="round";C.strokeStyle=INK;C.lineWidth=id=="S"||id=="W"?6:5;const ly=Math.max(ey-rh*Math.max(1,e.lid),Math.min(top+rh*.12,ey+rh*.72));C.beginPath();C.moveTo(x-rw-1,mix(ey,ly,.62)-sl*.7+2);C.quadraticCurveTo(x,ly-rh*.32,x+rw+1,mix(ey,ly,.62)+sl*.7+2);C.stroke();
  if((id=="S"||id=="W")&&open>.2){C.lineWidth=4;C.beginPath();C.moveTo(x+k*rw,mix(ey,ly,.6)+1);C.lineTo(x+k*(rw+8),mix(ey,ly,.6)-6);C.stroke()}
  if(e.low>.25||blk>.8){C.lineWidth=2.6;C.beginPath();C.moveTo(x-rw*.8,lo+4);C.quadraticCurveTo(x,lo-4,x+rw*.8,lo+4);C.stroke()}
  if(c.gl){C.lineWidth=4.5;C.strokeStyle="#3d3430";C.beginPath();C.ellipse(x,ey+1,rw+12,rh+10,0,0,7);C.stroke();C.globalAlpha=.16;C.fillStyle="#fff";C.fill();C.globalAlpha=1}
  // kaş
  const by=ey-rh-15-(k<0?e.bl:e.br)*15-(c.gl?7:0),bw=er*1.25,th=id=="R"?12:id=="H"?11:id=="S"||id=="W"?7:8.5;if(!c.cap)limbless([[x-k*bw*.85,by+e.an*11],[x,by-5-e.an*1],[x+k*bw*1.05,by+3-e.an*5]],th,id=="H"?"#cfcac0":c.hair)}
 if(c.gl){C.strokeStyle="#3d3430";C.lineWidth=4.5;C.beginPath();C.moveTo(fx-ed+er+10,ey-3);C.quadraticCurveTo(fx,ey-9,fx+ed-er-10,ey-3);C.stroke()}
 // burun
 const nx=fx*1.35,n0=H*.2+ny,d=tn>=0?1:-1,nz=id=="O"?1.25:id=="R"?1.3:id=="K"?.6:1;
 if(id=="R"||id=="C"){sh(E(nx+d*4,n0+2,15*nz,12*nz,8),dark(c.skin,.95),{lw:4,sx:4,sy:4})}else ln([[nx-d*1,n0-20*nz],[nx+d*13*nz,n0+4],[nx+d*3,n0+10]],4.5);
 // ağız
 const o=Math.max(st.o||0,e.mo*(1-(st.tk||0)*.8)),rd=st.rd||0,mw=W*.36*e.mw*(1-rd*.45)*(1+(st.wd||0)*.18),mx=fx*1.18+e.sk*6,my=H*.52+ny+jaw*.25,sm=e.sm*(1-o*.25),oh=o*H*.3;
 const cL=[mx-mw,my-sm*13+(e.sk<0?-5:3)*Math.abs(e.sk)],cR=[mx+mw,my-sm*13+(e.sk>0?-5:3)*Math.abs(e.sk)],uy=my-o*7+sm*3-rd*3,lo=my+oh+sm*7;
 const mp=()=>{C.beginPath();C.moveTo(...cL);C.quadraticCurveTo(mx,uy-3,...cR);C.quadraticCurveTo(mx+mw*.75,lo,mx,lo+2);C.quadraticCurveTo(mx-mw*.75,lo,...cL);C.closePath()};
 if(o>.07){mp();C.save();C.fillStyle="#5c1f1c";C.fill();C.clip();
   if(rd<.6){C.fillStyle="#fffaf0";C.fillRect(mx-mw*.86,uy-9,mw*1.72,9+Math.min(9,oh*.36))}C.fillStyle="#cc6a58";C.beginPath();C.ellipse(mx,lo+5,mw*.62,oh*.42,0,0,7);C.fill();C.restore();mp();C.lineWidth=4.5;C.strokeStyle=INK;C.lineJoin="round";C.stroke()}
 else{C.strokeStyle=INK;C.lineWidth=5;C.lineCap="round";C.beginPath();C.moveTo(...cL);C.quadraticCurveTo(mx,my+sm*11+2,...cR);C.stroke();if(Math.abs(sm)>.45){C.lineWidth=3.2;for(const[P,k]of[[cL,-1],[cR,1]]){C.beginPath();C.moveTo(P[0]+k*5,P[1]-6);C.quadraticCurveTo(P[0]+k*9,P[1],P[0]+k*4,P[1]+6);C.stroke()}}}
 // bıyık
 const uy2=uy-6;if(c.mus==1)sh([[mx-mw*.2-W*.36,uy2+3],[mx-W*.12,uy2-13],[mx,uy2-9],[mx+W*.12,uy2-13],[mx+W*.36+mw*.2,uy2+3],[mx,uy2-1]],c.hair,{lw:3.5,shade:1});
 if(c.mus==2)sh([[mx-W*.66,uy2-15-sm*5],[mx-W*.42,uy2+7],[mx-W*.1,uy2-16],[mx,uy2-10],[mx+W*.1,uy2-16],[mx+W*.42,uy2+7],[mx+W*.66,uy2-15-sm*5],[mx+W*.36,uy2+15-o*3],[mx,uy2+4],[mx-W*.36,uy2+15-o*3]],c.hair,{lw:4,shade:1});
 if(c.mus==3){sh([[-W*.92,H*.3],[-W*.6,H*.52],[mx-mw-14,uy2-8],[mx,uy2-11],[mx+mw+14,uy2-8],[W*.6,H*.52],[W*.92,H*.3],[W*.72,H*1.02+jaw],[tn*8,H*1.3+jaw],[-W*.72,H*1.02+jaw]],c.hair,{sx:6,sy:7,lw:4.5});if(o>.07){C.beginPath();C.ellipse(mx,my+oh*.35,mw*.72,Math.max(4,oh*.62),0,0,7);C.fillStyle="#5c1f1c";C.fill();C.save();C.clip();C.fillStyle="#cc6a58";C.beginPath();C.ellipse(mx,my+oh*.9,mw*.5,oh*.4,0,0,7);C.fill();C.restore();C.beginPath();C.ellipse(mx,my+oh*.35,mw*.72,Math.max(4,oh*.62),0,0,7);C.lineWidth=4;C.strokeStyle=INK;C.stroke()}else ln([[mx-mw*.7,my+4-sm*6],[mx,my+6+sm*4],[mx+mw*.7,my+4-sm*6]],4.5);ln([[-W*.4,H*.95],[-W*.3,H*1.08]],3,"#bdb8ad");ln([[W*.3,H*.98],[W*.24,H*1.1]],3,"#bdb8ad")}
 if(e.sw>.05){const k=st.swk||0;C.globalAlpha=cl(e.sw);sh([[W*.78,-H*.62+k*26],[W*.88,-H*.42+k*26],[W*.78,-H*.33+k*26],[W*.68,-H*.42+k*26]],"#9fd0dc",{lw:3.2,shade:1});C.globalAlpha=1}
 C.restore()}
function limbless(p,w,col){C.lineCap=C.lineJoin="round";C.beginPath();C.moveTo(...p[0]);C.quadraticCurveTo(p[1][0],p[1][1]-3,...p[2]);C.lineWidth=w;C.strokeStyle=col=="#cfcac0"?INK:col;C.stroke();if(col=="#cfcac0"){C.lineWidth=w-5;C.strokeStyle="#f4f1ea";C.stroke()}}
