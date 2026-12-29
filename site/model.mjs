export const COLS = 25;
export const ROWS = 17;
export const FIELD_NAMES = Object.freeze({
  swell: 'Crossed swell',
  flute: 'Oriented flute',
  dome: 'Radial dome',
  ridge: 'Diagonal ridge'
});
export const DEFAULT = Object.freeze({field: 'swell', azimuth: 45, elevation: 35, depth: 50});
export const PRESETS = Object.freeze({
  swell: DEFAULT,
  flute: Object.freeze({field: 'flute', azimuth: 120, elevation: 25, depth: 70}),
  dome: Object.freeze({field: 'dome', azimuth: 315, elevation: 45, depth: 80}),
  ridge: Object.freeze({field: 'ridge', azimuth: 180, elevation: 20, depth: 60})
});
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

function bounded(value, low, high, name) {
  if (!Number.isFinite(value)) throw new Error(name + ' must be finite.');
  return clamp(Math.round(value), low, high);
}

export function settings(input) {
  if (!input || !Object.hasOwn(FIELD_NAMES, input.field)) throw new Error('Choose a known relief field.');
  return Object.freeze({
    field: input.field,
    azimuth: bounded(input.azimuth, 0, 359, 'Azimuth'),
    elevation: bounded(input.elevation, 0, 90, 'Elevation'),
    depth: bounded(input.depth, 0, 100, 'Depth')
  });
}

export function height(field, x, y) {
  const k = Math.PI;
  switch (field) {
    case 'swell': return .22 * Math.sin(k*x) * Math.cos(k*y);
    case 'flute': return .18 * Math.cos(2*k*x);
    case 'dome': return .32 * Math.exp(-2*(x*x+y*y));
    case 'ridge': return .2 * Math.sin(k*(x+y));
    default: throw new Error('Unknown field.');
  }
}

export function gradient(field, x, y) {
  const k = Math.PI;
  switch (field) {
    case 'swell': return [.22*k*Math.cos(k*x)*Math.cos(k*y), -.22*k*Math.sin(k*x)*Math.sin(k*y)];
    case 'flute': return [-.36*k*Math.sin(2*k*x), 0];
    case 'dome': {
      const z = height(field, x, y);
      return [-4*x*z, -4*y*z];
    }
    case 'ridge': {
      const derivative = .2*k*Math.cos(k*(x+y));
      return [derivative, derivative];
    }
    default: throw new Error('Unknown field.');
  }
}

export function reliefPoint(input, col, row) {
  const cfg = settings(input);
  if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || col >= COLS || row < 0 || row >= ROWS) {
    throw new Error('Sample index outside plate.');
  }
  const x = 2*col/(COLS-1)-1;
  const y = 2*row/(ROWS-1)-1;
  const scale = cfg.depth / 100;
  const [gx, gy] = gradient(cfg.field, x, y);
  const dx = gx*scale, dy = gy*scale;
  const divisor = Math.hypot(dx, dy, 1);
  const normal = [-dx/divisor, -dy/divisor, 1/divisor];
  const a = cfg.azimuth*Math.PI/180, e = cfg.elevation*Math.PI/180;
  // Coordinates run right and down. Zero azimuth points right.
  const light = [Math.cos(a)*Math.cos(e), Math.sin(a)*Math.cos(e), Math.sin(e)];
  const dot = normal.reduce((sum, n, index) => sum+n*light[index], 0);
  const diffuse = clamp(dot,0,1);
  const brightness = .24+.76*diffuse;
  const color = [242,231,209].map(channel=>Math.round(channel*brightness));
  return {col,row,x,y,height:height(cfg.field,x,y)*scale,dx,dy,normal,light,dot,diffuse,brightness,color};
}

export function plate(input) {
  const cfg = settings(input);
  const points = [];
  for (let row=0; row<ROWS; row++) {
    for (let col=0; col<COLS; col++) points.push(reliefPoint(cfg,col,row));
  }
  return {cfg,points,mean:points.reduce((sum,p)=>sum+p.brightness,0)/points.length,
    min:Math.min(...points.map(p=>p.brightness)),max:Math.max(...points.map(p=>p.brightness))};
}

export class Bench {
  constructor() { this.current=DEFAULT; this.history=[]; }
  apply(input) {
    const next=settings(input);
    if (Object.keys(next).every(key=>next[key]===this.current[key])) return false;
    this.history.push(this.current);
    if(this.history.length>32) this.history.shift();
    this.current=next;
    return true;
  }
  undo() {
    if(!this.history.length) return false;
    this.current=this.history.pop();
    return true;
  }
  reset() { this.current=DEFAULT; this.history=[]; }
}
