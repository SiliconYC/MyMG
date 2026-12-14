import type {ComponentType} from 'react';
import {HbmMustard03Native} from '@mymg/hbm';
import {DemoScene} from '@mymg/demo';
import {PendulumClockScene} from '@mymg/pendulum-clock';
import {SteamEngineScene} from '@mymg/steam-engine';
import {CpuGpuScene} from '@mymg/cpu-gpu';
import {AutomaticFireScene} from '@mymg/automatic-fire';
import {IrisScene} from '@mymg/iris';
import {MedusaScene} from '@mymg/medusa';
import {FoldScene} from '@mymg/fold';
import {LoomScene} from '@mymg/loom';
import {ViasScene} from '@mymg/vias';
import {BeatScene} from '@mymg/beat';
// @mymg-generator-imports

/** Single catalog powers all portal cards and player routes. */
export type MgProject = {
  id: string;
  createdAt: string;
  updatedAt: string;
  remakeOf?: string;
  compositionId: string;
  featured?: boolean;
  cover?: {type: 'hbm'} | {type: 'clock'} | {type: 'steam'} | {type: 'cpu-gpu'} | {type: 'automatic-fire'} | {type: 'image'; src: string; alt: string};
  title: string;
  titleEn: string;
  category: string;
  description: string;
  status: string;
  component: ComponentType;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
  notes: string[];
};

