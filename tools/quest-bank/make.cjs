// Makes pattern puzzles for one pattern: node make.cjs <pattern> <how many per level>   e.g. node make.cjs kfork 80
const path=require('path');require('vm').runInThisContext(require('fs').readFileSync(path.join(__dirname,'../../shared/chess/engine.js'),'utf8'));const C=globalThis.Chess,{ri,one,mix}=C,W=C.white,V={p:1,n:3,b:3,r:5,q:9,k:0};
const kind=process.argv[2],want=+process.argv[3],r=C.rng(C.hash(kind+'v2'));
const mat=s=>{let t=0;for(const c of s.b)if(c)t+=(W(c)?1:-1)*V[c.toLowerCase()];return s.t==='w'?t:-t};
function q(s,al,be){let v=mat(s);const ck=C.check(s,s.t==='w');const ms=C.all(s);if(!ms.length)return ck?-90:0;if(!ck){if(v>=be)return v;if(v>al)al=v}else v=-1e3;
 const cs=(ck?ms:ms.filter(m=>s.b[m[1]])).sort((a,b)=>V[(s.b[b[1]]||'k').toLowerCase()]-V[(s.b[a[1]]||'k').toLowerCase()]);for(const[a,z]of cs){const x=-q(C.move(s,a,z),-be,-al);if(x>v)v=x;if(x>al)al=x;if(al>=be)break}return v}
function neg(s,d,al=-1e3,be=1e3){if(!d)return q(s,al,be);const ms=C.all(s);if(!ms.length)return C.check(s,s.t==='w')?-90-d:0;let v=-1e3;ms.sort((x,y)=>(s.b[y[1]]?V[s.b[y[1]].toLowerCase()]:0)-(s.b[x[1]]?V[s.b[x[1]].toLowerCase()]:0));for(const[a,z]of ms){const x=-neg(C.move(s,a,z),d-1,-be,-al);if(x>v)v=x;if(x>al)al=x;if(al>=be)break}return v}
const drop=(s,c,ok)=>{const l=c.toLowerCase(),f=[];for(let i=0;i<64;i++)if(!s.b[i]&&(l!=='p'||(i>7&&i<56))&&(!ok||ok(i)))f.push(i);if(!f.length)return -1;const i=one(r,f);s.b[i]=c;return i};
const far=(i,k)=>Math.max(Math.abs((i>>3)-(k>>3)),Math.abs(i%8-k%8))>1;
function home(s,l){ // two kings, sometimes with pawn shields
 const wk=one(r,[62,63,58,57,61]);s.b[wk]='K';const bk=one(r,l?[6,7,2,1,4,3,5]:[6,7,2,1,4,12,11,20,19]);s.b[bk]='k';
 if(l){for(const[k,d,p]of[[wk,-8,'P'],[bk,8,'p']])for(const x of[-1,0,1]){const j=k+d+x;if(k%8+x>=0&&k%8+x<8&&!s.b[j]&&r()<(l===1?.55:.85))s.b[j]=p}}return[wk,bk]}
const ray=(b,z,f)=>{const dy=Math.sign((f>>3)-(z>>3)),dx=Math.sign(f%8-z%8);let y=(f>>3)+dy,x=f%8+dx;while(y>=0&&x>=0&&y<8&&x<8){if(b[y*8+x])return y*8+x;y+=dy;x+=dx}return -1};
const foe=c=>c&&!W(c),big=c=>foe(c)&&c!=='p';
const slid=c=>'RBQ'.includes(c);
const P={
 fork:(s,t,a,z,p)=>s.b[a]===p&&t.b[z]===p&&!s.b[z]&&C.reach(t.b,z).filter(j=>big(t.b[j])).length>=2,
 pin:(s,t,a,z)=>slid(t.b[z])&&!s.b[z]&&C.reach(t.b,z).some(f=>big(t.b[f])&&t.b[f]!=='k'&&t.b[ray(t.b,z,f)]==='k'),
 skewer:(s,t,a,z)=>slid(t.b[z])&&!s.b[z]&&C.reach(t.b,z).some(f=>(t.b[f]==='k'||t.b[f]==='q'&&t.b[z]!=='Q')&&big(t.b[ray(t.b,z,f)])&&t.b[ray(t.b,z,f)]!=='k'),
 disc:(s,t,a,z)=>{for(let i=0;i<64;i++)if(i!==z&&t.b[i]&&slid(t.b[i])){const o=C.reach(s.b,i);if(C.reach(t.b,i).some(j=>(t.b[j]==='k'||t.b[j]==='q')&&!o.includes(j)))return true}return false},
 guard:(s,t,a,z)=>{if(!s.b[z])return false;for(let i=0;i<64;i++)if(i!==z&&big(s.b[i])&&s.b[i]!=='k'&&C.attacked(s.b,i,true)&&C.attacked(s.b,i,false)&&C.attacked(t.b,i,true)&&!C.attacked(t.b,i,false)&&C.reach(s.b,z).includes(i))return true;return false},
 snack:(s,t,a,z)=>big(s.b[z])&&!C.attacked(t.b,z,false)};
