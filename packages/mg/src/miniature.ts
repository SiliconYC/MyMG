import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {grain} from './film';

// Small studio with a broad key light, vertical strip and warm bounce.
// Work in display space like the backgrounds in film.ts.
export function enamel(hex:string, metal=0, glow=0) {
  const color = new T.Color(hex).convertLinearToSRGB();
  return new T.ShaderMaterial({
    uniforms:{paint:{value:color},metal:{value:metal},glow:{value:glow}},
    vertexShader:`
      varying vec3 N,V,P;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        N=normalMatrix*normal;
        V=-eye.xyz;
        P=position;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:grain+`
      uniform vec3 paint;
      uniform float metal,glow;
      varying vec3 N,V,P;
      void main(){
        vec3 n=normalize(N),v=normalize(V);
        vec3 r=reflect(-v,n);
        float edge=pow(1.-abs(dot(n,v)),3.);
        float key=max(0.,dot(n,normalize(vec3(-.47,.72,.68))));
        float strip=exp(-pow(abs(r.x+.64)*5.,2.));
        float spot=pow(max(0.,dot(r,normalize(vec3(.57,.31,.69)))),14.);
        float soft=smoothstep(.48,.76,r.y)+.6*smoothstep(.74,.82,r.x);
        float panel=strip*(.5+.48*r.y)+spot+soft;
        vec3 coat=paint*(.62+.39*key+.11*n.y);
        coat+=vec3(.92,.96,1.)*(.11*panel+.12*edge);
        vec3 polished=paint*(.23+.43*key+panel*.84+.27*edge+.07*sin(4.*r.x+9.*r.y));
        polished+=vec3(.94,.89,.79)*(.23*panel+.16*edge);
        float stripe=sin(7.*P.x+4.*P.y+5.*r.x+2.*r.y);
        float brush=sin(438.*length(P.xy))*(1.-smoothstep(.003,.009,fwidth(length(P.xy))));
        polished+=paint*(.134*stripe+.018*brush+.21*pow(max(0.,stripe),10.));
        vec3 c=mix(coat,polished,metal)+paint*glow;
        gl_FragColor=vec4(c+grain()*(.022+metal*.029),1.);
      }`,
  });
}

export function mount(parent:T.Object3D,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}

export function part(parent:T.Object3D, geometry:T.BufferGeometry, material:T.Material,
  x=0,y=0,z=0) {
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

export const rounded=(w:number,h:number,d:number,r=.05,segments=2)=>
  new RoundedBoxGeometry(w,h,d,segments,r);

export function disk(parent:T.Object3D, material:T.Material, radius:number, depth:number,
  x:number,y:number,z:number){
  return part(parent,new T.CylinderGeometry(radius,radius,depth,64).rotateX(Math.PI/2),material,x,y,z);
}

export function label(parent:T.Object3D, text:string, color:string, width:number, height:number,
  x:number,y:number,z:number){
  const canvas=document.createElement('canvas');
  canvas.width=768;
  canvas.height=Math.round(768*height/width);
  const ctx=canvas.getContext('2d')!;
  ctx.font='bold '+canvas.height*.81+'px Arial, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle=color;
  ctx.fillText(text,384,canvas.height*.54,756);
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=4;
  return part(parent,new T.PlaneGeometry(width,height),new T.ShaderMaterial({
    uniforms:{ink:{value:map}},transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D ink;varying vec2 st;void main(){gl_FragColor=texture2D(ink,st);}`,
  }),x,y,z);
}
