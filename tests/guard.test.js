// Unit tests for the answer guard in index.html. Run: node guard.test.js ../index.html
const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(process.argv[2]||'../index.html','utf8');
const a=html.indexOf('/* ---------- problems'),b=html.indexOf('/* ---------- audio');
const LANES=4,rnd=(x,y)=>x+Math.floor(Math.random()*(y-x+1)),pick=v=>v[0],shuffle=v=>v;
const T=new Function('LANES','rnd','pick','shuffle',html.slice(a,b)+';return{keyOf,I,F,Fr,Hd,finish,P,valid};')(LANES,rnd,pick,shuffle);
const {keyOf,I,F,Fr,Hd,finish,P}=T;

const t=(name,fn)=>{fn();console.log('ok',name)};
t('equivalent fractions share a key',()=>{assert.equal(F(1,2).k,F(2,4).k);assert.equal(F(4,4).k,I(1).k)});
t('decimals match fractions by value',()=>{assert.equal(Hd(50).k,F(1,2).k);assert.equal(Hd(75).k,F(3,4).k);assert.notEqual(Hd(5).k,Hd(50).k)});
t('negatives keep their sign',()=>{assert.notEqual(I(-3).k,I(3).k);assert.equal(keyOf(3,-6),keyOf(-1,2));assert.equal(I(-3).s,'−3')});
t('a distractor equal to the answer is dropped',()=>{
  const out=finish(P([],F(1,2),[F(2,4),Hd(50),F(3,6),F(1,3)]));
  assert.ok(out.every(v=>v.k!==F(1,2).k));assert.equal(out.length,3);assert.equal(new Set(out.map(v=>v.k)).size,3)});
t('duplicate distractors collapse, then nearby values fill in',()=>{
  const out=finish(P([],I(7),[I(8),I(8),I(8)]));assert.deepEqual(out.map(v=>v.v).sort((x,y)=>x-y),[6,8,9])});
t('no candidates at all still gives three distinct values',()=>{
  for(const ans of[I(0),F(1,12),Hd(1),I(-2)]){const out=finish(P([],ans,[],ans.v<0));const keys=new Set([ans.k,...out.map(v=>v.k)]);assert.equal(keys.size,4)}});
t('negatives are filtered unless the sector allows them',()=>{
  assert.ok(finish(P([],I(1),[I(-1),I(-2),I(-3)])).every(v=>v.v>=0));
  assert.ok(finish(P([],I(-1),[I(-2),I(-3),I(-4)],true)).some(v=>v.v<0))});
t('every sector has a valid easier variant that keeps the answer guard',()=>{
  const S=new Function('LANES','rnd','pick','shuffle',html.slice(a,b)+';return SECTORS;')(LANES,(x,y)=>x+Math.floor(Math.random()*(y-x+1)),v=>v[Math.floor(Math.random()*v.length)],v=>v);
  S.forEach((s,i)=>{const e=s.easy||s.gen;for(let n=0;n<200;n++){const p=e(),out=finish(p);assert.ok(T.valid(p.a,p.neg),'sector '+(i+1));assert.equal(new Set([p.a.k,...out.map(v=>v.k)]).size,4)}})});
t('missing-number sums always have exactly one right answer',()=>{
  const M=new Function('LANES','rnd','pick','shuffle',html.slice(a,b)+';return{missing,SECTORS,finish};')(LANES,(x,y)=>x+Math.floor(Math.random()*(y-x+1)),v=>v[Math.floor(Math.random()*v.length)],v=>v);
  const ev=(x,o,y)=>o==='+'?x+y:o==='−'?x-y:o==='×'?x*y:x/y;let n=0;
  for(const s of M.SECTORS)for(let i=0;i<300;i++){const p=M.missing(s.gen());if(p.t.length!==5||p.t[4]==='?')continue;n++;
    const[x,o,y,,r]=p.t,h=p.a.v,sol=[];for(let c=-50;c<=2000;c++)if(ev(x==='?'?c:x,o,y==='?'?c:y)===r)sol.push(c);
    assert.deepEqual(sol,[h],JSON.stringify(p.t));
    const out=M.finish(p,4);assert.equal(new Set([p.a.k,...out.map(v=>v.k)]).size,5)}
  assert.ok(n>500,'twist applied '+n)});
