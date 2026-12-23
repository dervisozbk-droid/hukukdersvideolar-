"""ses/*.json + script.py -> film/data.js (zaman, dudak, altyazı). Sesi olmayan bölümler tahmini hızla sessiz oynar."""
import json,re,os,subprocess,array,math
from script import S
from uret import girdi,satirlar
PRE,POST=1.7,.55
SUB=[(p.split(),d) for p,d in [("altı bin yüz seksen üçün mükerrer otuz beşinci","6183'ün mükerrer 35'inci"),("iki bin yirmi ikiden","2022'den"),("iki bin yirmi iki","2022"),("iki bin yirmi yedinin","2027'nin"),("iki bin yirmi dörtten","2024'ten"),("beş yüz bin","500.000"),("dört yüz bin","400.000"),("yüz bin","100.000"),("yüz yirmi yedidir","127'dir"),("yetmiş üç","73"),("otuz beşe","35'e"),("ka de ve","KDV"),("doku","DOKU"),("mak","MAK"),("makı","MAK'ı"),("resen","re'sen"),("yüz lira","100 lira")]]
low=lambda s:s.replace("İ","i").replace("I","ı").lower()
core=lambda s:re.sub(r"[^\wçğıöşüâîû']","",low(s))
def altyazi(txt,ts,te):
    W=[]
    for m in re.finditer(r"\S+",txt): W.append([m.group(),ts[m.start()],te[m.end()-1]])
    out=[];i=0
    while i<len(W):
        for p,d in SUB:
            if [core(w[0]) for w in W[i:i+len(p)]]==p:
                tail=re.search(r"[.,:;?!]*$",W[i+len(p)-1][0]).group(); d2=d[:-1] if d.endswith('.') and tail.startswith('.') else d
                out.append([d2+tail,W[i][1],W[i+len(p)-1][2]]); i+=len(p); break
        else: out.append(W[i]); i+=1
    C=[];cur=[]
    for k,w in enumerate(out):
        cur.append(w); L=len(" ".join(x[0] for x in cur)); left=len(" ".join(x[0] for x in out[k+1:]))
        if k==len(out)-1 or (w[0][-1] in ".?!:" and L>10) or (w[0][-1]=="," and L>30 and left>12) or (L>46 and left>10):
            C.append([" ".join(x[0] for x in cur),round(cur[0][1],2),round(cur[-1][2],2)]); cur=[]
    for a,b in zip(C,C[1:]): a[2]=b[1]
    return C
out=[];t0=0
for i,(baslik,_,kanun,B) in enumerate(S):
    G=girdi(i); rol=[r for r,_ in satirlar(i)]; blok=[b for b,L in B for _ in L]; mp=f"ses/{i:02}.mp3"; ses=os.path.exists(mp); lines=[]
    if ses:
        d=json.load(open(f"ses/{i:02}.json")); al=d["alignment"]; ch,st,en=al["characters"],al["character_start_times_seconds"],al["character_end_times_seconds"]
        seg=[(s["character_start_index"],s["character_end_index"]) for s in d["voice_segments"]]
        dur=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",mp]))
        a=array.array("h",subprocess.run(["ffmpeg","-loglevel","error","-i",mp,"-ac","1","-ar","9000","-f","s16le","-"],capture_output=True).stdout)
        env=[min(99,int(math.sqrt(sum(v*v for v in a[k:k+300])/300)/80)) for k in range(0,len(a)-300,300)]
    else:
        ch=[];st=[];en=[];seg=[];t=0.2
        for g in G:
            s0=len(ch)
            for c in re.sub(r"\[.*?\] ","",g["text"]):
                dt=.062+(.28 if c in ".?!" else .14 if c in ",:" else 0); ch.append(c);st.append(t);t+=dt;en.append(t)
            seg.append((s0,len(ch))); t+=.35
        dur=t;env=[]
    for (a0,b0),r,bl in zip(seg,rol,blok):
        x="".join(ch[a0:b0]); m=re.match(r"\s*\[.*?\]\s*",x); a0+=m.end() if m else 0
        x="".join(ch[a0:b0]); ts=st[a0:b0]; te=en[a0:b0]
        lines.append(dict(r=r,b=bl[0],a=round(ts[0],2),z=round(te[-1],2),x=low(x),ts=[round(v,2) for v in ts],cap=altyazi(x,ts,te)))
    out.append(dict(i=i,baslik=re.sub(r"^(\d+|Giriş|Kapanış)\. ","",baslik),kanun=kanun,ses=ses,t0=round(t0,3),pre=PRE if i else .5,dur=round(dur,2),lines=lines,env=env))
    t0+=out[-1]["pre"]+dur+POST
open("film/data.js","w").write("window.DATA="+json.dumps(out,ensure_ascii=False,separators=(",",":"))+f";window.TOTAL={round(t0+1,2)};")
if __name__=="__main__":
    print("toplam",round(t0/60,2),"dk")
    for o in out: print(o["i"],o["t0"],o["dur"],[c[0] for l in o["lines"] for c in l["cap"]][:40] if o["i"] in(1,4,8,12) else "")
