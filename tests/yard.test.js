// Shipyard generator tests. Run: node yard.test.js ../index.html
const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(process.argv[2]||'../index.html','utf8');
const a=html.indexOf('/* ---------- problems'),b=html.indexOf('/* ---------- audio');
const rnd=(x,y)=>x+Math.floor(Math.random()*(y-x+1)),pick=v=>v[Math.floor(Math.random()*v.length)];
const shuffle=v=>{for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v};
const Y=new Function('LANES','rnd','pick','shuffle',html.slice(a,b)+';return{TIERS,hullTask,fitGen,buildGen,hullQ,finish,qSum,qEq,qOf,perimOf,poly,fitsGrid,GRID,tierForGrade,SECTORS,valid};')(4,rnd,pick,shuffle);
const t=(name,fn)=>{fn();console.log('ok',name)};
const N=3000;
/* recompute each hull answer from the drawing spec, independent of the generator's own formula */
function truth(task){
  const s=task.shape,p=task.prompt;
  const area=()=>s.type==='cells'?s.cells.length:s.type==='rect'?s.w*s.h:s.type==='L'?s.W*s.H-s.a*s.b:s.type==='tri'?s.b*s.h/2:s.type==='para'?s.b*s.h:null;
  const perim=()=>{
    if(s.type==='cells')return Y.perimOf(s.cells);
    /* rasterise to unit cells and count exposed edges, so rects and L shapes are checked the same way */
    const cells=[];const W=s.type==='rect'?s.w:s.W,H=s.type==='rect'?s.h:s.H;
    for(let x=0;x<W;x++)for(let y=0;y<H;y++){
      if(s.type==='L'){const nx=s.corner%2?x>=W-s.a:x<s.a,ny=s.corner<2?y<s.b:y>=H-s.b;if(nx&&ny)continue}
      cells.push([x,y])}
    return Y.perimOf(cells)};
  if(/How many plates|AREA|area\?/i.test(p)||p==='What is the area?')return area();
  if(p==='What is the perimeter?')return perim();
  if(p.startsWith('How many cubes'))return s.l*s.w*s.h;
  if(p.startsWith('How tall'))return s.h;
  if(p.startsWith('How long is the missing side'))return s.h;
  throw new Error('unknown prompt '+p);
}
t('every hull question has the right answer, three distinct wrong ones, and matches the drawing',()=>{
  Y.TIERS.forEach((tr,i)=>{for(const e of[0,1])for(let n=0;n<N;n++){
    const q=Y.hullQ[i](e),w=Y.finish(q,3);
    assert.equal(q.a.v,truth(q),'tier '+(i+1)+' '+q.prompt+' '+JSON.stringify(q.shape));
    assert.ok(Number.isInteger(q.a.v)&&q.a.v>0);
    assert.equal(new Set([q.a.k,...w.map(v=>v.k)]).size,4);
    assert.ok(w.every(v=>Y.valid(v,false)))}})});
t('shapes are drawable: cells have no holes and L notches leave a real L',()=>{
  for(let n=0;n<N;n++){const c=Y.poly(rnd(3,11),5,4);const xs=c.map(p=>p[0]),ys=c.map(p=>p[1]);
    assert.equal(new Set(c.map(p=>p.join())).size,c.length);
    /* no holes: flood the outside of the bounding box; every empty cell must be reached */
    const has=new Set(c.map(p=>p.join())),x0=Math.min(...xs)-1,y0=Math.min(...ys)-1,x1=Math.max(...xs)+1,y1=Math.max(...ys)+1,out=new Set(),st=[[x0,y0]];
    while(st.length){const[x,y]=st.pop(),k=x+','+y;if(x<x0||y<y0||x>x1||y>y1||out.has(k)||has.has(k))continue;out.add(k);st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
    assert.equal(out.size+c.length,(x1-x0+1)*(y1-y0+1),'hole in '+JSON.stringify(c));
    /* joined: every plate reachable from the first through shared edges */
    const seen=new Set(),q=[c[0].join()];while(q.length){const k=q.pop();if(seen.has(k)||!has.has(k))continue;seen.add(k);const[x,y]=k.split(',').map(Number);q.push((x+1)+','+y,(x-1)+','+y,x+','+(y+1),x+','+(y-1))}
    assert.equal(seen.size,c.length)}
  for(let n=0;n<N;n++){const q=Y.hullQ[4](n%2);const s=q.shape;assert.ok(s.a>=1&&s.a<=s.W-2&&s.b>=1&&s.b<=s.H-2)}});
t('every build task has a solution that fits the grid and the check accepts it',()=>{
  Y.TIERS.forEach((tr,i)=>{if(!Y.buildGen[i])return;for(const e of[0,1])for(let n=0;n<N;n++){
    const b=Y.buildGen[i](e),[w,h]=b.ex;assert.ok(Y.fitsGrid(w,h),'fits');assert.ok(b.ok(w,h)&&b.ok(h,w),'example passes, both ways round');
    /* the check is strict: brute force every rectangle in the grid and recompute the rule from the prompt */
    const nums=(b.prompt.match(/\d+/g)||[]).map(Number);
    for(let x=1;x<=Y.GRID[0];x++)for(let y=1;y<=Y.GRID[1];y++){
      const want=b.prompt.includes('area')?x*y===nums[0]&&2*(x+y)===nums[1]:b.prompt.includes('perimeter')?2*(x+y)===nums[0]:x*y===nums[0];
      assert.equal(b.ok(x,y),want,b.prompt+' '+x+'x'+y)}}})});
t('every engine rack can be solved exactly, with distinct parts that fit on a button',()=>{
  Y.TIERS.forEach((tr,i)=>{for(const e of[0,1])for(let n=0;n<N;n++){
    const f=Y.fitGen[i](e);
    assert.ok(f.parts.length>=3&&f.parts.length<=6,'rack size');
    assert.equal(new Set(f.parts.map(p=>p.k)).size,f.parts.length,'distinct parts');
    assert.ok(f.parts.every(p=>p.s.length<=6),'short labels');
    assert.equal(new Set(f.sol).size,f.sol.length);assert.ok(f.sol.length>=2);
    assert.ok(Y.qEq(Y.qSum(f.sol.map(j=>f.parts[j])),Y.qOf(f.target)),'tier '+(i+1)+' solution adds up');
    if(f.unit!=='trim')assert.ok(f.parts.every(p=>p.v>0),'no negatives outside the trim tier');
    /* the target is never reachable by a single part alone, so one tap never solves it */
    assert.ok(f.parts.every(p=>!Y.qEq(Y.qOf(p),Y.qOf(f.target))),'tier '+(i+1)+' single part equals target')}})});
t('exact sums are exact',()=>{
  const F=(n,d)=>({f:[n,d],v:n/d,k:n+'/'+d});
  assert.ok(Y.qEq(Y.qSum([F(1,2),F(1,3),F(1,6)]),[1,1]));
  assert.ok(Y.qEq(Y.qSum([{dec:1,v:.25},{dec:1,v:.75}]),[1,1]));
  assert.ok(!Y.qEq(Y.qSum([F(1,3),F(1,3),F(1,4)]),[1,1]))});
t('each sector grade maps to a tier',()=>{for(const s of Y.SECTORS){const i=Y.tierForGrade(s.gr);assert.ok(i>=0&&i<Y.TIERS.length)}
  assert.equal(Y.tierForGrade('K'),0);assert.equal(Y.tierForGrade('6'),7)});
