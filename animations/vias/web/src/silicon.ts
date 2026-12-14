import * as T from 'three';
import {grain} from '@mymg/mg';

// Etched memory banks, logic blocks and gold test pads. Texture coordinates
// stay in die space when the front half is withdrawn for the section view.
export function silicon(kind:'memory'|'logic'|'interposer',front=false) {
  return new T.ShaderMaterial({
    uniforms:{kind:{value:kind==='memory'?0:kind==='logic'?1:2},front:{value:front}},
    vertexShader:`
      varying vec3 P,N,E;
      void main(){
        P=position;
        N=normalMatrix*normal;
        vec4 v=modelViewMatrix*vec4(position,1.);
        E=-v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:grain+`
      varying vec3 P,N,E;
      uniform int kind;
      uniform bool front;
      float line(float d,float w){
        float aa=max(.0001,fwidth(d)*.55);
        return 1.-smoothstep(w-aa,w+aa,abs(d));
      }
      float pattern(float x,float w){
        return line(fract(x)-.5,w)*(1.-smoothstep(.22,.62,fwidth(x)));
      }
      float hash(vec2 p){return fract(sin(dot(p,vec2(39.17,24.61)))*4321.13);}
      void main(){
        vec3 n=normalize(N),v=normalize(E);
        vec3 r=reflect(-v,n);
        float l=.54+.5*n.y+.23*n.x+.26*n.z;
        float light=pow(max(0.,dot(r,normalize(vec3(-.35,.44,.64)))),9.);
        float rim=pow(1.-abs(dot(n,v)),4.);
        vec2 x=P.xz;
        if(kind==0)x.y+=front?.85:-.85;
        vec3 gold=vec3(.95,.63,.3),blue=vec3(.16,.65,.84);
        vec3 c=vec3(.032,.072,.138);
        if(P.y>0. && abs(dFdx(P.y))+abs(dFdy(P.y))<.0002){
          if(kind==0){
            vec2 d=abs(x)-vec2(.19,.04);
            vec2 grid=d/vec2(.355,.39);
            vec2 a=abs(fract(grid)-.5);
            float id=hash(floor(grid));
            if(d.x>0.&&d.y>0.&&grid.x<4.&&grid.y<4.){
              float fine=.34*pattern(12.*grid.x,.26)+.18*pattern(22.*grid.y,.1);
              float face=1.-smoothstep(.419,.441,max(a.x,a.y));
              c+=face*(vec3(.043,.18,.32)+blue*(fine+.15*id));
              c+=line(max(a.x,a.y)-.45,.009)*mix(blue,gold,id)*.74;
              c+=line(a.y-.378,.018)*face*gold*.7;
              c+=pattern(7.*grid.x,.28)*line(a.y-.31,.022)*gold;
            }else{
              c+=blue*(.3*pattern(x.y*32.,.15)+.52*line(d.x,.012));
              c+=.66*gold*pattern(x.x*28.,.25)*line(d.y,.017);
            }
          }else if(kind==1){
            vec2 g=x*vec2(2.9,3.8),a=abs(fract(g)-.5);
            float block=1.-smoothstep(.42,.452,max(a.x,a.y));
            float t=hash(floor(g));
            c+=block*mix(vec3(.035,.19,.22),vec3(.36,.39,.39),t);
            c+=block*(blue*.28*pattern(13.*g.y,.19)+gold*.31*pattern(7.*g.x,.13));
            c+=line(a.x-.446,.013)*gold*.59;
            c+=line(a.y-.443,.016)*blue*.8;
          }else{
            vec2 a=abs(x);
            float k=a.x+.44*clamp(a.y-1.,0.,1.);
            c+=blue*(.17*pattern(17.*k,.17)+.2*pattern(11.*x.y,.09));
            c+=.54*gold*line(a.y-2.31,.013);
            c+=.49*blue*line(a.x-4.48,.018);
          }
        } else {
          c+=blue*(.08+.18*pattern((P.x+P.z)*29.,.09));
          c+=gold*line(P.y-.029,.006)*.9;
        }
        c=c*l+vec3(.18,.23,.27)*light+vec3(.2,.48,.6)*rim+.026*grain();
        gl_FragColor=vec4(c,1.);
      }`,
  });
}

// World-space pulse in a narrow core with a broader additive halo.
export function pulseMaterial(halo:boolean) {
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{head:{value:0},spread:{value:1}},
    vertexShader:`
      attribute float lane;
      varying float index, distanceAlong;
      void main(){
        index=lane;
        distanceAlong=uv.x;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float head,spread;
      varying float index,distanceAlong;
      void main(){
        float gate=1.-smoothstep(spread,spread+.6,abs(index));
        float trail=head-distanceAlong;
        float ripple=fract(trail*8.+index*.117);
        float strength=(1.-smoothstep(.006,.043,abs(trail)))+
          smoothstep(0.,.012,trail)*(.33+.67*pow(ripple,5.));
        vec3 color=mix(vec3(.12,.75,1.),vec3(.7,1.,1.),pow(ripple,6.));
        gl_FragColor=vec4(color,${halo?'.15':'1.0'}*gate*strength);
      }`,
  });
}
