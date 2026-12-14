import React from 'react';
import * as T from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {backdrop, disk, enamel, FilmCanvas, label, mount, part, rounded, smoothstep, type Film} from '@mymg/mg';
import {columns, completed, stepFor, total, weave} from './program';

const sunset=[
  '111111111111',
  '222223322222',
  '333344443333',
  '555544445555',
  '665554455566',
  '777668866777',
  '888778887788',
  '999988889999',
];
const moon=[
  'AABAACCAABAA',
  'AAAAACDDAAAA',
  'ABAAACCCADBA',
  'DDDDDDDDDDDD',
  'EEDDDCCDDDEE',
  'FFFEEGGEEFFF',
  'GGGFFCCFFGGG',
  'HHHHGGGGHHHH',
];
const colors: Record<string,string> = {
  '1':'#e64a31','2':'#ff6e35','3':'#ffa33b','4':'#fff7b7','5':'#ffc656',
  '6':'#f68c3e','7':'#cf4540','8':'#ffab45','9':'#862e43',
  A:'#22224b',B:'#fcf1b5',C:'#fff8c6',D:'#373479',E:'#6663bc',F:'#3679bc',G:'#62cddd',H:'#24668e',
};
const duration=28;
const build:Film=(scene,camera)=>{
  backdrop(scene,`
    void main(){
      vec2 q=p*vec2(1.,1.24)+vec2(0.,.13);
      vec2 b=max(abs(q)-vec2(1.12,.45),0.);
      float shadow=exp(-dot(b,b)*17.);
      vec3 c=vec3(.92,.89,.815)+.052*(p.y-p.x*.7);
      c-=vec3(.24,.26,.28)*shadow;
      gl_FragColor=vec4(c+grain()*.024,1.);
    }`);
  const paint=Object.fromEntries(Object.entries(colors).map(([key,value])=>[key,enamel(value,0,.12)]));
  const bone=enamel('#fff4d4'), grey=enamel('#c9c8b6'), ink=enamel('#19282f');
  const silver=enamel('#e7e5d7',.92), rubber=enamel('#353e41'), seam=enamel('#070e14');
  const active=enamel('#fff8ac',.08,.64), wait=enamel('#2b3737');
  const path=['#ff6c51','#ffc841','#69edc6','#afa3ff'].map(c=>enamel(c,.06,.23));
  const tile=rounded(.313,.305,.095,.024,2);
  const peg=rounded(.038,.15,.04,.012);
  const stage=mount(scene);
  const consoles=[false,true].map(gpu=>{
    const box=mount(stage,gpu?2.426:-2.426);
    const plastic=enamel(gpu?'#176993':'#df4929',.13);
    part(box,rounded(4.6,3.92,.47,.22,5),ink,0,0,-.14);
    part(box,rounded(4.62,3.95,.42,.2,5),plastic,0,0,.01);
    part(box,rounded(4.46,3.78,.21,.1,4),bone,0,0,.174);
    part(box,rounded(4.14,2.84,.17,.08),rubber,0,-.068,.262);
    part(box,rounded(4.05,2.74,.16,.075),seam,0,-.068,.294);
    // Recessed corner screws and a bank of independently driven indicators.
    for(const sx of [-1,1]) for(const sy of [-1,1]){
      const x=2.09*sx, y=1.72*sy;
      disk(box,ink,.063,.024,x,y,.28);
      disk(box,silver,.052,.028,x,y,.285);
      part(box,rounded(.078,.013,.008,.003),ink,x,y,.301).rotation.z=.8*sx*sy;
    }
    label(box,gpu?'GPU':'CPU','#172636',.71,.35,-1.515,1.606,.284);
    label(box,gpu?'12   /   SIMT':'04   /   MIMD','#243843',1.21,.17,-.97,-1.672,.285);
    part(box,rounded(2.82,.304,.11,.048),ink,.438,1.598,.274);
    const lanes=gpu?12:4;
    const lights=Array.from({length:lanes},(_,i)=>
      part(box,rounded(2.66/lanes-.045,.152,.058,.025),wait,.44+(i-(lanes-1)/2)*2.66/lanes,1.6,.334));
    for(let i=0;i<16;i++) part(box,peg,grey,.27+i*.087,-1.67,.29);
    disk(box,ink,.127,.09,1.79,-1.67,.29);
    disk(box,plastic,.104,.115,1.79,-1.67,.307);
    const keys=Array.from({length:total},(_,i)=>{
      const col=i%columns, row=Math.floor(i/columns);
      return part(box,tile,grey,(col-5.5)*.331,(3.5-row)*.33-.066,.426);
    });
    return (s:number)=>{
      const {night,beat}=weave(s);
      const finished=completed(beat,gpu,night)===total;
      const load=s<3.2;
      lights.forEach((lamp,i)=>{
        const branch=gpu && night && i%4!==Math.floor(beat)%4;
        lamp.material=load || branch ? wait : finished ? active : night ? path[i%4] : active;
        lamp.position.z=.334+(load||branch?0:.026*Math.sin(beat*Math.PI)**2);
      });
      keys.forEach((key,i)=>{
        const row=Math.floor(i/columns), col=i%columns;
        const sun=paint[sunset[row][col]], blue=paint[moon[row][col]];
        let before=night?sun:grey, after=night?blue:sun;
        let u=beat-stepFor(i,gpu,night);
        if (load || s>=25.8) {
          before=s>=25.8?blue:sun;
          after=load?grey:sun;
          u=(s-(load?1.65:25.8))/.49-(row+col)*.105;
        }
        const turn=smoothstep(u);
        key.rotation.x=-Math.PI*turn;
        key.position.z=.437+.13*Math.sin(Math.PI*turn);
        key.material=turn<.5?before:after;
      });
    };
  });

  return p=>{
    const s=p*duration;
    consoles.forEach(draw=>draw(s));
    const hero=1-smoothstep((s-1.24)/1.89)+smoothstep((s-25.7)/2.3);
    const close=smoothstep((s-10.81)/1.77)-smoothstep((s-16.53)/1.45);
    const angle=Math.sin(p*2*Math.PI);
    stage.rotation.set(-.187-.29*hero-.14*close,.23*hero+.053*angle-.24*close,-.035*hero);
    camera.position.set(2.24*close+.06*hero,close*1.18-.08+.088*hero,10.95+.77*hero-5.22*close);
    camera.rotation.set(0,0,0);
  };
};