const near=k=>[-9,-8,-7,-1,1,7,8,9].map(d=>k+d).filter(j=>j>=0&&j<64&&Math.abs(j%8-k%8)<2);
const M={ // which checkmate picture is it?
 back:(t,z,k)=>'RQ'.includes(t.b[z])&&k<8&&z<8&&Math.abs(z-k)>1&&near(k).filter(j=>j>7&&t.b[j]&&!W(t.b[j])).length>=2,
 ladder:(t,z,k)=>{const h=[];t.b.forEach((c,i)=>{if(c==='R'||c==='Q')h.push(i)});if(h.length!==2||far(z,k)===false)return false;const o=h.find(i=>i!==z);return(z>>3===k>>3&&Math.abs((o>>3)-(k>>3))===1&&(k<8||k>55)&&far(o,k))||(z%8===k%8&&Math.abs(o%8-k%8)===1&&(k%8===0||k%8===7)&&far(o,k))},
 kiss:(t,z,k)=>t.b[z]==='Q'&&!far(z,k)&&!far(z,t.b.indexOf('K')),
 helper:(t,z,k)=>t.b[z]==='Q'&&!far(z,k)&&far(z,t.b.indexOf('K'))&&t.b.some((c,i)=>c&&'BNP'.includes(c)&&C.reach(t.b,i).includes(z)),
 smother:(t,z,k)=>t.b[z]==='N'&&near(k).every(j=>t.b[j]&&!W(t.b[j])),
 corner:(t,z,k)=>t.b[z]==='R'&&!far(z,k)&&[0,7,56,63].includes(k)&&t.b.some((c,i)=>c==='N'&&C.reach(t.b,i).includes(z))};
const tac={kfork:['fork','N'],pfork:['fork','P'],qfork:['fork','Q'],pin:['pin'],skewer:['skewer'],disc:['disc'],guard:['guard'],snack:['snack']};
function tactic(l){const s=C.empty();home(s,l);const[f,p]=tac[kind];const mine=p?[p]:kind==='disc'?mix(r,[one(r,['R','B','Q']),one(r,['N','B','N'])]):kind==='guard'?mix(r,['R','B','N','Q']).slice(0,2):[one(r,['R','B','Q'])];if(kind==='snack')mine.push(one(r,['N','B']));
 mine.forEach(c=>drop(s,c));const th=kind==='snack'?3:2;mix(r,['q','r','r','b','n','b','n']).slice(0,th).forEach(c=>drop(s,c));
 for(let i=0;i<l;i++){if(r()<.6)drop(s,'P',i=>i>31);if(r()<.6)drop(s,'p',i=>i<32)}if(l===2){drop(s,one(r,['N','B','R']));drop(s,one(r,['n','b','r']))}
 if(C.check(s,true)||C.check(s,false))return;const ms=C.all(s),pat=ms.filter(([a,z])=>P[f](s,C.move(s,a,z),a,z,p));if(!pat.length||pat.length>3)return;const b0=mat(s);
 const sol=pat.filter(([a,z])=>-neg(C.move(s,a,z),2)>=b0+(kind==='pfork'?2:2));if(!sol.length)return;const g=Math.max(...sol.map(([a,z])=>-neg(C.move(s,a,z),1)));if(g>60)return;
 for(const[a,z]of ms)if(!sol.some(x=>x[0]===a&&x[1]===z)&&-neg(C.move(s,a,z),1)>=b0+1.5)return;
 if(kind==='snack'&&ms.filter(([a,z])=>big(s.b[z])).length<2)return;return{s,sol}}
