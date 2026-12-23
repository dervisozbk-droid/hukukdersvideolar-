// Sahne motoru: planlar, kamera, bölüm kapakları, altyazı, efekt listesi
let SEC,SFX=[];const SC=[];
const A=(l,p,n=0)=>{const L=SEC.lines[l];let i=-1;p=p.replace(/İ/g,"i").replace(/I/g,"ı").toLowerCase();for(let k=0;k<=n;k++)i=L.x.indexOf(p,i+1);if(i<0){console.error("BULUNAMADI",SEC.i,l,p);i=0}return L.ts[i]};
const LA=l=>SEC.lines[l].a,LZ=l=>SEC.lines[l].z;
const snd=(t,n,v=1)=>{SFX.push([+(SEC.t0+SEC.pre+t).toFixed(2),n,v])};
const a=(id,x,o={})=>{const q={id,y:950,s:1.14,f:1,...o};const m=o.mv||[[-9,x]];q.X=u=>{let i=0;while(i<m.length-1&&m[i+1][0]<=u)i++;if(!m[i+1]&&!m[i][2])return m[i][1];const p=m[Math.max(0,i-(m[i][2]?1:0))];return m[i][2]?mix(p[1],m[i][1],eio((u-m[i][0])/m[i][2])*.6+cl((u-m[i][0])/m[i][2])*.4):m[i][1]};return q};
const headY=q=>q.y-((q.sit?120:CAST[q.id].leg)+CAST[q.id].tor+CAST[q.id].hh*.8)*q.s;
// plan: {t,bg,ac,cam:[[t,x,y,z,süre]],back(u),mid(u),top(u)}
const W2=[960,540,1];
const cu=(q,z=1.75,dx=0,dy=95)=>u=>[q.X(u)+dx+q.f*40/z*1.4,headY(q)+dy/z*1.3,z];
// diyalog kurgusu: geniş → konuşan yakın → dinleyen tepkisi
function dlg(acs,l0,l1,o={}){const cam=[[o.t??LA(l0)-9,...(o.wide||W2)]];let n=0;for(let l=l0;l<=l1;l++){const L=SEC.lines[l],q=acs.find(x=>x.id==L.r);if(!q)continue;const d=L.z-L.a,r=(o.react||{})[l];
   if(l==l0){if(d>3)cam.push([L.a+d*.45,cu(q,1.6)])}else if((o.keep||[]).includes(l))cam.push([L.a-.08,...(o.wide||W2)]);else cam.push([L.a-.1,cu(q,1.6+.15*(n++%2))]);
   if(r)cam.push([L.a+d*r[1],cu(acs.find(x=>x.id==r[0]),1.8)])}return cam}
function camAt(s,u){const K=s.cam||[[-9,...W2]];let i=0;while(i<K.length-1&&K[i+1][0]<=u)i++;const g=k=>typeof k[1]=="function"?k[1](u):[k[1],k[2],k[3]],d=typeof K[i][1]=="function"?K[i][2]:K[i][4];const b=g(K[i]);if(i&&d){const p=g(K[i-1]),k=eio((u-K[i][0])/d);return b.map((v,j)=>mix(p[j],v,k))}return b}
const bgc={},bgq=[];function drawBG(n){if(!bgc[n]){const c=document.createElement("canvas");c.width=2880;c.height=1620;const o=C;C=c.getContext("2d");C.scale(1.5,1.5);still=true;BG[n]();still=false;C=o;bgc[n]=c;bgq.push(n);if(bgq.length>5)delete bgc[bgq.shift()]}C.drawImage(bgc[n],0,0,1920,1080)}
function drawSec(i,u){SEC=DATA[i];const P=SC[i];let k=0;while(k<P.length-1&&P[k+1].t<=u)k++;const s=P[k];let [x,y,z]=camAt(s,u);const mx=960/z,my=540/z;x=cl(x,mx,1920-mx);y=cl(y,my,1080-my);
  if(s.shake)for(const t of s.shake){const q=u-t;if(q>0&&q<.35){x+=Math.sin(q*90)*9*(1-q/.35);y+=Math.cos(q*75)*7*(1-q/.35)}}
  C.save();C.translate(960,540);C.scale(z,z);C.translate(-x,-y);drawBG(s.bg);if(s.back)s.back(u);for(const q of s.ac||[])if(!q.front0)actor(SEC,u,q,s.ac);if(s.mid)s.mid(u);for(const q of s.ac||[])if(q.front0)actor(SEC,u,q,s.ac);if(s.late)s.late(u);C.restore();if(s.top)s.top(u)}
