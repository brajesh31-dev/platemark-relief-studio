const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site');
const prefix='/platemark-relief-studio/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);
  if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
async function text(page,id,value){assert.equal(await page.locator('#'+id).textContent(),String(value),id);}
async function overflow(page){
  const r=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>e.tagName)}));
  assert.ok(r.width<=r.viewport,JSON.stringify(r));
}
async function cell(page,c,r,fill){
  const p=page.locator(`#relief-cells rect[data-sample="${c},${r}"]`);
  assert.equal(await p.count(),1);
  assert.equal(await p.getAttribute('x'),String(c*16));
  assert.equal(await p.getAttribute('y'),String(r*16));
  assert.equal(await p.getAttribute('width'),'16');
  assert.equal(await p.getAttribute('height'),'16');
  if(fill)assert.equal(await p.getAttribute('fill'),fill);
}
async function receipt(page,mean,min,max,applied){
  await text(page,'sample-count',425);await text(page,'mean-light',mean);
  await text(page,'min-light',min);await text(page,'max-light',max);
  await text(page,'applied',applied);
  assert.equal(await page.locator('#relief-cells rect').count(),425);
}
async function journey(browser,url,width,motion){
  const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});
  const page=await ctx.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
  for(const name of ['', 'work.html','swell.html','flute.html','dome.html','ridge.html','studio.html','privacy.html']){
    assert.equal((await page.goto(url+name)).status(),200);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
    await overflow(page);
  }
  await page.goto(url);await page.locator('nav a[href="./lab.html"]').click();
  await page.locator('#relief-cells rect').first().waitFor({state:'visible'});
  await receipt(page,'66.32%','50.82%','81.12%','45° / 35° / 50%');
  await cell(page,12,8,'rgb(123,117,106)');
  await cell(page,0,0);await cell(page,24,16);
  await text(page,'sample-light','50.82%');await text(page,'sample-position','R9 C13 · (0.000, 0.000)');
  assert.equal(await page.locator('#sample-marker').getAttribute('x'),'193');
  assert.equal(await page.locator('#sample-marker').getAttribute('y'),'129');
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#depth').focus();await page.keyboard.press('Home');
  await text(page,'depth-draft','0%');await text(page,'status','Draft changed. Apply to relight the plate.');
  await receipt(page,'66.32%','50.82%','81.12%','45° / 35° / 50%');
  if(width<=390)await page.locator('#apply').tap();else await page.locator('#apply').click();
  await receipt(page,'67.59%','67.59%','67.59%','45° / 35° / 0%');
  await cell(page,12,8,'rgb(164,156,141)');await cell(page,0,0,'rgb(164,156,141)');
  assert.equal(await page.locator('#relief-cells rect').evaluateAll(els=>new Set(els.map(e=>e.getAttribute('fill'))).size),1);
  await text(page,'history',1);
  await page.locator('#column').selectOption({value:'0'});await page.locator('#row').selectOption({value:'0'});
  await text(page,'sample-position','R1 C1 · (-1.000, -1.000)');
  assert.equal(await page.locator('#sample-marker').getAttribute('x'),'1');
  assert.equal(await page.locator('#sample-marker').getAttribute('y'),'1');
  await page.locator('#undo').click();
  await receipt(page,'66.32%','50.82%','81.12%','45° / 35° / 50%');
  await text(page,'sample-position','R1 C1 · (-1.000, -1.000)');
  await page.locator('#preset').selectOption('flute');await text(page,'status','Preset loaded as draft. Apply to relight.');
  await receipt(page,'66.32%','50.82%','81.12%','45° / 35° / 50%');
  await page.locator('#apply').click();
  await receipt(page,'52.49%','27.81%','70.56%','120° / 25° / 70%');
  await cell(page,12,8,'rgb(136,130,117)');
  // Apply preserves the chosen sample. Select explicit zero-based values, not
  // ambiguous numeric labels (label 12 belongs to value 11).
  await text(page,'sample-position','R1 C1 · (-1.000, -1.000)');
  await text(page,'sample-height','0.126');await text(page,'sample-light','56.12%');
  await page.locator('#column').selectOption({value:'12'});
  await page.locator('#row').selectOption({value:'8'});
  assert.equal(await page.locator('#column').inputValue(),'12');
  assert.equal(await page.locator('#row').inputValue(),'8');
  await text(page,'sample-position','R9 C13 · (0.000, 0.000)');
  assert.equal(await page.locator('#sample-marker').getAttribute('x'),'193');
  assert.equal(await page.locator('#sample-marker').getAttribute('y'),'129');
  await text(page,'sample-height','0.126');await text(page,'sample-light','56.12%');
  await page.locator('#apply').click();await text(page,'history',1);await text(page,'status','Settings unchanged.');
  // Native range keyboard and all sampled DOM geometry remain real and bounded.
  await page.locator('#elevation').focus();await page.keyboard.press('End');
  await page.locator('#depth').focus();await page.keyboard.press('Home');
  await page.locator('#apply').click();await receipt(page,'100.00%','100.00%','100.00%','120° / 90° / 0%');
  await cell(page,12,8,'rgb(242,231,209)');
  await page.locator('#reset').click();await receipt(page,'66.32%','50.82%','81.12%','45° / 35° / 50%');
  await text(page,'history',0);assert.equal(await page.locator('#undo').isDisabled(),true);await overflow(page);
  const bounds=await page.locator('#plate').boundingBox();assert.ok(bounds.width>100&&bounds.height>70);
  assert.equal((await page.goto(url+'unknown-plate')).status(),404);
  assert.match(await page.locator('h1').textContent(),/missing/);
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH,'Use an existing Chrome executable.');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  try{
    for(const width of [1280,768,390,320])for(const motion of ['no-preference','reduce']){
      await journey(browser,url,width,motion);
      console.log('Passed',width,motion);
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
