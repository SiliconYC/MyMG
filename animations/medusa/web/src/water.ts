import * as T from 'three';
import {backdrop} from '@mymg/mg';

export function water(scene:T.Scene, time:T.IUniform<number>) {
  backdrop(scene,`
    uniform float time;
    void main(){
      vec2 q=p-vec2(.43,.46);
      float fall=exp(-.73*dot(q,q));
      float a=atan(p.x-.9,2.45-p.y);
      float rays=.5+.22*sin(26.*a+sin(time))+.11*sin(67.*a-time)+.06*sin(113.*a);
      vec3 col=vec3(.014,.023,.073)+vec3(.012,.12,.18)*fall;
      col+=vec3(.01,.31,.39)*rays*exp(-.8*length(q))*smoothstep(-1.,1.24,p.y);
      col+=.015*grain();
      gl_FragColor=vec4(col,1.);
    }`,{time});

  const dust = new T.BufferGeometry();
  const coords = new Float32Array(2100*3);
  let seed = 37;
  for (let i=0;i<coords.length;i++){
    seed=seed*16807%2147483647;
    coords[i]=seed/2147483647;
  }
  dust.setAttribute('position',new T.BufferAttribute(coords,3));
  const snow = new T.Points(dust, new T.ShaderMaterial({
    uniforms:{time}, depthWrite:false, transparent:true, blending:T.AdditiveBlending,
    vertexShader:`
      uniform float time;
      varying float size,shine;
      void main(){
        float z=position.z;
        vec2 p=position.xy*2.2-1.1;
        p+=vec2(.032*sin(75.*z+time),.07*cos(time+7.*z))*(1.4-z);
        gl_Position=vec4(p,0.,1.);
        size=1.+2.*z+28.*pow(z,42.);
        gl_PointSize=size;
        shine=(.15+.32*pow(.5+.5*sin(132.*z+2.*time),4.))*min(1.,4./size);
      }`,
    fragmentShader:`
      varying float size,shine;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.5,.9,1.,shine*(1.-smoothstep(.06,.5,d)));
      }`,
  }));
  snow.frustumCulled=false;
  scene.add(snow);
}
