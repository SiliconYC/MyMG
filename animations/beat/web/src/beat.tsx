import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {FilmCanvas,backdrop,smoothstep,type Film} from '@mymg/mg';
import {calibre} from './calibre';
import {pose,step} from './mechanism';

const duration=26;
const build:Film=(scene,camera)=>{
  backdrop(scene,`
    void main(){
      vec2 d=p-vec2(.77,.41);
      vec3 c=vec3(.022,.043,.061)+vec3(.085,.232,.22)*exp(-.62*dot(d,d));
      gl_FragColor=vec4(c+.018*grain(),1.);
    }`);
  const {wheel,fork,point,tracer,contact}=calibre(scene);
  return p=>{
    const s=duration*p;
    const {angle,turn,side,tick,progress}=pose(s);
    wheel.rotation.z=-turn;
    fork.rotation.z=angle;
    const close=s>=4&&s<16;
    point.visible=close && (progress<.70 || progress>.93);
    const handedOff=progress>.82;
    const [x,y]=handedOff?contact(-side):contact(side,turn-tick*step);
    point.position.set(x,y,.18);
    tracer.scale.setScalar(1+.065*Math.sin(s*Math.PI*2));
    const glide=Math.cos(2*Math.PI*p);
    if(close){
      // A slight inward dolly as the tooth moves off the locking face.
      const pull=smoothstep((progress-.67)/.33);
      const z=2.13+.95*Math.cos(Math.PI*progress)**2+5.55*pull;
      const cx=side*1.49-.16*z;
      const target=cx*(1-pull)-1.28*pull;
      camera.position.set(target+.44*Math.sin(progress*Math.PI),1.31+.28*glide,z);
      camera.lookAt(target,1.33-.42*pull,0);
    }else{
      const push=s<4 ? smoothstep(s/4) : 1-smoothstep((s-20)/6);
      const target=-3.14+1.54*push;
      camera.position.set(target+4.52*glide,-.76+1.71*push,18.45-8.35*push);
      camera.lookAt(target,-.69+1.24*push,0);
    }
  };
};

export const BeatScene:React.FC=()=>{
  const s=useCurrentFrame()/useVideoConfig().fps;
  const {state,side,progress}=pose(s);
  const macro=s>=4&&s<16, recap=s>=16&&s<22;
  const heading=macro?(side===-1?'左瓦放行':'右瓦放行'):recap?'两拍一齿':'放走半齿';
  // Keep sentences on screen longer than the individual contact states.
  const copy=macro
    ? progress<.36 ? ['齿尖抵住弧形锁面。','摆锤仍在走，轮子却停着。']
      : progress<.68 ? ['齿尖滑过斜面，','把动力送回摆锤。']
      : [side===-1?'右瓦接住另一枚齿。':'左瓦接住另一枚齿。','轮子再次停住。']
    : recap ? ['每半摆走半个齿距。','摆锤一来一回，轮子走一齿。']
      : ['动力一直在推。','轮子为什么能走走停停？'];
  return <div style={{position:'absolute',inset:0,color:'#f9f4df',fontFamily:'Arial, Microsoft YaHei, sans-serif'}}>
    <FilmCanvas build={build}/>
    <div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,#031319fa,#031319e8 24%,transparent 53%)'}}/>
    <div style={{position:'absolute',top:283,left:102}}>
      <div style={{fontSize:28,color:'#f6c37d',fontWeight:600,letterSpacing:4}}>
        {macro?'慢镜　/　1⁄6 速':'静止式擒纵　/　24 齿'}
      </div>
      <div style={{fontSize:106,fontWeight:700,margin:'25px 0 41px',letterSpacing:1}}>{heading}</div>
      <div style={{fontSize:42,lineHeight:1.62}}>{copy[0]}<br/>{copy[1]}</div>
      <div style={{marginTop:69,height:4,width:411,background:'#637271'}}>
        <div style={{height:'100%',width:(100*progress)+'%',background:'#ffd18a'}}/>
      </div>
      <div style={{fontSize:29,marginTop:22,color:'#ffcf89',letterSpacing:3}}>
        {side===-1?'左 → 右':'右 → 左'}　/　{macro?state:'交替锁止'}
      </div>
    </div>
  </div>;
};
