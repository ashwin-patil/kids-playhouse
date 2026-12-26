// Checks every made puzzle against chess.js, then writes games/chess-quest/bank.js.
// Needs: npm install --no-save chess.js, and bank_<pattern>.json for all 16 patterns.
import fs from 'fs';import {Chess as J} from 'chess.js';
const ks='snack kfork pfork qfork pin skewer disc guard back ladder kiss helper smother corner shield mate2'.split(' ');const B={};let bad=0,n=0;
for(const k of ks){const o=JSON.parse(fs.readFileSync(new URL(`bank_${k}.json`,import.meta.url)));B[k]=o.map(l=>{l.sort((a,b)=>a.replace(/[^a-zA-Z]/g,'').length-b.replace(/[^a-zA-Z]/g,'').length);return l});
 for(const l of o)for(const e of l){n++;const[f,s]=e.split(' ');const j=new J(f+' w - - 0 1');for(const m of s.split(',')){const g=new J(j.fen());let mv;try{mv=g.move({from:m.slice(0,2),to:m.slice(2,4),promotion:'q'})}catch{bad++;console.log('illegal',k,e);continue}
  if('back ladder kiss helper smother corner'.includes(k)&&!g.isCheckmate()){bad++;console.log('nomate',e)}
  if(k==='mate2')for(const x of g.moves()){const h=new J(g.fen());h.move(x);if(!h.moves().some(y=>{const i=new J(h.fen());i.move(y);return i.isCheckmate()})){bad++;console.log('no m2',e)}}
  if(k==='shield'&&!j.inCheck()){bad++}}
  if(k==='shield'&&new Set(j.moves({verbose:true}).map(m=>m.from+m.to)).size!==s.split(',').length){bad++;console.log('shield',e)}}}
console.log(n,'checked, bad',bad);
if(bad)process.exit(1);
fs.writeFileSync(new URL('../../games/chess-quest/bank.js',import.meta.url),'// Puzzle bank: 16 patterns x 3 levels. Each line: position, then every right first move.\nwindow.BANK={\n'+ks.map(k=>`${k}:[\n`+B[k].map(l=>'`'+l.join('\n')+'`').join(',\n')+'\n]').join(',\n')+'\n};\n');
