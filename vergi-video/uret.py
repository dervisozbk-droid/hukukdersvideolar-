"""Bölüm seslerini üretir (v3, zaman damgalı). python3 uret.py [bölüm no ...] ; kredi harcar."""
import sys,json,base64,urllib.request,urllib.error,concurrent.futures as cf
from script import S
from ses import V
# (bölüm, replik) -> oyunculuk yönergesi
T={(0,0):"[shocked]",(1,1):"[proud]",(1,2):"[firmly]",(2,1):"[worried]",(3,1):"[worried]",(4,2):"[nervous]",(4,4):"[annoyed]",
(5,1):"[curious]",(5,3):"[annoyed]",(6,1):"[sheepishly]",(7,0):"[defiant]",(8,1):"[suspicious]",(8,2):"[confidently]",(8,4):"[gasps]",
(9,2):"[sheepishly]",(10,1):"[excited]",(11,0):"[curious]",(12,1):"[pleading]",(12,3):"[firmly]",(12,4):"[relieved]",(13,0):"[worried]",(14,1):"[confidently]"}
def tts(t):
    for a,b in (("KDV","ka de ve"),("re'sen","resen"),("DOKU","doku"),("MAK'ı","makı"),("MAK","mak")): t=t.replace(a,b)
    return t
def satirlar(i): return [(r,t) for _,L in S[i][3] for r,t in L]
def girdi(i): return [{"text":((T[i,k]+" ") if (i,k) in T else "")+tts(t),"voice_id":V[r]} for k,(r,t) in enumerate(satirlar(i))]
def uret(i):
    b=json.dumps({"model_id":"eleven_v3","language_code":"tr","seed":100+i,"inputs":girdi(i)}).encode()
    q=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_128",b,{"Content-Type":"application/json","xi-api-key":"dummy"})
    try: d=json.load(urllib.request.urlopen(q,timeout=280))
    except urllib.error.HTTPError as e: return i,e.read().decode()[:300]
    open(f"ses/{i:02}.mp3","wb").write(base64.b64decode(d.pop("audio_base64"))); json.dump(d,open(f"ses/{i:02}.json","w"),ensure_ascii=False)
    return i,"ok",[k for k in d],d["voice_segments"][-1]
if __name__=="__main__":
    I=[int(x) for x in sys.argv[1:]] or range(len(S))
    n=sum(len(g["text"]) for i in I for g in girdi(i)); print("karakter",n,"tahmini kredi",round(n*.504))
    if n*.504>4400: sys.exit("bütçe aşımı")
    with cf.ThreadPoolExecutor(3) as x:
        for r in x.map(uret,I): print(r)
