let js=require('fs').readFileSync(process.argv[2]||'/tmp/nnwork/full.js','utf8');
js=js.replace(/}\s*$/,';globalThis.__S=S;globalThis.__E=ECON;}');
const L={};let raf=null;
const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:20}):k.startsWith('create')?()=>({addColorStop(){}}):(k in t?t[k]:()=>{}),set:(t,k,v)=>(t[k]=v,true)});
function el(id){return {id,hidden:false,textContent:'',innerHTML:'',className:'',style:{},dataset:{},offsetWidth:1,
 classList:{add(){},remove(){}},append(){},focus(){},setAttribute(){},querySelector:()=>el('q'),
 addEventListener(t,f){L[id+':'+t]=f},getBoundingClientRect:()=>({left:0,top:0,bottom:110,width:390,height:800}),
 getContext:()=>ctx,toDataURL:()=>'data:image/png;base64,x',clientWidth:390,clientHeight:800,width:0,height:0}}
const els={};
const shotImgs=[{dataset:{shot:'rain'}},{dataset:{shot:'sweep'}},{dataset:{shot:'yard'}}];
global.document={querySelectorAll:q=>q==='[data-shot]'?shotImgs:[],querySelector:s=>els[s]||(els[s]=el(s)),createElement:()=>el('c'),addEventListener(t,f){L['doc:'+t]=f},activeElement:null,hidden:false,fonts:null};
global.window={devicePixelRatio:3};global.matchMedia=()=>({matches:false});
global.ResizeObserver=class{constructor(f){this.f=f}observe(){this.f()}};
global.localStorage={getItem:()=>null,setItem(){}};
global.performance={now:()=>0};global.requestAnimationFrame=f=>{raf=f};
eval(js);
let t=0;const step=n=>{for(let i=0;i<n;i++){t+=16;const f=raf;raf=null;f(t)}};
step(5);
if(!shotImgs.every(i=>i.src))throw new Error('tile pictures missing');
if(__S.mode!=='menu'||__S.wave!==null||__S.game!=='rain')throw new Error('snapshot leaked state '+__S.mode);
console.log('tile pictures ok, state restored');
const S=()=>__S;let waves=0,lastW=null,missingSeen=0;
const check=()=>{const w=S().wave;if(!w||w===lastW)return;lastW=w;waves++;
  const n=S().game==='sweep'?5:4,keys=new Set(w.rocks.map(r=>r.val.k));
  if(w.rocks.length!==n||keys.size!==n||!keys.has(w.pr.a.k))throw new Error('bad wave '+JSON.stringify(w.pr.t));
  if(w.pr.t[w.pr.t.length-1]!=='?'&&w.pr.t.includes('?'))missingSeen++;
  if(S().game==='sweep')for(const r of w.rocks)if(!(r.x>0&&r.x<390&&r.y>0&&r.y<800))throw new Error('junk off screen')};
const tap=(x,y)=>L['#cv:pointerdown']({preventDefault(){},clientX:x,clientY:y});
for(const game of['rain','sweep']){
L['#games:click']({target:{closest:()=>({dataset:{g:game}})}});
waves=0;
L['#pretest:click']();
let presses=0;
for(let i=0;i<4000;i++){step(1);check();if(i%37===0){L['doc:keydown']({key:String(1+(i%5)),repeat:false});presses++}if(i%53===0)tap(Math.random()*390,Math.random()*800)}
console.log('pretest ok; banner/sec:',els['#sec'].textContent);
for(let sct=0;sct<20;sct++){
  L['#secs:click']({target:{closest:()=>({dataset:{i:String(sct)}})}});
  for(let i=0;i<1500;i++){step(1);check();if(i%25===0)L['doc:keydown']({key:String(1+(i%5)),repeat:false});if(i%31===0)tap(Math.random()*390,Math.random()*800)}
  L['#quit:click']&&0;
}
console.log(game,'all sectors ran; waves checked:',waves,'missing-number sums:',missingSeen);
}

