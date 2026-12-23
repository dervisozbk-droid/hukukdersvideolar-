# Ses karışımı: anlatım + müzik + efekt -> film/ses/mix.m4a. Kullanım: python3 mix.py sfx.json muzik0.wav muzik1.wav
import json,sys,subprocess,re,numpy as np
SR=48000
def rd(p,sr=SR):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
P=json.load(open(sys.argv[1]));DJ=json.loads(re.search(r'window\.DATA\s*=\s*(\[.*?\]);\s*window',open('film/data.js').read(),re.S).group(1));T=float(re.search(r'TOTAL\s*=\s*([\d.]+)',open('film/data.js').read()).group(1))
N=int(T*SR);V=np.zeros(N+SR,np.float32);M=V.copy();F=V.copy()
def put(b,x,t):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    n=min(len(x),len(b)-i);b[i:i+n]+=x[:n]
for d in DJ:
    if not d['ses']:continue
    x=rd('ses/%02d.mp3'%d['i']);g=np.ones(len(x),np.float32)
    for k,l in enumerate(d['lines']):          # her replik aynı yüksekliğe
        a=0 if k==0 else (d['lines'][k-1]['z']+l['a'])/2;z=d['lines'][k+1]['a']if k+1<len(d['lines'])else 1e9;z=(l['z']+z)/2 if z<1e8 else len(x)/SR
        s=x[int(l['a']*SR):int(l['z']*SR)];e=np.sqrt(np.convolve(s**2,np.ones(2400)/2400,'same'));r=np.sqrt(np.mean(s[e>e.max()*.12]**2));g[int(a*SR):int(z*SR)]=np.clip(.1/r,.4,3.5)
    g=np.convolve(np.pad(g,960,'edge'),np.ones(1921)/1921,'valid')[:len(x)];put(V,x*g,d['t0']+d['pre'])
mu=[rd(p) for p in sys.argv[2:4]];mu=[m[int(.35*SR):int(28.4*SR)] for m in mu];mu=[m/np.sqrt(np.mean(m**2)) for m in mu]
for d in DJ:                                     # bölüm başına bir parça, çapraz geçişli döngü
    m=mu[d['i']%2];L=int((d['pre']+d['dur']+1.6)*SR);x=np.zeros(L,np.float32);c=int(.9*SR);i=0
    while i<L:
        q=m.copy();
        if i:q[:c]*=np.sin(np.linspace(0,1.57,c))
        q[-c:]*=np.cos(np.linspace(0,1.57,c));n=min(len(q),L-i);x[i:i+n]+=q[:n];i+=len(q)-c
    f=int(.8*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);put(M,x,d['t0'])
e=np.convolve(np.abs(V)[::480],np.ones(45)/45,'same');sp=np.clip(e/.02,0,1);sp=np.convolve(sp,np.ones(40)/40,'same');duck=np.interp(np.arange(len(M)),np.arange(len(sp))*480,sp);M*=.03*(1-duck)+.0125*duck
B='../.claude/skills/media-use/audio/assets/sfx/%s.mp3';C={}
def sf(n,sp=1.,cut=9):
    x=C.setdefault(n,rd(B%n));x=x[:int(cut*SR)].copy();x/=max(1e-4,np.abs(x).max());x=x if sp==1 else np.interp(np.arange(0,len(x),sp),np.arange(len(x)),x);k=min(len(x),4800);x[-k:]*=np.linspace(1,0,k);return x.astype(np.float32)
rng=np.random.default_rng(3)
def fire():
    n=int(8*SR);x=np.convolve(rng.normal(0,1,n),np.ones(60)/60,'same')*1.2
    for i in rng.integers(0,n-900,130):x[i:i+900]+=rng.normal(0,1,900)*np.exp(-np.arange(900)/120)*rng.uniform(.2,.8)
    x*=np.interp(np.arange(n),[0,SR,n-SR,n],[0,1,1,0]);return (x/np.abs(x).max()).astype(np.float32)
R={'paper':lambda:sf('whoosh-short',1.35)*.10,'whoosh':lambda:sf('whoosh-short')*.17,'slice':lambda:sf('whoosh-short',1.2)*.2,'rip':lambda:sf('whoosh-short',1.6)*.2,'tap':lambda:sf('click-soft')*.16,'pop':lambda:sf('pop')*.15,'thud':lambda:sf('impact-bass-2',1.25,1.2)*.26,'hit':lambda:sf('impact-bass-1',1,1.8)*.4,'stamp':lambda:sf('impact-bass-2',1.7,.8)*.3,'gavel':lambda:sf('impact-bass-2',2.1,.8)*.42,'coin':lambda:sf('ping',1.5,.9)*.09,'ping':lambda:sf('ping')*.1,'racket':lambda:sf('pop',.6)*.26,'fire':lambda:fire()*.13}
for t,n,v in P['S']:put(F,R[n]()*v,t)
for d in DJ[1:]:put(F,R['paper']()*1.3,d['t0'])
X=(V+M+F)[:N];X.astype(np.float32).tofile('/tmp/mix.f32')
def ff(af,*o):return subprocess.run(['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/mix.f32','-af',af,*o],capture_output=True,text=True).stderr
I=float(re.findall(r'I:\s+(-[\d.]+) LUFS',ff('ebur128','-f','null','-'))[-1]);ff(f'volume={-15-I}dB,alimiter=limit=0.8:level=false:attack=3:release=60','-ac','2','-c:a','aac','-b:a','160k','film/ses/mix.m4a')
print(I,subprocess.run('ffmpeg -hide_banner -i film/ses/mix.m4a -af ebur128=peak=true -f null - 2>&1|tail -14;rm /tmp/mix.f32',shell=True,capture_output=True,text=True).stdout)
