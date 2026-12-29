const assert=require('node:assert/strict');
const {build,project,edges,corners,dot,cross,sub}=require('./geometry.js');
assert.equal(corners.length,8);
assert.equal(edges.length,12);
const keys=points=>points.map(p=>p.join('')).sort();
assert.deepEqual(keys(build([0,0,1]).points),['001','011','101','111']);
assert.deepEqual(keys(build([1,1,0]).points),['010','011','100','101']);
assert.deepEqual(keys(build([1,1,1]).points),['001','010','100']);
assert.deepEqual(build([2,1,0]).end,[1,.5,0]);
assert.deepEqual(build([0,0,2]).intercepts,[Infinity,Infinity,.5]);
let cases=0;
for(let i=1;i<64;i++){
  const h=[i>>4,(i>>2)&3,i&3],{points,end,center}=build(h);
  assert.equal(points.length,h.includes(0)?4:3);
  assert.equal(Math.max(...end),1);
  assert(cross(end,h).every(x=>Math.abs(x)<1e-10));
  points.forEach((p,j)=>{
    assert(p.every(x=>x>=0&&x<=1));
    assert(Math.abs(dot(p,h)-1)<1e-10);
    assert(dot(cross(sub(p,center),sub(points[(j+1)%points.length],center)),h)>0);
    for(let a=0;a<360;a+=15)assert(project(p,a,25).every(Number.isFinite));
  });
  cases++;
}
for(const bad of [[0,0,0],[-1,2,0],[1.5,0,0],[1,4,2],[1,0]])assert.throws(()=>build(bad));
console.log('PASS | '+cases+' index triples, 24 views each, 5 invalid inputs');
