import {Bench, COLS, ROWS, FIELD_NAMES, PRESETS, plate, reliefPoint} from './model.mjs?v=a53dd27e3baa';
const $=id=>document.getElementById(id);
const model=new Bench();
const controls=['field','azimuth','elevation','depth'];
const ns='http://www.w3.org/2000/svg';
let col=12,row=8;
const set=(id,value)=>{$(id).textContent=String(value);};
const f=n=>n.toFixed(3);
const percent=n=>(100*n).toFixed(2)+'%';

function draft() {
  return {field:$('field').value,azimuth:$('azimuth').valueAsNumber,
    elevation:$('elevation').valueAsNumber,depth:$('depth').valueAsNumber};
}
function sync() {
  for (const id of controls) $(id).value=String(model.current[id]);
  readDraft();
}
function readDraft() {
  for (const id of controls.slice(1)) set(id+'-draft',$(id).value+(id==='depth'?'%':'°'));
}
function inspect() {
  const p=reliefPoint(model.current,col,row);
  set('sample-position',`R${row+1} C${col+1} · (${f(p.x)}, ${f(p.y)})`);
  set('sample-height',f(p.height));
  set('sample-gradient',`${f(p.dx)}, ${f(p.dy)}`);
  set('sample-normal',p.normal.map(f).join(', '));
  set('sample-dot',f(p.dot));
  set('sample-light',percent(p.brightness));
  $('sample-marker').setAttribute('x',String(col*16+1));
  $('sample-marker').setAttribute('y',String(row*16+1));
}
function render() {
  const result=plate(model.current);
  const fragment=document.createDocumentFragment();
  for(const p of result.points) {
    const rect=document.createElementNS(ns,'rect');
    rect.setAttribute('x',String(p.col*16));
    rect.setAttribute('y',String(p.row*16));
    rect.setAttribute('width','16');
    rect.setAttribute('height','16');
    rect.setAttribute('fill','rgb('+p.color.join(',')+')');
    rect.dataset.sample=p.col+','+p.row;
    fragment.append(rect);
  }
  $('relief-cells').replaceChildren(fragment);
  set('plate-name',FIELD_NAMES[result.cfg.field]);
  set('sample-count',result.points.length);
  set('mean-light',percent(result.mean));
  set('min-light',percent(result.min));
  set('max-light',percent(result.max));
  set('applied',`${result.cfg.azimuth}° / ${result.cfg.elevation}° / ${result.cfg.depth}%`);
  set('history',model.history.length);
  $('undo').disabled=model.history.length===0;
  inspect();
}
for (const id of controls) $(id).addEventListener('input',()=>{
  readDraft();set('status','Draft changed. Apply to relight the plate.');
});
$('apply').addEventListener('click',()=>{
  try {
    const changed=model.apply(draft());sync();render();
    set('status',changed?'Plate relit.':'Settings unchanged.');
  } catch(error){set('status',error.message);}
});
$('preset').addEventListener('change',()=>{
  const preset=PRESETS[$('preset').value];
  if (!preset) return;
  for(const id of controls) $(id).value=String(preset[id]);
  readDraft();
  set('status','Preset loaded as draft. Apply to relight.');
});
$('undo').addEventListener('click',()=>{
  if(model.undo()){sync();render();set('status','Previous applied lighting restored.');}
});
$('reset').addEventListener('click',()=>{
  model.reset();col=12;row=8;$('column').value='12';$('row').value='8';$('preset').value='';
  sync();render();set('status','Opening plate restored.');
});
for(const [id,count] of [['column',COLS],['row',ROWS]]) {
  for(let i=0;i<count;i++) {
    const option=document.createElement('option');option.value=String(i);option.textContent=String(i+1);$(id).append(option);
  }
}
$('column').value=String(col);$('row').value=String(row);
function selectSample(){col=Number($('column').value);row=Number($('row').value);inspect();}
$('column').addEventListener('change',selectSample);$('row').addEventListener('change',selectSample);
sync();render();
