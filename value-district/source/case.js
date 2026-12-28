export const suspects = ['Officer Hype','Miss Pilot','Miss Messy Data','Mr. Shadow AI','Prof. Skills Gap','Mr. Climate Setter'];
export const theories = ['Tool-first thinking','Pilots never scale','Unreliable data','Ungoverned use','Skills gaps','Leadership and culture'];
// Each choice costs one staffed shift per credit. Zero-cost actions keep every route playable.
export const sites = [
 {name:'Library',x:-18,z:-12,color:'#db9b76',npc:'Mira · Learning lead',line:'Everyone got the same AI assistant. On the evening shift, nobody knows how to challenge a wrong answer.',clue:'Training stopped after launch. Leaders never joined the practice sessions.',implicated:[4,5],options:[
 ['Run a coached shift',2,18,'Staff rehearse difficult cases with their supervisor. Errors are caught earlier.'],
 ['Pair two peer mentors',1,12,'Two teams share corrections. Other shifts still lack support.'],
 ['Circulate the tool guide',0,4,'The guide reaches everyone, but nobody practices checking an answer.']]},
 {name:'Lab',x:18,z:-12,color:'#75b6bb',npc:'Ivo · Operations lead',line:'Our demo passed. The claims desk still retypes every result because nobody owns the handoff.',clue:'The demo measured model speed. Nobody owned the end-to-end turnaround time.',implicated:[0,1],options:[
 ['Fund a workflow owner',2,20,'One owner integrates the handoff and tracks claim turnaround.'],
 ['Measure one handoff',1,13,'The team finds the bottleneck; integration still needs an owner.'],
 ['Schedule another demo',0,3,'The prototype looks better. The claims queue stays long.']]},
 {name:'Vault',x:-18,z:13,color:'#ab9aca',npc:'Noor · Assurance lead',line:'Two teams issued conflicting advice. Their assistants used different records, and neither team knows who signed off.',clue:'Conflicting source records reached staff without review or a named escalation owner.',implicated:[2,3,5],options:[
 ['Staff a review checkpoint',2,19,'A reviewer checks data provenance and can pause questionable advice.'],
 ['Trace the source records',1,14,'The discrepancy is found. High-risk cases still need a reviewer.'],
 ['Ask staff to flag errors',0,5,'A warning is visible, but responsibility stays unclear.']]},
 {name:'Lighthouse',x:18,z:13,color:'#e9bf69',npc:'Sol · Shift director',line:'People watch what their boss does. We reward quick demos, then ask why nobody changes the work.',clue:'Executive incentives reward launches. Leaders never model the new review process.',implicated:[4,5],options:[
 ['Lead the first review',2,21,'The sponsor models the new routine and changes the team scorecard.'],
 ['Name a change champion',1,11,'A champion rallies one unit while leadership habits lag.'],
 ['Send a launch message',0,3,'Awareness rises briefly. The old incentives survive.']]}
];
export const hall={name:'Drawing Room',x:0,z:-22,color:'#e2da9d'};
export function newCase(first){return {first,credits:5,files:{},visits:{},value:0,dispatch:false,closed:false};}
export const files = [
 {x:-18,z:-7,title:'Shift rota',note:'Night staff receive the software but no supervised practice.'},
 {x:12,z:-12,title:'Handoff log',note:'Every approved claim is still retyped by the desk team.'},
 {x:-12,z:13,title:'Audit slip',note:'Two versions of one source record produced conflicting advice.'},
 {x:21,z:13,title:'Sponsor diary',note:'The launch was attended. Every follow-up review was skipped.'}
];
export function collect(run,id){
 if(run.closed || !files[id] || run.files[id]) return false;
 run.files[id]=true;
 return true;
}
export function shiftCost(run,id,choice){
 const cost=sites[id].options[choice][1];
 // Coached reviewers can staff the Vault using its documented audit trail.
 if(id===2 && choice===0 && run.visits[0]===0 && run.files[2]) return cost-1;
 return cost;
}
export function decide(run,id,choice){
 const option=sites[id]?.options[choice];
 if(run.closed||!option||Object.hasOwn(run.visits,id)||shiftCost(run,id,choice)>run.credits)return false;
 run.credits-=shiftCost(run,id,choice);run.value+=option[2];run.visits[id]=choice;return true;
}
export function finish(run,accused){
 if(run.closed||Object.keys(run.visits).length!==4||!suspects[accused])return null;
 run.closed=true;return run.value+Object.keys(run.files).length*2+(accused===5?25:5)+(run.dispatch?5:0);
}
export function record(rows,entry){return [...rows,entry].sort((a,b)=>b.score-a.score).slice(0,8);}
