export const rad=Math.PI/180;
export const radius=2;
export const pitch=15*rad;
export const step=pitch/2;
const span=6.5*pitch;
export const pivotY=radius/Math.cos(span/2);
export const amplitude=4.8*rad;
const lift=1.6*rad;
const flight=2.05*rad;
const roller=radius*Math.tan(span/2);
export type Point=[number,number];

// Positive wheel angles are clockwise from twelve. Positive pendulum
// angles move the bob to the right. Even beats start on the entry pallet.
export function pose(second:number) {
  const beats=second<4?second:second<16?4+(second-4)/6:second-10;
  const tick=Math.floor(beats);
  const progress=beats-tick;
  const side=tick%2===0?-1:1;
  const swing=-amplitude*Math.cos(progress*Math.PI);
  const angle=side*swing;
  const impulse=Math.max(0,Math.min(1,(swing+lift)/(2*lift)));
  const drop=Math.max(0,Math.min(1,(swing-lift)/(.94*rad)));
  const turn=step*tick+(step-flight)*impulse+flight*drop;
  const state=impulse===0?'锁止':impulse<1?'传力':drop<1?'落齿':'接住';
  return {angle,turn,side,progress,impulse,drop,state,tick};
}

export function tooth(angle:number,r=radius):Point {
  return [r*Math.sin(angle),r*Math.cos(angle)];
}
export const contact=(side:number,advance=0)=>tooth(side*span/2+advance);
const polar=(a:number,r:number):Point=>[r*Math.sin(a),-r*Math.cos(a)];

// Work in the moving anchor's local frame. The impulse face is the locus
// of the tooth tip during lift. The locking face is an arc about the pivot.
export function impulsePoint(side:number,u:number):Point {
  const [x,y]=contact(side,(step-flight)*u);
  const swing=-side*lift*(1-2*u);
  const a=Math.atan2(x,pivotY-y)-swing;
  return polar(a,Math.hypot(x,pivotY-y));
}

export function pallet(side:number) {
  const a=side*(Math.PI-span)/2;
  const end=a+side*5.5*rad;
  const back=roller+side*.203;
  const points:Point[]=[];
  for(let i=0;i<24;i++) points.push(polar(end-side*(5.5*rad-lift)*i/24,roller));
  for(let i=0;i<=32;i++) points.push(impulsePoint(side,i/32));
  const [x,y]=points.at(-1)!;
  points.push(polar(Math.atan2(x,-y),back),polar(end,back));
  return points;
}

export function toothFace(i:number):Point[] {
  const a=-span/2+i*pitch;
  return [tooth(a),tooth(a-1.97*rad,1.602),tooth(a-4.8*rad,1.602),tooth(a-.7*rad,1.94)];
}
