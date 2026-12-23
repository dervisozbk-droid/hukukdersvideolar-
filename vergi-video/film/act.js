// Oyunculuk: replik zamanından dudak, bakış, jest, göz kırpma, dinleme tepkisi üretir.
const VIS={a:[.95,0,.3],e:[.62,0,.7],ı:[.4,0,.4],i:[.34,0,1],o:[.66,.8,0],ö:[.58,.9,0],u:[.36,1,0],ü:[.32,1,0],â:[.95,0,.3],î:[.34,0,1],m:[0,0,0],b:[0,0,0],p:[0,0,0],f:[.12,0,.2],v:[.14,0,.2]," ":[.03,0,0]};
function vis(sec,l,u){let o=0,r=0,w=0,W=0;const T=l.ts;if(u<l.a-.08||u>l.z+.12)return[0,0,0];let lo=0,hi=T.length-1;while(lo<hi){const m=(lo+hi+1)>>1;T[m]<=u?lo=m:hi=m-1}
  for(let i=Math.max(0,lo-3);i<=Math.min(T.length-1,lo+3);i++){const c=l.x[i],v=VIS[c]||(/[.,:;?!]/.test(c)?[0,0,0]:[.24,0,.3]),e=T[i+1]??l.z,m=(T[i]+Math.min(e,T[i]+.16))/2,k=Math.exp(-Math.pow((u+.025-m)/.05,2));o+=v[0]*k;r+=v[1]*k;w+=v[2]*k;W+=k}
  if(W<1e-4)return[0,0,0];let g=1;if(sec.env.length){const f=u*30,i=Math.floor(f),a=sec.env[i]||0,b=sec.env[i+1]||0;g=cl(mix(a,b,f-i)/26+.0,0,1.12)}return[o/W*g,r/W,w/W]}