function mateP(l){const s=C.empty();let k;
 if(kind==='back'){k=ri(r,8);s.b[k]='k';for(const j of near(k))if(j>7&&r()<.9)s.b[j]='p';drop(s,one(r,['R','R','Q']));if(l)drop(s,one(r,['R','N','B']))}
 else if(kind==='ladder'){k=one(r,[...Array(64).keys()].filter(i=>i<8||i>55||i%8===0||i%8===7));s.b[k]='k';drop(s,'R');drop(s,one(r,['R','R','Q']))}
 else if(kind==='kiss'){k=one(r,[...Array(64).keys()].filter(i=>i<8||i%8===0||i%8===7));s.b[k]='k';drop(s,'Q')}
 else if(kind==='helper'){k=one(r,[6,7,1,2,5]);s.b[k]='k';for(const j of near(k))if(r()<.45)s.b[j]=j>7?'p':'r';drop(s,'Q');drop(s,one(r,['B','N','B','P']),i=>i>15)}
 else if(kind==='smother'){k=one(r,[7,0,7,0,6]);s.b[k]='k';for(const j of near(k))s.b[j]=j>7?one(r,['p','p','p','b','n']):one(r,['r','r','b']);drop(s,'N')}
 else if(kind==='corner'){k=one(r,[0,7]);s.b[k]='k';drop(s,'R');drop(s,'N');if(r()<.4){const j=one(r,near(k).filter(j=>j>7));if(!s.b[j])s.b[j]='p'}}
 drop(s,'K',i=>far(i,k)&&(kind==='kiss'||i>39));for(let i=0;i<l;i++){drop(s,'P',i=>i>31);drop(s,'p',i=>i<40);if(r()<.6)drop(s,one(r,['n','b','r','q']))}
 if(C.check(s,true)||C.check(s,false))return;const sol=C.all(s).filter(([a,z])=>{const t=C.move(s,a,z);return C.check(t,false)&&C.mate(t)});if(!sol.length||sol.length>2)return;if(!sol.every(([a,z])=>M[kind](C.move(s,a,z),z,k)))return;return{s,sol}}
function shield(l){const s=C.empty();const[wk]=home(s,l);mix(r,['R','B','N','Q']).slice(0,2).forEach(c=>drop(s,c));drop(s,one(r,['q','r','b','n']));if(l)drop(s,one(r,['r','b','n']));if(!C.check(s,true)||C.check(s,false))return;const sol=C.all(s);if(!sol.length||sol.length>3||sol.every(m=>m[0]===wk))return;return{s,sol}}
function mate2(l){const s=C.empty();const k=one(r,[...Array(64).keys()].filter(i=>i<8||i%8===0||i%8===7||(i<16)));s.b[k]='k';one(r,[['Q','R'],['R','R'],['Q','B'],['Q','N'],['Q'],['R','R','N'],['Q','R']]).forEach(c=>drop(s,c));drop(s,'K',i=>far(i,k)&&i>15);for(let i=0;i<l+1;i++){if(r()<.7)drop(s,'p',i=>i<40);if(l&&r()<.5)drop(s,one(r,['n','b','r']))}
 if(C.check(s,true)||C.check(s,false))return;const ms=C.all(s);if(ms.some(([a,z])=>{const t=C.move(s,a,z);return C.check(t,false)&&C.mate(t)}))return;
 const sol=ms.filter(([a,z])=>{const t=C.move(s,a,z);if(!C.check(t,false))return false;const rs=C.all(t);return rs.length&&rs.length<=4&&rs.every(([x,y])=>{const u=C.move(t,x,y);return C.all(u).some(([c,d])=>{const w=C.move(u,c,d);return C.check(w,false)&&C.mate(w)})})});if(!sol.length||sol.length>2)return;
 // a quiet first move must not work either, or a right answer would be refused
 for(const[a,z]of ms){if(sol.some(x=>x[0]===a&&x[1]===z))continue;const t=C.move(s,a,z);if(C.check(t,false))continue;const rs=C.all(t);if(rs.length&&rs.every(([x,y])=>{const u=C.move(t,x,y);return C.all(u).some(([c,d])=>{const w=C.move(u,c,d);return C.check(w,false)&&C.mate(w)})}))return}
 return{s,sol}}
const f=tac[kind]?tactic:kind==='shield'?shield:kind==='mate2'?mate2:mateP;
const enc=s=>{let o='';for(let i=0;i<64;i++){if(i&&i%8===0)o+='/';o+=s.b[i]||'1'}return o.replace(/1+/g,x=>x.length)};
const out=[[],[],[]],seen=new Set;const t0=Date.now();
for(let l=0;l<3;l++){const lim=t0+(l+1)*60000;while(out[l].length<want&&Date.now()<lim){const x=f(l);if(!x)continue;const e=enc(x.s);if(seen.has(e))continue;seen.add(e);out[l].push(e+' '+x.sol.map(m=>C.name(m[0])+C.name(m[1])).join(','))}}
require('fs').writeFileSync(path.join(__dirname,'bank_'+kind+'.json'),JSON.stringify(out));console.log(kind,out.map(x=>x.length).join(' '),Date.now()-t0,'ms',out[0][0],'|',(out[2][0]||''));
