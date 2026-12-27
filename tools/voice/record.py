# record.py <jobs.json> <outdir>: jobs = [{"t": text, "v": voice, "s": speed}] ; one mp3 per line, skips finished ones
# Needs: pip install kokoro-onnx numpy, ffmpeg, and model.onnx + voices.bin from github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0).
import sys,json,os,hashlib,subprocess,numpy as np,time
from kokoro_onnx import Kokoro
J=json.load(open(sys.argv[1])); O=sys.argv[2]; os.makedirs(O,exist_ok=True); k=Kokoro('model.onnx','voices.bin'); t0=time.time(); sec=0
def key(j): return hashlib.sha1(f"{j['v']}|{j['s']}|{j.get('say',j['t'])}".encode()).hexdigest()[:16]
for i,j in enumerate(J):
    f=f'{O}/{key(j)}.mp3'
    if os.path.exists(f): continue
    a,sr=k.create(j.get('say',j['t']),voice=j['v'],speed=j['s'],lang='en-us'); a=np.asarray(a,dtype='float32')
    nz=np.where(np.abs(a)>.004)[0]; a=a[max(0,nz[0]-int(sr*.04)):nz[-1]+int(sr*.12)] if len(nz) else a
    voiced=a[np.abs(a)>.02]; rms=np.sqrt((voiced**2).mean()) if len(voiced) else .1; g=min(.16/rms,.95/np.abs(a).max()); a=a*g; sec+=len(a)/sr
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-b:a','32k','-write_xing','0','-id3v2_version','0','-map_metadata','-1',f+'.tmp.mp3'],input=a.tobytes(),check=True); os.rename(f+'.tmp.mp3',f)
    if i%50==0: print(i,len(J),round(sec),'s audio',round(time.time()-t0),'s',flush=True)
print('done',len(J),round(sec),round(time.time()-t0))