/* Shipyard: every tier, random taps, number keys, Enter, and tray buttons; ships must launch and bolts must add up */
L['#games:click']({target:{closest:()=>({dataset:{g:'yard'}})}});
if(S().game!=='yard')throw new Error('yard not selected');
const tray=(a,i)=>L['#tray:click']({target:{closest:()=>({dataset:{a,i:String(i)},disabled:false})}});
let launched=0,lastFleet=__E.fleet,boltsBefore=__E.bolts,kinds={};
for(let tier=0;tier<8;tier++){
  L['#secs:click']({target:{closest:()=>({dataset:{i:String(tier)}})}});
  if(S().mode!=='play'||S().yard.tier!==tier)throw new Error('tier did not start '+tier);
  for(let i=0;i<5000;i++){step(1);const Y=S().yard;
    if(Y.task){kinds[Y.task.kind+(Y.task.unit?':'+Y.task.unit:'')]=1;
      if(Y.task.kind==='q'&&!Y.task.vals.some(v=>v.k===Y.task.a.k))throw new Error('answer missing from buttons');}
    if(Y.built<0||Y.built>4)throw new Error('built out of range');
    if(S().mode==='built'){L['doc:keydown']({key:'Enter',repeat:false});continue}
    if(i%23===0)L['doc:keydown']({key:String(1+(i%6)),repeat:false});
    if(i%41===0)L['doc:keydown']({key:'Enter',repeat:false});
    if(i%29===0){tap(Math.random()*390,Math.random()*800);L['#cv:pointermove']&&L['#cv:pointermove']({clientX:Math.random()*390,clientY:Math.random()*800});L['#cv:pointerup']&&L['#cv:pointerup']({})}
    if(i%57===0)tray(['ans','part','fire','check','clear','next'][i%6],i%5);
    if(__E.fleet>lastFleet){launched+=__E.fleet-lastFleet;lastFleet=__E.fleet}}
  L['#quit:click']();
}
if(launched<8)throw new Error('too few ships launched: '+launched);
if(!(__E.bolts>boltsBefore))throw new Error('no bolts earned');
console.log('yard ok; ships launched:',launched,'bolts:',__E.bolts,'kinds seen:',Object.keys(kinds).sort().join(' '));
/* a perfect builder: always answer right; must climb tiers and earn 2 per part + 10 per ship */
L['#secs:click']({target:{closest:()=>({dataset:{i:'0'}})}});
const b0=__E.bolts,f0=__E.fleet;
for(let i=0;i<20000&&__E.fleet<f0+16;i++){step(1);const Y=S().yard;
  if(S().mode==='built'){L['#bNext:click']();continue}
  if(!Y.task||Y.st!=='ask')continue;const t=Y.task;
  if(t.kind==='q')tray('ans',t.vals.findIndex(v=>v.k===t.a.k));
  else if(t.kind==='fit'){for(const j of t.sol)tray('part',j);tray('fire')}
  else{const g=Y.grid;if(!g)continue;let[w,h]=t.ex;if(w>9||h>6)[w,h]=[h,w];
    L['#cv:pointerdown']({preventDefault(){},clientX:g.ox+g.u*.5,clientY:g.oy+g.u*.5});L['#cv:pointermove']({clientX:g.ox+g.u*(w-.5),clientY:g.oy+g.u*(h-.5)});L['#cv:pointerup']({});tray('check')}
  if(Y.st==='miss')throw new Error('perfect builder missed: '+JSON.stringify(t.prompt)+' '+Y.msg)}
const ships=__E.fleet-f0,earned=__E.bolts-b0;
if(ships<16)throw new Error('perfect builder stalled at '+ships+' ships, tier '+S().yard.tier);
console.log('perfect builder: ships',ships,'reached tier',S().yard.tier+1,'bolts earned',earned,'(at least',ships*18,'expected, drops may add 10s)');
if(earned<ships*18)throw new Error('bolt math off');
if(S().yard.tier!==7)throw new Error('did not climb to the top tier');
L['#bMenu:click']&&S().mode==='built'&&L['#bMenu:click']();
