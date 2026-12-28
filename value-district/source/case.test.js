import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,decide,finish,record} from './case.js';
test('spending, unique clues and final gate',()=>{
 const r=newCase(0);assert.equal(finish(r,5),null);assert.ok(decide(r,0,0));assert.equal(decide(r,0,0),false);
 assert.ok(decide(r,1,0));assert.equal(decide(r,2,0),false);assert.ok(decide(r,2,1));assert.ok(decide(r,3,2));assert.equal(r.credits,0);
 assert.equal(finish(r,5),18+20+14+3+25);assert.equal(finish(r,5),null);
});
test('all affordable routes can complete; replay starts clean',()=>{
 function visit(r){const ids=[0,1,2,3].filter(id=>!Object.hasOwn(r.visits,id));if(!ids.length){assert.ok(finish(r,0)>0);return;}
 for(const id of ids){assert.ok(r.credits>=0);for(let i=0;i<3;i++){const copy=structuredClone(r);if(decide(copy,id,i))visit(copy);}}}
 visit(newCase(1));assert.deepEqual(newCase(2).visits,{});
});
test('leaderboard sorts and caps entries',()=>{const rows=Array.from({length:10},(_,score)=>({score}));const out=record(rows,{score:12});assert.equal(out.length,8);assert.equal(out[0].score,12);});

import {collect,shiftCost} from './case.js';
test('field file and prior coaching unlock one-shift review',()=>{
 const r=newCase(0);assert.equal(shiftCost(r,2,0),2);
 assert.ok(collect(r,2));assert.equal(collect(r,2),false);assert.equal(shiftCost(r,2,0),2);
 decide(r,0,0);assert.equal(shiftCost(r,2,0),1);decide(r,2,0);assert.equal(r.credits,2);
 decide(r,1,2);decide(r,3,2);assert.equal(finish(r,5),r.value+2+25);
 assert.equal(collect(r,3),false);
});

import {newStreet,canEnter,stepStreet,busOverlap} from './street.js';
test('bus blocks the crossing, yields to a stationary player, then clears the kerb',()=>{
 const s=newStreet();s.bus.x=-5;const p={x:0,z:22};
 for(let i=0;i<100;i++){stepStreet(s,p,.05);assert.equal(busOverlap(s.bus,p.x,p.z),false);}
 assert.equal(s.bus.speed,0);assert.equal(canEnter(s,s.bus.x,22),false);
 p.z=19;for(let i=0;i<150;i++)stepStreet(s,p,.05);
 assert.ok(s.bus.x>4);assert.ok(canEnter(s,0,22));
});
