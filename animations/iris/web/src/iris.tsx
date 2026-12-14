import React from 'react';
import * as T from 'three';
import {FilmCanvas, backdrop, smoothstep, type Film} from '@mymg/mg';
import {finishes} from './finish';

const tau = 2*Math.PI;
const build: Film = (scene, camera) => {
  const shadow = {value:1};
  backdrop(scene,`
    uniform float shadow;
    void main(){
      vec3 c=mix(vec3(.53,.6,.66),vec3(1.,.995,.96),.58+.25*p.y-.17*p.x);
      vec2 q=(p-vec2(.08,-.782))*vec2(1.42,8.);
      c-=vec3(.38,.36,.33)*shadow*(.45*exp(-dot(q,q))+.32*exp(-.35*dot(q,q)));
      gl_FragColor=vec4(c+grain()*.016,1.);
    }`,{shadow});

  const m = finishes();
  const lens = new T.Group();
  scene.add(lens);
  const group = (parent = lens) => {
    const g=new T.Group();
    parent.add(g);
    return g;
  };
  const rear=group(), focus=group(), diaphragm=group(), front=group(), cap=group();
  const lathe = (g:T.Group, mat:T.Material, profile:number[][]) => {
    const geo=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),192);
    geo.rotateX(Math.PI/2);
    g.add(new T.Mesh(geo,mat));
  };
  const ring = (g:T.Group, mat:T.Material, r:number, hole:number, z:number, end:number, bevel=.012) => {
    const b=Math.min(bevel,(end-z)*.29,(r-hole)*.29);
    lathe(g,mat,[[r-b,z],[r,z+b],[r,end-b],[r-b,end],[hole+b,end],
      [hole,end-b],[hole,z+b],[hole+b,z],[r-b,z]]);
  };
  ring(rear,m.steel,1.16,.83,-1.59,-1.4);
  ring(rear,m.black,1.27,.84,-1.42,-1.27,.032);
  ring(rear,m.copper,1.31,.89,-1.29,-1.26);
  ring(rear,m.stops,1.32,.9,-1.252,-.946);
  ring(rear,m.black,1.33,.89,-.94,-.84);
  ring(rear,m.gray,1.39,.91,-.86,-.69,.04);
  ring(rear,m.steel,1.378,.92,-.7,-.681);
  ring(rear,m.black,1.365,.9,-.68,-.57);
  // Recessed black cavity behind the moving pupil.
  ring(rear,m.black,1.01,.001,-1.6,-1.5);
  ring(diaphragm,m.gray,1.34,.89,-.565,-.38);
  ring(diaphragm,m.black,1.23,.868,-.385,-.33);
  ring(diaphragm,m.steel,1.205,1.155,-.331,-.319);
  for(let i=0;i<9;i++){
    const bolt=new T.Mesh(new T.CylinderGeometry(.047,.047,.022,24).rotateX(Math.PI/2),m.steel);
    bolt.position.set(1.055*Math.cos(i*tau/9),1.055*Math.sin(i*tau/9),-.324);
    const slot = new T.Mesh(new T.BoxGeometry(.073,.013,.004),m.black);
    slot.position.copy(bolt.position);
    slot.position.z+=.011;
    slot.rotation.z=i*2.4;
    diaphragm.add(bolt,slot);
  }

  const opening={value:.5};
  // Each blade spans one ninth of the pupil. Its inner edge is a chord,
  // its outer edge follows the housing. Shared seams slide as the iris turns.
  const blade=new T.ShaderMaterial({
    uniforms:{opening}, side:T.DoubleSide,
    vertexShader:`uniform float opening;
      varying vec2 v;
      void main(){
        v=uv;
        float a=.6981317;
        float r=opening/cos((uv.x-.5)*a);
        float angle=uv.x*a+uv.y*(1.18-opening)+opening*.91;
        vec3 pos=vec3(mix(r,.91,uv.y)*vec2(cos(angle),sin(angle)),0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      void main(){
        float shade=.105+.14*v.x+.09*sin(3.14*v.y);
        shade*=.45+.55*smoothstep(.0,.047,v.x);
        shade+=.2*smoothstep(.987,1.,v.x)+.26*(1.-smoothstep(.0,.012,v.y));
        shade*=1.-.7*smoothstep(.72,1.,v.y);
        gl_FragColor=vec4(vec3(.84,.91,1.)*shade,1.);
      }`,
  });
  const sheet=new T.PlaneGeometry(1,1,28,48);
  for(let i=0;i<9;i++){
    const leaf=new T.Mesh(sheet,blade);
    leaf.position.z=-.356;
    leaf.rotation.z=i*tau/9;
    diaphragm.add(leaf);
  }
  ring(focus,m.grip,1.454,1.276,-.54,.21,.031);
  ring(focus,m.black,1.405,1.217,.215,.31);
  ring(focus,m.focus,1.402,1.217,.315,.62);
  ring(focus,m.gray,1.412,1.214,.625,.71);
  ring(focus,m.copper,1.423,1.28,.709,.748);
  ring(front,m.black,1.226,1.079,.614,1.08);
  ring(front,m.steel,1.31,1.08,1.057,1.094);
  for(let i=0;i<6;i++) ring(front,m.gray,1.36,1.07,.776+i*.043,.803+i*.043);
  const glass = (g:T.Group,z:number,r:number,curve:number) => {
    lathe(g,m.glass,Array.from({length:48},(_,i)=>{
      const x=i/47;
      return [x*r,z+curve*(1-x*x)];
    }));
  };
  glass(front,.67,1.099,-.12);
  glass(front,1.06,1.1,.228);
  ring(cap,m.gray,1.45,1.366,.762,1.267,.025);
  ring(cap,m.face,1.453,1.17,1.273,1.393);
  ring(cap,m.steel,1.455,1.435,1.375,1.396);
  ring(cap,m.black,1.22,1.079,1.101,1.275);
  for(let i=0;i<6;i++) ring(cap,m.gray,1.19,1.084+i*.012,1.122+i*.026,1.139+i*.026);
  const stud = new T.Mesh(new T.SphereGeometry(.052,24,16),m.copper);
  stud.position.set(-1.44,0,1.017);
  cap.add(stud);

  return p => {
    const ramp=(start:number,end:number)=>smoothstep((p-start)/(end-start));
    const split=ramp(.12,.32)-ramp(.79,.94);
    const t=p*tau;
    const macro=p>=.5 && p<.775;
    const dolly=(p-.5)/.275;
    // Cut to a dedicated macro setup between the two tracking shots.
    focus.visible=front.visible=cap.visible=rear.visible=!macro;
    const turn=ramp(.03,.35)-ramp(.44,.85);
    camera.position.z=macro ? 6.2-3.46*Math.sin(Math.PI*dolly) : 8.87+4.95*split-.3*Math.sin(t);
    lens.rotation.set(
      macro ? .08*Math.sin(dolly*tau) : -.31+.09*split-.037*Math.sin(t),
      macro ? .4-.72*dolly : .71+.33*turn+.18*split,
      macro ? .8*dolly : .27+.18*Math.sin(t),'YXZ');
    lens.position.y=macro ? 0 : -.17*split;
    rear.position.z=-2.9*split;
    diaphragm.position.z=macro ? .36 : -.85*split;
    focus.position.z=.63*split;
    front.position.z=1.88*split;
    cap.position.z=2.95*split;
    focus.rotation.z=.24+1.54*Math.sin(t)+.65*split;
    cap.rotation.z=-.14+split*1.3;
    rear.rotation.z=-.24+.58*Math.sin(2*t);
    opening.value=.5+.2*Math.cos(3*t)-.57*(ramp(.55,.63)-ramp(.655,.727));
    shadow.value=macro ? 0 : 1-.78*split;
  };
};

export const IrisScene: React.FC = () => <FilmCanvas build={build}/>;
