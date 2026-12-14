// Shared deformation keeps every filament anchored to the scalloped bell.
export const motion = `
  uniform float time, offset, intensity;
  const float TAU=6.283185307;
  float pulse(float lag){
    float beat=5.*time+offset-lag;
    return pow(.5+.5*cos(beat+.48*sin(beat)),1.2);
  }
  vec3 bell(float a,float u){
    float k=pulse(u*1.45);
    float rib=cos(16.*a+.24*sin(u*6.+time));
    float theta=u*(1.64+.46*k);
    float r=(1.49-.29*k)*sin(theta)*(1.+.016*rib*u+.028*sin(4.*a+u+time));
    float h=cos(theta)*(.96+.28*k)+.22*k;
    h+=pow(u,5.)*(.052*rib+.044*sin(32.*a+time)+.072*sin(5.*a-2.*time));
    return vec3(r*cos(a),h,r*sin(a));
  }
  varying vec3 eye;
  varying vec2 st;
  void project(vec3 p){
    vec4 v=modelViewMatrix*vec4(p,1.);
    eye=-v.xyz;
    st=uv;
    gl_Position=projectionMatrix*v;
  }`;

export const surface = `
  varying vec2 st;
  varying vec3 eye;
  uniform float time, intensity, offset;
  float edge(){
    vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
    return 1.-abs(dot(n,normalize(eye)));
  }
  float hash(vec2 p){
    return fract(sin(dot(p,vec2(31.41,15.87)))*4375.61);
  }`;

export const bellShader = surface + `
  void main(){
    float a=st.x*6.2831853, u=st.y;
    float vein=a*16.+.24*sin(6.*u+time);
    float rib=pow(.5+.5*cos(vein),16.);
    float split=pow(.5+.5*cos(vein*2.+sin(19.*u+3.*a+time)),32.);
    float rim=pow(u,20.);
    float lace=pow(.5+.5*cos(96.*a+sin(u*31.)),4.);
    float glint=pow(edge(),2.6);
    vec2 cell=st*vec2(186.,62.);
    vec2 id=floor(cell);
    float mote=length(fract(cell)-.3-.38*vec2(hash(id),hash(id+1.)));
    float dots=(1.-smoothstep(.03,.21,mote))*step(.68,hash(id+4.));
    float flash=pow(.5+.5*cos(6.*u-5.*time-offset),5.);
    vec3 blue=vec3(.13,.65,.98), ice=vec3(.6,.96,1.);
    vec3 pink=vec3(1.,.34,.28);
    vec3 col=blue*(.11+.09*flash+.07*cos(vein)+.13*rim);
    col+=ice*(.55*glint+.65*pow(glint,5.)+.11*rib+.045*split);
    col+=mix(pink,ice,flash)*dots*(.2+.8*rim+.4*flash);
    col+=mix(pink,ice,lace)*rim*(.6+.7*lace);
    col+=pink*(.24*rib*(.32+flash)+.29*split*u*u+pow(1.-u,6.)*.43);
    gl_FragColor=vec4(mix(blue*.27,col,smoothstep(.0,.14,u)),intensity);
  }`;
