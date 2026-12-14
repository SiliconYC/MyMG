import * as T from 'three';
import {disk, enamel, label, mount, part, rounded} from '@mymg/mg';
import {contact, pallet, pivotY, rad, toothFace, type Point} from './mechanism';

function relief(path:T.Shape,depth:number,bevel:number){
  return new T.ExtrudeGeometry(path,{
    depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:16,
  });
}
function profile(points:Point[],depth:number,bevel=.004){
  const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  path.closePath();
  return relief(path,depth,bevel);
}

export function calibre(scene:T.Scene) {
  const gold=enamel('#e8ae51',.86,.065), bright=enamel('#f4d28e',.8,.11);
  const gunmetal=enamel('#49656a',.92), black=enamel('#0f242a',.63);
  const jade=enamel('#153c3c',.45), dark=enamel('#07181e',.34);
  const ruby=enamel('#d51338',.4,.29),steel=enamel('#d0dbdc',.96);
  const lacquer=enamel('#154e4b',.28),rim=enamel('#ab6d30',.8);
  const ring=(g:T.Group,mat:T.Material,r:number,w:number,x:number,y:number,z:number)=>
    part(g,new T.TorusGeometry(r,w,10,144),mat,x,y,z);
  const screw=(g:T.Group,x:number,y:number,z:number,size:number)=>{
    const s=mount(g,x,y,z);
    s.rotation.z=x*3+y*2;
    disk(s,black,size*1.19,.042,0,0,0);
    disk(s,steel,size,.05,0,0,.025);
    ring(s,bright,size*1.14,size*.075,0,0,.017);
    part(s,rounded(size*1.65,size*.23,.014,.005),dark,0,0,.052);
  };
  const jewel=(g:T.Group,y:number,z:number,r:number)=>{
    disk(g,black,r,.13,0,y,z);
    ring(g,bright,r*.91,r*.094,0,y,z+.063);
    disk(g,gold,r*.68,.14,0,y,z+.04);
    disk(g,ruby,r*.44,.16,0,y,z+.039);
    part(g,new T.SphereGeometry(r*.265,32,18),steel,0,y,z+.106);
  };

  // The rod, balance and anchor share one pivot but sit on opposite
  // sides of the wheel. The gold boss hides the through-arbor.
  const casework=mount(scene);
  part(casework,rounded(6.09,9.27,.42,.21,6),rim,0,-.68,-1.04);
  part(casework,rounded(6.01,9.19,.42,.21,6),jade,0,-.68,-.98);
  part(casework,rounded(5.78,8.91,.24,.119,6),black,0,-.68,-.82);
  part(casework,rounded(5.64,8.77,.24,.119,6),dark,0,-.68,-.792);
  for(const sign of [-1,1]){
    for(const h of [-4.77,3.42]) screw(casework,2.55*sign,h,-.645,.091);
    part(casework,rounded(.147,7.09,.13,.04),lacquer,sign*2.67,-.72,-.6);
    part(casework,rounded(.016,6.88,.03,.006),gold,sign*2.66,-.72,-.525);
  }
  const dial=mount(casework,0,0,-.572);
  disk(dial,jade,2.544,.16,0,0,0);
  for(const r of [1.14,1.164,2.081,2.416,2.511])ring(dial,r===2.511?gold:rim,r,r===2.511?.034:.011,0,0,.087);
  const notch=rounded(.012,.081,.018,.004);
  const mark=rounded(.03,.207,.026,.006);
  for(let i=0;i<240;i++){
    const a=i*1.5*rad, major=i%10===0;
    const r=major?2.254:2.326;
    part(dial,major?mark:notch,major?bright:gunmetal,r*Math.sin(a),r*Math.cos(a),.094).rotation.z=-a;
  }
  // A circular engine-turned field visible between the six spokes.
  for(let i=0;i<50;i++){
    const a=i*Math.PI/25;
    ring(dial,gunmetal,.448,.005,Math.sin(a)*.674,Math.cos(a)*.674,.085);
  }
  label(casework,'M Y M G     /     N°  0 2 4','#ffdb95',2.07,.19,0,-2.825,-.659);
  const fork=mount(scene,0,pivotY,.06);
  const rod=mount(fork,0,0,-.39);
  part(rod,rounded(.132,7.03,.116,.05),gold,0,-3.52,0);
  part(rod,rounded(.041,6.93,.048,.017),bright,0,-3.52,.05);
  const bob=mount(rod,0,-6.94,.041);
  disk(bob,gold,.861,.17,0,0,0);
  ring(bob,bright,.817,.041,0,0,.093);
  disk(bob,rim,.727,.21,0,0,0);
  part(bob,new T.SphereGeometry(.681,80,42).scale(1,1,.37),gold,0,0,.092);
  for(const r of [.282,.676,.708])ring(bob,bright,r,.01,0,0,r<.4?.322:.127);
  jewel(bob,0,.294,.218);
  for(let i=-24;i<=24;i++){
    const angle=i*.32*rad;
    const r=7.914;
    part(casework,i%4===0?mark:notch,i%4===0?bright:rim,Math.sin(angle)*r,pivotY-Math.cos(angle)*r,-.59).rotation.z=angle;
  }

  const wheel=mount(scene);
  const hoop=new T.Shape();
  hoop.absarc(0,0,1.623,0,Math.PI*2,false);
  const hole=new T.Path();
  hole.absarc(0,0,1.406,0,Math.PI*2,true);
  hoop.holes.push(hole);
  part(wheel,relief(hoop,.115,.014),gold,0,0,-.075);
  ring(wheel,bright,1.559,.013,0,0,.048);
  ring(wheel,rim,1.501,.009,0,0,.042);
  for(let i=0;i<24;i++){
    part(wheel,profile(toothFace(i),.11,.003),bright,0,0,-.07);
  }
  for(let i=0;i<6;i++){
    const spoke=mount(wheel);
    spoke.rotation.z=i*Math.PI/3;
    const path=new T.Shape();
    path.moveTo(-.166,.155);
    path.bezierCurveTo(-.014,.512,-.034,1.311,-.161,1.443);
    path.lineTo(.161,1.443);
    path.bezierCurveTo(.034,1.311,.014,.512,.166,.155);
    path.closePath();
    part(spoke,relief(path,.087,.016),gold,0,0,-.049);
    part(spoke,rounded(.019,.85,.011,.004),bright,0,.88,.052);
    screw(spoke,0,1.495,.052,.047);
  }
  disk(wheel,rim,.438,.19,0,0,0);
  jewel(wheel,0,.105,.36);
  // The bridge curves above the teeth. Pockets at its tips hold the stones.
  for(const side of [-1,1]){
    const arm=new T.Shape();
    arm.moveTo(0,.144);
    arm.bezierCurveTo(1.08,.096,1.65,-.594,1.815,-1.406);
    arm.lineTo(1.585,-1.46);
    arm.bezierCurveTo(1.4,-.674,.88,-.23,0,-.184);
    arm.closePath();
    const bridge=part(fork,relief(arm,.167,.026),gunmetal,0,0,.043);
    bridge.scale.x=side;
    const fillet=new T.CubicBezierCurve3(new T.Vector3(0,-.04,.221),
      new T.Vector3(1.04*side,-.077,.221),new T.Vector3(1.54*side,-.64,.221),new T.Vector3(1.69*side,-1.35,.221));
    part(fork,new T.TubeGeometry(fillet,42,.021,10,false),bright);
    const shape=pallet(side);
    const [u,v]=shape[0], [x,y]=shape.at(-1)!;
    const mx=(u+x)/2,my=(v+y)/2;
    const clamp=part(fork,rounded(.265,.36,.31,.028),gold,mx+.06*side,my+.136,.043);
    clamp.rotation.z=.44*side;
    screw(fork,mx+.06*side,my+.14,.217,.066);
    part(fork,profile(shape,.213,.002),ruby,0,0,-.157);
  }
  jewel(fork,0,.249,.31);
  // Project the relief onto the recessed backplate, behind the rod.
  // Use the same rotating geometry for the mechanism and its silhouettes.
  function cast(group:T.Group, plane:number) {
    const shadow=new T.ShaderMaterial({
      uniforms:{plane:{value:plane}},
      vertexShader:`
        uniform float plane;
        void main(){
          vec4 p=modelMatrix*vec4(position,1.);
          p.xy+=vec2(.17,-.24)*(p.z-plane);
          p.z=plane;
          gl_Position=projectionMatrix*viewMatrix*p;
        }`,
      fragmentShader:`void main(){gl_FragColor=vec4(.002,.009,.014,.54);}`,
      transparent:true,depthWrite:true,depthFunc:T.LessDepth,
    });
    const casters:T.Mesh[]=[];
    group.traverse(o=>{if(o instanceof T.Mesh) casters.push(o);});
    for(const mesh of casters){
      const shade=part(mesh,mesh.geometry,shadow);
      shade.renderOrder=-1;
    }
  }
  cast(wheel,-.419);
  cast(fork,-.421);
  const point=mount(scene);
  const tracer=ring(point,enamel('#fff4c6',0,.6),.1,.004,0,0,0);
  return {wheel,fork,tracer,point,contact};
}