function story(s:number) {
  if (s<3.2) return '同样的 96 个像素，谁先织完？';
  if (s<5.6) return '同一种运算　·　CPU 每拍 4 格，GPU 每拍 12 格';
  if (s<10.8) return 'GPU 用 8 拍织完落日，CPU 需要 24 拍';
  if (s<13) return '换成夜景　·　每行像素要走四条不同的分支';
  if (s<17.9) return 'GPU 同组分路　·　每次只有 3 条通道动手';
  if (s<22.76) return 'CPU 的 4 个工位可以各走各的分支';
  if (s<25.8) return '这次 CPU 用 24 拍，GPU 需要 32 拍';
  return '同样的 96 个像素，谁先织完？';
}

export const LoomScene:React.FC=()=>{
  const s=useCurrentFrame()/useVideoConfig().fps;
  const {night,beat}=weave(s);
  const show=(s>=3.2&&s<10.8)||(s>=18&&s<25.8);
  const head=s<3.2||s>=25.8?'像素织机':night?'分支执行':'统一指令';
  return <div style={{position:'absolute',inset:0,fontFamily:'Arial, Microsoft YaHei, sans-serif',color:'#182930'}}>
    <FilmCanvas build={build}/>
    <div style={{position:'absolute',top:48,left:72,fontWeight:800,fontSize:46}}>{head}
      <span style={{fontSize:24,letterSpacing:4,marginLeft:28}}>CPU　×　GPU</span></div>
    <div style={{position:'absolute',right:70,top:61,fontSize:28,opacity:s>10.8&&s<18?0:1,letterSpacing:2}}>示意模型　/　每拍计数</div>
    {show && [false,true].map(gpu=><div key={String(gpu)} style={{position:'absolute',top:109,
      left:gpu?'74%':'26%',transform:'translateX(-50%)',fontSize:36,fontWeight:800,fontVariantNumeric:'tabular-nums',
      color:gpu?'#145474':'#af3417'}}>{gpu?'GPU':'CPU'}　{completed(beat,gpu,night)} / {total}</div>)}
    <div style={{position:'absolute',bottom:29,width:'100%',textAlign:'center',fontWeight:700,fontSize:46}}>
      <span style={{display:'inline-block',padding:'12px 32px',borderRadius:8,
        background:s>10.8&&s<18?'#14242bf2':'transparent',color:s>10.8&&s<18?'#fff8e5':'inherit'}}>{story(s)}</span>
    </div>
  </div>;
};
