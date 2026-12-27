# Joins recorded clips into games/<id>/voice/: pack.py <game> <clips folder> <name=lines.json> ...
# e.g. pack.py story-safari clips words=tools/voice/lines/story-words.json stories=tools/voice/lines/story-pages.json trivia=tools/voice/lines/trivia.json
# lines.json: [{"t": text, "v": voice, "s": speed, "say": how to read it (optional)}]
import sys,json,os,re,hashlib,glob
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); game,clips=sys.argv[1:3]; D=f'{R}/games/{game}/voice'; os.makedirs(D,exist_ok=True)
def norm(t): return re.sub(r'^[^a-z0-9]+|[^a-z0-9]+$','',re.sub(r'\s+',' ',re.sub('[“”"]','',t.lower()).replace('’',"'").replace('‘',"'")))
key=lambda j:hashlib.sha1(f"{j['v']}|{j['s']}|{j.get('say',j['t'])}".encode()).hexdigest()[:16]
packs=[];idx={}
for a in sys.argv[3:]:
    name,f=a.split('=',1); b=bytearray(); 
    for j in json.load(open(f)):
        n=norm(j['t'])
        if not n or n in idx: continue
        x=open(f'{clips}/{key(j)}.mp3','rb').read(); idx[n]=[len(packs),len(b),len(x)]; b+=x
    fn=f'{name}-{hashlib.sha1(b).hexdigest()[:8]}.mp3'; open(f'{D}/{fn}','wb').write(b); packs.append(fn)
for f in glob.glob(D+'/*.mp3'):
    if os.path.basename(f) not in packs: os.remove(f)
json.dump({'packs':packs,'i':idx},open(D+'/index.json','w'),separators=(',',':'),ensure_ascii=False)
print(game,len(idx),'lines',[(p,round(os.path.getsize(f'{D}/{p}')/1048576,2)) for p in packs],'MB, index',round(os.path.getsize(D+'/index.json')/1024),'KB')