export const projects: readonly MgProject[] = [
  {
    id: 'loom',
    createdAt: '2026-12-14', updatedAt: '2026-12-14',
    remakeOf: 'cpu-gpu',
    compositionId: 'LoomScene',
    title: '像素织机 · CPU 与 GPU',
    titleEn: 'PIXEL LOOM / CPU + GPU',
    category: '计算 / 并行与分支',
    cover: {type: 'image', src: './covers/loom.webp', alt: '橙色和蓝色的两台像素织机'},
    description: '两台像素织机拼出同一片落日。换成夜景时，为什么先织完的那台反而落后了？',
    featured: true, status: '实时 3D',
    component: LoomScene,
    durationInFrames: 840, fps: 30, width: 1920, height: 1080,
    notes: [
      '每幅画有 96 格。左边的 CPU 有 4 个独立工位，右边的 GPU 用 12 条通道同时执行一条指令。',
      '绘制落日时，每格执行相同的操作。换成夜景时，假设每行均匀混合四条等长的条件分支。GPU 分四次处理，每次只有三条通道工作。CPU 的四个工位可以分别选路。',
      '这是控制流分歧的简化模型。工位数和每拍耗时为演示设定，实际性能还取决于架构、调度和访存。',
    ],
  },
  {
    id: 'vias',
    createdAt: '2026-12-14', updatedAt: '2026-12-14',
    remakeOf: 'hbm',
    compositionId: 'ViasScene',
    title: '穿硅而过 · HBM',
    titleEn: 'THROUGH SILICON / HBM',
    category: '存储 / 数据路径',
    cover: {type: 'image', src: './covers/vias.webp', alt: '铜色垂直互连和蓝色存储阵列'},
    description: '跟随一束读出的数据，从堆叠的 DRAM 向下穿过硅片，再沿中介层横向抵达 GPU。',
    featured: true, status: '实时 3D',
    component: ViasScene,
    durationInFrames: 720, fps: 30, width: 1920, height: 1080,
    notes: [
      '从上往下看，存储阵列占据大部分面积。换到侧面，才能看到硅通孔（TSV）和层间连接怎样串起各层。',
      '镜头切入封装下方，数据从底部接口进入硅中介层，在密集的并行线路上抵达相邻的 GPU。堆叠提高容量密度，宽接口让更多数据能在同一时间传输。',
      '示意采用带底层芯片与硅中介层的封装。层数、线数、信号亮度和传播速度均为可视化设定。',
    ],
  },
  {
    id: 'beat',
    createdAt: '2026-12-14', updatedAt: '2026-12-14',
    remakeOf: 'pendulum-clock',
    compositionId: 'BeatScene',
    title: '放走半齿 · 摆钟擒纵',
    titleEn: 'HALF A TOOTH / ESCAPEMENT',
    category: '机械 / 时间计量',
    cover: {type: 'image', src: './covers/beat.webp', alt: '黄铜擒纵轮与红宝石擒纵瓦'},
    description: '追踪一枚金色轮齿。两块红宝石擒纵瓦交替接手，把持续的驱动力分成一拍一拍。',
    featured: true, status: '实时 3D',
    component: BeatScene,
    durationInFrames: 780, fps: 30, width: 1920, height: 1080,
    notes: [
      '这次选用静止式锚形擒纵。轮齿停在锁面时，摆锤还在运动。接近中点时轮齿离开锁面，沿冲面滑过，给摆锤补充能量。',
      '左右两瓦错开半个齿距。每半摆放行半齿，一个完整往复放行一齿。注意慢镜中轮齿与红宝石的接触点。',
      '演示以几何约束驱动轮齿和锚叉，省略动力轮系与摩擦。为看清交接，摆幅和细节镜头的时间比例经过调整。',
    ],
  },
  {
    id: 'iris',
    createdAt: '2026-12-14', updatedAt: '2026-12-14',
    compositionId: 'IrisScene',
    title: '入瞳 · 九叶光圈',
    titleEn: 'IRIS / 50 MM',
    category: '光学 / 机械拆解',
    cover: {type: 'image', src: './covers/iris.webp', alt: '石墨色镜筒与蓝紫色镀膜镜片'},
    description: '镜筒沿光轴展开，视线穿过镀膜玻璃，停在九片开合的光圈叶片上。',
    featured: true, status: '实时 3D',
    component: IrisScene,
    durationInFrames: 480, fps: 30, width: 1920, height: 1080,
    notes: [
      '先看对焦环上的距离刻度，再跟着镜组分离。转到正面时，留意通光孔的轮廓和叶片接缝的变化。',
      '镜身、玻璃曲面和光圈均为程序建模。为看清内部结构，镜组间距和开合幅度做了夸张处理，镀膜反射为艺术模拟。',
    ],
  },
  {
    id: 'medusa',
    createdAt: '2026-12-14', updatedAt: '2026-12-14',
    compositionId: 'MedusaScene',
    title: '浮游 · 深海水母',
    titleEn: 'MEDUSA / PELAGIC DRIFT',
    category: '自然 / 生物运动',
    cover: {type: 'image', src: './covers/medusa.webp', alt: '深蓝海水中舒展的发光水母'},
    description: '伞盖先收缩，口腕和细长触须随后卷曲。镜头随水母上浮，再缓缓退入深蓝。',
    featured: true, status: '实时 3D',
    component: MedusaScene,
    durationInFrames: 420, fps: 30, width: 1920, height: 1080,
    notes: [
      '观察伞缘和触须末端的时间差。每次脉动都从伞盖传向末端，沿途叠加水流造成的侧向偏移。',
      '伞盖纹理、柔软的褶边和水中悬浮物都由程序生成。这是一种想象中的发光水母。',
    ],
  },
  {
    id: 'fold',
    createdAt: '2026-12-14', updatedAt: '2026-12-14',
    compositionId: 'FoldScene',
    title: '回环 · 折片雕塑',
    titleEn: 'FOLD / CYCLIC SCULPTURE',
    category: '几何 / 动态雕塑',
    cover: {type: 'image', src: './covers/fold.webp', alt: '朱红色折片组成的扭转圆环'},
    description: '一圈薄片依次翻转，拧成起伏的曲面。沿着亮边看，可以追踪波峰如何绕行一周。',
    featured: true, status: '实时 3D',
    component: FoldScene,
    durationInFrames: 360, fps: 30, width: 1920, height: 1080,
    notes: [
      '每片都有独立的局部坐标系。先沿闭合曲线放置，再绕切线扭转，最后让曲线本身起伏。',
      '镜头靠近时可以看到明暗交替的片间空隙。十二秒后，轮廓、扭角和视角一起回到起点。',
    ],
  },
  {
    id: 'hbm',
    createdAt: '2026-10-15', updatedAt: '2026-10-16',
    compositionId: 'HBMMustard03Native',
    cover: {type: 'hbm'}, 
    title: 'HBM 高带宽存储器',
    titleEn: 'HBM · MEMORY ARCHITECTURE',
    category: '芯片 / 三维结构',
    description: 'Mustard-03 正式版：从 DRAM 垂直堆叠、TSV 到八组 HBM 与 GPU 封装。',
    status: 'React / Three.js 原生动画',
    component: HbmMustard03Native,
    durationInFrames: 345,
    fps: 30,
    width: 1280,
    height: 720,
    notes: [
      '原生 React/Three.js 网页动画：由 JS 按帧计算模型，Three.js WebGL 绘制所有晶片、TSV 铜柱、封装与连接线。',
      '完整 345 帧与 Python Mustard-03 同时间线；Web 播放不使用视频、逐帧图片或服务器媒体。',
      '使用原 Python 的 2:1 正交投影与世界坐标，文字、镜头和封装采用固定的真实 3D 几何过程。',
      'HBM 层数和封装为教学示意，不代表实际芯片精确尺寸。',
    ],
  },
  {
    id: 'demo',
    createdAt: '2026-10-16', updatedAt: '2026-10-16',
    compositionId: 'MGDemo',
    title: 'MG 入门动画',
    titleEn: 'MOTION / STARTER SCENE',
    category: '二维 / 项目模板',
    description: '非 HBM 的独立最小项目，展示时间轴驱动的位移与进度变化。',
    status: '可播放示例',
    component: DemoScene,
    durationInFrames: 90,
    fps: 30,
    width: 1280,
    height: 720,
    notes: ['用于验证新作品能以单一登记进入门户与 Studio。', '画面由帧号决定，无需 WebGL 或服务器。'],
  },
  {
    id: 'pendulum-clock',
    createdAt: '2026-10-16', updatedAt: '2026-10-18',
    compositionId: 'PendulumClockScene',
    cover: {type: 'clock'},
    title: '机械摆钟 · 擒纵机构',
    titleEn: 'ANCHOR ESCAPEMENT / REGULATOR CLOCK',
    category: '机械 / 节奏控制',
    description: '从整钟转到擒纵特写：看轮齿交替承接、推动钟摆，以及反冲式锚擒纵特有的短暂倒转。',
    status: 'React / Three.js 原生动画',
    component: PendulumClockScene,
    durationInFrames: 900,
    fps: 30,
    width: 1280,
    height: 720,
    notes: [
      '30 齿反冲式锚擒纵；两面有限斜瓦交替承接轮齿，摆向外运动时会把轮子短暂推回。',
      '运动由重力、恒定轮轴力矩、阻尼与单侧接触冲量求解；约两秒往复，节拍来自真实承接事件。',
      '细钢锚叉与黄铜轮共用可见和碰撞轮廓；秒针与轮轴保持固定角度关系，也呈现细微反冲。',
      '影片压缩为 30 秒：整钟、背面、擒纵瓦接触和秒针反冲四个视角，过场短促。',
      '两条连杆是以顶部转轴为最高点的同一抛物线两翼，末端接入固定擒纵瓦；秒针按真实时间运行。',
      '固定子步与缓存保证暂停、拖动和重播一致；属于理想固定轴刚体教学模型，不包含完整钟表轮系。',
    ],
  },
  {
    id: 'steam-engine',
    createdAt: '2026-10-16', updatedAt: '2026-10-17',
    compositionId: 'SteamEngineScene',
    cover: {type: 'steam'},
    title: '蒸汽机 · 离心调速',
    titleEn: 'STEAM ENGINE / 3D CUTAWAY',
    category: '机械 / 三维剖面',
    description: '20 秒动态特写：看清飞轮加速、重锤张开、套筒升降与负反馈。',
    status: 'React / Three.js 实时剖切',
    component: SteamEngineScene,
    durationInFrames: 600,
    fps: 30,
    width: 1280,
    height: 720,
    notes: ['动态剖面与飞轮、皮带、重锤和进汽节流阀的负反馈联动。'],
  },
  {
    id: 'cpu-gpu',
    createdAt: '2026-10-16', updatedAt: '2026-10-17',
    compositionId: 'CpuGpuScene',
    cover: {type: 'cpu-gpu'},
    title: 'CPU 与 GPU：两种计算方式',
    titleEn: 'CPU / GPU · PARALLEL COMPUTE',
    category: '芯片 / 三维运算架构',
    description: '两轮 16 项任务：同质并行由 GPU 胜出；明确转场后，复杂分歧任务由 CPU 胜出。原生透视运镜。',
    status: 'React / Three.js 原生动画',
    component: CpuGpuScene,
    durationInFrames: 744,
    fps: 30,
    width: 1280,
    height: 720,
    notes: [
      '两颗芯片使用完全相同的任务运动算法：CPU 四个大核心分四批处理，GPU 十六个小单元一次并行处理。两边的 4×4 输入和结果阵列都远离芯片封装。',
      '运镜加速：CPU 转 GPU 只有约 1 秒。镜头围绕目标真实旋转、改变俯仰高度并短暂拉远，而非只有匀速平移与缩放。',
      '移除原先 96 帧单方块运算示意，前 324 帧直接展示 GPU 擅长的 16 个同类任务，后 420 帧接续混合形状任务。全程原生 Three.js 实时计算，非视频。',
      '第二幕：CPU 四个独立核心可同时处理不同控制流；GPU 模拟同一线程组的 4 条分歧执行路径，其他通道暂时掩码等待，四组依次激活。',
      '形状仅代表分歧执行路径，不能推出 GPU 执行异形物件就慢，也不表示 CPU 对全部异质任务必然胜出。演示时序不是实测硬件性能。',
      '第一轮结果于第二轮开始前全部淡出，并从 Three.js 场景树卸载；不会与第二轮几何体重叠。',
      '第一轮与第二轮均用同样的小型无底框章节标题开场（01 / 16 个相同任务、02 / 16 个混合任务），保留双晶片视角；以轻量扫场换轮。',
      'GPU/CPU 胜出时在对应晶片上点亮细线轮廓，并在晶片下方出现短暂、无底框的结果标签。始终避免遮住主要 3D 动画。',
      '全长 24.8 秒，38° 透视运镜。章节及胜负标签统一排版、平滑淡入淡出、克制而一致；仍为实时 WebGL 动画。',
    ],
  },
  {
    id: 'automatic-fire',
    createdAt: '2026-10-16', updatedAt: '2026-10-16',
    compositionId: 'AutomaticFireScene',
    cover: {type: 'automatic-fire'},
    title: '連發的原理 · 槍機的循環',
    titleEn: 'AUTOMATIC FIRE / THE MECHANICAL CYCLE',
    category: '機械 / 三維剖視',
    description: '一個完整的 3D 機械剖面：鏡頭進入機匣，看連發動作如何一遍遍接續。',
    status: 'React / Three.js 原生動畫',
    component: AutomaticFireScene,
    durationInFrames: 720,
    fps: 30,
    width: 1280,
    height: 720,
    notes: [
      '第二版全新立體模型，具有倒角槍托、護木、機匣及抽離的側蓋；24 秒運鏡包含推近、環繞、追拍與復位。',
      '概念示意：連發與半自動的關鍵差別在於持續扣住扳機後，前者能在自動循環中再次擊發；後者需重新扣動扳機。',
      '模型零件、尺寸及時序經刻意抽象，不代表真實槍械的設計、製造或改裝方式。',
    ],
  },
  // @mymg-generator-projects
];

export const getProject = (id: string): MgProject | undefined =>
  projects.find((project) => project.id === id);
