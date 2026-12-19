let js=require('fs').readFileSync(process.argv[2]||'/tmp/nnwork/full.js','utf8');
js=js.replace(/}\s*$/,';globalThis.__S=S;}');
const L={};let raf=null;
const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:20}):k.startsWith('create')?()=>({addColorStop(){}}):(k in t?t[k]:()=>{}),set:(t,k,v)=>(t[k]=v,true)});
function el(id){return {id,hidden:false,textContent:'',innerHTML:'',className:'',style:{},dataset:{},offsetWidth:1,classList:{add(){},remove(){}},append(){},focus(){},setAttribute(){},querySelector:()=>el('q'),addEventListener(t,f){L[id+':'+t]=f},getBoundingClientRect:()=>({left:0,top:0,bottom:110,width:390,height:800}),getContext:()=>ctx,clientWidth:390,clientHeight:800}}
const els={};global.document={querySelectorAll:()=>[],querySelector:s=>els[s]||(els[s]=el(s)),createElement:()=>el('c'),addEventListener(t,f){L['doc:'+t]=f},activeElement:null,hidden:false};
global.window={devicePixelRatio:2};global.matchMedia=()=>({matches:false});global.ResizeObserver=class{constructor(f){this.f=f}observe(){this.f()}};
global.localStorage={getItem:()=>null,setItem(){}};global.performance={now:()=>0};global.requestAnimationFrame=f=>{raf=f};
eval(js);const S=__S;let t=0;const step=()=>{t+=16;const f=raf;raf=null;f(t)};
function run(skill,label){ // skill(sector) -> true if answers right
  L['#pretest:click']();let asked=0;
  for(let i=0;i<20000&&S.pre!==null;i++){step();const w=S.wave;
    if(w&&w.st==='fall'&&w.p>.2&&S.cool===0){asked++;const right=skill(S.sector);const k=w.rocks.find(r=>(r.val.k===w.pr.a.k)===right&&r.alive);const idx=S.game==='sweep'?w.rocks.filter(r=>r.alive).sort((a,b)=>a.x-b.x).indexOf(k):k.lane;L['doc:keydown']({key:String(idx+1),repeat:false})}}
  console.log(label,'questions:',asked,'placed at sector',S.sector+1);
}
for(const game of['rain','sweep']){
  L['#games:click']({target:{closest:()=>({dataset:{g:game}})}});console.log('--',game);
  run(()=>true,'perfect');
  run(s=>s<10,'knows up to long division');
  run(s=>s<3,'knows up to sector 3');
  run(()=>false,'misses all');
}
