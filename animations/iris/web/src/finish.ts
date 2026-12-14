import * as T from 'three';
import {grain} from '@mymg/mg';

function engravings() {
  const c = document.createElement('canvas');
  c.width = 4096;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const white = '#fff8e6', amber = '#ff792d';
  const text = (s:string, x:number, y:number, size:number, color = white) => {
    ctx.fillStyle = color;
    ctx.font = 'bold ' + size + 'px Arial';
    ctx.fillText(s, x, y);
  };
  const face = 'M Y M G     •     O P T I C S        /        1 : 1 . 4     5 0 m m        /        A S P H .        /        Ø  7 7        /        N °  0 0 1        /     ';
  [...face].forEach((s,i) => text(s, 4096*(i+.5)/face.length, 60, 42, s==='•'?amber:white));
  for (let i=0;i<144;i++){
    ctx.fillStyle = i%12===0 ? amber : white;
    ctx.fillRect(i*4096/144, 160, i%12===0 ? 5 : 2, i%3===0 ? 41 : 16);
  }
  for (let i=0;i<2;i++){
    ['∞','15','7','3','2','1.5','1.2','1','0.8','0.6','0.5','m'].forEach((s,j) =>
      text(s, i*2048+j*4096/24,250, s==='∞'?85:56, j===11?amber:white));
    ['1.4','2','2.8','4','5.6','8','11','16','22','A'].forEach((s,j) =>
      text(s, i*2048+(j+.5)*204.8,404,70, j===9?amber:white));
  }
  const map = new T.CanvasTexture(c);
  map.wrapS = T.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

const vertexShader = `
varying vec3 P, V, N;
void main() {
  P=position;
  N=normalMatrix*normal;
  vec4 v=modelViewMatrix*vec4(position,1.);
  V=-v.xyz;
  gl_Position=projectionMatrix*v;
}`;

const lighting = `
varying vec3 P, V, N;
float lobe(vec3 d,vec3 axis,float w){
  return pow(max(0.,dot(d,normalize(axis))),w);
}
float strip(vec3 r,float x,float w){
  return exp(-pow(abs(r.x-x)/w,2.));
}
`;

export function finishes() {
  const decal = engravings();
  const metal = (level:number, print=0, flutes=0, color=[.92,.97,1.]) =>
    new T.ShaderMaterial({
      vertexShader, side:T.DoubleSide,
      uniforms:{decal:{value:decal}, level:{value:level}, printMode:{value:print},
        flutes:{value:flutes}, tint:{value:new T.Vector3(...color)}},
      fragmentShader: grain + lighting + `
        uniform mat3 normalMatrix;
        uniform sampler2D decal;
        uniform float level, flutes;
        uniform vec3 tint;
        uniform int printMode;
        void main(){
          float a=atan(P.y,P.x);
          float u=.25-a/6.2831853;
          float r=length(P.xy);
          vec3 n=normalize(N);
          if(!gl_FrontFacing) n=-n;
          float groove=sin(a*flutes);
          float cut=step(1.38,r)*smoothstep(.0,.06,min(P.z+.54,.21-P.z));
          if(flutes>0.) {
            vec3 tangent=normalMatrix*vec3(-sin(a),cos(a),0.);
            n=normalize(n+tangent*.56*groove*cut);
          }
          vec3 v=normalize(V), h=reflect(-v,n);
          float edge=pow(1.-abs(dot(n,v)),3.);
          float s= .16+.07*n.y+.07*n.z+.07*edge;
          s+=.47*lobe(n,vec3(-.45,.8,.5),6.)+.45*lobe(n,vec3(.5,.5,-.6),12.);
          s+=.65*strip(h,-.6,.22)*max(0.,h.y+.24)+.26*strip(h,.65,.15);
          s+=.28*lobe(h,vec3(.8,-.35,.4),9.)+.28*lobe(h,vec3(-1.,-.1,0.),21.);
          if(flutes>0.) s*=1.-.54*cut*smoothstep(-.7,.6,cos(a*flutes));
          vec3 col=tint*(level*s+.028)+edge*.085;
          if(printMode>0 && (printMode==1 || r>1.31)){
            float y=printMode==1?60.+(1.313-r)*640.:
              printMode==2?218.+(P.z-.454)*640.:404.+(P.z+1.098)*640.;
            vec4 ink=texture2D(decal,vec2(u,1.-y/512.));
            col=mix(col,ink.rgb*(.66+.33*s),ink.a);
          }
          gl_FragColor=vec4(col+grain()*.023,1.);
        }`,
    });
  const glass = new T.ShaderMaterial({
    vertexShader, transparent:true, side:T.DoubleSide, depthWrite:false,
    fragmentShader: lighting + `
      void main(){
        vec3 v=normalize(V), n=normalize(N), r=reflect(-v,n);
        float t=abs(dot(n,v));
        float radius=length(P.xy);
        float rim=smoothstep(.87,1.08,radius);
        vec3 col=mix(vec3(.05,.1,.18),vec3(.24,.1,.43),radius*.74);
        col+=vec3(.08,.24,.25)*lobe(r,vec3(.42,.8,1.),5.);
        float w=strip(r,.68,.16)*smoothstep(.08,.48,r.y)+.53*lobe(r,vec3(1.,.1,-.25),16.);
        col+=vec3(.26,.72,.98)*w;
        col+=vec3(.62,.26,.49)*lobe(r,vec3(.9,-.32,.6),12.);
        col+=vec3(.6,.73,1.)*lobe(r,vec3(.55,.24,1.),95.);
        col+=vec3(.27,.9,1.)*strip(r,.82,.025)*smoothstep(.35,.74,r.y);
        col+=vec3(.05,.43,.43)*rim;
        gl_FragColor=vec4(col,clamp(.16+.31*rim+.5*w+.65*(1.-t)+col.b*.29,0.,.94));
      }`,
  });
  return {
    glass, black:metal(.24), gray:metal(.48), steel:metal(1.16), grip:metal(.48,0,168),
    face:metal(.28,1), focus:metal(.38,2), stops:metal(.34,3),
    copper:metal(1.36,0,0,[1,.41,.095]),
  };
}
