import React from 'react';
import * as T from 'three';
import {FilmCanvas, backdrop, grain, type Film} from '@mymg/mg';

const count=156;
const tau=Math.PI*2;

// Sweep a small semicircle around a rounded rectangle. Its end rings
// share normals with the two broad faces, so the rim catches a thin highlight.
function plate() {
  const geo=new T.BufferGeometry();
  const pos:number[]=[], index:number[]=[], normals:number[]=[];
  const segments=12;
  const stride=4*(segments+1);
  for(let j=0;j<=8;j++){
    const angle=Math.PI*j/8;
    const slope=Math.sin(angle), h=Math.cos(angle);
    for(let i=0;i<stride;i++){
      const corner=Math.floor(i/(segments+1));
      const a=(corner+i%(segments+1)/segments)*Math.PI/2;
      const x=Math.cos(a), y=Math.sin(a);
      const r=.11+.017*slope;
      pos.push((corner===1||corner===2?-.72:.72)+r*x,(corner<2?.24:-.24)+r*y,h*.017);
      normals.push(x*slope,y*slope,h);
      const k=i+j*stride, next=(i+1)%stride+j*stride;
      if(j!==8) index.push(k,k+stride,next,next,k+stride,next+stride);
      if(i>0 && i<stride-1 && j===0) index.push(0,i,i+1);
      if(i>0 && i<stride-1 && j===8) index.push(j*stride,k+1,k);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setIndex(index);
  return geo;
}

const build:Film=(scene,camera)=>{
  const time={value:0};
  backdrop(scene,`
    uniform float time;
    void main(){
      vec2 q=p-vec2(.08,-.81+.048*sin(time*2.));
      q.y*=6.;
      float d=dot(q,q);
      vec3 c=mix(vec3(.77,.66,.58),vec3(1.,.967,.89),.68+.2*p.y-.17*p.x);
      c-=vec3(.36,.43,.48)*(.36*exp(-d*1.47)+.23*exp(-d*.41));
      gl_FragColor=vec4(c+.02*grain(),1.);
    }`,{time});

  const mat=new T.ShaderMaterial({
    uniforms:{time},
    vertexShader:`
      uniform float time;
      varying vec3 N, V, local;
      varying float hue, height;
      void main(){
        float a=float(gl_InstanceID)*6.2831853/${count}.;
        float w=2.*a-time;
        float amplitude=.29+.18*cos(time);
        float y=amplitude*sin(w)+.15*cos(3.*a+time);
        float dy=2.*amplitude*cos(w)-.45*sin(3.*a+time);
        vec3 radial=vec3(cos(a),0.,sin(a));
        vec3 center=1.64*radial+vec3(0.,y,0.);
        vec3 tangent=normalize(vec3(-1.64*sin(a),dy,1.64*cos(a)));
        vec3 up=cross(tangent,radial);
        float twist=a+time+.68*sin(w+time*2.)+.38*cos(3.*a-2.*time);
        vec3 U=radial*cos(twist)+up*sin(twist);
        vec3 W=cross(tangent,U);
        mat3 basis=mat3(U,W,tangent);
        vec3 xyz=center+basis*position;
        vec4 v=modelViewMatrix*vec4(xyz,1.);
        V=-v.xyz;
        N=normalMatrix*basis*normal;
        local=position;
        hue=.5+.5*cos(a-time);
        height=xyz.y;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:grain+`
      varying vec3 N, V, local;
      varying float hue, height;
      void main(){
        vec3 n=normalize(N);
        vec3 v=normalize(V);
        vec3 r=reflect(-v,n);
        float diffuse=.5+.5*dot(n,normalize(vec3(-.55,.85,.32)));
        float soft=pow(max(0.,dot(r,normalize(vec3(-.35,.72,.58)))),7.);
        float rim=pow(1.-abs(dot(n,v)),3.);
        float panel=smoothstep(.29,.35,r.x)*(1.-smoothstep(.4,.56,r.x))*max(r.y+.22,0.);
        // Light entering a tight gap falls off with distance to the edge.
        vec2 edge=vec2(.83,.35)-abs(local.xy);
        float occlusion=.22+.78*exp(-max(0.,min(edge.x,edge.y))*18.);
        float top=clamp(.52+.43*height,.0,1.);
        float glaze=smoothstep(.71,.98,hue);
        vec3 pigment=mix(vec3(.82,.057,.036),vec3(1.,.36,.075),hue);
        pigment=mix(pigment,vec3(1.,.86,.63),glaze);
        vec3 col=pigment*(.41+.63*diffuse+.21*top);
        col+=vec3(1.,.87,.71)*(.36*soft+.26*panel+.18*rim+.14*pow(diffuse,9.));
        col*=occlusion;
        col+=vec3(.12,.012,.014)*(1.-occlusion)+grain()*.025;
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const ring=new T.InstancedMesh(plate(),mat,count);
  ring.frustumCulled=false;
  scene.add(ring);
  return p=>{
    const a=tau*p;
    time.value=a;
    const close=Math.pow(.5-.5*Math.cos(a),5);
    camera.position.z=9.4-4.6*close;
    ring.rotation.set(.53+.25*Math.sin(a),.45-.34*Math.sin(2.*a),.24+.17*Math.cos(a),'ZXY');
    ring.position.set(.72*close,.11+.42*close+.13*Math.sin(2*a),0);
  };
};

export const FoldScene:React.FC=()=> <FilmCanvas build={build}/>;
