import React from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {backdrop, enamel, FilmCanvas, label, mount, part, rounded, smoothstep, type Film} from '@mymg/mg';
import {pulseMaterial,silicon} from './silicon';

const memoryX=-2.31, gpuX=2.26;
const build:Film=(scene,camera)=>{
  backdrop(scene,`
    void main(){
      vec2 q=p-vec2(.4,.5);
      vec3 c=mix(vec3(.011,.018,.047),vec3(.042,.15,.225),exp(-.69*dot(q,q)));
      gl_FragColor=vec4(c+.013*grain(),1.);
    }`);
  const copper=enamel('#fda15c',.74,.12), gold=enamel('#ffce89',.83,.14);
  const slate=enamel('#22415b',.43), bevel=enamel('#708d9d',.87);
  const dark=enamel('#0a1924',.31), trace=enamel('#4289a6',.48);
  const substrate=mount(scene);
  part(substrate,rounded(9.65,.31,5.32,.09),dark,0,-.51);
  part(substrate,rounded(9.48,.06,5.18,.02),copper,0,-.34);
  part(substrate,rounded(9.54,.176,5.23,.04),slate,0,-.226);
  part(substrate,rounded(9.32,.144,4.96,.025),silicon('interposer'),0,-.072);
  const pads:T.BufferGeometry[]=[];
  for(let x=-23;x<=23;x++)for(const z of [-1,1]){
    pads.push(new T.BoxGeometry(.097,.022,.19).translate(x*.19,.008,z*2.14));
  }
  for(const sign of [-1,1])for(let z=-10;z<=10;z++){
    pads.push(new T.BoxGeometry(.18,.02,.092).translate(sign*4.28,.01,z*.19));
  }
  part(substrate,mergeGeometries(pads),gold);
  part(scene,rounded(3.55,.18,3.55,.035),slate,memoryX,.211);
  part(scene,rounded(3.56,.025,3.56,.01),copper,memoryX,.293);
  part(scene,rounded(3.68,.24,3.73,.046),bevel,gpuX,.238);
  part(scene,rounded(3.59,.084,3.64,.022),silicon('logic'),gpuX,.395);
  part(scene,rounded(1.83,.05,.91,.021),dark,gpuX,.462);
  label(scene,'GPU','#baf9ff',1.32,.61,gpuX,.492,0).rotation.x=-Math.PI/2;
  label(scene,'BASE   /   I O','#d0edff',1.01,.13,memoryX,.207,1.779);
  label(scene,'S I L I C O N     /     I N T E R P O S E R','#d7e9f3',2.7,.116,0,-.209,2.617);
  const rear=silicon('memory'), front=silicon('memory',true);
  const half=rounded(3.4,.128,1.7,.018);
  const levels=Array.from({length:4},(_,i)=>{
    const root=mount(scene,memoryX);
    const cover=mount(root);
    part(root,half,rear,0,0,-.85);
    part(cover,half,front,0,0,.85);
    label(cover,'DRAM    /    0'+(i+1),'#ffffff',.78,.103,-1.13,-.006,1.703);
    // Two rows of copper columns in the front section, exposed by the cut.
    const bumps:T.BufferGeometry[]=[];
    for(let j=-7;j<=7;j++){
      for(const z of [-1.53,-1.31,-.97,.97,1.31,1.53]){
        bumps.push(new T.SphereGeometry(.038,10,8).translate(j*.214,-.094,z));
      }
    }
    const bumpGrid=mergeGeometries(bumps);
    part(cover,bumpGrid,gold);
    part(root,rounded(3.38,.009,1.69,.003),bevel,0,-.064,-.85);
    return {root,cover};
  });
  const shafts=mount(scene,memoryX,.31);
  const vias:T.BufferGeometry[]=[], rings:T.BufferGeometry[]=[];
  for(let j=-10;j<=10;j++){
    for(const z of [.054,-1.5]){
      const x=j*.147;
      vias.push(new T.CylinderGeometry(.034,.034,1,16).translate(x,.5,z));
      for(let i=0;i<4;i++){
        rings.push(new T.CylinderGeometry(.058,.058,.029,16).translate(x,1-i/3,z));
      }
    }
  }
  part(shafts,mergeGeometries(vias),copper);
  const collars=mergeGeometries(rings);
  const joints=mount(scene,memoryX);
  part(joints,collars,gold);
  const signal=enamel('#80fcff',.05,.9);
  const tips=Array.from({length:21},(_,j)=>part(scene,new T.SphereGeometry(.05,12,8),signal,memoryX+(j-10)*.147,0,.095));
  const streaks=tips.map(tip=>{
    const ray=part(scene,new T.CylinderGeometry(.022,.045,1,10),signal,tip.position.x,0,.095);
    return ray;
  });
  const paths:T.BufferGeometry[]=[];
  for(let i=-20;i<=20;i++){
    const z=i*.076;
    const points=[
      new T.Vector3(memoryX+.17,.032,z*.76),
      new T.Vector3(-.69,.032,z*.76),
      new T.Vector3(-.21+.018*Math.abs(i),.032,z),
      new T.Vector3(.72,.032,z),
    ];
    const curve=new T.CurvePath<T.Vector3>();
    points.slice(1).forEach((p,j)=>curve.add(new T.LineCurve3(points[j],p)));
    const tube=new T.TubeGeometry(curve,48,.014,6,false);
    tube.setAttribute('lane',new T.BufferAttribute(new Float32Array(tube.attributes.position.count).fill(i),1));
    paths.push(tube);
  }
  const cable=mergeGeometries(paths);
  part(scene,cable,trace);
  const pulses=[false,true].map(halo=>{
    const mat=pulseMaterial(halo);
    const geo=cable.clone();
    const pos=geo.getAttribute('position'), n=geo.getAttribute('normal');
    for(let i=0;i<pos.count;i++){
      const w=halo?.025:.002;
      pos.setXYZ(i,pos.getX(i)+w*n.getX(i),pos.getY(i)+w*n.getY(i),pos.getZ(i)+w*n.getZ(i));
    }
    const mesh=part(scene,geo,mat);
    mesh.renderOrder=halo?3:2;
    return mat;
  });
  const bus:T.BufferGeometry[]=[];
  for(const x of [memoryX,gpuX]) for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
    bus.push(new T.SphereGeometry(.061,8,6).translate(x+i*.18,.063,j*.18));
  }
  part(scene,mergeGeometries(bus),copper);
  const top=mount(scene,memoryX);
  const tracks=Array.from({length:21},(_,i)=>part(top,rounded(.014,.011,1.5,.004),signal,(i-10)*.147,0,-.75));
  const look=(x:number,y:number,z:number,u:number,v:number,w:number)=>{
    camera.position.set(x,y,z);
    camera.lookAt(u,v,w);
  };
  return p=>{
    const s=24*p;
    const ease=(a:number,b:number)=>smoothstep((s-a)/(b-a));
    const lift=ease(2.3,6.1)-ease(18.5,22.85);
    const stride=.28+.4*lift;
    const first=.531, high=first+stride*3;
    const section=s>=7 && s<14;
    levels.forEach(({root,cover},i)=>{
      root.position.y=first+stride*i;
      cover.visible=!section;
    });
    shafts.scale.y=high-.24;
    joints.position.y=first;
    joints.scale.y=3*stride;
    top.position.y=high+.074;
    tracks.forEach((t,i)=>{
      const run=s>=4&&s<7 ? (s-4)*.84-i*.017 : 0;
      t.visible=run>0;
      t.scale.z=Math.max(.001,Math.min(1,run));
      t.position.z=-1.5+.75*t.scale.z;
    });
    tips.forEach((tip,i)=>{
      const u=(s-8.4-i*.038)/3.7;
      tip.visible=section&&u>=0&&u<=1;
      tip.position.y=high+.06-u*(high-.28);
      const ray=streaks[i];
      ray.visible=tip.visible;
      ray.scale.y=.43*smoothstep(u*6)*smoothstep((1-u)*6);
      ray.position.y=tip.position.y+.5*ray.scale.y;
    });
    for(const mat of pulses){
      mat.uniforms.head.value=s<4?1.2+s*.57:s<14?0:(s-14)*.57;
      mat.uniforms.spread.value=s>=4&&s<18 ? .6+20*ease(16.6,18) : 21;
    }
    const a=2*Math.PI*p;
    if(s<4||s>=19.5){
      look(3.1-4.8*Math.sin(a),6.74+2.5*Math.sin(a),11.65,-.25,.64+.35*lift,0);
    }else if(s<7){
      const u=ease(4,7);
      look(memoryX-.36+1.76*u,high+8-1.65*u,1.17+3*u,memoryX,high-.14,0);
    }else if(s<14){
      const u=ease(8.1,13.05);
      look(memoryX-1.65+2.75*u,high+.94-3.54*u,5.07-.66*Math.sin(Math.PI*u),
        memoryX,high-.37-1.84*u,0);
    }else{
      const u=ease(14,19.5);
      look(-.28+.45*u,1.87+3.62*u,3.52-2.15*u,.03,.11,.03);
    }
  };
};

