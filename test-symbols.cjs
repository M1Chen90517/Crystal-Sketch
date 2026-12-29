const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'symbols.html'),'utf8');
const els={};
for(const [,id] of html.matchAll(/id="(\w+)"/g))els[id]={style:{},setAttribute(){}};
const ctx=vm.createContext({document:{getElementById:id=>els[id],querySelectorAll:()=>[]}});
const run=s=>vm.runInContext(s,ctx);
run(html.match(/<script>([\s\S]+?)<\/script>/)[1]);
assert.equal(els.gallery.innerHTML.match(/<svg/g).length,5);
for(let i=0;i<5;i++){
 const s=run('symbol('+i+')');
 const [tip,base]=s.match(/points="(.*?)"/)[1].split(' ').map(p=>+p.split(',')[0]);
 assert.equal(tip>base,[true,false,false,false,true][i]);
 assert.equal(s.includes('M92 38V142'),i===3);
 assert.equal(s.includes('M92 78V102'),i===2||i===4);
}
for(let correct=0;correct<=5;correct++){
 els.start.onclick();assert.equal(run('new Set(queue).size'),5);
 for(let j=0;j<5;j++){
  run(j<correct?'answer(queue[pos])':'answer((queue[pos]+1)%5)');
  run('answer(queue[pos])');
  assert.equal(run('points'),Math.min(j+1,correct));
  if(j<4)els.next.onclick();
 }
 els.next.onclick();assert.equal(run('points'),0);
}
console.log('PASS five symbol conventions and all six quiz scores');