function keyAt(ks,u){let i=0;while(i<ks.length-1&&ks[i+1][0]<=u)i++;return i}
function kmix(ks,u,d,f){const i=keyAt(ks,u);if(i==0)return[ks[0][1],ks[0][1],1];return[ks[i-1][1],ks[i][1],f((u-ks[i][0])/d)]}
function blink(id,u){const s=id.charCodeAt(0);for(let k=Math.floor(u/3.3)-1;k<=Math.floor(u/3.3);k++){const t=k*3.3+hash(k,s)*2.8,d=hash(k,s+9);for(const q of d>.82?[t,t+.24]:[t]){const x=(u-q)/.15;if(x>0&&x<1)return Math.sin(Math.min(1,x*1.35)*Math.PI)**.6||0}}return 0}
// ac: {id,x,y,s,f,ex:[[t,ad]],pz:[[t,ad]],lk:[[t,hedef]],mv:[[t,x]],hold,...}
function actor(sec,u,ac,all){const id=ac.id,mine=sec.lines.filter(l=>l.r==id&&!ac.mute),cur=mine.find(l=>u>=l.a-.1&&u<=l.z+.15),any=sec.lines.find(l=>u>=l.a-.05&&u<l.z+.1);const sd=id.charCodeAt(0);
  // ifade: önce göz kırpma + çökme, sonra yeni yüz
  const ek=ac.ex||[[0,"neutral"]],ei0=keyAt(ek,u),[ea,eb,k0]=kmix(ek.map(([t,n])=>[t,n]),u,.34,x=>x),A=FX[ea],B=FX[eb],ex={};const kk=back(cl(k0*1.1),1.9);for(const p in X0)ex[p]=mix(A[p],B[p],["bl","br","an","ti","sho"].includes(p)?kk:eo(k0));
  const since=u-ek[ei0][0],big=["shocked","grin","annoyed","relieved"].includes(eb)?1:.45;let sq=ei0&&since<.5?(since<.09?since/.09*.045:-Math.sin((since-.09)/.41*Math.PI*1.5)*.035*Math.exp(-(since-.09)*5))*big:0;
  let bl=blink(id,u);if(ei0&&since<.15)bl=Math.max(bl,Math.sin(since/.15*Math.PI));
  // jest
  let pk=ac.pz?ac.pz.slice():[];if(!ac.fixed)for(const l of mine){let n=0;const L=TALK[id]||TALK.S;for(let i=0;i<l.x.length;i++)if(i==0||(/[.,:?!]/.test(l.x[i-1])&&i>3&&l.x[i]==" ")){const t=l.ts[i]-.12;if(!pk.some(q=>q[2]!=="a"&&q[0]>t-1.0&&q[0]<t+1.6))pk.push([t,L[Math.floor(hash(l.a*7+n,sd)*L.length)],"a"]);n++}
     if(!pk.some(q=>q[0]>l.z-.2&&q[0]<l.z+1.2))pk.push([l.z+.35,ac.idle||"rest","a"])}
  pk.sort((a,b)=>a[0]-b[0]);if(!pk.length||pk[0][0]>0)pk.unshift([-9,ac.idle||"rest"]);
  const i=keyAt(pk,u),P=PZ[pk[i][1]],Q=PZ[pk[Math.max(0,i-1)][1]],du=u-pk[i][0],hm=(n,dl)=>{const k=i?back((du-dl)/.42,1.15):1,m=cl((du-dl)/.42);return[mix(Q[n][0],P[n][0],k)+Math.sin(m*Math.PI)*8,mix(Q[n][1],P[n][1],k)-Math.sin(m*Math.PI)*14]};
  const F=hm("F",.04),Bk=hm("B",.1);let Fh=(i&&du<.2?Q:P).F[2],Bh=(i&&du<.26?Q:P).B[2];
  // dudak + vurgu
  let o=0,rd=0,wd=0,beat=0;if(cur){[o,rd,wd]=vis(sec,cur,u);const f=Math.floor(u*30);let s=0;for(let q=-4;q<=4;q++)s+=sec.env[f+q]||(sec.env.length?0:18);beat=cl(s/9/40);F[1]-=beat*13;F[0]+=beat*5;Bk[1]-=beat*7}
  // bakış
  let tg=(ac.lk||[]).slice();if(!ac.lkOnly)for(let n=0;n<sec.lines.length;n++){const l=sec.lines[n];if(l.r=="N"||!all.some(a=>a.id==l.r))continue;if(l.r!=id){const d=.16+hash(n,sd)*.22;if(!tg.some(q=>Math.abs(q[0]-l.a)<.8&&!q[2]))tg.push([l.a+d,l.r,1])}else{const pr=[...sec.lines.slice(0,n)].reverse().concat(sec.lines.slice(n+1)).find(m=>m.r!=id&&m.r!="N"&&all.some(a=>a.id==m.r));if(pr&&!tg.some(q=>Math.abs(q[0]-l.a)<.8&&!q[2]))tg.push([l.a-.05,pr.r,1])}}
  tg.sort((a,b)=>a[0]-b[0]);if(!tg.length||tg[0][0]>0)tg.unshift([-9,ac.look||(all.find(a=>a.id!=id)||{id:"cam"}).id]);
  const X=ac.X(u),hy=ac.y-(CAST[id].leg*(ac.sit?0:1)+(ac.sit?120:0)+CAST[id].tor+CAST[id].hh)*ac.s;
  const dir=g=>{if(g=="cam")return[.12,0];if(g=="down")return[.35,.95];if(g=="up")return[.2,-.9];if(g=="away")return[-.8,.2];let p=g;if(typeof g=="string"){const a=all.find(q=>q.id==g);if(!a)return[.1,0];const c=CAST[g];p=[a.X(u),a.y-((a.sit?120:c.leg)+c.tor+c.hh)*a.s]}const dx=(p[0]-X)*ac.f,dy=p[1]-hy;const m=Math.hypot(dx,dy)||1;return[cl(dx/Math.max(260,m)*1.05,-1,1),cl(dy/Math.max(260,m),-1,1)]};
  const gz=(tt,d)=>{const n=keyAt(tg,tt),a=dir(tg[Math.max(0,n-1)][1]),b=dir(tg[n][1]),k=n?eio((tt-tg[n][0])/d):1;return[mix(a[0],b[0],k),mix(a[1],b[1],k)]};
  const g=gz(u,.13),h=gz(u-.09,.34),sc=Math.floor(u/.83+hash(sd)),sx=(hash(sc,sd)-.5)*.16,sy=(hash(sc,sd+3)-.5)*.1;
  // dinleme: söz sonunda küçük baş sallama
  let nod=beat*.55*Math.sin(u*5.3+sd)+(cur?beat*.35:0);if(!cur)for(const l of sec.lines)if(l.r!=id&&l.r!="N"&&hash(l.a,sd)>.42){const q=(u-l.z+.25)/.55;if(q>0&&q<1)nod+=Math.sin(q*Math.PI*2)*.5}
  const v=(ac.X(u+.05)-ac.X(u-.05))/.1,mov=Math.abs(v)>25;const st={x:X,y:ac.y,s:ac.s,f:ac.f,sit:ac.sit,ex,F,B:Bk,Fh,Bh,o,rd,wd,tk:cur?1:0,bl:ac.shut?1:bl,sq,br:Math.sin(u*1.9+sd)*.5+.5,turn:h[0]*.8,gx:cl((g[0]-h[0]*.35)*1.15+sx,-1,1),gy:cl(g[1]*.9+sy,-1,1),nod:nod+h[1]*.8,tilt:(cur?Math.sin(u*2.1+sd)*.028*(.4+beat):0)+Math.sin(u*.53+sd)*.01,
    lean:(ac.lean||0)+(cur?.035+beat*.02:0)+(mov?.07*Math.sign(v)*ac.f:0),wk:mov?X/ac.s/62*(ac.f):0,swk:(u*.6)%1};
  if(ac.tw)ac.tw(st,u);return person(id,{...st,prop:ac.prop&&((...a)=>ac.prop(u,...a)),front:ac.front&&((...a)=>ac.front(u,...a)),behind:ac.behind&&((...a)=>ac.behind(u,...a))})}
