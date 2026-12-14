import React from 'react';
import * as T from 'three';
import {FilmCanvas, type Film} from '@mymg/mg';
import {bellShader, motion, surface} from './bell';
import {water} from './water';

const build: Film = (scene,camera) => {
  const time = {value:0};
  water(scene,time);

  function jelly(offset:number, brightness:number, scale:number) {
    const root=new T.Group();
    scene.add(root);
    root.scale.setScalar(scale);
    const main=scale===1;
    const uniforms={time,offset:{value:offset},intensity:{value:brightness}};
    function layer(count:number, width:number, height:number, vertex:string, fragment:string) {
      const geo=new T.PlaneGeometry(1,1,width,height);
      const mat=new T.ShaderMaterial({
        uniforms, side:T.DoubleSide, transparent:true, blending:T.AdditiveBlending,
        depthWrite:false, forceSinglePass:true,
        vertexShader:motion+`
          void main(){
            float i=float(gl_InstanceID);
            float a=TAU*i/${count}.0;
            float seed=fract(sin(i*73.+1.)*175.37);
            float v=uv.y, x=uv.x-.5;
            ${vertex}
          }`,
        fragmentShader:fragment,
      });
      const mesh=new T.InstancedMesh(geo,mat,count);
      mesh.frustumCulled=false;
      root.add(mesh);
    }

    layer(1,main?384:128,88,'project(bell(uv.x*TAU,v));',bellShader);

    // Four folded, petal-like structures visible inside the umbrella.
    layer(4,56,48,`
      float b=uv.x*TAU;
      vec3 p=bell(a+.57*cos(b),.22+v*.31+.12*sin(b));
      p.y-=.22+.12*v+.065*sin(2.*b);
      project(p);
    `,surface+`
      void main(){
        float glow=.12+.29*edge()+.19*pow(.5+.5*cos(70.*st.x),4.);
        gl_FragColor=vec4(1.,.37,.16,intensity*glow);
      }`);

    // Propagate the contraction down the body with a delay that grows
    // with arc length. Shorter secondary ripples crease the edges.
    layer(8,main?24:9,main?396:112,`
      float w=3.*v+seed*8.;
      float d=v*(2.72+.84*seed);
      float phase=3.*time-w;
      float r=.31+.19*sin(phase)+.32*v+.1*sin(5.*phase);
      float b=a+.47*sin(phase)+d*.4;
      float frill=sin(39.*d+2.*time+3.*x)+.44*sin(61.*d-3.*time);
      float curl=x*(.54+.21*sin(8.*d-time))*(1.-pow(v,3.));
      vec3 p=vec3(r*cos(b),.47-d-.21*pulse(3.*v),r*sin(b));
      p+=vec3(cos(2.*b),.15*frill,sin(2.*b))*curl;
      p.xz+=vec2(-sin(b),cos(b))*frill*curl*.57;
      p.x+=v*(.46*sin(phase)+.21*sin(d*6.-time));
      project(p);
    `,surface+`
      void main(){
        float edgeLight=pow(abs(st.x*2.-1.),4.);
        vec3 col=mix(vec3(1.,.31,.15),vec3(.19,.57,1.),smoothstep(.14,.84,st.y));
        float strands=.5+.5*sin(115.*st.x+2.*sin(st.y*32.));
        float f=.045+.21*edgeLight+.057*strands+.1*edge();
        gl_FragColor=vec4(col,f*intensity*(1.-smoothstep(.73,1.,st.y)));
      }`);

    // A camera-facing strip per thread keeps the long tips subpixel-fine
    // without relying on platform-specific WebGL line widths.
    layer(main?128:56,1,main?150:76,`
      float d=v*(2.3+3.2*seed);
      float phase=time*2.-d*1.63+a;
      vec3 base=bell(a,1.);
      float drift=(1.-exp(-2.4*d))*sin(4.5*d-3.*time+6.*seed+a);
      float r=length(base.xz)*(1.-.42*sin(v*2.8));
      float b=a+.23*sin(phase)*v+.33*v+.061*drift;
      r+=v*(.29*sin(phase+seed)+.23*cos(3.*phase));
      vec3 p=vec3(r*cos(b),base.y-d,r*sin(b));
      p.x+=.063*drift+v*(.63*sin(2.*time-d)+.33*sin(phase*2.))+v*v*.84;
      p.z+=v*.33*cos(d*2.-3.*time);
      p.y+=v*(.24*sin(phase)-.24*pulse(d));
      float width=(.004+.013*seed)*(1.-.73*v);
      project(p+vec3(modelViewMatrix[0].x,modelViewMatrix[1].x,modelViewMatrix[2].x)*x*width);
    `,surface+`
      void main(){
        float spark=pow(.5+.5*cos(34.*st.y-5.*time),12.);
        vec3 col=mix(vec3(1.,.39,.29),vec3(.24,.72,1.),smoothstep(.0,.56,st.y));
        gl_FragColor=vec4(col,intensity*(.31+.4*spark)*(1.-smoothstep(.38,1.,st.y)));
      }`);
    return root;
  }
  const hero=jelly(2.2,.86,1);
  const distant=jelly(4.1,.24,.42);
  const small=jelly(.7,.14,.26);
  return p=>{
    const t=p*2*Math.PI;
    time.value=t;
    const push=(1-Math.cos(t))*.5;
    camera.position.z=9.36-3.48*push;
    hero.rotation.set(-.34+.4*Math.sin(t),.36*Math.sin(t),-.94+.32*Math.sin(t)+.12*Math.cos(2*t),'ZXY');
    hero.position.set(1.06-.96*push+.23*Math.sin(2*t),.53-.51*push+.12*Math.sin(5*t+2.2),0);
    distant.position.set(-4+.59*Math.sin(t),1.92+.35*Math.cos(3*t),-4);
    distant.rotation.z=.4+.29*Math.sin(t);
    small.position.set(4.7+.52*Math.cos(t),-1.33+.81*Math.sin(t),-5);
    small.rotation.z=-.36+.16*Math.cos(t);
  };
};

export const MedusaScene:React.FC = () => <FilmCanvas build={build}/>;
