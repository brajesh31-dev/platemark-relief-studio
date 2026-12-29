import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {COLS,ROWS,FIELD_NAMES,DEFAULT,PRESETS,settings,height,gradient,reliefPoint,plate,Bench} from '../site/model.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site');
const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const base='https://brajesh31-dev.github.io/platemark-relief-studio/';
function independentHeight(f,x,y) {
  if(f==='swell')return .11*(Math.sin(Math.PI*(x+y))+Math.sin(Math.PI*(x-y)));
  if(f==='flute')return .36*Math.cos(Math.PI*x)**2-.18;
  if(f==='dome')return .32*Math.exp(-2*x*x)*Math.exp(-2*y*y);
  if(f==='ridge')return .2*(Math.sin(Math.PI*x)*Math.cos(Math.PI*y)+Math.cos(Math.PI*x)*Math.sin(Math.PI*y));
  throw Error('unexpected fixture');
}
test('independent equivalent height algebra and centered finite differences at every sample',()=>{
  const step=1e-5;
  for(const field of Object.keys(FIELD_NAMES)) {
    for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++) {
      const x=i/12-1,y=j/8-1;
      near(height(field,x,y),independentHeight(field,x,y));
      const dx=(independentHeight(field,x+step,y)-independentHeight(field,x-step,y))/(2*step);
      const dy=(independentHeight(field,x,y+step)-independentHeight(field,x,y-step))/(2*step);
      const actual=gradient(field,x,y);
      near(actual[0],dx,1e-8);near(actual[1],dy,1e-8);
    }
  }
});
test('independent finite-difference cross-product normal and bounded illumination oracle',()=>{
  const step=1e-5;
  for(const field of Object.keys(FIELD_NAMES))
    for(const azimuth of [0,45,90,135,180,225,270,315,359])
      for(const elevation of [0,20,45,90])
        for(const depth of [0,50,100])
          for(const [i,j] of [[0,0],[24,16],[12,8],[3,7],[19,12]]) {
            const x=i/12-1,y=j/8-1;
            const z=(a,b)=>independentHeight(field,a,b)*depth/100;
            // Independently construct two tangent vectors and their cross product.
            const tx=[2*step,0,z(x+step,y)-z(x-step,y)];
            const ty=[0,2*step,z(x,y+step)-z(x,y-step)];
            const n=[-tx[2]*ty[1],-tx[0]*ty[2],tx[0]*ty[1]];
            const magnitude=Math.sqrt(n.map(v=>v*v).reduce((a,b)=>a+b,0));
            const unit=n.map(v=>v/magnitude);
            const rad=Math.PI/180;
            const lx=Math.cos(azimuth*rad)*Math.sin((90-elevation)*rad);
            const ly=Math.sin(azimuth*rad)*Math.sin((90-elevation)*rad);
            const lz=Math.cos((90-elevation)*rad);
            const dot=unit[0]*lx+unit[1]*ly+unit[2]*lz;
            const bright=.24+.76*(dot<0?0:dot>1?1:dot);
            const p=reliefPoint({field,azimuth,elevation,depth},i,j);
            near(p.dot,dot,1e-8);near(p.brightness,bright,1e-8);
            near(Math.hypot(...p.normal),1);near(Math.hypot(...p.light),1);
            assert.ok(p.brightness>=.24&&p.brightness<=1);
            assert.ok(p.color.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
          }
});
test('zero depth flat, overhead exact white factor, negative grazing dot clamps to ambient',()=>{
  for(const field of Object.keys(FIELD_NAMES)) {
    const p=plate({field,azimuth:270,elevation:90,depth:0});
    assert.equal(p.points.length,425);
    for(const q of p.points){near(q.brightness,1);assert.deepEqual(q.color,[242,231,209]);}
    near(plate({field,azimuth:12,elevation:0,depth:0}).mean,.24);
  }
  const p=reliefPoint({field:'ridge',azimuth:45,elevation:0,depth:100},12,8);
  assert.ok(p.dot<0);near(p.brightness,.24);assert.deepEqual(p.color,[58,55,50]);
});
test('sample grid exact geometry, arithmetic mean and extrema',()=>{
  for(const cfg of Object.values(PRESETS)){
    const result=plate(cfg);assert.equal(result.points.length,COLS*ROWS);
    const seen=new Set();
    for(const [i,p] of result.points.entries()){
      assert.equal(p.col,i%COLS);assert.equal(p.row,Math.floor(i/COLS));
      seen.add(p.col+','+p.row);
      assert.ok(p.x>=-1&&p.x<=1&&p.y>=-1&&p.y<=1);
      near(p.height,independentHeight(cfg.field,p.x,p.y)*cfg.depth/100);
    }
    assert.equal(seen.size,COLS*ROWS);
    const sorted=result.points.map(x=>x.brightness).sort((a,b)=>a-b);
    near(result.min,sorted[0]);near(result.max,sorted.at(-1));
    near(result.mean,sorted.reduce((a,b)=>a+b,0)/sorted.length);
  }
});
test('settings clamp finite integers, reject malformed fields and invalid geometry',()=>{
  assert.deepEqual(settings({field:'swell',azimuth:900,elevation:-1,depth:50.6}),{field:'swell',azimuth:359,elevation:0,depth:51});
  for(const bad of [null,{...DEFAULT,field:'constructor'},{...DEFAULT,depth:Infinity},{...DEFAULT,elevation:'20'},{...DEFAULT,azimuth:NaN}])assert.throws(()=>settings(bad));
  for(const [i,j] of [[-1,0],[0,-1],[25,0],[0,17],[1.5,1]])assert.throws(()=>reliefPoint(DEFAULT,i,j));
});
test('actual independent history transactions, no-op, undo and reset',()=>{
  const b=new Bench();assert.equal(b.apply(DEFAULT),false);assert.equal(b.undo(),false);
  b.apply(PRESETS.flute);b.apply(PRESETS.dome);assert.equal(b.history.length,2);
  b.undo();assert.deepEqual(b.current,PRESETS.flute);
  const old=b.current;assert.throws(()=>b.apply({field:'bad'}));assert.equal(b.current,old);
  for(let i=0;i<40;i++)b.apply({...DEFAULT,azimuth:i});
  assert.equal(b.history.length,32);
  b.reset();assert.deepEqual(b.current,DEFAULT);assert.equal(b.history.length,0);
});
test('known opening receipt and actual RGB',()=>{
  const p=plate(DEFAULT);near(p.mean,.6632313354403069);near(p.min,.5082267797080638);near(p.max,.8112375179650434);
  assert.deepEqual(reliefPoint(DEFAULT,12,8).color,[123,117,106]);
});
test('9 exact canonical pages, local CSP and current cache keys, distinct art',()=>{
  const entries=fs.readdirSync(root).filter(f=>f.endsWith('.html'));
  assert.equal(entries.length,10);
  const art=fs.readdirSync(path.join(root,'art'));
  assert.equal(art.length,11);
  assert.equal(new Set(art.map(f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'art',f))).digest('hex'))).size,11);
  for(const f of entries){
    const text=fs.readFileSync(path.join(root,f),'utf8');
    assert.equal((text.match(/<h1>/g)||[]).length,1);
    const canonical=text.match(/rel="canonical" href="([^"]+)"/);
    if(f==='404.html'){assert.equal(canonical,null);assert.ok(text.includes('name="robots" content="noindex"'));}
    else assert.equal(canonical[1],base+(f==='index.html'?'':f));
    assert.ok(text.includes("object-src 'none'"));
    for(const match of text.matchAll(/(?:href|src)="(?:\.\/|\/platemark-relief-studio\/)([^"?#]+)(?:\?v=([a-f0-9]{12}))?"/g)){
      const p=path.join(root,match[1]);assert.ok(fs.existsSync(p),match[1]);
      if(match[2])assert.equal(crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0,12),match[2]);
    }
  }
  const lab=fs.readFileSync(path.join(root,'lab.mjs'),'utf8'),hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'model.mjs'))).digest('hex').slice(0,12);
  assert.ok(lab.includes('./model.mjs?v='+hash));
  assert.equal((fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').match(/<loc>/g)||[]).length,9);
});