const NOI=(()=>{const c=document.createElement("canvas");c.width=960;c.height=540;const x=c.getContext("2d"),d=x.createImageData(960,540);for(let i=0;i<d.data.length;i+=4){const h=hash(i*.13,i*.007);d.data[i]=d.data[i+1]=h>.5?255:40;d.data[i+2]=h>.5?240:30;d.data[i+3]=h>.93||h<.07?26:9*Math.abs(h-.5)}x.putImageData(d,0,0);return c})();
function folder(i,k,off){ // dosya kapağı: bölüm adı
  const S=DATA[i];C.save();C.translate(off,0);sh([[-60,-40,1],[1500,-40,1],[1560,0],[1990,0,1],[1990,1140,1],[-60,1140,1]],KRAFT,{lw:7,shade:1});sh([[-60,96,1],[1990,96,1],[1990,1140,1],[-60,1140,1]],"#dcb67e",{lw:6,shade:1});
  if(i<14){tx(String(i),300,560,500,{c:RED});tx(S.baslik,560,500,150,{al:"left",max:1240});hand(S.kanun,566,640,58,{al:"left",c:"#6b4a2b",max:1200})}else{tx(S.baslik,960,520,170,{max:1500});hand(S.kanun,960,670,58,{c:"#6b4a2b"})}
  G(1700,250,1,.12,()=>{rect(-130,-70,260,140,PAPER,{lw:5});hand("VERGİ HUKUKU",0,-22,30);hand("VİZE DOSYASI",0,24,30,{c:RED})});C.restore()}
const RC={S:"#2c6e70",O:"#8a6f54",C:"#5d7f4a",R:"#a5352f",H:"#2b2730",N:INK},RN={S:"SELİN",O:"MÜFETTİŞ",C:"CEM",R:"RIZA",H:"HÂKİM"};
function caption(S,u){for(const L of S.lines)for(const c of L.cap)if(u>=c[1]-.06&&u<Math.min(c[2],L.z+.25)){C.font="800 42px Grandstander";const w=C.measureText(c[0]).width,n=RN[L.r];still=true;let nw=0;if(n){C.font="800 27px Grandstander";nw=C.measureText(n).width+34}const T=w+56+nw,x=960-T/2;C.fillStyle=INK;C.beginPath();C.roundRect(x,980,T,70,10);C.fill();if(n){C.fillStyle=RC[L.r]==INK?INK:dark(RC[L.r].length==7?RC[L.r]:INK,1.25);C.beginPath();C.roundRect(x+8,988,nw,54,6);C.fill();hand(n,x+8+nw/2,1017,27,{c:PAPER})}hand(c[0],x+nw+28,1018,42,{al:"left",c:PAPER});still=false;return}}
function render(t){t=cl(t,0,TOTAL-.01);cnt=0;boil=Math.floor(t*6);let i=0;while(i<DATA.length-1&&DATA[i+1].t0<=t)i++;const S=DATA[i],u=t-S.t0-S.pre;C.setTransform(1,0,0,1,0,0);
  const v=t-S.t0; // bölüm içi geçen
  if(i&&v<S.pre){const inn=.34,out=.42,o=S.pre-out;if(v<inn){drawSec(i-1,DATA[i-1].dur+.5);folder(i,1,mix(-2060,0,eo(v/inn)))}else if(v<o)folder(i,1,0);else{drawSec(i,u);folder(i,1,mix(0,2100,ei((v-o)/out)))}}
  else{drawSec(i,u);SEC=S;caption(S,u);if(i&&i<14&&u>.1){still=true;C.font="800 32px Grandstander";const w=C.measureText(S.kanun).width+44;C.fillStyle=PAPER;C.strokeStyle=INK;C.lineWidth=4.5;C.beginPath();C.roundRect(36,32,w,58,8);C.fill();C.stroke();hand(S.kanun,58,63,32,{al:"left"});still=false}}
  C.globalAlpha=.55;C.drawImage(NOI,0,0,1920,1080);C.globalAlpha=1;const e=TOTAL-t;if(e<.8){C.fillStyle=INK;C.globalAlpha=1-e/.8;C.fillRect(0,0,1920,1080);C.globalAlpha=1}if(t<.35){C.fillStyle=INK;C.globalAlpha=1-t/.35;C.fillRect(0,0,1920,1080);C.globalAlpha=1}}
// sınav kâğıdı: satırlar el yazısıyla, kalemle yazılır
function sheet(title,rows,o={}){const X=o.x??620;return u=>{G(X,505,1,o.r??-.018,()=>{rect(-500,-400,1000,850,PAPER,{lw:6,sx:12,sy:12});C.fillStyle="#b9d3dc";for(let i=0;i<9;i++)C.fillRect(-490,-226+i*76,980,3);C.fillStyle="#e39a8c";C.fillRect(-410,-394,3,838);tx("SINAVDA BÖYLE YAZ",-385,-338,36,{al:"left",c:RED});tx(title,-385,-272,62,{al:"left",max:850});
  const n=rows.length,gap=Math.min(152,Math.max(76,570/n)),z=o.z||54;rows.forEach(([t,s,m],i)=>{const k=cl((u-t+.1)/Math.min(1.5,.25+s.length*.035));if(k<=0)return;const y=-172+i*gap+(gap>120?14:0);C.save();C.beginPath();C.rect(-400,y-60,890*k,120);C.clip();hand(s,-385,y,z,{al:"left",f:"Grandstander",c:"#26364f",max:860});C.restore();if(k<1){const x=-400+Math.min(860,s.length*z*.52)*k;G(x+16,y+4+Math.sin(u*38)*5,1,-.75,()=>{rect(14,-9,150,18,MUS,{lw:4,sx:0,sy:4});sh([[14,-9,1],[-8,0,1],[14,9,1]],PINK,{lw:4,shade:1})})}if(m&&u>m[0])m[1](u-m[0],y)})})}}