const shots=[
  [0,'HBM','一次读取的旅程','存储器和 GPU 并排封装。数据从哪里来？'],
  [4,'DRAM','从存储阵列读出','多层 DRAM 叠在同一块占地上，容纳更多数据。'],
  [7,'TSV','沿硅通孔下行','移开各层前半部，露出贯穿硅片的铜柱。'],
  [9.6,'TSV','沿硅通孔下行','层间接点把上下通孔连通，信号传到底层接口。'],
  [14,'INTERPOSER','在中介层转弯','底层接口送出数据，沿横向线路抵达 GPU。'],
  [16.6,'WIDE I/O','让更多线路一起传','每条线速率相同，同时传输的线越多，总带宽越大。'],
  [19.5,'HBM','把两条路径连起来','向上堆叠提高容量密度，横向宽接口提供高带宽。'],
] as const;
export const ViasScene:React.FC=()=>{
  const s=useCurrentFrame()/useVideoConfig().fps;
  const [,name,title,copy]=shots.filter(([start])=>s>=start).at(-1)!;
  return <div style={{position:'absolute',inset:0,color:'white',fontFamily:'Arial, Microsoft YaHei, sans-serif'}}>
    <FilmCanvas build={build}/>
    <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,#020a16ba,transparent 25%,transparent 70%,#030b19f5)'}}/>
    <div style={{position:'absolute',left:70,top:50,padding:'11px 18px',background:'#041122ca',borderRadius:5,fontSize:48,fontWeight:700,textShadow:'0 2px 12px #071023'}}>
      <span style={{fontSize:32,letterSpacing:4,color:'#7ff4ff',marginRight:29}}>{name}</span>{title}
    </div>
    <div style={{position:'absolute',bottom:58,width:'100%',textAlign:'center',fontSize:44,fontWeight:600}}>{copy}</div>
  </div>;
};
