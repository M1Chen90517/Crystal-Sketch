'use strict';
// Fractional coordinates in one cubic cell. Plane h*x+k*y+l*z=1.
const Crystal=(()=>{
  const corners=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1]);
  const edges=[];
  corners.forEach((p,i)=>{
    for(const bit of [1,2,4]) if(!(i&bit)) edges.push([p,corners[i|bit]]);
  });
  const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
  const sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  function normalize(v){
    const length=Math.hypot(...v);
    return v.map(x=>x/length);
  }
  function build(hkl){
    if(!Array.isArray(hkl)||hkl.length!==3||!hkl.every(n=>Number.isInteger(n)&&n>=0&&n<=3)||!hkl.some(Boolean))
      throw RangeError('指数限 0 到 3，不能全为 0。');
    const points=[];
    function add(p){
      if(!points.some(q=>Math.hypot(...sub(p,q))<1e-9)) points.push(p);
    }
    for(const [a,b] of edges){
      const u=dot(hkl,a)-1, v=dot(hkl,b)-1;
      if(u===0) add(a);
      if(v===0) add(b);
      if(u*v<0) add(a.map((x,i)=>x+(b[i]-x)*u/(u-v)));
    }
    // Sort around the center in a basis that lies in the plane.
    const center=hkl.map((_,i)=>points.reduce((s,p)=>s+p[i],0)/points.length);
    const e1=normalize(sub(points[0],center)),e2=normalize(cross(hkl,e1));
    const angle=p=>Math.atan2(dot(sub(p,center),e2),dot(sub(p,center),e1));
    points.sort((a,b)=>angle(a)-angle(b));
    return {points,center,end:hkl.map(x=>x/Math.max(...hkl)),intercepts:hkl.map(n=>n?1/n:Infinity)};
  }
  function project([x,y,z],turn,tilt){
    const a=turn*Math.PI/180,b=tilt*Math.PI/180;
    x-=.5;y-=.5;z-=.5;
    const depth=x*Math.cos(a)+y*Math.sin(a);
    return [300+247*(-x*Math.sin(a)+y*Math.cos(a)),266+247*(depth*Math.sin(b)-z*Math.cos(b))];
  }
  return {build,corners,edges,project,dot,cross,sub};
})();
if(typeof module!=='undefined')module.exports=Crystal;
