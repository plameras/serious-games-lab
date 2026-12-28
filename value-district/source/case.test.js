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
