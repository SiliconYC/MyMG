import test from 'node:test';
import assert from 'node:assert/strict';
import {projectHistory} from './project-dates.mjs';
import {pose,pitch,step,pivotY,pallet,toothFace,contact,impulsePoint} from '../animations/beat/web/src/mechanism.ts';
import {weave,stepFor,completed,total} from '../animations/loom/web/src/program.ts';

test('Shanghai creation and update dates follow project sources across midnight',()=>{
  const log=['@2026-01-02T19:00:00Z','animations/demo/web/public/art.svg',
    '@2026-01-01T15:59:00Z','animations/demo/web/src/demo.tsx',
    '@2026-01-04T04:00:00Z','animations/demo/README.md','apps/portal/src/catalog.ts'].join('\n');
  assert.deepEqual(projectHistory(log),{demo:{createdAt:'2026-01-01',updatedAt:'2026-01-03'}});
});

test('each instruction updates exactly the lanes displayed by the counters',()=>{
  for(const gpu of [false,true]) for(const night of [false,true]){
    const steps=Array.from({length:total},(_,i)=>stepFor(i,gpu,night));
    for(let i=0;i<=32;i++) assert.equal(steps.filter(s=>s<i).length,completed(i,gpu,night));
    const {beat}=weave(night?24:10.3);
    assert.equal(completed(beat,gpu,night),total);
  }
  assert.equal(weave(13).beat,0);
  assert.ok(Math.abs(weave(16.64).beat-4)<1e-9);
});

function localPoint([x,y],turn,angle) {
  const c=Math.cos(turn+angle),s=Math.sin(turn+angle);
  return [x*c+y*s-pivotY*Math.sin(angle),y*c-x*s-pivotY*Math.cos(angle)];
}
function inside([x,y],polygon) {
  let hit=false;
  for(let i=0;i<polygon.length;i++){
    const [a,b]=polygon[i], [c,d]=polygon[(i+1)%polygon.length];
    if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) hit=!hit;
  }
  return hit;
}
test('alternating locks, positive impulse, 16 half steps, closed loop',()=>{
  assert.equal(pose(26).turn,8*pitch);
  for(let i=0;i<26*120;i++){
    const s=i/120;
    const a=pose(s),b=pose(s+1/120);
    assert.ok(b.turn>=a.turn-1e-9);
    if(a.state==='锁止') assert.ok(Math.abs(a.turn-step*a.tick)<1e-9);
    if(a.state==='传力'){
      const p=localPoint(contact(a.side),a.turn-a.tick*step,a.angle);
      const q=impulsePoint(a.side,a.impulse);
      assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8);
    }
  }
});

test('wheel tooth flanks stay clear of both pallets through a full swing',()=>{
  const stones=[pallet(-1),pallet(1)];
  for(let i=0;i<240;i++){
    const {turn,angle}=pose(i/120);
    for(const j of [-1,0,1,5,6,7]){
      const face=toothFace(j);
      for(let k=0;k<4;k++) for(let u=.05;u<1;u+=.1){
        const p=face[k],q=face[(k+1)%4];
        const point=localPoint([p[0]*(1-u)+q[0]*u,p[1]*(1-u)+q[1]*u],turn,angle);
        for(const stone of stones) assert.ok(!inside(point,stone),'tooth '+j+' at '+i+'/120, edge '+k+', u='+u);
      }
    }
  }
});

test('every project has two portable calendar dates and remakes keep a distinct source project',async()=>{
  const {readFileSync}=await import('node:fs');
  const source=readFileSync(new URL('../apps/portal/src/catalog.ts',import.meta.url),'utf8');
  const cards=source.split(/^    id: '/m).slice(1);
  const ids=cards.map(c=>c.split("'")[0]);
  for(const card of cards){
    const id=card.split("'")[0];
    const days=['createdAt','updatedAt'].map(key=>{
      const value=card.match(new RegExp(key+": '([^']+)'"))?.[1];
      assert.ok(value,id+' is missing '+key);
      assert.equal(new Date(value).toISOString().slice(0,10),value);
      return value;
    });
    assert.ok(days[0]<=days[1]);
    const original=card.match(/remakeOf: '([^']+)'/)?.[1];
    if(original) assert.ok(original!==id && ids.includes(original));
  }
});
