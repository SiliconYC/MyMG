import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as T from 'three';

export type Film = (scene: T.Scene, camera: T.PerspectiveCamera) => (phase: number) => void;

// Keep the mesh graph alive while scrubbing. A seek draws exactly one frame,
// including on the first paint of a paused Player or a Remotion still.
export const FilmCanvas: React.FC<{build: Film}> = ({build}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<(phase: number) => void>(undefined);
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  useLayoutEffect(() => {
    const renderer = new T.WebGLRenderer({canvas: canvas.current!, antialias: true});
    renderer.setSize(width, height, false);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32, width / height, 0.05, 100);
    const update = build(scene, camera);
    draw.current = phase => {
      update(phase);
      renderer.render(scene, camera);
    };
    return () => {
      const resources = new Set<T.BufferGeometry | T.Material | T.Texture>();
      scene.traverse(node => {
        if (!(node instanceof T.Mesh || node instanceof T.Points || node instanceof T.Line)) return;
        resources.add(node.geometry);
        for (const material of [node.material].flat()) {
          resources.add(material);
          for (const u of Object.values<T.IUniform>(material.uniforms ?? {})) {
            if (u.value instanceof T.Texture) resources.add(u.value);
          }
        }
      });
      resources.forEach(x => x.dispose());
      // StrictMode remounts on the same canvas. Clear the previous pass's blending state.
      renderer.resetState();
      renderer.dispose();
      draw.current = undefined;
    };
  }, [build, width, height]);
  useLayoutEffect(() => draw.current?.(frame / durationInFrames), [frame, durationInFrames, build, width, height]);
  return <canvas ref={canvas} width={width} height={height} style={{display: 'block', width: '100%', height: '100%'}}/>;
};

// All film shaders return display-space RGB. A touch of dither breaks up
// colour bands in broad gradients, especially on the dark end of the ramp.
export const grain = `
float grain(){
  return fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) - .5;
}`;

export function backdrop(scene: T.Scene, fragment: string, uniforms: Record<string,T.IUniform> = {}) {
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthWrite: false, depthTest: false, uniforms,
    vertexShader: `varying vec2 p;
      void main(){p=position.xy*vec2(1.777778,1.);gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 p; ${grain}\n${fragment}`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  scene.add(mesh);
}
