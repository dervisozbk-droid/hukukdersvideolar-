"""ElevenLabs v3 diyalog üretimi: python3 ses.py cikti.mp3 R:metin O:metin ..."""
import sys,json,urllib.request,urllib.error
V={"N":"PdYVUd1CAGSXsTvZZTNn","S":"oPC5I9GKjMReiaM29gjY","O":"J17lijyP1BHYcM7ld0Rg","C":"QKYtglm8EuIgEe3ZmvUj","R":"7VqWGAWwo2HMrylfKrcm","H":"DpEiQMnL9WxMsymCsjPY"}
def uret(satirlar,cikti,model="eleven_v3"):
    b=json.dumps({"model_id":model,"language_code":"tr","inputs":[{"text":t,"voice_id":V[r]} for r,t in satirlar]}).encode()
    q=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128",b,{"Content-Type":"application/json","xi-api-key":"dummy"})
    try: open(cikti,"wb").write(urllib.request.urlopen(q,timeout=300).read())
    except urllib.error.HTTPError as e: sys.exit(e.read().decode())
if __name__=="__main__": uret([a.split(":",1) for a in sys.argv[2:]],sys.argv[1])
